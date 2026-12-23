
UISound.need && UISound.need(['metal', 'card']);
GameParts.css('Crackaword_more', "/* 🗝️ cw-r3b Double Vault: two boards side by side · key halves (left = board 1 · right = board 2) · 👥 Set a Code hidden row */\n.cw-board.dbl{flex-direction:row;align-items:center;justify-content:center;gap:calc(var(--cw-tile,40px) * .45);}\n.cw-board.dbl .cw-sub{position:relative;display:flex;flex-direction:column;gap:var(--cw-gap,5px);}\n.cw-board.dbl .cw-sub.solved .cw-row:not(.done){opacity:.25;}\n.cw-board.dbl .cw-sub-ok{position:absolute;right:-6px;top:-10px;font-size:calc(var(--cw-tile,40px) * .55);filter:drop-shadow(0 2px 2px rgba(0,0,0,.5));pointer-events:none;}\n.cw-key.dk{overflow:hidden;}\n.cw-key.dk .dk-h{position:absolute;top:0;bottom:0;width:50%;pointer-events:none;}\n.cw-key.dk .dk-h.l{left:0;} .cw-key.dk .dk-h.r{right:0;}\n.cw-key.dk .dk-h.g{background:var(--cw-g);} .cw-key.dk .dk-h.y{background:var(--cw-y);} .cw-key.dk .dk-h.b{background:var(--cw-b);} .cw-key.dk .dk-h.n{background:transparent;}\n.cw-key.dk .dk-c,.cw-key.dk img{position:relative;z-index:1;}\n.cw-key.dk.sk img{position:absolute;}\n.cw-row.cw-code .cw-tile.hid{color:#FFD86A;font-size:calc(var(--cw-tile,40px) * .5);}\n.cw-code-note{margin-top:6px;font:600 clamp(11px,1.8vh,14px) Nunito,sans-serif;color:#E9ECF8;opacity:.9;text-align:center;}\n");
/* 🗝️👥 Crackaword more modes (cw-r3b, 2026-12-04, 🔐 Crackaword chat) — 📏 born split: a GameParts part (Crackaword_more), loaded only for these modes.
   🗝️ Double Vault (⚡ Hard and up): TWO secret words, ONE keypad — every guess goes on both boards (a cracked board stops taking rows); tries = the level's + 1.
      Both doors must open. Keys show two halves (left = board 1 · right = board 2). The hard rule checks board 1 only.
   👥 Set a Code (one device): Player 1 types a secret word on the keypad (the tiles show ● only — it must be a real word), locks it, passes the device;
      Player 2 cracks it with the level's rules.
     CWMore.dblStart(G, ansB) · .guess(G) · .flipTick(G) · .render(G) · .keys(G) · .afterRow(G, row) · .timeout(G) · .won(G) · .hud(G) · .finish(G) · .words(card, G)
     CWMore.codeStart(G) · .codeKey(G, ch) · .codeRender(G)  — they use the page's own G / CWE / tileHtml / scStart / crackIt / lostIt … */
window.CWMore = (() => {
  // ───────── 🗝️ Double Vault ─────────
  function dblStart(G, ansB){
    G.dbl = {B: CWE.round({answer: ansB.w, tries: G.R.tries, hard: false, info: ansB}), shownB: {}, greensB: {}, sub: 0, rowA: [], rowB: []};   // rowA/rowB[sub] = that board's row index (or -1)
    if(typeof WordPool !== 'undefined') WordPool.prefetch([ansB.w]);
  }
  const boards = G => [G.R, G.dbl.B];
  const pairOver = G => { const D = G.dbl; return (D.aWon || D.aOut) && (D.B.won || D.B.over); };
  function guess(G){
    const D = G.dbl, A = G.R, B = D.B, w = G.typed;
    if(D.aWon) A.over = false;   // (the page keeps A.over = "the pair is done"; a cracked A stays won)
    const first = !D.aWon ? A : B;
    const r = CWE.guess(first, w);
    if(D.aWon) A.over = pairOver(G);
    if(!r.ok){ UISound.play('error'); shakeRow(); window.CW_LOG.push({t: G.t, ev: 'refused', why: r.why}); showMsg(r.why === 'unknown' ? '🔒 Lockjaw doesn\'t know “' + UI.esc(r.word) + '” — try a real word (no try lost)' : UI.esc(r.msg)); return; }
    const bLen = first === B ? B.guesses.length - 1 : B.guesses.length; if(first === A && !B.won) CWE.guess(B, w);
    const sub = D.sub++; D.rowA[sub] = first === A ? A.guesses.length - 1 : -1; D.rowB[sub] = B.guesses.length > bLen ? B.guesses.length - 1 : -1;
    if(first === A && A.won) D.aWon = true; if(first === A && A.over && !A.won) D.aOut = true;
    if(typeof WordPool !== 'undefined') WordPool.prefetch([r.word || w]);
    A.over = pairOver(G);
    G.busy = true; G.typed = ''; showMsg(''); render(G);
    G.dialTo += Math.PI * (0.55 + Math.random() * 0.5) * (sub % 2 ? -1 : 1);
    scStart(G.me, 'dial', G.t + 0.25, () => { G.flipRow = {row: sub, at: G.t}; window.CW_LOG.push({t: G.t, ev: 'flip', row: sub}); });
    for(let k = 0; k < 4; k++) snd('ui.tick', k ? '' : 'tap', {v: .7, rate: .8, delay: k * .12});
  }
  function flipTick(G){
    if(!G.flipRow) return; const D = G.dbl, {row, at} = G.flipRow, A = G.R, B = D.B, len = A.len, n = Math.min(len, 1 + Math.floor((G.t - at) / 0.12));
    const ra = D.rowA[row], rb = D.rowB[row];
    if(n > (D.flipN || 0)){
      for(let i = D.flipN || 0; i < n; i++){
        if(ra >= 0){ const m = A.guesses[ra].marks[i]; if(m === 'g' && !G.greens[i]){ G.greens[i] = 1; kk('hop'); } if(!(G.tum[i] && G.tum[i].k === 'g')) G.tum[i] = {k: m, at: G.t}; G.flash = {t: G.t, k: m}; }
        if(rb >= 0){ const m = B.guesses[rb].marks[i]; if(m === 'g' && !D.greensB[i]){ D.greensB[i] = 1; kk('hop'); } }
        const best = [ra >= 0 ? A.guesses[ra].marks[i] : 'b', rb >= 0 ? B.guesses[rb].marks[i] : 'b']; markSnd(best.includes('g') ? 'g' : best.includes('y') ? 'y' : 'b');
      }
      if(ra >= 0) G.shown[ra] = n; if(rb >= 0) D.shownB[rb] = n; D.flipN = n; render(G);
    }
    if(n >= len && G.t - at >= len * 0.12 + 0.15){ G.flipRow = null; D.flipN = 0; afterRow(G, row); }
  }
  function afterRow(G, row){
    const D = G.dbl, A = G.R, B = D.B; G.busy = false; G.clock = G.L.timer || 0;
    const aNow = D.rowA[row] >= 0 && A.won && A.guesses.length - 1 === D.rowA[row], bNow = D.rowB[row] >= 0 && B.won && B.guesses.length - 1 === D.rowB[row];
    if(aNow || bNow){ G.flash = {t: G.t, k: 'g'}; coins(16); if(!(D.aWon && B.won)){ snd('metal.big', 'success', {v: .8}); snd('coins.get', '', {v: .7, delay: .4}); } say((aNow && bNow ? 'Both doors!' : aNow ? 'Door 1 open!' : 'Door 2 open!'), 'big'); if(!(D.aWon && B.won)) lj('gulp'); }
    if(D.aWon && B.won){ A.won = true; A.over = true; crackIt(); return; }
    if(A.over){ A.won = false; lostIt(); return; }
    const left = A.tries - D.sub;
    showMsg('🗝️ ' + (D.aWon ? '🔓' : '🔒') + ' Door 1 · ' + (B.won ? '🔓' : '🔒') + ' Door 2 · ' + left + ' tr' + (left === 1 ? 'y' : 'ies') + ' left');
    if(left === 1){ lj('gulp'); say('Last try…', 'big'); }
    render(G);
  }
  function timeout(G){   // 💀 Hardcore clock ran out: a try is gone on every open board
    const D = G.dbl, A = G.R, B = D.B, blank = () => ({w: ' '.repeat(A.len), marks: new Array(A.len).fill('b'), timeout: true}), sub = D.sub++;
    if(!D.aWon){ A.guesses.push(blank()); G.shown[A.guesses.length - 1] = A.len; if(A.guesses.length >= A.tries) D.aOut = true; D.rowA[sub] = A.guesses.length - 1; } else D.rowA[sub] = -1;
    if(!B.won){ B.guesses.push(blank()); D.shownB[B.guesses.length - 1] = A.len; if(B.guesses.length >= B.tries) B.over = true; D.rowB[sub] = B.guesses.length - 1; } else D.rowB[sub] = -1;
    A.over = pairOver(G); G.typed = ''; G.clock = G.L.timer; UISound.play('error'); showMsg('⏱ Time ran out — that try is gone'); shakeRow();
    if(A.over){ A.won = false; lostIt(); return true; } render(G); return true;
  }
  const won = G => !!(G.dbl.aWon && G.dbl.B.won);
  function rowsHtml(G, R, shown, solved, open, i0){
    let h = '<div class="cw-sub' + (solved ? ' solved' : '') + '" data-b="' + i0 + '">';
    for(let r = 0; r < R.tries; r++){
      const gs = R.guesses[r], now = open && r === R.guesses.length, done = gs && !gs.timeout && (shown[r] || 0) >= R.len;
      h += '<div class="cw-row' + (now ? ' now' : '') + (done ? ' done' : '') + '" data-r="' + r + '"' + (done ? ' data-w="' + gs.w + '"' : '') + '>';
      for(let i = 0; i < R.len; i++){
        if(gs){ const s = shown[r] || 0; h += i < s ? tileHtml(gs.w[i], gs.marks[i], gs.timeout ? 'timeout' : '') : tileHtml(gs.w[i], '', 'typed'); }
        else if(now){ const ch = G.typed[i] || ''; h += ch ? tileHtml(ch, '', 'typed') : tileHtml('', '', ''); }
        else h += tileHtml('', '', '');
      }
      h += '</div>';
    }
    return h + (solved ? '<div class="cw-sub-ok">🔓</div>' : '') + '</div>';
  }
  function render(G){
    const D = G.dbl, A = G.R, B = D.B, box = document.getElementById('cw-board'), busy = !!G.flipRow || G.busy;
    box.classList.add('dbl');
    box.innerHTML = rowsHtml(G, A, G.shown, D.aWon, !D.aWon && !A.over && !busy, 0) + rowsHtml(G, B, D.shownB, B.won, !B.won && !A.over && !busy, 1);
    keys(G); tools();
  }
  // keys: two halves — left = board 1's best colour, right = board 2's (only rows already flipped)
  function keys(G){
    const D = G.dbl, A = G.R, B = D.B, part = (R, shown) => CWE.keys({guesses: R.guesses.filter((x, r) => !x.timeout && (shown[r] || 0) >= R.len), reveals: [], free: [], answer: R.answer});
    const ka = part(A, G.shown), kb = part(B, D.shownB), sk = SK();
    document.querySelectorAll('.cw-key').forEach(b => { const ch = b.dataset.k; if(ch.length !== 1 || !/[A-Z]/.test(ch)) return; const a = D.aWon ? '' : ka[ch] || '', c = B.won ? '' : kb[ch] || '';
      const cls = 'cw-key dk' + (sk ? ' sk' : '') + (a && a === c ? ' ' + a : ''), halves = a !== c ? '<i class="dk-h l ' + (a || 'n') + '"></i><i class="dk-h r ' + (c || 'n') + '"></i>' : '';
      const html = halves + (sk ? '<img alt="' + ch + '" draggable="false" src="' + skUrl(ch) + '">' : '<span class="dk-c">' + ch + '</span>');
      if(b.className !== cls) b.className = cls; if(b.dataset.h !== html){ b.dataset.h = html; b.innerHTML = html; } });
  }
  function hud(G){
    const D = G.dbl, A = G.R;
    BAR.score((A.won || D.aWon ? scoreOf(A) : 0) + (D.B.won ? scoreOf(D.B) : 0));
    BAR.count('tries', '🔐', (A.tries - D.sub) + '/' + A.tries, 'Tries left');
    BAR.count('greens', '🟩', (D.aWon ? '🔓' : Object.keys(G.greens).length + '/' + A.len) + ' · ' + (D.B.won ? '🔓' : Object.keys(D.greensB).length + '/' + A.len), 'Spots found on both boards');
  }
  // a board's points = the normal score with the tries it used (both doors → ×1.5 the sum)
  function scoreOf(R){ const w = R.won; R.won = true; const s = CWE.score(R, G.lvl, G.L.mult) || 0; R.won = w; return s; }
  function finish(G){
    const D = G.dbl, A = G.R, B = D.B, both = won(G), a = D.aWon ? scoreOf(A) : 0, b = B.won ? scoreOf(B) : 0;
    const score = both ? Math.round((a + b) * 1.5) : a + b, used = D.sub, stars = !both ? 0 : used <= Math.ceil(A.tries / 2) ? 3 : A.tries - used >= 2 ? 2 : 1;
    return {both, score, stars, used, words: [{w: A.answer, won: !!D.aWon, info: A.info || {}}, {w: B.answer, won: !!B.won, info: B.info || {}}],
      title: both ? '🗝️ Both doors open!' : D.aWon || B.won ? 'One door open — so close!' : 'Lockjaw kept both vaults!'};
  }
  function words(card, G, list, head){
    const top = card.querySelector('.gf-r-top'); if(!top) return; const old = card.querySelector('.cw-chase'); if(old) old.remove();
    const box = document.createElement('div'); box.className = 'cw-chase'; box.id = 'cw-dbl';
    box.innerHTML = '<div class="cc-h">' + head + '</div><div class="cc-list">' + list.map((x, i) => { const wp = (typeof WordPool !== 'undefined' && WordPool.peek(x.w)) || {}, m = wp.m || x.info.m || '';
      return '<button type="button" class="cc-w' + (x.won ? '' : ' lost') + '" data-i="' + i + '" data-sound="pop"><span class="n">' + (x.won ? '🔓' : '🔒') + ' ' + (i + 1) + '</span><span class="p">' + UI.esc(x.info.p || wp.e || '🔐') + '</span><b>' + UI.esc(x.w) + '</b><span class="m">' + UI.esc(m) + '</span></button>'; }).join('') + '</div>';
    top.after(box); const ws = list.map(x => x.w);
    box.querySelectorAll('.cc-w').forEach(b => { b.onclick = () => WordPool.card(ws, Number(b.dataset.i), Object.assign(dictOpts('double'), {onOpen: null, onClose: null})); });
  }

  // ───────── 👥 Set a Code ─────────
  function codeStart(G){
    G.code = {typed: ''}; G.busy = false; lj('gulp'); kk('whisper');
    showMsg('👤 <b>Player 1</b>: type a secret ' + G.R.len + '-letter word, then ⏎ — Player 2, look away! 🙈'); codeRender(G);
    if(UI.banner) UI.banner('Player 2, look away! 🙈', {icon: '👥'});
  }
  function codeRender(G){
    const box = document.getElementById('cw-board'), n = G.R.len; let h = '<div class="cw-row now cw-code">';
    for(let i = 0; i < n; i++) h += '<div class="cw-tile' + (G.code.typed[i] ? ' hid' : '') + '">' + (G.code.typed[i] ? '●' : '') + '</div>';
    box.innerHTML = h + '</div><div class="cw-code-note">🙈 The word stays hidden · it must be a real word</div>';
    tools();   // (the keys stay clean: begin() painted them for a round with no guesses)
  }
  function codeKey(G, ch){
    const C = G.code, n = G.R.len;
    if(ch === '⌫'){ C.typed = C.typed.slice(0, -1); UISound.play('tap'); codeRender(G); return; }
    if(ch !== '⏎'){ if(C.typed.length >= n){ UISound.play('error'); return; } C.typed += ch; snd('latch', 'tap', {v: .4, rate: 1.2}); codeRender(G); return; }
    if(C.typed.length < n){ UISound.play('error'); shakeRow(); showMsg('👤 ' + n + ' letters please'); return; }
    if(!CWE.isWord(n, C.typed)){ UISound.play('error'); shakeRow(); showMsg('🔒 Lockjaw doesn\'t know that word — pick a real ' + n + '-letter word'); window.CW_LOG.push({ev: 'code-refused'}); return; }
    const w = C.typed; G.busy = true; setPaused(true, 'code'); UISound.play('success');
    UI.confirm({icon: '🙈', title: 'Code locked!', body: 'Pass the device to Player 2. Ready to crack it?', okText: '▶ Ready!', cancelText: '✏️ Change it'}).then(ok => {
      if(!G || !G.code) return; setPaused(false, 'code'); G.busy = false;
      if(!ok){ C.typed = ''; codeRender(G); return; }
      const info = CWE.info(n, w) || {w};
      G.R = CWE.round({answer: w, tries: G.L.tries, hard: !!G.L.hard, always: !!G.L.always, info}); G.code = null;
      G.pic = G.picAllowed && G.L.pic === 'start' && !!info.p; G.picT = G.t; G.picFx = false;
      if(typeof WordPool !== 'undefined') WordPool.prefetch([w]);
      lj('laugh'); kk('idle'); UISound.play('tap'); window.CW_LOG.push({t: G.t, ev: 'code-locked'});
      showMsg('👥 <b>Player 2</b>: crack the secret word!'); if(UI.banner) UI.banner('Player 2: crack the code!', {icon: '🔐'});
      renderBoard();
    });
  }
  return {dblStart, guess, flipTick, render, keys, afterRow, timeout, won, hud, finish, words, codeStart, codeKey, codeRender, version: 'cw-r3b'};
})();
GameParts.loaded('Crackaword_more', 'cw-r3b');
