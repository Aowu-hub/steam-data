
/* ================= 📚 WORD POOL (wp-1) =================
   WordPool.get(w, cb)        → cb(entry) — may call twice: first {w, wait: true} while a file / the dictionary loads, then the answer.
                                entry = {w, m meaning, x example, e emoji, s 'SYL·LA·BLES', k true = kid words / false = 🧑 grown-up words,
                                         a age band 1–5 (1 ≤ 5 y · 2 = 6–7 · 3 = 8–9 · 4 = 10–11 · 5 = 12+ · 0 unknown), base 'CAT' (for CATS),
                                         src 'fix' (a grown-up's fix in the sheet — wins) | 'pool' | 'dict' (online dictionary, grown-up words) | 'none'}
                                order: grown-up fix (Word Meanings tab / Words to rewrite tab) → pool → server getWordMeaning (dictionary, saved once)
   WordPool.peek(w)           → the same entry at once when its file is already here (else null) — never calls the server
   WordPool.prefetch(words)   → Promise: loads the files those words need (call it when a round starts, so the card opens at once)
   WordPool.card(words, at, opt) → the 📖 meaning card: picture · word in tiles · SYL·LA·BLES · meaning (+ 🧑 grown-up words tag) · example · 🔊 · ‹ n / N ›
                                opt = {game, from, pic: w => emoji (the game's own picture), speak: (text, rate) => …, onOpen, onClose, back: () => … (✕ goes back, e.g. to the book)}
   WordPool.book(sections, opt) → the 📖 word book: sections = [{title, words, bonus}] → chips → a chip = its card (‹ › through every word of the book)
   WordPool.journal(name, words, game) → the shared 📖 word journal (Settings Words_<Name>, Collection cards) with kid meanings + pictures + which game
   WordPool.close() · WordPool.isOpen() · WordPool.log (what opened, for tests) · WordPool.version
   🧠 WORDS SEEN (wp-5) — per PLAYER, Settings Seen_<Name> (newest 3 000 words, every device). Seen = found / solved (every journal() save, on the server)
      or opened on the 📖 card (opt.player, else the last player the kit heard of, else the page's CURRENT_PLAYER).
   WordPool.fresh(player, words, n) → Promise: words the player hasn't met first (keeps your order), then the ones met longest ago; n = how many
   WordPool.markSeen(player, words) · WordPool.seen(player) → Promise<Map word → first day> (one server read per page, lazy) · WordPool.isSeen(w, player)
   WordPool.flushSeen() (also by itself 6 s after the last mark + when the page hides) · WordPool.seenStats(player, settings) → {count, week} (🎴 Collection: 🆕 N new words this week)
   📝 A word a kid opens that has only 🧑 grown-up words (or none) → server noteWordsToRewrite → sheet tab "Words to rewrite" + Drive "Words to rewrite.md"
      → the 🏭 WordMaker owner writes kid meanings (lists/kid_meanings.tsv) → next pool build = every game has them. A kid meaning typed in that tab wins at once. */
(function(){
  if(window.WordPool) return;
  const FILES = {"A":[["WordPool_a",""]],"B":[["WordPool_b",""]],"C":[["WordPool_c",""],["WordPool_c2","COUNTENANCES"]],"D":[["WordPool_d",""]],"E":[["WordPool_e",""]],"F":[["WordPool_f",""]],"G":[["WordPool_g",""]],"H":[["WordPool_h",""]],"I":[["WordPool_i",""]],"J":[["WordPool_j",""]],"K":[["WordPool_k",""]],"L":[["WordPool_l",""]],"M":[["WordPool_m",""]],"N":[["WordPool_n",""]],"O":[["WordPool_o",""]],"P":[["WordPool_p",""],["WordPool_p2","PURSUIT"]],"Q":[["WordPool_q",""]],"R":[["WordPool_r",""]],"S":[["WordPool_s",""],["WordPool_s2","STOOL"]],"T":[["WordPool_t",""]],"U":[["WordPool_u",""]],"V":[["WordPool_v",""]],"W":[["WordPool_w",""]],"X":[["WordPool_x",""]],"Y":[["WordPool_y",""]],"Z":[["WordPool_z",""]]};   // 📚 POOL FILES — written by Test Harness/wordpool/wordpool.py, never by hand
  const MAP = {}, SRC = {}, WAIT = {}, MEMO = {}, DICT = {};
  let FIX = null, fixAsked = false;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const run = () => (window.google && google.script && google.script.run) ? google.script.run : null;
  const up = w => String(w || '').toUpperCase().replace(/[^A-Z]/g, '');
  function fileOf(w){ const L = FILES[w[0]]; if(!L) return ''; let f = L[0][0]; for(const [n, first] of L) if(first && w >= first) f = n; return f; }
  function loaded(name){ const raw = (window.WP_DATA || {})[name]; if(raw == null) return; const m = new Map();
    raw.split('\n').forEach(line => { const i = line.indexOf('|'); m.set(i < 0 ? line : line.slice(0, i), line); });
    MAP[name] = m; try{ delete window.WP_DATA[name]; }catch(e){}
    const wt = WAIT[name]; delete WAIT[name]; if(wt) wt.forEach(f => f(true)); }
  function have(name){ if(!MAP[name] && window.WP_DATA && WP_DATA[name] != null) loaded(name); return !!MAP[name]; }
  function runPart(name, x){ if(!x) return Promise.resolve(false); if(window.UI && UI.loadData) return UI.loadData(x).then(() => { have(name); return !!MAP[name]; }, () => false);
    if(typeof x === 'string'){ try{ (new Function(x))(); }catch(e){ return Promise.resolve(false); } have(name); return Promise.resolve(!!MAP[name]); }
    return Promise.resolve(false); }
  // ask the server for the files that are not here yet (+ the grown-up fixes the first time). Online it answers with EVERY file's site address
  // (small), so the next letters load straight from the site; the 📲 offline app answers with the code of the asked files only.
  function need(names){
    names = [...new Set(names.filter(n => n && !have(n)))];
    if(!names.length && fixAsked) return Promise.resolve(true);
    const ask = names.filter(n => !SRC[n] && !WAIT[n]), direct = names.filter(n => SRC[n] && !WAIT[n]);
    const waitOn = names.filter(n => WAIT[n]).map(n => new Promise(r => WAIT[n].push(r)));
    direct.forEach(n => { WAIT[n] = []; });
    const loadDirect = direct.map(n => runPart(n, SRC[n]).then(ok => { const wt = WAIT[n] || []; delete WAIT[n]; wt.forEach(f => f(ok)); return ok; }));
    const R = run();
    if(!R || (!ask.length && fixAsked)) return Promise.all(loadDirect.concat(waitOn)).then(() => true);
    const wantFix = !fixAsked; fixAsked = true; ask.forEach(n => { WAIT[n] = []; });
    const fromServer = new Promise(res => {
      const done = r => { r = r || {}; if(wantFix) FIX = r.fix || {}; const parts = r.parts || {};
        Object.keys(parts).forEach(n => { if(parts[n] && typeof parts[n] === 'object') SRC[n] = parts[n]; });
        Promise.all(ask.map(n => runPart(n, parts[n]).then(ok => { const wt = WAIT[n] || []; delete WAIT[n]; wt.forEach(f => f(ok)); return ok; }))).then(() => res(true)); };
      const fail = () => { if(wantFix && !FIX) FIX = {}; ask.forEach(n => { const wt = WAIT[n] || []; delete WAIT[n]; wt.forEach(f => f(false)); }); res(false); };
      try{ R.withSuccessHandler(done).withFailureHandler(fail).getWordPool(ask, wantFix); }catch(e){ fail(); }
    });
    return Promise.all(loadDirect.concat(waitOn, [fromServer])).then(() => true);
  }
  function line(w){ const f = fileOf(w); if(!f || !have(f)) return null; const l = MAP[f].get(w); return l == null ? '' : l; }
  function parse(w, l){ const p = l.split('|'); return {w, m: p[1] || '', x: p[2] || '', e: p[3] || '', s: p[4] || '', k: p[5] === '1', a: Number(p[6]) || 0, base: p[7] || ''}; }
  // the answer from what is here: null = a file still has to load · {src: 'none'} = the pool has no meaning for it
  function local(w){
    if(MEMO[w]) return MEMO[w];
    const fx = FIX && FIX[w];
    const l = line(w); if(l === null && !fx) return null;
    let o = l ? parse(w, l) : {w, m: '', x: '', e: '', s: '', k: false, a: 0, base: ''};
    if(o.base && !fx){ const bl = line(o.base); if(bl === null) return null;
      const b = bl ? parse(o.base, bl) : null; const bf = FIX && FIX[o.base];
      if(bf) o = Object.assign(o, {m: bf.m, x: bf.x || '', e: o.e || bf.e || '', k: bf.k !== false, src: 'fix'});
      else if(b && b.m) o = Object.assign(o, {m: b.m, x: b.x, e: o.e || b.e, k: b.k}); }
    if(fx) o = Object.assign(o, {m: fx.m, x: fx.x || o.x, e: fx.e || o.e, k: fx.k !== false, src: 'fix', base: ''});
    if(!o.src) o.src = o.m ? 'pool' : 'none';
    return (MEMO[w] = o);
  }
  function peek(w){ w = up(w); return w ? local(w) : null; }
  function prefetch(words){ const ws = [].concat(words || []).map(up).filter(Boolean); const files = ws.map(fileOf);
    return need(files).then(() => { const more = ws.map(w => { const l = line(w); return l ? parse(w, l).base : ''; }).filter(Boolean).map(fileOf); return more.length ? need(more) : true; }); }
  function get(w, cb){
    w = up(w); cb = typeof cb === 'function' ? cb : () => {}; if(!w) return cb(null);
    if(DICT[w]) return cb(DICT[w]);
    const fin = o => { if(o && o.src === 'none'){ const R = run();
        if(!R || !R.getWordMeaning) return cb(o);
        cb(Object.assign({}, o, {wait: true}));
        try{ R.withSuccessHandler(res => { const d = res && res.m ? Object.assign({}, o, {m: res.m, x: res.x || '', e: o.e || res.e || '', k: false, src: 'dict'}) : Object.assign({}, o, {err: res && res.err});
            DICT[w] = d; cb(d); }).withFailureHandler(() => cb(Object.assign({}, o, {off: true}))).getWordMeaning(w); }catch(e){ cb(o); }
        return; }
      cb(o); };
    const now = local(w); if(now && (FIX || !run())) return fin(now);
    cb({w, wait: true});
    prefetch([w]).then(() => fin(local(w) || {w, m: '', x: '', e: '', s: '', k: false, a: 0, base: '', src: 'none'}));
  }
  /* ---------- 📝 words to rewrite (a kid opened a word that has no kid words yet) ---------- */
  const RW = {list: [], t: 0, game: ''};
  function noteRewrite(o, game){
    if(!o || o.k || o.wait) return; const w = o.w; if(!w || w.length > 20) return;
    const day = new Date().toISOString().slice(0, 10), key = 'wp_rw:' + w;
    try{ if(localStorage.getItem(key) === day) return; localStorage.setItem(key, day); }catch(e){}
    RW.list.push({w, m: String(o.m || '').slice(0, 160), src: o.src}); RW.game = game || RW.game;
    clearTimeout(RW.t); RW.t = setTimeout(flushRewrite, 1500);
  }
  function flushRewrite(){ const R = run(), list = RW.list.splice(0, 20); if(!list.length || !R || !R.noteWordsToRewrite) return;
    try{ R.withFailureHandler(() => {}).noteWordsToRewrite(list, RW.game); }catch(e){} if(RW.list.length) RW.t = setTimeout(flushRewrite, 400); }
  /* ---------- 📖 the card + the book ---------- */
  const C = {list: [], at: 0, opt: {}, el: null, mode: ''};
  function box(){ if(C.el && C.el.isConnected) return C.el;
    const d = document.createElement('div'); d.className = 'wp-dict hidden'; d.id = 'wp-dict'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Word meaning');
    d.innerHTML = '<div class="wpd-card" id="wpd-card"></div>'; document.body.appendChild(d);
    d.addEventListener('pointerdown', e => { if(e.target === d){ e.preventDefault(); shut(true); } });
    C.el = d; return d; }
  function show(){ const d = box(); const was = d.classList.contains('hidden'); d.classList.remove('hidden');
    if(was) try{ document.querySelectorAll('#ui-lane .ui-ban').forEach(b => b.remove()); }catch(e){}   // wp-2 (📨 🌡️ cc-r2c): a top UI.banner sits above the card and covered ✕ on sideways phones
    if(was && C.opt.onOpen) try{ C.opt.onOpen(); }catch(e){} }
  function shut(back){ const d = box(); if(d.classList.contains('hidden')) return; try{ speechSynthesis.cancel(); }catch(e){}
    if(back && C.mode === 'card' && C.opt.back){ const b = C.opt.back; C.opt = Object.assign({}, C.opt, {back: null}); return b(); }
    d.classList.add('hidden'); const f = C.opt.onClose; if(f) try{ f(); }catch(e){} }
  function tap(){ try{ window.UISound && UISound.play('tap'); }catch(e){} }
  function say(text, rate){ if(C.opt.speak) return C.opt.speak(text, rate);
    try{ const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate || 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){} }
  function picOf(w, o){ let p = ''; try{ p = C.opt.pic ? C.opt.pic(w) : ''; }catch(e){ p = ''; } return (o && o.e) || p || '📖'; }
  // the word always sits on ONE row: tile size = the card's inner width / letters (max 40 px, CATERPILLAR on a phone ≈ 27 px)
  function fitTiles(card, n){ const row = card.querySelector('.wpd-word'); if(!row) return; const gap = n > 8 ? 3 : 5, inner = card.clientWidth - 36;
    row.style.setProperty('--t', Math.max(20, Math.min(40, Math.floor((inner - (n - 1) * gap) / n))) + 'px'); }
  function render(){
    const w = C.list[C.at], card = document.getElementById('wpd-card'); if(!w || !card) return shut(false); const n = C.list.length;
    const tiles = w.split('').map(ch => '<b>' + esc(ch) + '</b>').join('');
    const paint = o => { if(C.list[C.at] !== w || !isOpen() || C.mode !== 'card') return; o = o || {w, src: 'none'};
      const syl = o.s || '', grown = o.m && !o.k && !o.wait;
      const mean = o.wait ? '<div class="wpd-m wait">Looking it up…</div>' : o.m ? '<div class="wpd-m" id="wpd-m">' + esc(o.m) + (grown ? ' <span class="wpd-grown" title="Written by a dictionary for grown-ups — a kid version is coming">🧑 grown-up words</span>' : '') + '</div>'
        : '<div class="wpd-m" id="wpd-m">No meaning in our word book yet — ask a grown-up what it means! 🙂</div>';
      card.innerHTML = '<button class="wpd-x" id="wpd-x" aria-label="Close">✕</button><div class="wpd-tag">📖 WHAT IT MEANS</div><div class="wpd-pic">' + esc(picOf(w, o)) + '</div>' +
        '<div class="wpd-word' + (w.length > 8 ? ' long' : '') + '" aria-label="' + w + '">' + tiles + '</div><div class="wpd-syl">' + esc(syl.replace(/·/g, ' · ')) + '</div>' + mean +
        (o.x && !o.wait ? '<div class="wpd-ex">“' + esc(o.x) + '”</div>' : '') + (o.base ? '<div class="wpd-base">' + esc(w) + ' comes from <b>' + esc(o.base) + '</b></div>' : '') +
        (o.err ? '<div class="wpd-fix">🔧 Grown-up: the dictionary needs its one-time OK — run <b>authorizeWordLookup()</b> in the Apps Script editor.</div>' : '') +
        '<div class="wpd-row">' + (n > 1 ? '<button class="wpd-b" id="wpd-prev" aria-label="Word before"' + (C.at ? '' : ' disabled') + '>‹</button>' : '') +
        '<button class="wpd-b main" id="wpd-say">🔊 Hear it</button>' + (n > 1 ? '<span class="wpd-n">' + (C.at + 1) + ' / ' + n + '</span><button class="wpd-b" id="wpd-next" aria-label="Next word"' + (C.at < n - 1 ? '' : ' disabled') + '>›</button>' : '') + '</div>';
      fitTiles(card, w.length);
      document.getElementById('wpd-x').onclick = () => { tap(); shut(true); };
      document.getElementById('wpd-say').onclick = () => { say(w.toLowerCase(), 0.85); if(o.m) setTimeout(() => { if(isOpen() && C.list[C.at] === w) say(o.m.replace(/\(.*?\)\s*/, ''), 0.95); }, 900); };
      const pv = document.getElementById('wpd-prev'), nx = document.getElementById('wpd-next');
      if(pv) pv.onclick = () => { if(C.at > 0){ C.at--; tap(); render(); } };
      if(nx) nx.onclick = () => { if(C.at < n - 1){ C.at++; tap(); render(); } };
      if(!o.wait){ noteRewrite(o, C.opt.game); markSeen(C.opt.player || '', [w]); }   // 🧠 wp-5: opened on the card = seen
    };
    get(w, paint);
  }
  function card(words, at, opt){
    C.list = [...new Set([].concat(words || []).map(up).filter(Boolean))]; if(!C.list.length) return;
    C.at = Math.max(0, Math.min(C.list.length - 1, at || 0)); C.opt = opt || {}; C.mode = 'card';
    WordPool.log.push({open: C.list[C.at], from: C.opt.from || '', game: C.opt.game || ''});
    prefetch(C.list); show(); render();
  }
  function book(sections, opt){
    opt = opt || {}; const secs = [].concat(sections || []).map(s => ({title: s.title || '', bonus: !!s.bonus, words: [...new Set([].concat(s.words || []).map(up).filter(Boolean))]}));
    const all = [].concat(...secs.map(s => s.words)); C.opt = opt; C.mode = 'book'; const cardEl = (box(), document.getElementById('wpd-card'));
    const chip = (w, b) => { let p = ''; try{ p = opt.pic ? opt.pic(w) : ''; }catch(e){} const o = peek(w); return '<button class="wpd-chip' + (b ? ' bonus' : '') + '" data-w="' + w + '">' + esc(p || (o && o.e) || (b ? '✨' : '📖')) + ' ' + w + '</button>'; };
    cardEl.innerHTML = '<button class="wpd-x" id="wpd-x" aria-label="Close">✕</button><div class="wpd-tag">📖 WORD BOOK</div><div class="wpd-h">' + esc(opt.title || 'Tap a word to see what it means') + '</div>' +
      (all.length ? secs.filter(s => s.words.length).map(s => '<div class="wpd-sec">' + esc(s.title) + '</div><div class="wpd-chips">' + s.words.map(w => chip(w, s.bonus)).join('') + '</div>').join('') : '<div class="wpd-m">' + esc(opt.empty || 'No words found yet.') + '</div>');
    show(); prefetch(all);
    document.getElementById('wpd-x').onclick = () => { tap(); shut(false); };
    cardEl.querySelectorAll('.wpd-chip').forEach(b => b.onclick = () => { tap(); const keep = opt;
      card(all, all.indexOf(b.dataset.w), Object.assign({}, keep, {from: 'book', back: () => book(sections, keep)})); });
  }
  function isOpen(){ return !!(C.el && C.el.isConnected && !C.el.classList.contains('hidden')); }
  addEventListener('keydown', e => { if(!isOpen()) return;
    if(e.key === 'Escape'){ shut(true); e.stopPropagation(); e.preventDefault(); }
    else if(C.mode === 'card' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')){ const nx = e.key === 'ArrowRight' ? C.at + 1 : C.at - 1; if(nx >= 0 && nx < C.list.length){ C.at = nx; render(); } e.stopPropagation(); e.preventDefault(); } }, true);
  /* ---------- 📖 the shared word journal ---------- */
  function journal(name, words, game){
    const R = run(), given = {};
    const ws = [...new Set([].concat(words || []).map(x => { const w = up(x && x.w != null ? x.w : x); if(w && x && x.e) given[w] = String(x.e); return w; }).filter(Boolean))].slice(0, 40);
    if(!name || !ws.length || !R || !R.saveWordJournal) return Promise.resolve(false);
    who(name); { const S = rec(name); ws.forEach(w => { if(!S.map.has(w)) S.map.set(w, localDay()); }); }   // 🧠 wp-5: the server counts found words as seen
    return prefetch(ws).then(() => new Promise(res => {
      const list = ws.map(w => { const o = peek(w) || {}; return {w, m: String(o.m || '').slice(0, 90), e: o.e || given[w] || '', g: game || ''}; });
      try{ R.withSuccessHandler(r => res(r || true)).withFailureHandler(() => res(false)).saveWordJournal(name, list, game || ''); }catch(e){ res(false); } }));
  }
  /* ---------- 🧠 words seen (wp-5, pitch §6): per PLAYER, Settings Seen_<Name> on the server ---------- */
  const SEEN = {}; let PLAYER = '';
  const pad = n => (n < 10 ? '0' : '') + n, localDay = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function who(n){ n = String(n || '').trim(); if(n && n.indexOf('<') < 0){ PLAYER = n; return n; }
    if(!PLAYER){ try{ if(typeof CURRENT_PLAYER !== 'undefined' && CURRENT_PLAYER && String(CURRENT_PLAYER).indexOf('<') < 0) PLAYER = String(CURRENT_PLAYER); }catch(e){} } return PLAYER; }
  function rec(name){ return SEEN[name] || (SEEN[name] = {map: new Map(), pend: new Set(), p: null, t: 0, week: null, count: null}); }
  function owed(name, list){ try{ const k = 'wp-seen:' + name; if(list) list.length ? localStorage.setItem(k, JSON.stringify(list.slice(-400))) : localStorage.removeItem(k); else return JSON.parse(localStorage.getItem(k) || '[]') || []; }catch(e){ return []; } }
  function ask(fn, args){ return new Promise((res, rej) => { const R = run(); if(!R || !R[fn]) return rej(new Error('no server'));
    if(window.UI && UI.call) return UI.call(fn, args, {quiet: true}).then(res, rej);   // 🛡️ ✨ wd-1 guard (quiet: no loader, no toast)
    try{ R.withSuccessHandler(res).withFailureHandler(rej)[fn](...args); }catch(e){ rej(e); } }); }
  function seen(name){ name = who(name); if(!name) return Promise.resolve(new Map()); const S = rec(name);
    owed(name).forEach(w => { if(/^[A-Z]{1,20}$/.test(w) && !S.pend.has(w)){ if(!S.map.has(w)) S.map.set(w, ''); S.pend.add(w); } });   // this device still owes the server these
    if(S.pend.size) later(name);
    if(!S.p) S.p = ask('getWordsSeen', [name]).then(r => { (r && r.d || []).forEach(x => String(x[1] || '').split(' ').forEach(w => { if(w && !S.map.get(w)) S.map.set(w, String(x[0])); }));
      if(r && r.ok){ S.week = r.week || 0; S.count = r.count || 0; } return S.map; }, () => { S.p = null; return S.map; });
    return S.p;
  }
  function markSeen(name, words){ name = who(name); const ws = [].concat(words || []).map(x => up(x && x.w != null ? x.w : x)).filter(w => w && w.length <= 20);
    if(!name || !ws.length) return 0; const S = rec(name); let n = 0;
    ws.forEach(w => { if(!S.map.has(w)){ S.map.set(w, ''); S.pend.add(w); n++; } });
    if(n){ owed(name, [...S.pend]); later(name); } return n;
  }
  function later(name){ const S = rec(name); clearTimeout(S.t); S.t = setTimeout(() => flushSeen(name), 6000); }
  function flushSeen(name){
    const names = name ? [who(name)] : Object.keys(SEEN);
    return Promise.all(names.filter(n => n && SEEN[n] && SEEN[n].pend.size).map(n => { const S = SEEN[n], list = [...S.pend].slice(0, 200); clearTimeout(S.t);
      return ask('saveWordsSeen', [n, list]).then(r => { if(r && r.ok){ list.forEach(w => S.pend.delete(w)); owed(n, [...S.pend]); if(r.week != null){ S.week = r.week; S.count = r.count; } if(S.pend.size) later(n); } return r; }, () => false); }));
  }
  function fresh(name, words, n){ const list = [...new Set([].concat(words || []).map(up).filter(Boolean))];
    return seen(name).then(map => { const a = [], b = [], day = w => map.get(w) || '9';   // '' = met on this device just now → last
      list.forEach(w => (map.has(w) ? b : a).push(w)); b.sort((x, y) => day(x) < day(y) ? -1 : day(x) > day(y) ? 1 : 0);   // met longest ago come back first
      const out = a.concat(b); return n > 0 ? out.slice(0, n) : out; });
  }
  function isSeen(w, name){ const S = SEEN[who(name)]; return !!(S && S.map.has(up(w))); }
  function seenStats(name, settings){   // never changes the kit's player (🎴 Collection can show anyone's)
    name = String(name || '').trim() || who(''); const st = settings || {}; let d = null;
    try{ const o = JSON.parse(st['Seen_' + name] || 'null'); if(o && Array.isArray(o.d)) d = o.d.map(r => [String(r[0]), String(r[1] || '').split(' ').filter(Boolean)]); }catch(e){ d = null; }
    if(!d){ const by = {}, had = {}; let j = []; try{ j = JSON.parse(st['Words_' + name] || '[]') || []; }catch(e){ j = []; }   // no Seen_ yet → the 📖 journal (same as the server)
      (Array.isArray(j) ? j : []).forEach(r => { const w = up(r && r[0]), day = String((r && r[2]) || ''); if(w && /^\d{4}-\d\d-\d\d$/.test(day) && !had[w]){ had[w] = 1; (by[day] = by[day] || []).push(w); } });
      d = Object.keys(by).map(k => [k, by[k]]); }
    const t = Date.parse(localDay() + 'T00:00:00Z'), all = new Set(); let week = 0;
    d.forEach(([day, ws]) => { const recent = (t - Date.parse(day + 'T00:00:00Z')) / 864e5 < 7; ws.forEach(w => { if(!all.has(w)){ all.add(w); if(recent) week++; } }); });
    const S = SEEN[name]; if(S) S.pend.forEach(w => { if(!all.has(w)){ all.add(w); week++; } });   // + this device's words not saved yet
    return {count: all.size, week};
  }
  addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') flushSeen(); });
  addEventListener('pagehide', () => flushSeen());
  window.WordPool = {get, peek, prefetch, card, book, journal, fresh, seen, markSeen, isSeen, flushSeen, seenStats, player: n => who(n), close: () => shut(false), isOpen, loaded: n => loaded(n), fileOf: w => fileOf(up(w)), files: () => Object.keys(MAP), FILES, log: [], version: 'wp-5'};
  Object.keys(window.WP_DATA || {}).forEach(loaded);   // files that were already on the page (📲 offline app / tests can include them)
})();
