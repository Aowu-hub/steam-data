
(function(){
  if(window.BoardRules) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  // 📕 The two real systems (Aowu 2026-12-09 + bg-0p picks). minutes = 22 for both (Aowu: adults play too).
  const RULES = {
    amath: {name: 'A-Math', rack: 8, bingo: 40, minutes: 22, overStepMs: 60000, overPen: 10, overMaxMs: 5 * 60000,
            exchangeMin: 5, zeroTurns: 6, outMul: 2, challengePen: 0},           // guide §6–7: free challenge, rack-out = +2× opponent's tiles
    cross: {name: 'Crossword', rack: 7, bingo: 50, minutes: 22, overStepMs: 60000, overPen: 10, overMaxMs: 5 * 60000,
            exchangeMin: 7, zeroTurns: 6, outMul: 1, outTakes: true, challengePen: 5}   // world-tournament style: rack-out = + opponent's rack, they lose it · −5 to a wrong challenger
  };
  // 🟥 Official square positions (Aowu 09:37 pick 2: "check official ones for data, design can be ours").
  // A-Math = the classic crossword pattern, but the 4 inner diagonal squares are 3× piece (source: open-source 50kudos/A-Math board; ⭐ = 2× equation, guide §3).
  // E = 3× all · e = 2× all · P = 3× tile · p = 2× tile · * = the star. Rows 8–14 mirror rows 6–0.
  const TOP = {
    amath: ['E..p...E...p..E', '.e...P...P...e.', '..e...p.p...e..', 'p..e...p...e..p', '....P.....P....', '.P...P...P...P.', '..p...p.p...p..', 'E..p...*...p..E'],
    cross: ['E..p...E...p..E', '.e...P...P...e.', '..e...p.p...e..', 'p..e...p...e..p', '....e.....e....', '.P...P...P...P.', '..p...p.p...p..', 'E..p...*...p..E']
  };
  const SQ = {E: '3e', e: '2e', P: '3t', p: '2t', '*': 'star', '.': ''};
  function board(rule){ const top = TOP[rule] || TOP.amath, rows = top.concat(top.slice(0, 7).reverse()); return [].concat.apply([], rows.map(r => r.split('').map(ch => SQ[ch]))); }
  function overPenalty(overMs, rule){ const R = RULES[rule] || RULES.amath; return overMs > 0 ? R.overPen * Math.ceil(overMs / R.overStepMs) : 0; }

  // 🏁 End of game. scores = [..], racks = [sum of tile points left on each rack], out = index of the player who went out, or -1 (6 zero turns / time).
  function endScores(rule, o){
    const R = RULES[rule] || RULES.amath, s = o.scores.slice(), r = o.racks || s.map(() => 0);
    if(o.out >= 0){
      const others = r.reduce((a, v, i) => i === o.out ? a : a + v, 0);
      s[o.out] += R.outMul * others;
      if(R.outTakes) r.forEach((v, i) => { if(i !== o.out) s[i] -= v; });
    } else r.forEach((v, i) => { s[i] -= v; });
    return s;
  }
  // 🎲 who starts: every player draws one tile.
  function drawRank(rule, t){
    if(t === '?') return 1000;
    if(rule === 'cross') return /^[A-Z]$/.test(t) ? 100 - (t.charCodeAt(0) - 65) : -1;
    return /^\d+$/.test(t) ? Number(t) : -1;   // A-Math: 20 … 0, then every sign the same (lowest)
  }
  function firstPlayer(rule, draws){
    const rk = draws.map(t => drawRank(rule, t)), best = Math.max.apply(null, rk);
    return rk.filter(v => v === best).length > 1 ? -1 : rk.indexOf(best);
  }
  function zeroRun(list, rule){ const R = RULES[rule] || RULES.amath, n = R.zeroTurns; return list.length >= n && list.slice(-n).every(v => !v); }

  // ⏱️ the chess clock (one running at a time; overtime keeps counting, penalty shows on the pill).
  function clock(o){
    o = o || {}; const R = RULES[o.rule] || RULES.amath;
    const total = (o.minutes || R.minutes) * 60000, P = o.players || [];
    const used = P.map(() => 0); let on = -1, since = 0, paused = true, timer = 0, maxed = {};
    const node = typeof document !== 'undefined' ? document.createElement('span') : null;
    if(node){ node.className = 'br-clock'; node.setAttribute('role', 'timer'); node.innerHTML = P.map((p, i) => '<span class="br-ck" data-i="' + i + '" style="--brc:' + esc(p.col || '#4DA3FF') + '" title="' + esc(p.name) + '\'s clock"><i>⏱</i><b></b></span>').join(''); }
    const usedMs = i => used[i] + (i === on && !paused ? now() - since : 0);
    const c = {node, rule: o.rule || 'amath',
      leftMs: i => total - usedMs(i),
      overMs: i => Math.max(0, usedMs(i) - total),
      penalty: i => overPenalty(c.overMs(i), c.rule),
      running: () => on >= 0 && !paused, who: () => on,
      start(i){ c.switchTo(i); c.resume(); return c; },
      switchTo(i){ if(on >= 0 && !paused) used[on] += now() - since; on = i; since = now(); paint(); return c; },
      press(){ return c.switchTo((on + 1) % P.length); },
      pause(){ if(on >= 0 && !paused){ used[on] += now() - since; } paused = true; paint(); return c; },
      resume(){ if(paused){ paused = false; since = now(); } if(!timer && typeof setInterval !== 'undefined') timer = setInterval(tick, 250); paint(); return c; },
      stop(){ c.pause(); if(timer) clearInterval(timer); timer = 0; return c; },
      save: () => ({used: P.map((_, i) => usedMs(i)), on, total}),
      load(st){ if(!st) return c; st.used.forEach((v, i) => { used[i] = v; }); on = st.on; since = now(); paused = true; paint(); return c; },
      paint: () => paint()
    };
    function tick(){
      paint(); if(o.onTick) try{ o.onTick(c); }catch(e){}
      if(on >= 0 && !paused && c.overMs(on) >= R.overMaxMs && !maxed[on]){ maxed[on] = 1; c.pause(); if(o.onOverMax) o.onOverMax(on); }
    }
    function paint(){
      if(!node) return;
      node.querySelectorAll('.br-ck').forEach(el => {
        const i = Number(el.dataset.i), left = c.leftMs(i), over = c.overMs(i), b = el.querySelector('b');
        el.classList.toggle('on', i === on); el.classList.toggle('paused', i === on && paused);
        el.classList.toggle('over', over > 0); el.classList.toggle('low', over <= 0 && left < 120000);
        let html = over > 0 ? '+' + fmt(over) + '<span class="br-pen">−' + c.penalty(i) + '</span>' : fmt(left);
        if(b.innerHTML !== html) b.innerHTML = html;
      });
    }
    paint(); return c;
  }

  // ⚖️ The trial strip: "<who> played <text> · <pts> — ⚖️ Challenge | ▶ Play on". host = an element in the game's side panel.
  function trial(host, t){
    if(!host || typeof document === 'undefined') return {close(){}};
    const el = document.createElement('div'); el.className = 'br-trial br-in'; el.style.setProperty('--brc', t.col || '#2F6BFF');
    el.innerHTML = '<span aria-hidden="true">⚖️</span><span class="br-tw"><b>' + esc(t.who) + '</b> played <span class="br-tx">' + esc(t.text) + '</span> <span style="white-space:nowrap">for ' + esc(t.pts) + ' pts</span>' + (t.by ? '<br><small>' + esc(t.by) + ', is it right?</small>' : '') + '</span>' +
      '<button class="br-ch" data-sound="pop" type="button">⚖️ Challenge</button><button class="br-ok" data-sound="tap" type="button">▶ Play on</button>';
    const close = () => { if(el.parentNode) el.parentNode.removeChild(el); };
    el.querySelector('.br-ch').onclick = () => { close(); if(t.onChallenge) t.onChallenge(); };
    el.querySelector('.br-ok').onclick = () => { close(); if(t.onAccept) t.onAccept(); };
    host.appendChild(el); return {close, el};
  }
  // 🧑‍⚖️ The judge's card. ok = the play was right (it stays) · false = wrong (tiles go back, 0 points, turn lost).
  function sheet(inner, cls){
    const s = document.createElement('div'); s.className = 'br-sheet'; s.innerHTML = '<div class="br-card ' + (cls || '') + '">' + inner + '</div>';
    document.body.appendChild(s); return s;
  }
  function verdict(v){
    return new Promise(res => {
      const s = sheet('<div class="br-big">' + (v.ok ? '👍' : '🙈') + '</div><h2>' + (v.ok ? 'The play is right!' : 'Not right — tiles go back') + '</h2>' +
        '<div class="br-eq' + (v.ok ? '' : ' bad') + '">' + esc(v.text) + '</div>' +
        '<div class="br-note">' + esc(v.note || (v.ok ? v.who + '\'s play stays. ' + v.by + ' plays on.' : v.who + ' scores 0 and loses the turn.')) + '</div>' +
        '<button class="br-go" type="button" data-sound="pop">OK</button>');
      s.querySelector('.br-go').onclick = () => { s.remove(); res(); };
    });
  }

  // 💾 one saved match per key (game + players) — the clock is stopped while saved.
  const SK = k => 'sp_board_match:' + k;
  function saveMatch(k, obj){ try{ localStorage.setItem(SK(k), JSON.stringify(Object.assign({savedAt: Date.now()}, obj))); return true; }catch(e){ return false; } }
  function loadMatch(k){ try{ return JSON.parse(localStorage.getItem(SK(k)) || 'null'); }catch(e){ return null; } }
  function clearMatch(k){ try{ localStorage.removeItem(SK(k)); }catch(e){} }

  // 📖 The club handbook: pages with a heading, text (EN ⇄ ไทย) and an optional "try it" pair of rows (tap to see ✅ / ❌ + why).
  function book(b){
    let lang = b.lang === 'th' ? 'th' : 'en', i = 0;
    const s = sheet('', 'br-book'), card = s.firstChild, pages = b.pages || [];
    const draw = () => {
      const pg = pages[i] || {}, tx = pg[lang] || pg.en || {};
      const tryit = (pg.tryit || []).map((r, k) => '<div class="br-tl ' + (r.ok ? 'good' : 'bad') + '" data-k="' + k + '">' + r.tiles.map(t => '<span>' + esc(t) + '</span>').join('') + '<em>' + (lang === 'th' ? 'แตะดู' : 'tap?') + '</em></div>').join('');
      card.innerHTML = '<div class="br-bh"><span style="font-size:1.5rem">' + esc(b.icon || '📖') + '</span><h2>' + esc(b.title) + '</h2><button class="br-lang" type="button">' + (lang === 'th' ? 'EN' : 'ไทย') + '</button><button class="br-x" type="button" title="Close">✕</button></div>' +
        '<div class="br-pg"><h3>' + esc((pg.icon ? pg.icon + ' ' : '') + (tx.h || '')) + '</h3>' + (tx.p || []).map(p => '<p>' + esc(p) + '</p>').join('') + (tryit ? '<div class="br-try">' + tryit + '</div>' : '') + '</div>' +
        '<div class="br-dots">' + pages.map((_, k) => '<i class="' + (k === i ? 'on' : '') + '"></i>').join('') + '</div>' +
        '<div class="br-nav"><button type="button" class="br-pv"' + (i ? '' : ' disabled') + '>◀</button><button type="button" class="br-nx">' + (i < pages.length - 1 ? '▶' : (lang === 'th' ? 'เข้าใจแล้ว ✓' : 'Got it ✓')) + '</button></div>';
      card.querySelector('.br-lang').onclick = () => { lang = lang === 'th' ? 'en' : 'th'; draw(); };
      card.querySelector('.br-x').onclick = () => s.remove();
      card.querySelector('.br-pv').onclick = () => { if(i){ i--; draw(); } };
      card.querySelector('.br-nx').onclick = () => { if(i < pages.length - 1){ i++; draw(); } else s.remove(); };
      card.querySelectorAll('.br-tl').forEach(el => { el.onclick = () => { const r = pg.tryit[Number(el.dataset.k)]; el.classList.add('shown'); el.querySelector('em').textContent = (r.ok ? '✅ ' : '❌ ') + ((lang === 'th' ? r.whyTh : r.why) || ''); }; });
    };
    draw(); return {close: () => s.remove(), go: k => { i = k; draw(); }, lang: () => lang};
  }

  window.BoardRules = {version: 'bg-1', RULES, board, overPenalty, endScores, firstPlayer, drawRank, zeroRun, clock, trial, verdict, saveMatch, loadMatch, clearMatch, book, fmt};
})();

/* 🏆 bg-4 (🏆 Board Games chat, 2026-12-11, Aowu 12:42 "go"): 🧑 My Ladder + 👨‍👩‍👧 Family Cup + 💾 the waiting match on the server.
   Pitch §4: only 📕 full-rule games count · rating starts 1000 · robots fixed 🌱 600 … 💀 1800 · six badges · Cup 2–4 players = round robin,
   5–8 = knockout (robots fill to 8) · standings by wins, then spread · Cup history kept.
   Server (Code.gs bg-4 block, Settings tab): BoardLadder_<Name> = {nb, wb} · BoardCup_<nb|wb> · BoardCups_<nb|wb> · BoardMatch_<game>:<key>.
   ladderApply below = Code.gs boardLadderApply_ (keep the two in step). Every server write is also kept on the device (offline / slow line);
   a result counts once (its id), the newest cup / match wins.
   API: BR.tour.setup({game, settings: () => S.settings, players: () => names, me: () => S.player, title, icon, cupName, botName, botFace, botLevels: [[emoji, name]×6], drawAv(canvas, name), play(seatA, seatB, {id, a, b}), saved: () => the waiting cup match or null, resume()})
        BR.tour.report({id, p: [{name, bot, blvl, score}×2], cup}) → changes · BR.tour.note(changes) → html · BR.tour.ladder(name) → sheet · BR.tour.cup() → sheet
        BR.tour.cupRecord(cupId, a, b, sa, sb) · BR.tour.cupNow() · BR.tour.lad(name) · BR.tour.rankOf(r) · BR.tour.ladderApply(lads, g, res) · BR.tour.cupModel (pure helpers, tests)
   🏆 bg-5 hooks for other lanes (listen, never edit this kit): window 'br:cupwin' {game, g, cup, id, name, bot, n, fmt, card, av} when the champion card shows (once a Cup;
        av = the champion canvas .br-champ-av, a robot champion = null) · window 'br:matchend' {game, why, draw, name, bot, me, scores, cup, done} from NumberBoardFull / WordBoardFull at the 🏁 result */
(function(){
  const BR = window.BoardRules; if(!BR || BR.tour) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const TOUR = {start: 1000, bots: [600, 800, 1000, 1200, 1500, 1800],
    ranks: [[0, '🪵', 'Rookie'], [1100, '🥉', 'Bronze'], [1250, '🥈', 'Silver'], [1400, '🥇', 'Gold'], [1550, '💎', 'Diamond'], [1700, '👑', 'Grand Master']]};
  const kOf = n => n < 10 ? 40 : 24;   // a new player moves fast for 10 games, then settles
  const eloDelta = (a, b, s, n) => Math.round(kOf(n) * (s - 1 / (1 + Math.pow(10, (b - a) / 400))));
  function rankOf(r){ let k = 0; TOUR.ranks.forEach((x, i) => { if(r >= x[0]) k = i; }); return k; }
  const blankLad = () => ({r: TOUR.start, n: 0, w: 0, l: 0, d: 0, peak: TOUR.start, at: 0, last: [], ids: []});
  const botR = l => TOUR.bots[Math.max(0, Math.min(5, Number(l) | 0))];

  // 🧮 the rating step — SAME as Code.gs boardLadderApply_. lads = {name: {nb: lad, wb: lad}} · res = {id, at, cup, p: [{name, bot, blvl, score}×2]}
  function ladderApply(lads, g, res){
    const P = res.p || [], out = [];
    if(P.length !== 2) return out;
    const pre = P.map(p => p.bot ? botR(p.blvl) : Object.assign(blankLad(), (lads[p.name] || {})[g] || {}).r);
    P.forEach((p, i) => {
      if(p.bot) return;
      const all = lads[p.name] || (lads[p.name] = {}), L = all[g] = Object.assign(blankLad(), all[g] || {}), o = P[1 - i];
      if(L.ids.indexOf(res.id) >= 0) return;
      const s = p.score > o.score ? 1 : p.score < o.score ? 0 : 0.5, from = L.r, d = eloDelta(pre[i], pre[1 - i], s, L.n);
      L.r = Math.max(100, L.r + d); L.n++; if(s === 1) L.w++; else if(s === 0) L.l++; else L.d++;
      L.peak = Math.max(L.peak, L.r); L.at = Number(res.at) || 0;
      L.last = [{vs: o.bot ? '' : o.name, bot: o.bot ? (Number(o.blvl) | 0) : -1, me: p.score, them: o.score, dr: L.r - from, at: L.at, cup: res.cup ? 1 : 0}].concat(L.last).slice(0, 10);
      L.ids = [res.id].concat(L.ids).slice(0, 40);
      out.push({name: p.name, from, to: L.r, d: L.r - from, n: L.n, rk0: L.n > 1 ? rankOf(from) : -1, rk: rankOf(L.r)});
    });
    return out;
  }

  /* ---------- 🔌 server + device copies ---------- */
  let SEEN_WIN = '';   // 🏆 bg-5: br:cupwin fires once per Cup
  const CFG = {game: '', g: 'nb', settings: () => ({}), players: () => [], me: () => '', title: 'Full rules', icon: '📕', cupName: 'Family Cup', botName: 'Robot', botFace: '🤖',
    botLevels: [['🌱', 'Seedling'], ['🐣', 'Chick'], ['🔦', 'Explorer'], ['⚡', 'Hard'], ['🌋', 'Volcano'], ['💀', 'Hardcore']], drawAv: null, play: null};
  const PQ = 'sp_board_pending';
  const LS = {get(k, d){ try{ const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } }, set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }};
  const run = () => { try{ return google.script.run; }catch(e){ return null; } };
  function setting(k){ try{ const v = (CFG.settings() || {})[k]; return v ? (typeof v === 'string' ? JSON.parse(v) : v) : null; }catch(e){ return null; } }
  function putSetting(k, obj){ try{ const s = CFG.settings(); if(s) s[k] = JSON.stringify(obj); }catch(e){} }
  function queue(fn, args){ let q = LS.get(PQ, []); if(fn === 'saveBoardMatch' || fn === 'saveBoardCup') q = q.filter(x => !(x.fn === fn && x.args[0] === args[0] && (fn === 'saveBoardCup' || x.args[1] === args[1]))); q.push({fn, args}); LS.set(PQ, q.slice(-40)); }
  function send(fn, args, ok){
    const r = run(); if(!r){ queue(fn, args); return; }
    try{ r.withSuccessHandler(res => { if(ok) try{ ok(res); }catch(e){} }).withFailureHandler(() => queue(fn, args))[fn].apply(null, args); }catch(e){ queue(fn, args); }
  }
  function flush(){ const q = LS.get(PQ, []); if(!q.length || !run()) return; LS.set(PQ, []); q.forEach(x => send(x.fn, x.args, x.fn === 'saveBoardResult' ? gotLads : null)); }
  function setup(o){ Object.assign(CFG, o || {}); CFG.g = CFG.game === 'word-board' ? 'wb' : 'nb'; setTimeout(flush, 1500); return T; }

  // 🧑 ladders: the device copy and the server copy — the one with more games wins (then the newer)
  function better(a, b){ if(!a) return b; if(!b) return a; return a.n > b.n || (a.n === b.n && (a.at || 0) >= (b.at || 0)) ? a : b; }
  function lad(name, g){ g = g || CFG.g; const L = better((LS.get('sp_board_ladder:' + name, {}) || {})[g], (setting('BoardLadder_' + name) || {})[g]); return L ? Object.assign(blankLad(), L) : blankLad(); }
  function allLads(name){ const o = {}; ['nb', 'wb'].forEach(g => { const L = lad(name, g); if(L.n) o[g] = L; }); return o; }
  function gotLads(res){
    if(!res || !res.ladders) return;
    Object.keys(res.ladders).forEach(n => { const srv = res.ladders[n] || {}, loc = LS.get('sp_board_ladder:' + n, {}) || {};
      ['nb', 'wb'].forEach(g => { const b = better(loc[g], srv[g]); if(b) loc[g] = b; }); LS.set('sp_board_ladder:' + n, loc); putSetting('BoardLadder_' + n, srv); });
  }
  function report(res){
    res = Object.assign({id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now()}, res);
    if(!res.p || res.p.length !== 2 || res.p.every(p => p.bot)) return [];
    const lads = {}; res.p.forEach(p => { if(!p.bot) lads[p.name] = allLads(p.name); });
    const ch = ladderApply(lads, CFG.g, res);
    Object.keys(lads).forEach(n => { const loc = LS.get('sp_board_ladder:' + n, {}) || {}; loc[CFG.g] = lads[n][CFG.g]; LS.set('sp_board_ladder:' + n, loc); });
    send('saveBoardResult', [CFG.game, JSON.stringify({id: res.id, at: res.at, cup: res.cup ? 1 : 0, p: res.p.map(p => ({name: p.name, bot: !!p.bot, blvl: p.blvl | 0, score: Math.round(p.score)}))})], gotLads);
    return ch;
  }
  const rk = i => TOUR.ranks[i];
  function note(ch){
    if(!ch || !ch.length) return '';
    return '<div class="br-lad-note">' + ch.map(c => { const R = rk(c.rk), up = c.d >= 0;
      return '🪜 <b>' + esc(c.name) + '</b> ' + c.from + ' → <b>' + c.to + '</b> <span class="' + (up ? 'up' : 'dn') + '">(' + (up ? '+' : '') + c.d + ')</span> ' + R[1] + ' ' + R[2] +
        (c.rk0 < 0 ? ' <span class="br-new">· your first badge!</span>' : c.rk > c.rk0 ? ' <span class="br-new">· new badge!</span>' : ''); }).join('<br>') + '</div>';
  }

  // 💾 the waiting match: the device copy + a server copy (so it can go on on another device). The server keeps {cleared: at} after the end.
  const _save = BR.saveMatch, _load = BR.loadMatch, _clear = BR.clearMatch, mT = {};
  function syncMatch(k, v){ if(!CFG.game) return; clearTimeout(mT[k]); putSetting('BoardMatch_' + k, v); mT[k] = setTimeout(() => send('saveBoardMatch', [CFG.game, k, JSON.stringify(v)]), 500); }
  BR.saveMatch = function(k, obj){ const ok = _save(k, obj); if(ok) syncMatch(k, _load(k)); return ok; };
  BR.loadMatch = function(k){
    const loc = _load(k), srv = setting('BoardMatch_' + k), la = loc ? loc.savedAt || 0 : 0;
    if(srv && srv.cleared){ if(!loc || la <= srv.cleared){ if(loc) _clear(k); return null; } return loc; }
    if(srv && srv.savedAt && srv.savedAt > la && srv.players) return srv;   // a newer move from another device
    return loc;
  };
  BR.clearMatch = function(k){ _clear(k); syncMatch(k, {cleared: Date.now()}); };

  /* ---------- 👨‍👩‍👧 Family Cup (pure model: tests use it) ---------- */
  function rrPairs(n){   // circle method: every round each seat plays once (odd → one rests)
    const s = []; for(let i = 0; i < n; i++) s.push(i); if(n % 2) s.push(-1);
    const m = s.length, out = [];
    for(let r = 0; r < m - 1; r++){
      for(let i = 0; i < m / 2; i++){ const a = s[i], b = s[m - 1 - i]; if(a >= 0 && b >= 0) out.push([Math.min(a, b), Math.max(a, b)]); }
      s.splice(1, 0, s.pop());
    }
    return out;
  }
  const findGame = (c, a, b, rd) => c.games.find(x => (x.rd | 0) === rd && ((x.a === a && x.b === b) || (x.a === b && x.b === a))) || null;
  function koRounds(c){
    let alive = c.order.slice(), rd = 0; const rounds = [];
    while(alive.length > 1){
      const ms = [], nx = [];
      for(let i = 0; i < alive.length; i += 2){ const a = alive[i], b = alive[i + 1], gm = findGame(c, a, b, rd); ms.push({a, b, rd, gm}); nx.push(gm ? gm.w : null); }
      rounds.push(ms); if(nx.some(x => x == null)) return {rounds, champ: null};
      alive = nx; rd++;
    }
    return {rounds, champ: alive[0]};
  }
  function seatR(s){ return s.bot ? botR(s.blvl) : lad(s.name).r; }
  function cupNew(seats, by){
    seats = seats.slice(0, 8);
    const fmt = seats.length <= 4 ? 'rr' : 'ko';
    if(fmt === 'ko'){ let k = 1; while(seats.length < 8){ seats.push({name: CFG.botName + ' ' + CFG.botLevels[2][0] + (k > 1 ? k : ''), bot: true, blvl: 2}); k++; } }
    const c = {v: 1, id: 'c' + Date.now().toString(36), at: Date.now(), start: Date.now(), g: CFG.g, fmt, by: by || '', seats: seats.map(s => ({name: String(s.name).slice(0, 40), bot: !!s.bot, blvl: s.bot ? (s.blvl | 0) : undefined})), games: [], done: false, win: -1};
    if(fmt === 'ko'){ const seed = c.seats.map((s, i) => [i, seatR(s)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); c.order = [0, 7, 3, 4, 1, 6, 2, 5].map(k => seed[k]); }   // 1v8 · 4v5 · 2v7 · 3v6
    return c;
  }
  function cupNext(c){
    if(!c || c.done) return null;
    if(c.fmt === 'rr'){ const p = rrPairs(c.seats.length).find(([a, b]) => !findGame(c, a, b, 0)); return p ? {a: p[0], b: p[1], rd: 0} : null; }
    const K = koRounds(c); if(K.champ != null) return null;
    const m = K.rounds[K.rounds.length - 1].find(x => !x.gm); return m ? {a: m.a, b: m.b, rd: m.rd} : null;
  }
  function cupTable(c){
    const rows = c.seats.map((s, i) => ({seat: i, name: s.name, bot: s.bot, p: 0, w: 0, l: 0, d: 0, pts: 0, pf: 0, pa: 0}));
    c.games.forEach(g => { const A = rows[g.a], B = rows[g.b]; A.p++; B.p++; A.pf += g.sa; A.pa += g.sb; B.pf += g.sb; B.pa += g.sa;
      if(g.w === g.a){ A.w++; B.l++; } else if(g.w === g.b){ B.w++; A.l++; } else { A.d++; B.d++; } });
    rows.forEach(r => { r.pts = r.w + r.d / 2; r.spread = r.pf - r.pa; });
    return rows.sort((x, y) => y.pts - x.pts || y.spread - x.spread || y.pf - x.pf || x.seat - y.seat);
  }
  function cupAdd(c, a, b, sa, sb, sim){
    const nx = cupNext(c); if(!nx) return null;
    if(!((nx.a === a && nx.b === b) || (nx.a === b && nx.b === a))) return null;   // only the match that is next
    let w = sa > sb ? a : sb > sa ? b : -1, tb = 0;
    if(w < 0 && c.fmt === 'ko'){ w = Math.random() < 0.5 ? a : b; tb = 1; }   // 🎲 a knockout draw: one tile-draw decides
    const g = {a, b, sa: Math.round(sa), sb: Math.round(sb), w, rd: nx.rd, at: Date.now()}; if(sim) g.sim = 1; if(tb) g.tb = 1;
    c.games.push(g); c.at = Date.now();
    if(!cupNext(c)){ c.done = true; c.win = c.fmt === 'rr' ? cupTable(c)[0].seat : koRounds(c).champ; c.end = Date.now(); }
    return g;
  }
  function simScore(s){ return Math.round(240 + (s.blvl | 0) * 28 + Math.random() * 90); }
  function cupSim(c){   // 🤖 robot-vs-robot matches play on their own
    const out = []; let nx;
    while((nx = cupNext(c)) && c.seats[nx.a].bot && c.seats[nx.b].bot){ let sa = simScore(c.seats[nx.a]), sb = simScore(c.seats[nx.b]); if(sa === sb) sa++; out.push(cupAdd(c, nx.a, nx.b, sa, sb, true)); }
    return out;
  }
  // device + server copies of the cup
  function cupNow(){ const a = LS.get('sp_board_cup:' + CFG.g, null), b = setting('BoardCup_' + CFG.g); const c = !a ? b : !b ? a : (a.at || 0) >= (b.at || 0) ? a : b; return c && c.seats && !c.stopped ? c : null; }
  function cupPut(c){ c.at = Date.now(); LS.set('sp_board_cup:' + CFG.g, c); putSetting('BoardCup_' + CFG.g, c); send('saveBoardCup', [CFG.game, JSON.stringify(c)]);
    if(c.done && c.win >= 0){ const h = cupHist(); if(!h.some(x => x.id === c.id)){ h.unshift(histRow(c)); LS.set('sp_board_cups:' + CFG.g, h.slice(0, 12)); } } }
  const histRow = c => ({id: c.id, at: c.end || c.at, win: c.seats[c.win].name, bot: !!c.seats[c.win].bot, fmt: c.fmt, n: c.seats.length, people: c.seats.filter(s => !s.bot).map(s => s.name)});
  function cupHist(){ const a = LS.get('sp_board_cups:' + CFG.g, []) || [], b = setting('BoardCups_' + CFG.g) || [], seen = {}, out = [];
    a.concat(b).sort((x, y) => (y.at || 0) - (x.at || 0)).forEach(x => { if(x && !seen[x.id]){ seen[x.id] = 1; out.push(x); } }); return out.slice(0, 12); }
  function cupRecord(id, a, b, sa, sb){ const c = cupNow(); if(!c || c.id !== id) return null; const g = cupAdd(c, a, b, sa, sb); if(!g) return null; cupSim(c); cupPut(c); return {g, cup: c}; }

  /* ---------- 🪟 sheets ---------- */
  function sheet(cls){ const s = document.createElement('div'); s.className = 'br-sheet'; s.innerHTML = '<div class="br-card br-tour ' + (cls || '') + '"></div>'; document.body.appendChild(s); return s; }
  const avCv = (name, w, h) => CFG.drawAv ? '<canvas data-av="' + esc(name) + '" width="' + (w || 48) + '" height="' + (h || 56) + '"></canvas>' : '';
  function paintAv(root){ if(!CFG.drawAv) return; root.querySelectorAll('canvas[data-av]').forEach(cv => { try{ CFG.drawAv(cv, cv.dataset.av); }catch(e){} }); }
  const botLbl = l => CFG.botFace + ' ' + CFG.botName + ' ' + (CFG.botLevels[l] || ['?'])[0];
  const head = (icon, title) => '<div class="br-bh"><span style="font-size:1.5rem">' + icon + '</span><h2>' + esc(title) + '</h2><button class="br-x" type="button" title="Close">✕</button></div>';

  function ladderSheet(name){
    name = name || CFG.me();
    const s = sheet('br-ladder'), card = s.firstChild, L = lad(name), R = rk(rankOf(L.r)), nxt = TOUR.ranks[rankOf(L.r) + 1];
    const fam = (CFG.players() || []).map(n => ({n, L: lad(n)})).filter(x => x.L.n).sort((a, b) => b.L.r - a.L.r);
    card.innerHTML = head('🪜', 'My Ladder · ' + CFG.title) + '<div class="br-body">' +
      (L.n ? '<div class="br-me"><span class="br-bdg">' + R[1] + '</span><div><div class="br-rn">' + esc(name) + ' · ' + R[2] + '</div><div class="br-rt">' + L.r + '</div><small>' + L.n + ' game' + (L.n > 1 ? 's' : '') + ' · ' + L.w + ' won · ' + L.l + ' lost' + (L.d ? ' · ' + L.d + ' drawn' : '') + ' · best ' + L.peak + '</small></div></div>'
        : '<div class="br-me"><span class="br-bdg">🪜</span><div><div class="br-rn">' + esc(name) + '</div><small>Play one 📕 full-rules match to get your first badge. Everyone starts at 1000.</small></div></div>') +
      '<div class="br-track">' + TOUR.ranks.map((x, i) => '<span class="' + (L.n && i === rankOf(L.r) ? 'on' : L.n && i < rankOf(L.r) ? 'done' : '') + '"><b>' + x[1] + '</b>' + x[2] + '<br>' + (i ? x[0] : '') + '</span>').join('') + '</div>' +
      (L.n && nxt ? '<div class="br-note">' + (nxt[0] - L.r) + ' more to ' + nxt[1] + ' ' + nxt[2] + '</div>' : '') +
      (fam.length ? '<h3>👨‍👩‍👧 The family ladder</h3><div class="br-rows">' + fam.map((x, i) => '<div class="br-r' + (x.n === name ? ' me' : '') + '">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : (i + 1) + '.') + avCv(x.n, 52, 60) + '<span class="br-n">' + esc(x.n) + '</span><span>' + rk(rankOf(x.L.r))[1] + '</span><span class="br-v">' + x.L.r + '</span></div>').join('') + '</div>' : '') +
      (L.last.length ? '<h3>🕘 Last matches</h3><div class="br-rows">' + L.last.map(m => '<div class="br-r"><span class="br-n">' + (m.cup ? '🏆 ' : '') + 'vs ' + (m.bot >= 0 ? esc(botLbl(m.bot)) : esc(m.vs)) + '</span><span class="br-v">' + m.me + '–' + m.them + '</span><span class="br-v ' + (m.dr >= 0 ? 'up' : 'dn') + '">' + (m.dr >= 0 ? '+' : '') + m.dr + '</span></div>').join('') + '</div>' : '') +
      '<div class="br-note" style="font-size:0.8rem">Robots stay put: ' + TOUR.bots.map((r, i) => (CFG.botLevels[i] || [''])[0] + ' ' + r).join(' · ') + '</div>' +
      '</div><button class="br-go" type="button" data-sound="pop">OK</button>';
    paintAv(card);
    const close = () => s.remove(); card.querySelector('.br-x').onclick = close; card.querySelector('.br-go').onclick = close;
    return {close};
  }

  let PICK = null;   // the Cup being set up (seats picked so far)
  function cupSheet(){
    const s = sheet('br-cupsheet'), card = s.firstChild, close = () => s.remove();
    let c = cupNow(), sims = [], askStop = false;
    if(c && !c.done){ sims = cupSim(c); if(sims.length) cupPut(c); }
    const seatName = (cc, i) => { const x = cc.seats[i]; return x.bot ? CFG.botFace + ' ' + x.name : x.name; };
    const draw = () => {
      let h = head('🏆', CFG.cupName) + '<div class="br-body">';
      if(!c || (c.done && PICK)){
        // ---- set up a new Cup ----
        const me = CFG.me(), fam = CFG.players() || [];
        if(!PICK) PICK = {people: me ? [me] : [], bots: []};
        const n = PICK.people.length + PICK.bots.length, fmt = n <= 4 ? 'Everyone plays everyone once' : 'Knockout — robots fill the empty seats up to 8';
        h += '<div class="br-note">Pick 2–8 players. One match at a time on this device, over as many evenings as it takes.</div>' +
          '<h3>👨‍👩‍👧 Family</h3><div class="br-chips">' + fam.map(nm => '<button type="button" class="' + (PICK.people.indexOf(nm) >= 0 ? 'on' : '') + '" data-p="' + esc(nm) + '">' + avCv(nm, 48, 56) + esc(nm) + '</button>').join('') + '</div>' +
          '<h3>' + CFG.botFace + ' Robots <small style="font-weight:600">(tap = stronger · ✕ = out)</small></h3><div class="br-chips">' + PICK.bots.map((l, i) => '<button type="button" class="on" data-b="' + i + '">' + esc(botLbl(l)) + ' <span data-x="' + i + '">✕</span></button>').join('') +
          (n < 8 ? '<button type="button" class="add" data-add="1">＋ ' + CFG.botFace + ' ' + esc(CFG.botName) + '</button>' : '') + '</div>' +
          '<div class="br-note"><b>' + n + ' player' + (n === 1 ? '' : 's') + '</b>' + (n >= 2 ? ' · ' + fmt : '') + ' · standings: wins, then spread (points for − against)</div>' +
          '<button class="br-go" type="button" data-go="1"' + (n >= 2 && PICK.people.length ? '' : ' disabled') + '>🏆 Start the Cup</button>' +
          (c && c.done ? '<button class="br-soft" type="button" data-back="1">◀ Last Cup</button>' : '');
      } else if(c.done){
        // ---- the champion ----
        const W = c.seats[c.win];
        h += '<div class="br-champ"><span class="br-cup">🏆</span>' + (W.bot ? '<span style="font-size:2.4rem">' + CFG.botFace + '</span>' : avCv(W.name, 112, 128)) + '<b>' + esc(seatName(c, c.win)) + ' wins the Cup!</b><small>' + c.games.length + ' matches · ' + (c.fmt === 'rr' ? 'round robin' : 'knockout') + '</small></div>' +
          board(c) + '<button class="br-go" type="button" data-new="1">🏆 New Cup</button>';
      } else {
        // ---- a Cup in progress ----
        const nx = cupNext(c), total = c.fmt === 'rr' ? rrPairs(c.seats.length).length : 7, saved = CFG.saved ? CFG.saved() : null, cont = saved && saved.cup && saved.cup.id === c.id;
        h += '<div class="br-note">' + (c.fmt === 'rr' ? 'Round robin' : 'Knockout') + ' · match ' + Math.min(total, c.games.length + 1) + ' of ' + total + '</div>' +
          (sims.length ? '<div class="br-rows">' + sims.map(g => '<div class="br-r">🤖 <span class="br-n">' + esc(seatName(c, g.w)) + ' beat ' + esc(seatName(c, g.w === g.a ? g.b : g.a)) + '</span><span class="br-v">' + Math.max(g.sa, g.sb) + '–' + Math.min(g.sa, g.sb) + '</span></div>').join('') + '</div>' : '') +
          board(c, nx) +
          (cont ? '<button class="br-go" type="button" data-cont="1">⏩ Continue: ' + esc(seatName(c, saved.cup.a)) + ' vs ' + esc(seatName(c, saved.cup.b)) + '</button>' : nx ? '<button class="br-go" type="button" data-play="1">▶ Next: ' + esc(seatName(c, nx.a)) + ' vs ' + esc(seatName(c, nx.b)) + '</button>' : '') +
          (askStop ? '<div class="br-row"><button class="br-soft br-warn" type="button" data-stopyes="1">🏳 Yes, stop this Cup</button><button class="br-soft" type="button" data-stopno="1">Keep playing</button></div>'
            : '<button class="br-soft" type="button" data-stop="1">🏳 Stop this Cup</button>');
      }
      const hist = cupHist();
      if(hist.length) h += '<h3>📜 Past Cups</h3><div class="br-rows">' + hist.slice(0, 5).map(x => '<div class="br-r win">🏆<span class="br-n">' + esc((x.bot ? CFG.botFace + ' ' : '') + x.win) + '</span><small>' + x.n + ' players · ' + new Date(x.at).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'}) + '</small></div>').join('') + '</div>';
      card.innerHTML = h + '</div>';
      paintAv(card);
      if(c && c.done && c.win >= 0 && card.querySelector('.br-champ')){ const W = c.seats[c.win], av = card.querySelector('.br-champ canvas');   // 🏆 bg-5: the champion card is up → 🎬 / 📣 / 💥 hook (once per Cup id)
        if(av) av.classList.add('br-champ-av');
        if(SEEN_WIN !== c.id){ SEEN_WIN = c.id; try{ window.dispatchEvent(new CustomEvent('br:cupwin', {detail: {game: CFG.game, g: CFG.g, cup: CFG.cupName, id: c.id, name: W.name, bot: !!W.bot, n: c.seats.length, fmt: c.fmt, card: card.querySelector('.br-champ'), av: av || null}})); }catch(e){} } }
      card.querySelector('.br-x').onclick = close;
      card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const nm = b.dataset.p, i = PICK.people.indexOf(nm); if(i >= 0) PICK.people.splice(i, 1); else if(PICK.people.length + PICK.bots.length < 8) PICK.people.push(nm); draw(); });
      card.querySelectorAll('[data-b]').forEach(b => b.onclick = e => { const i = Number(b.dataset.b); if(e.target.dataset.x != null){ PICK.bots.splice(i, 1); } else PICK.bots[i] = (PICK.bots[i] + 1) % 6; draw(); });
      const on = (sel, fn) => { const b = card.querySelector(sel); if(b) b.onclick = fn; };
      on('[data-add]', () => { PICK.bots.push(3); draw(); });
      on('[data-go]', () => { const count = {}, seats = PICK.people.map(nm => ({name: nm})).concat(PICK.bots.map(l => { count[l] = (count[l] || 0) + 1; return {name: CFG.botName + ' ' + CFG.botLevels[l][0] + (count[l] > 1 ? count[l] : ''), bot: true, blvl: l}; }));
        c = cupNew(seats, CFG.me()); PICK = null; sims = cupSim(c); cupPut(c); draw(); });
      on('[data-back]', () => { PICK = null; draw(); });
      on('[data-new]', () => { PICK = {people: c.seats.filter(x => !x.bot).map(x => x.name), bots: c.seats.length <= 4 ? c.seats.filter(x => x.bot).map(x => x.blvl) : []}; draw(); });
      on('[data-stop]', () => { askStop = true; draw(); });
      on('[data-stopno]', () => { askStop = false; draw(); });
      on('[data-stopyes]', () => { c.done = true; c.win = -1; c.stopped = 1; cupPut(c); c = null; askStop = false; draw(); });
      on('[data-play]', () => { const nx = cupNext(c); if(!nx || !CFG.play) return; close(); CFG.play(c.seats[nx.a], c.seats[nx.b], {id: c.id, a: nx.a, b: nx.b}); });
      on('[data-cont]', () => { if(!CFG.resume) return; close(); CFG.resume(); });
    };
    draw();
    return {close, cup: () => c};
  }
  // the standings (round robin) or the bracket (knockout)
  function board(c, nx){
    const nm = i => { const x = c.seats[i]; return x.bot ? CFG.botFace + ' ' + x.name : x.name; };
    if(c.fmt === 'rr'){
      const t = cupTable(c);
      return '<div class="br-rows">' + t.map((r, i) => '<div class="br-r' + (c.done && r.seat === c.win ? ' win' : '') + '"><span>' + (i + 1) + '.</span>' + (r.bot ? '' : avCv(r.name, 52, 60)) + '<span class="br-n">' + esc(nm(r.seat)) + '</span><span class="br-v" title="wins">' + r.pts + ' W</span><span class="br-v ' + (r.spread >= 0 ? 'up' : 'dn') + '" title="spread">' + (r.spread >= 0 ? '+' : '') + r.spread + '</span></div>').join('') + '</div>';
    }
    const cols = [];
    let alive = c.order.slice();
    for(let rd = 0; rd < 3; rd++){
      const ms = []; const nxt = [];
      for(let i = 0; i < 8 >> rd; i += 2){
        const a = alive[i], b = alive[i + 1], gm = a != null && b != null ? findGame(c, a, b, rd) : null, isN = nx && nx.rd === rd && ((nx.a === a && nx.b === b) || (nx.a === b && nx.b === a));
        const row = (x, sc) => '<div class="' + (gm && gm.w === x ? 'w' : '') + '"><span>' + (x == null ? '…' : esc(nm(x))) + '</span><span>' + (gm ? sc : '') + '</span></div>';
        ms.push('<div class="br-m' + (isN ? ' next' : '') + '">' + row(a, gm ? (gm.a === a ? gm.sa : gm.sb) : '') + row(b, gm ? (gm.a === b ? gm.sa : gm.sb) : '') + '</div>');
        nxt.push(gm ? gm.w : null);
      }
      cols.push('<div class="br-col">' + ms.join('') + '</div>'); alive = nxt;
    }
    return '<div class="br-ko">' + cols.join('') + '</div>';
  }

  const T = {version: 'bg-5', TOUR, setup, report, note, lad, rankOf, ladderApply, ladder: ladderSheet, cup: cupSheet, cupNow, cupRecord, cupHist, flush,
    cupModel: {rrPairs, koRounds, cupNew, cupNext, cupAdd, cupTable, cupSim}};
  BR.tour = T; BR.version = 'bg-8';
})();

/* 🧮 bg-8 (🏆 Board Games chat, Aowu 2026-12-25 10:39 "what counting score need to run in every count"): a play is counted one step at a time, both games.
   Old runner: only the main line ran, ×2 / ×3 WORD never touched the number, crossing words and the all-tiles bonus were skipped and the total just jumped.
   Order = the real rule: each tile's points → its ×2 / ×3 LETTER square → the ×2 / ×3 WORD squares at the end of that word → every crossing word the same way
   → the all-tiles bonus → the total → the total is paid into the player's score in the bar.
   BR.countPlan(j, {last, prem, cells}) → {lines: [{cells, steps: [{k: 'tile'|'letter'|'word', q, i, pr, x, v, sum}], sum}], bonus, total} — pure, tests/boardcount.test.mjs
   BR.countRun(P, j) → Promise — plays it on the game page (uses the page's own G, board cells, avatar and sounds). G.pot = points still to be paid into P's shown score. */
(function(){
  const BR = window.BoardRules; if(!BR || BR.countPlan) return;
  const LX = {'2t': 2, '3t': 3}, WX = {'2e': 2, star: 2, '3e': 3};
  function countPlan(j, g){
    const isNew = i => g.last.indexOf(i) >= 0; let all = 0;
    const lines = j.lines.map(l => {
      const steps = []; let sum = 0;
      l.cells.forEach((i, q) => {
        const v = g.cells[i] ? g.cells[i].pts : 0, pr = isNew(i) ? g.prem[i] || '' : '', x = LX[pr];
        sum += v; steps.push({k: 'tile', q, i, pr, v, sum});
        if(x){ sum += v * (x - 1); steps.push({k: 'letter', q, i, pr, x, v: v * x, sum}); }
      });
      l.cells.forEach((i, q) => { const pr = isNew(i) ? g.prem[i] || '' : '', x = WX[pr]; if(x){ sum *= x; steps.push({k: 'word', q, i, pr, x, sum}); } });
      all += sum; return {cells: l.cells, steps, sum};
    });
    return {lines, bonus: j.score - all, total: j.score};
  }
  function countRun(P, j){
    const g = G, L = fxLayer(), cv = $('runcv'), dpr = Math.min(2, window.devicePixelRatio || 1), W = L.offsetWidth, H = L.offsetHeight, ctx = cv.getContext('2d');
    const plan = countPlan(j, g), many = plan.lines.length > 3, cs = cellXY(plan.lines[0].cells[0])[2], k = cs * 1.5 / 95;
    const PT = Math.round(cs * 2.6), PS = Math.round(cs * 2);   // r32: room above + beside the board for the head, the jump and the ×2/×3 lift
    cv.width = (W + PS * 2) * dpr; cv.height = (H + PT) * dpr; cv.style.width = (W + PS * 2) + 'px'; cv.style.height = (H + PT) + 'px'; cv.style.left = -PS + 'px'; cv.style.top = -PT + 'px';
    const bub = document.createElement('div'); bub.className = 'runbub'; bub.style.opacity = '0'; L.appendChild(bub);
    const skip = document.createElement('button'); skip.className = 'skipbtn'; skip.textContent = '⏩ Skip'; skip.onclick = e => { e.stopPropagation(); g.skipRun = true; }; L.appendChild(skip);
    // the walk: parts = moves + holds with their start time · ev = what is counted, and when
    const parts = [], ev = []; let t = 0, at = null;
    const part = o => { o.t = t; parts.push(o); t += o.d; return o; };
    plan.lines.forEach((l, n) => {
      const pts = l.cells.map(cellXY), across = l.cells.length < 2 || l.cells[1] - l.cells[0] === 1, SEG = !n ? 260 : many ? 170 : 210;
      const back = [pts[0][0] - (across ? cs * 1.4 : 0), pts[0][1] - (across ? 0 : cs * 1.4)];
      if(at) part({a: at, b: back, d: 300, hop: 0.9});   // over to the crossing word
      at = back; ev.push({t, k: 'start', n});
      l.steps.forEach(s => {
        if(s.k === 'tile'){ part({a: at, b: pts[s.q], d: SEG, hop: s.pr ? 0.7 : 0.18}); at = pts[s.q]; ev.push({t, n, s}); return; }
        const d = (s.x === 3 ? 950 : 700) * (n ? 0.75 : 1); ev.push({t: t + d * 0.78, n, s}); part({a: at, b: at, d, lift: s.pr});
      });
      part({a: at, b: at, d: plan.lines.length > 1 || plan.bonus ? 260 : 120}); ev.push({t, k: 'line', n});
    });
    if(plan.bonus){ ev.push({t: t + 80, k: 'bonus'}); part({a: at, b: at, d: 700}); }
    const total = t, PAY = 650, END = 1000; ev.push({t: total, k: 'total'});
    // the slip in the hint line: letters + points as they are counted, the turn's sum on the right
    const msg = $('msg'), was = {h: '', c: ''}; let turn = 0, open = false, evAt = 0, paid = -1;
    const chips = (n, s) => {   // the word's sum so far, up to step s
      const l = plan.lines[n], end = l.steps.indexOf(s), out = [], waits = l.steps.filter(x => x.k === 'word');
      l.steps.slice(0, end + 1).forEach((x, z) => { const now = z === end ? ' bc-now' : '';
        if(x.k === 'tile') out.push('<span class="bc-t' + now + '">' + UI.esc(g.cells[x.i].as) + '<b>' + x.v + '</b></span>');
        else out.push('<span class="bc-x' + now + '" style="--pc:' + premCol(x.pr) + '">×' + x.x + '</span>' + (x.k === 'word' ? '<span class="bc-n">= ' + x.sum + '</span>' : ''));
        if(x.k !== 'word' && (!l.steps[z + 1] || l.steps[z + 1].k === 'word') && l.cells.length > 1) out.push('<span class="bc-n">= ' + x.sum + '</span>'); });
      if(s.k !== 'word') waits.filter(w => l.steps.some((x, z) => z <= end && x.i === w.i)).forEach(w => out.push('<span class="bc-x wait" style="--pc:' + premCol(w.pr) + '">×' + w.x + '</span>'));
      return out.join('');
    };
    const paint = (html, sum) => { if(!open){ open = true; was.h = msg.innerHTML; was.c = msg.className; } msg.className = 'msg br-count'; msg.innerHTML = '<span class="bc-l">' + html + '</span><span class="bc-sum">' + sum + '</span>'; msg.__slip = msg.innerHTML; };
    const bubble = (tag, sum) => { bub.innerHTML = (tag ? '<span class="bc-s">' + tag + '</span>' : '') + sum; bub.style.opacity = '1'; };
    const pop = (i, big) => { const c = cellEl(i), el = c && c.querySelector('.tile'); if(el){ el.classList.remove('hit', 'hit2'); void el.offsetWidth; el.classList.add(big ? 'hit2' : 'hit'); } };
    const pay = q => { const left = Math.round(j.score * (1 - Math.ceil(q * 8) / 8)); if(left === paid) return; paid = left; g.pot = left; updateScores(); };
    function fire(e, quiet){
      const s = e.s;
      if(e.k === 'start'){ if(!e.n && !quiet) paint('<span>🧮</span>', 0); }
      else if(e.k === 'line') turn += plan.lines[e.n].sum;
      else if(e.k === 'bonus'){ turn += plan.bonus; if(quiet) return; paint('<span class="bc-now">🌟 All ' + g.last.length + ' tiles</span><span class="bc-n">+' + plan.bonus + '</span>', turn); bubble('🌟 +' + plan.bonus, turn); g.last.forEach(i => pop(i, true)); snd('ui.unlock', 'unlock', {v: .7}); }
      else if(e.k === 'total'){ bub.classList.add('big'); bub.textContent = (j.bingo ? '🌟 ' : '') + '+' + j.score;
        const sums = plan.lines.map(l => l.sum).concat(plan.bonus ? [plan.bonus] : []); paint((sums.length > 1 ? '<span>' + sums.join(' + ') + ' =</span>' : '') + '<span class="bc-n bc-now">+' + j.score + '</span>', UI.esc(P.bot ? BOT_NAME : P.name)); fxSnd('total'); }
      else if(s && !quiet){
        paint(chips(e.n, s), turn + s.sum); bubble(s.k === 'tile' ? '+' + s.v : '×' + s.x, s.sum);
        if(s.k === 'tile'){ pop(s.i, !!s.pr); fxSnd('step', s.q); } else premBoom(L, s.k === 'word' ? plan.lines[e.n].cells[plan.lines[e.n].cells.length - 1] : s.i, s.pr, cs, false);
      }
    }
    const a = {name: P.name, av: P.bot ? null : myAvatar(P.name), dir: 1, walkT: 0, jumpH: 0}, t0 = performance.now(); let off = 0;
    buddyAway(P, true); g.skipRun = false; fxSnd('go');
    return new Promise(done => {
      const finish = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); bub.remove(); skip.remove(); buddyAway(P, false);
        g.pot = 0; if(G === g){ updateScores(); if(open && msg.innerHTML === msg.__slip){ msg.innerHTML = was.h; msg.className = was.c; } } done(); };
      function frame(now){
        if(G !== g || g.over){ finish(); return; }
        let t = Math.max(0, now - t0 + off); if(g.skipRun && t < total){ off += total - t; t = total; }
        while(evAt < ev.length && ev[evAt].t <= t){ fire(ev[evAt], g.skipRun); evAt++; }
        if(t >= total) pay(Math.min(1, (t - total) / PAY));
        if(t >= total + (g.skipRun ? PAY : END)){ finish(); return; }
        let z = 0; while(z < parts.length - 1 && t >= parts[z + 1].t) z++;
        const p = parts[z], f = Math.min(1, (t - p.t) / p.d), x = p.a[0] + (p.b[0] - p.a[0]) * f, y = p.a[1] + (p.b[1] - p.a[1]) * f, fin = t >= total;
        const q = p.lift && !fin ? f : -1, jump = p.hop && !fin ? Math.sin(f * Math.PI) * cs * p.hop : 0, feet = y + cs * 0.42 - jump;
        ctx.setTransform(dpr, 0, 0, dpr, PS * dpr, PT * dpr); ctx.clearRect(-PS, -PT, W + PS * 2, H + PT);
        if(P.bot) emo(ctx, THEMES[g.theme].bot, x, feet - cs * 1.2 * 0.38 - (fin ? Math.abs(Math.sin(t / 90)) * cs * 0.3 : 0), cs * 1.2);   // cached emoji (AvatarKit emo)
        else { a.walkT = p.hop && !fin ? t / 1000 : 0; a.jumpH = jump > cs * 0.3 ? jump : 0; if(p.a[0] !== p.b[0]) a.dir = p.b[0] < p.a[0] ? -1 : 1;
          a.gest = fin ? {g: gestureByKey('cheer'), t: (t - total) / 1000} : q >= 0 ? {g: EFFORT, t: q * EFFORT.d} : null;
          try{ drawAvatar(ctx, a, x + (q >= 0 && q < 0.78 ? Math.sin(now / 22) * cs * 0.03 : 0), feet, k, {t: now / 1000}); }catch(e){} }
        if(q >= 0 && q < 0.8) drawLift(ctx, x, feet, cs, q, p.lift, now, P.bot);
        bub.style.transform = 'translate(' + x + 'px,' + (feet - cs * (q >= 0 && q < 0.8 ? 2.6 : 1.75)) + 'px) translate(-50%,-100%)';
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }
  BR.countPlan = countPlan; BR.countRun = countRun;
})();
