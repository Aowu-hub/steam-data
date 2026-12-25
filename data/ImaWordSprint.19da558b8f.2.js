
(function(root){
  'use strict';
  /* ---------- the rules (no page needed) ---------- */
  // how hard = the puzzle's own band · the HELP is the same for everyone: no names, 4 fake letters, the number of letters shown, 3 💡 a minute
  const SECS = Number(root.IW_SECS) || 60, HINTS = 3, HELP = 2, LONG = 10, N = 60;
  const LV = [{lv: 2, icon: '🔦', name: 'Medium', sub: 'Shorter, everyday words'}, {lv: 3, icon: '⚡', name: 'Hard', sub: 'Tricky pictures'}, {lv: 4, icon: '🌋', name: 'Extreme', sub: 'The hardest pictures'}];
  const MIX = [{k: 'mix', icon: '🎉', name: 'All kinds', sub: 'A new kind of puzzle every time'}, {k: 'plus', icon: '☀️', name: 'Picture Plus', sub: '2 pictures make 1 word'}, {k: 'four', icon: '🖼️', name: '1 word for all', sub: '1 word fits every picture'}];
  const KIND = {plus: ['plus'], four: ['four', 'six'], sound: ['sound']}, TURN = ['plus', 'four', 'plus', 'sound', 'four'];
  const lvOf = v => LV.some(x => x.lv === Number(v)) ? Number(v) : 3, mixOf = k => MIX.some(x => x.k === k) ? k : 'mix';
  // the pictures of one sprint: seeded, no word twice, nothing longer than 10 letters (a minute is short). A kind that runs out is filled from the others.
  function list(ENG, all, o){
    const R = ENG.rng(((o.seed >>> 0) ^ 0x51f15e) >>> 0 || 1), lv = lvOf(o.lv), mix = mixOf(o.mix), used = new Set(), out = [];
    const mixUp = a => { for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pool = k => mixUp(all.filter(p => KIND[k].includes(p.mode) && p.lvl === lv && !p.trick && p.word.length <= LONG).sort((a, b) => a.id < b.id ? -1 : 1));
    const P = {plus: pool('plus'), four: pool('four'), sound: pool('sound')}, take = k => { while(P[k].length){ const p = P[k].pop(); if(!used.has(p.word)){ used.add(p.word); return p; } } return null; };
    for(let i = 0; out.length < (o.n || N); i++){ const k = mix === 'mix' ? TURN[i % TURN.length] : mix, p = take(k) || take('plus') || take('four'); if(!p) break; out.push(p); }
    return out;
  }
  const newSprint = (ENG, all, o) => { const l = list(ENG, all, o); return {mode: l[0].mode, list: l, level: lvOf(o.lv), L: ENG.LEVELS[HELP], seed: o.seed >>> 0, i: 0, res: [], score: 0, streak: 0, best: 0, chain: 0, bestChain: 0, hints: 0, skips: 0, wrong: 0, over: false, cleared: false, lost: false, left: HINTS}; };
  const round = (ENG, run) => { const p = run.list[run.i]; run.mode = p.mode; return ENG.newRound(p, HELP, (run.seed * 31 + run.i * 7919) >>> 0); };
  const count = run => run.res.filter(x => !x.skipped).length;
  const stars = n => n >= 7 ? 3 : n >= 4 ? 2 : n >= 1 ? 1 : 0;
  const RULES = {SECS, HINTS, HELP, LV, MIX, lvOf, mixOf, list, newSprint, round, count, stars};
  if(typeof document === 'undefined' || typeof BAR === 'undefined'){ root.IwSprint = {RULES}; return; }

  /* ---------- the setup box ---------- */
  const D = {lv: 3, mix: 'mix', loaded: ''};
  const load = () => { if(D.loaded === S.player) return; D.loaded = S.player; D.lv = lvOf(ls.get('spLv') || 3); D.mix = mixOf(ls.get('spMix')); };
  const bestKey = lv => 'spBest' + lv, best = lv => Number(ls.get(bestKey(lv))) || 0;
  const LVof = lv => LV.find(x => x.lv === lv), MIXof = k => MIX.find(x => x.k === k);
  function box(el){
    load(); el.classList.add('iw-sprint');
    el.innerHTML = '<h3>⏱️ 2. One-minute sprint</h3><p>60 seconds. Solve as many pictures as you can! 💡 ' + HINTS + ' letters to help you, ⏭ skip as often as you like.</p>';
    const row = (head, L, cur, pick) => { const h = document.createElement('h4'); h.textContent = head; el.appendChild(h); const r = document.createElement('div'); r.className = 'opts'; el.appendChild(r);
      L.forEach(x => { const v = x.lv || x.k, b = document.createElement('button'); b.className = 'sp-btn sp-chip chip' + (v === cur ? ' on' : ''); b.setAttribute('aria-pressed', v === cur ? 'true' : 'false'); b.setAttribute('data-sound', 'pop'); b.dataset.v = v; b.title = x.sub; b.textContent = x.icon + ' ' + x.name; b.onclick = () => { pick(v); renderSetup(); }; r.appendChild(b); }); };
    row('🎚️ How hard', LV, D.lv, v => { D.lv = v; ls.set('spLv', v); }); row('🧩 Pictures', MIX, D.mix, v => { D.mix = v; ls.set('spMix', v); });
    el.insertAdjacentHTML('beforeend', '<p id="sp-best">' + (best(D.lv) ? '🏅 Your best on ' + LVof(D.lv).name + ': ' + best(D.lv) + ' in one minute' : 'No best yet. Set one!') + '</p>');
    const f = document.createElement('button'); f.className = 'sp-btn sp-secondary'; f.id = 'sp-friends'; f.setAttribute('data-sound', 'pop'); f.textContent = '📱 Race 2 to 4 players on own phones'; f.onclick = () => friends(); el.appendChild(f);
  }
  const startText = () => { load(); return '⏱️ Start · 60 seconds · ' + LVof(D.lv).icon + ' ' + LVof(D.lv).name; };

  /* ---------- play one minute ---------- */
  const now = () => performance.now();
  // o = {seed, lv, mix, race: null | the LinkRace object X}
  function start(o){
    load(); o = Object.assign({seed: ((Date.now() >>> 0) ^ 0x3c4d5e) >>> 0, lv: D.lv, mix: D.mix, race: null}, o || {});
    cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide(); if(window.IwDuel) IwDuel.leave(); clear();
    const run = newSprint(ENG, PUZZLES, o), race = o.race, back = race && race.back;
    if(back && back.x){ run.i = Math.min(run.list.length - 1, back.x[0] || 0); run.score = back.p || 0; run.left = back.x[1] || 0; (back.x[2] || []).forEach(id => { const p = run.list.find(q => q.id === id); if(p) run.res.push({id, word: p.word, hints: 0, wrong: 0, sec: 0, pts: 0, skipped: false}); }); }
    if(!race && UI.modeTried) try{ UI.modeTried(S.player, GAME_ID, 'sprint'); }catch(e){}
    if(window.WordPool) try{ WordPool.prefetch(run.list.slice(0, 16).map(p => p.word)); }catch(e){}
    G = {lvl: run.level, L: Object.assign({}, LEVELS[HELP], {timer: 0}), run, r: null, t: 0, tp: 0, last: now(), pz: {}, paused: false, busy: 'ready', hold: null, fx: [], pops: [], taps: 0, lastTap: 0, first: false, merged: false, left: 0,
      me: {key: 'me', who: {name: S.player, av: myAvatar()}, act: null}, sprint: {race, lv: run.level, mix: mixOf(o.mix), end: 0, over: false, ready: race ? 0 : 3, tick: 0}};
    BAR.el.classList.add('iw-min'); BAR.el.classList.toggle('iw-race', !!race); BAR.level('⏱️ ' + LVof(run.level).icon + ' ' + LVof(run.level).name, ''); BAR.score(count(run));
    stickers(0); showScreen('play'); G.mood = startMood(); layout(); hud();
    if(!race) ready();   // a race: LinkRace covers the screen with its 3-2-1 and rings the bell → go()
    G.last = now(); rafId = requestAnimationFrame(loop);
  }
  function stickers(from){ try{ const M = window.IwMash; if(!M || !M.need) return; const w = []; G.run.list.slice(from, from + 6).forEach(p => { w.push(p.word); (p.parts || []).forEach(q => w.push(q.w)); (p.pics || []).forEach(e => { if(M.emoOf) w.push(M.emoOf(e)); }); }); M.need(w.filter(Boolean)); }catch(e){} }
  // 3 · 2 · 1 (alone: here · in a race: LinkRace has just counted on every phone)
  function ready(){ const el = document.createElement('div'); el.className = 'iw-321'; el.setAttribute('aria-live', 'polite'); el.innerHTML = '<b>3</b><span>Solve as many pictures as you can in 60 seconds!</span>'; $('stage').appendChild(el); G.sprint.el = el; UISound.did('count'); }
  function go(){ const X = G && G.sprint; if(!X || X.on || X.over) return; if(X.el){ X.el.remove(); X.el = null; } X.ready = 0; X.end = G.t + SECS; X.on = true; if(!X.race) UISound.did('start', {size: .5}); next(0); }
  const left = () => { const X = G.sprint; return !X.on ? SECS : X.race ? Math.max(0, Math.min(SECS, X.race.left())) : Math.max(0, X.end - G.t); };
  // every frame (also while a dialog is open: a race clock never stops)
  function tick(){
    const X = G.sprint; if(X.over) return;
    if(!X.on){ if(X.race) return; const n = Math.ceil(3 - G.t); if(n <= 0) return go(); if(n !== X.ready && X.el){ X.ready = n; X.el.querySelector('b').textContent = n; UISound.did('count'); } return; }
    const s = Math.ceil(left()); if(s !== X.tick){ X.tick = s; if(s > 0 && s <= 5) UISound.did('count'); hud(); }
    if(left() <= 0) bell();
  }
  function hudNow(){ const X = G.sprint; BAR.time(Math.ceil(left()), X.on && left() < 10.5); BAR.count('streak', '🔥', G.run.streak >= 2 ? G.run.streak : 0, 'No-hint streak'); }
  function next(delay){
    const X = G.sprint, f = () => { if(!G || G.sprint !== X || X.over) return; if(G.run.i >= G.run.list.length) return bell();
      G.me.act = null; G.meanTxt = ''; G.r = round(ENG, G.run); G.tp = G.t; G.busy = null; G.hold = null; G.merged = false; G.merge = null; G.half = null; G.carry = null; G.born = G.t; G.jb = null; stickers(G.run.i + 1); hudNow(); layout(); };
    if(X.over || G.wait) return; if(!delay) return f(); G.wait = {at: G.t + delay, go: f};
  }
  const tell = () => { const X = G.sprint, run = G.run, d = {n: count(run), p: run.score, x: [run.i, run.left, run.res.filter(x => !x.skipped).map(x => x.id)]}; if(X.race) X.race.score(d); return d; };
  // the word is right → it counts at once, even when the bell rings in the middle of the clap
  function right(r){ if(r.counted) return; r.counted = ENG.runSolved(G.run, r, G.solveSec) || 1; tell(); }
  function solved(r){ right(r); BAR.score(count(G.run)); hudNow(); next(0.6); return 1; }
  function hint(kind){ if(!G || G.busy || G.paused || !G.r || G.r.state !== 'play' || kind !== 'letter') return; const run = G.run; if(run.left < 1 || ENG.hint(G.r, 'letter') == null){ UISound.play('bump'); return; }
    run.left--; UISound.did('unlock'); afterMove(); }
  function skip(){ if(!G || G.busy || G.paused || !G.r || G.r.state !== 'play') return; const run = G.run, r = G.r; r.state = 'skipped'; run.skips++; run.streak = 0; run.res.push({id: r.p.id, word: r.p.word, hints: r.hints, wrong: r.wrong, sec: 0, pts: 0, skipped: true}); run.i++; tell();
    G.busy = 'shown'; UISound.did('turn', 'paper'); say('It was ' + wordOf(r.p) + '!', 'small'); renderPanel(); next(0.8); }
  function panel(){ const r = G.r; ['h-sweep', 'h-first'].forEach(id => $(id).classList.add('hidden')); const h = $('h-letter'), k = $('btn-skip'), off = !!G.busy || !r || r.state !== 'play';
    h.classList.remove('hidden'); k.classList.remove('hidden'); $('tools').classList.remove('hidden', 'many'); h.querySelector('.tx').textContent = 'Letter · ' + G.run.left; h.title = 'Show one letter (' + G.run.left + ' left)'; h.disabled = off || G.run.left < 1; k.querySelector('.tx').textContent = 'Skip'; k.title = 'Skip this picture'; k.disabled = off; }

  /* ---------- the bell ---------- */
  function bell(){
    const X = G.sprint, run = G.run; if(X.over) return; X.over = true; G.wait = null;
    if(G.r && G.r.state === 'solved') right(G.r); else if(G.r && G.r.state === 'play') G.r.state = 'done';
    run.over = true; G.hold = null; G.busy = 'cheer'; BAR.score(count(run)); hudNow(); renderPanel(); UISound.did('stop'); say('Time!' + (G.r && G.r.state === 'done' ? ' It was ' + wordOf(G.r.p) + '!' : ''), 'big');
    if(G.merge) { G.merged = true; } scStart(G.me, 'cheer', G.t + 0.35);
    if(X.race) setTimeout(() => { if(G && G.sprint === X) finish(false); }, 900);   // the others are waiting: my count goes out before the cheer is over
  }
  const wordsOf = run => run.res.filter(x => !x.skipped);
  function save(quiet){ const run = G.run, X = G.sprint, w = wordsOf(run), by = new Map(run.list.map(p => [p.id, p])); if(!w.length || X.saved) return; X.saved = true;
    saveJournal(S.player, w.map(x => x.id), w.map(x => ENG.journalRow(by.get(x.id)))); bookCount();
    const n = w.length; X.was = best(X.lv); if(X.over && n > X.was) ls.set(bestKey(X.lv), n);
    saveWin(X.lv, {timeSec: SECS, stars: X.over ? stars(n) : 0, score: run.score, theme: '⏱️ Sprint · ' + LVof(X.lv).name + (X.race ? ' · race' : ''), cleared: false, stats: Object.assign({words: n, streak: run.best, hints: run.hints, games: 1}, X.over ? {sprint: n} : {})}); }
  function finish(quiet){
    if(!G || G.done) return; G.done = true; const it = G, X = G.sprint, run = G.run, n = count(run);
    stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
    save(quiet); window.IW_SPRINT = {n, words: wordsOf(run).map(x => x.word), score: run.score};
    if(quiet) return; if(X.race) return X.race.done(tell());
    const by = new Map(run.list.map(p => [p.id, p])), top = n > (X.was || 0) && n > 0;
    setTimeout(() => { if(G !== it) return;
      GF.result({wrap: $('result'), card: $('result-card'), win: n > 0, icon: '⏱️', title: n + (n === 1 ? ' picture' : ' pictures') + ' in one minute!', sub: run.res.map(x => (x.skipped ? '⏭ ' : '') + wordOf(by.get(x.id))).join(' · '), stars: stars(n), steps: GAME_STEPS, misses: run.wrong,
        best: top ? 'New best!' : null, stats: [['🎚️', LVof(X.lv).name], ['🔥', 'best streak ' + run.best], ['⏭', run.skips + ' skipped'], ['🏅', 'your best ' + Math.max(n, X.was || 0)]],
        rewards: n ? [{icon: '📖', text: n + (n === 1 ? ' word' : ' words') + ' in your journal'}] : [], extra: [{text: '📱 Race friends', fn: () => friends(), id: 'btn-res-friends'}],
        save: n ? 'Saving your score…' : null, buddy: {name: S.player, av: myAvatar()}, levels: () => backToMenu(), again: () => start({lv: X.lv, mix: X.mix}), next: null}); }, 200);
  }
  function clear(){ document.querySelectorAll('.iw-321').forEach(e => e.remove()); }
  function leave(){ clear(); if(BAR && BAR.el) BAR.el.classList.remove('iw-race', 'iw-min'); const r = $('iw-rivals'); if(r) r.innerHTML = ''; }

  /* ---------- 📱 2 to 4 players, everyone on their own phone (the shared race part LinkRace) ---------- */
  let ROOM = null;
  function need(go){
    if(!(window.Link && Link.cover && window.GameParts)){ UI.toast('📱 Own devices need the internet'); if(Cover) Cover.setMode('solo'); return; }
    const ok = () => { if(!ROOM) ROOM = LinkRace.room(ADAPT); go(ROOM); }; if(window.LinkRace) return ok();
    UI.loading(GAME_ID, '📱 Getting the room ready…'); GameParts.need('LinkRace', y => { UI.loaded(); if(y && window.LinkRace) return ok(); UISound.play('error'); if(Cover) Cover.setMode('solo'); UI.toast('📱 The room did not load. Check the internet, then tap 📱 Own devices again'); });
  }
  const own = C => need(R => R.open(C));   // the cover's 📱 Own devices
  function friends(){ if(G) backToMenu(); openCover(); need(R => { if(Cover.mode !== 'own') Cover.setMode('own'); R.open(Cover); }); }
  function door(code){ need(R => { if(Cover.mode !== 'own') Cover.setMode('own'); R.join(Cover, code); }); }
  // the room card's settings (LinkKit ROWS.ImaWord): how hard · which pictures
  const rows = () => { load(); const o = (L, v) => L.map(x => ({v: x[v], ic: x.icon, name: x.name, sub: x.sub}));
    return {rows: [{k: 'lvl', icon: '🎚️', label: 'How hard', cur: D.lv, opts: o(LV, 'lv'), pick: (v, done) => { D.lv = lvOf(v); ls.set('spLv', D.lv); done(); }}, {k: 'mix', icon: '🧩', label: 'Pictures', cur: D.mix, opts: o(MIX, 'k'), pick: (v, done) => { D.mix = mixOf(v); ls.set('spMix', D.mix); done(); }}]}; };
  const rivals = () => { let e = $('iw-rivals'); if(!e){ e = document.createElement('div'); e.id = 'iw-rivals'; e.className = 'iw-rivals'; $('scene').appendChild(e); } return e; };
  const ADAPT = {game: 'ImaWord', title: '🖼️ ImaWord', page: 'imaword', url: WEBAPP_URL + '?page=imaword', secs: SECS, name: () => S.player, av: n => myAvatar(n), drawAvatar: (c, p) => drawPreviewCanvas(c, p.av || myAvatar(p.name), {name: p.name, t: 1}),
    label: () => { load(); return '🖼️ ImaWord · ⏱️ One-minute sprint · ' + LVof(D.lv).name; }, set: () => { load(); return {lv: D.lv, mix: D.mix}; }, at: rivals, unit: n => n === 1 ? 'picture' : 'pictures',
    tip: () => 'Same pictures for everyone. Solve the most in 60 seconds!', kind: GAME_ID, look: {bg: 'linear-gradient(#1E2152,#2E3A86 55%,#3C2A6B)', card: '#FFFDF7', ink: '#2A1E3A', hot: '#FFB02E', on: '#FFFDF7'}, bell: () => go(),
    start: X => { if(G) backToMenu(); start({seed: X.seed, lv: X.set && X.set.lv, mix: X.set && X.set.mix, race: X}); },
    result: (rows, X) => result(rows, X), leave: () => { if(G) backToMenu(); leave(); openCover(); }};
  // ◀ in the middle of a race: ask first, the minute runs on
  function ask(){ const X = G.sprint.race; if(X.over) return X.quit(); const it = G;
    UI.confirm({icon: '⏱️', title: X.host ? 'Stop the race for everyone?' : 'Leave the race?', body: 'The clock keeps running.', okText: X.host ? 'Stop it' : 'Leave', cancelText: 'Keep racing'}).then(ok => { if(ok && G === it && !X.over) X.quit(); }); }
  // 🏁 everybody's minute, best first: the same card on every phone, with the words each player solved
  const COL = ['#FF5FA8', '#3D9BFF', '#3FC46B', '#FFB02E'], pics = n => n + (n === 1 ? ' picture' : ' pictures');
  function result(rows, X){
    if(!G || !G.sprint){ return; } const S0 = G.sprint, run = G.run; if(!S0.over){ S0.over = true; if(G.r && G.r.state === 'solved') right(G.r); run.over = true; } if(!G.done) finish(false);
    const by = new Map(run.list.map(p => [p.id, p])), first = rows.filter(r => r.place === 1), none = !first[0].n, tie = first.length > 1, close = !tie && rows[1] && rows[1].n === first[0].n, seen = {}, ids = r => (r.x && r.x[2]) || [];
    rows.forEach(r => ids(r).forEach(id => { seen[id] = (seen[id] || 0) + 1; })); const mine = rows.find(r => r.me), again = X.canAgain();
    GF.result({wrap: $('result'), card: $('result-card'), win: none ? null : true, icon: '⏱️', title: none ? 'No pictures this time' : tie ? 'A tie! ' + first.map(r => r.name).join(' & ') : first[0].name + ' wins!',
      sub: close ? 'Same number of pictures, so more points win' : 'Same pictures, one minute · ' + LVof(S0.lv).icon + ' ' + LVof(S0.lv).name, stars: null, steps: GAME_STEPS, misses: run.wrong, save: mine && mine.n ? 'Saving your score…' : null, buddy: {name: first[0].name, av: first[0].av || myAvatar(first[0].name)},
      levels: () => X.room(), levelsText: '◀ Back to the room', again: again ? () => X.again() : null, againText: '⏱️ Race again', next: null});
    const card = $('result-card'), d = document.createElement('div'); d.className = 'iw-rank'; if(again) card.querySelector('.gf-r-again').dataset.lr = 'again';
    rows.forEach(r => { const e = document.createElement('div'); e.className = 'iw-rr'; e.style.setProperty('--pc', COL[r.i % 4]); e.innerHTML = '<span class="m">' + ['🥇', '🥈', '🥉', '4th'][r.place - 1] + '</span><canvas width="96" height="112"></canvas><b></b><strong>' + pics(r.n) + '</strong><p></p>';
      e.querySelector('b').textContent = r.name + (r.me ? ' (you)' : r.gone ? ' (left)' : ''); const w = e.querySelector('p'); ids(r).forEach(id => { const p = by.get(id); if(!p) return; const c = document.createElement('i'); c.textContent = wordOf(p); if(rows.length > 1 && seen[id] === 1) c.className = 'only'; w.appendChild(c); });
      try{ drawPreviewCanvas(e.querySelector('canvas'), r.av || myAvatar(r.name), {name: r.name, t: 1}); }catch(err){} d.appendChild(e); });
    d.insertAdjacentHTML('beforeend', (Object.values(seen).some(n => n === 1) ? '<small><i class="only">orange</i> = only that player solved it</small>' : '') + (again || X.lost ? '' : '<small>' + UI.esc(X.tv ? 'The TV' : X.cfg && X.cfg.host || 'The host') + ' can start the next race</small>'));
    card.querySelector('.gf-r-top').after(d); window.IW_RACE = rows.map(r => ({name: r.name, n: r.n, p: r.p, place: r.place, me: r.me}));
  }

  window.IwSprint = {RULES, D, box, start, startText, tick, hud: hudNow, next, solved, hint, skip, panel, finish, leave, ask, left, bell, own, friends, door, rows, get room(){ return ROOM; }};
})(typeof window !== 'undefined' ? window : globalThis);
