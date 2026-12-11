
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
