
/* 🤝 cc-sw1 Secret Swap on own phones (Aowu 2026-12-25: 2–4 players, everyone hides a word, the words are shuffled, first to find theirs wins, 3 rounds).
   The room, the shuffle, the faces and the score cards = WordSwap (🔐 Crackaword chat). Here: the word maker + Closecret's own trail as the board. */
(function(run){ if(window.CC_SWAP_UI) run(); else addEventListener('DOMContentLoaded', run); })(function(){   // 📲 the offline app holds this part inline, before the game's own script
const esc = UI.esc, $id = id => document.getElementById(id), P = CC_SWAP_UI;
const HELP = [{ic: '🌱', name: 'Lots of help', sub: '4 hints, Sniffy\'s clues, the ladder', lvl: 2, hints: 4}, {ic: '🔦', name: 'A little help', sub: '2 hints', lvl: 3, hints: 2}, {ic: '⚡', name: 'No help', sub: 'Only your nose', lvl: 4, hints: 0}];
const helpNow = () => { let n = 0; try{ n = Number(localStorage.getItem('cc_swap_help:' + S.player)) || 0; }catch(e){} return HELP[n] ? n : 0; };
const BASE = ['Closecret_swapwords', 'Closecret_maps', 'Closecret_ranks1', 'Closecret_ranks2', 'Closecret_ranks3', 'Closecret_ranks4', 'Closecret_swap1', 'Closecret_swap2', 'Closecret_swap3', 'Closecret_swap4', 'Closecret_swap5'];
const ready = () => wordsReady().then(ok => ok && P.need('Closecret_swapwords')).then(ok => { if(!ok || !CCW.init(window.CC_SWAP)) return false; BASE.slice(1).forEach(n => P.need(n)); farReady(); return true; });   // the rest loads while everybody is writing

// ---- part one: hide a word ----
const low = w => String(w || '').toLowerCase(), clock = ms => WordSwap.secs(ms), closest = g => g > 0 ? 1000000 - g : Infinity;   // WordSwap keeps words in capitals; g = how close (higher = closer)
let A = null, TICK = 0;
const PADS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm⌫'], PKS = [['animals', '🐾', 'Animals'], ['food', '🍔', 'Food'], ['home', '🏠', 'Home'], ['nature', '🌦️', 'Nature'], ['go', '🚗', 'Go']];
let W = null;
function shut(){ clearInterval(TICK); W = null; const e = $id('csw-scr'); if(e) e.remove(); }
function write(api){
  shut(); A = api; const scr = document.createElement('section'); scr.id = 'csw-scr';
  scr.innerHTML = '<header><button type="button" class="csw-out" aria-label="Leave the game" data-sound="tap">◀</button><b>Round ' + api.round + ' of ' + api.rounds + '</b><span class="csw-t" aria-label="Time to write"></span></header><div class="csw-strip"></div><div class="csw-in"></div>';
  document.body.append(scr); scr.querySelector('.csw-out').onclick = () => api.ask(); const t = scr.querySelector('.csw-t'), sec = () => { const n = api.left(); t.textContent = '⏱ ' + n + 's'; t.classList.toggle('hurry', n <= 15); }; sec(); TICK = setInterval(sec, 500);
  const el = scr.querySelector('.csw-in'); W = {api, el, txt: '', c: CCW.check(''), pack: null, six: [], seen: [], sent: false};
  el.innerHTML = '<div class="csw"><div class="csw-l"><h2>Hide a secret word</h2><p class="csw-how">Friends find it by what it <b>means</b>, not by its letters.</p>' +
    '<div class="csw-ex" aria-label="Example: the secret is dog. Puppy is hot. Dot is freezing."><span class="s">🐶 dog</span><span class="h"><b>puppy</b><i>🔥 hot</i></span><span class="c"><b>dot</b><i>🥶 far away</i></span></div>' +
    '<div class="csw-ideas"><div class="csw-tabs" role="group" aria-label="Ideas">' + PKS.map(p => '<button type="button" data-pk="' + p[0] + '" data-sound="pop"><i>' + p[1] + '</i>' + p[2] + '</button>').join('') + '</div><div class="csw-six"></div></div></div>' +
    '<div class="csw-r"><div class="csw-box"><input id="csw-in" maxlength="16" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Your secret word" aria-label="Your secret word"></div>' +
    '<div class="csw-say" aria-live="polite"></div><button type="button" class="csw-go" data-sound="none" disabled>🔒 Hide it</button>' +
    '<div class="csw-pad">' + PADS.map(r => '<div class="row">' + [...r].map(ch => '<button type="button" class="cc-key" data-k="' + ch + '" data-sound="none" aria-label="' + (ch === '⌫' ? 'Delete' : ch) + '">' + ch + '</button>').join('') + '</div>').join('') + '</div></div></div>';
  const inp = $id('csw-in'), touchy = document.body.classList.contains('touchy'); if(touchy){ inp.readOnly = true; inp.setAttribute('inputmode', 'none'); }
  inp.addEventListener('input', () => typed(inp.value)); inp.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); hide(); } });
  el.querySelector('.csw').addEventListener('click', e => { const b = e.target.closest('button'); if(!b || !W || W.sent) return;
    if(b.dataset.pk){ W.pack = b.dataset.pk; six(); return; } if(b.dataset.more){ six(); return; }
    if(b.dataset.w){ UISound.play('pop'); set(b.dataset.w); return; } if(b.classList.contains('csw-go')) hide(); });
  el.querySelectorAll('.csw-pad button').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); if(!W || W.sent) return; b.classList.add('pz-down'); UISound.play('tap'); const k = b.dataset.k; set(k === '⌫' ? W.txt.slice(0, -1) : (W.txt + k).slice(0, 16)); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, () => b.classList.remove('pz-down'))); });
  W.pack = 'animals'; six(); say(); if(!touchy) setTimeout(() => { try{ inp.focus(); }catch(e){} }, 200);
}
function set(t){ const i = $id('csw-in'); if(i) i.value = t; typed(t); }
function typed(t){ if(!W || W.sent) return; W.txt = t; W.c = CCW.check(t); say(); }
function six(){ const s = CCW.ideas(W.pack, 5, W.seen); W.seen = W.seen.concat(s.map(x => x.word)).slice(-60);
  W.el.querySelectorAll('[data-pk]').forEach(b => { const on = b.dataset.pk === W.pack; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  W.el.querySelector('.csw-six').innerHTML = s.map(x => '<button type="button" data-w="' + x.word + '" data-sound="none"><i>' + x.pic + '</i>' + esc(x.word) + '</button>').join('') + '<button type="button" class="more" data-more="1" data-sound="pop"><i>🔄</i>More</button>'; }
function say(){
  const box = W.el.querySelector('.csw-say'), c = W.c, s = c.word && CCW.secret(c.word), go = W.el.querySelector('.csw-go');
  box.className = 'csw-say ' + (c.k || 'idle'); go.disabled = !(c.k === 'green' || c.k === 'amber'); go.textContent = go.disabled ? '🔒 Hide it' : '🔒 Hide “' + c.word + '”';
  const chips = a => a.map(w => { const x = CCW.secret(w); return '<button type="button" data-w="' + w + '" data-sound="none">' + (x && x.pic ? x.pic + ' ' : '') + esc(w) + '</button>'; }).join('');
  box.innerHTML = !c.k ? '<p>Pick something everybody knows: a thing you can see, touch, eat or do.</p>'
    : '<p>' + (c.k === 'green' ? (s.pic || '👍') + ' ' : c.k === 'amber' ? '🤔 ' : '🐶 ') + esc(c.line) + '</p>' + (c.tries.length ? '<div class="tr">' + chips(c.tries) + '</div>' : '') +
      (c.k === 'green' && c.near.length ? '<p class="nr">Your friend gets warm with <b>' + c.near.map(esc).join('</b>, <b>') + '</b></p>' : '');
}
function hide(){ if(!W || W.sent) return; if(!(W.c.k === 'green' || W.c.k === 'amber')){ UISound.play('error'); return; }
  if(!W.api.submit(W.c.word)){ UISound.play('error'); const why = game.why(W.api.cfg, W.c.word, W.api.used); if(why) W.el.querySelector('.csw-say').innerHTML = '<p>🐶 ' + esc(why) + '</p>'; } }
// my word is in (or the time ran out): the word maker rests, the line says who we wait for
function rest(big, small){ if(!W) return; W.sent = true; W.el.innerHTML = '<div class="csw-done"><i>' + (big || '🐶') + '</i><h2>' + small + '</h2><p class="csw-how">Friends will hunt it by its <b>meaning</b>.</p><p class="csw-wait" aria-live="polite"></p></div>'; }
function sealed(w){ const s = CCW.secret(low(w)); UISound.play('success'); rest(s && s.pic, '“' + esc(low(w)) + '” is hidden!'); }
function late(){ rest('🐶', 'Time is up. Sniffy hides a word for you.'); }
function wait(h){ const e = W && W.el.querySelector('.csw-wait'); if(e) e.innerHTML = h; }
const timeUp = () => W && (W.c.k === 'green' || W.c.k === 'amber') ? W.c.word : '';

// ---- part two: hunt the word you got ----
let H = null;   // the hunt now: {api, word}
function play(word, api){
  word = low(word); A = api; const s = CCW.secret(word), me = H = {api, word}, go = () => { if(H !== me) return; shut(); const h = HELP[(api.cfg && api.cfg.help) || 0] || HELP[0];
    P.begin(h.lvl, Object.assign({}, LEVELS[h.lvl], {hints: h.hints, cat: false, pic: false, guided: false, nums: true, pack: 'everything', theme: '🤝 Secret Swap'}), s, window.CCMaps ? P.map() : 'garden', {from: api.by || ''}); BAR.score(points(api.wins)); };
  if(window.CC_RANKS && CC_RANKS[word] && GameParts.has('Closecret_maps')) return go();
  UI.loading(GAME_ID); Promise.all([P.need(s.part), P.need('Closecret_maps')]).then(([ok]) => { UI.loaded(); if(H !== me) return; if(ok && window.CC_RANKS && CC_RANKS[word]) return go();
    UISound.play('error'); UI.toast('📡 The hunt did not load. Trying again…', 'err'); setTimeout(() => { if(H === me) play(word, api); }, 3000); });
}
// the page tells every guess: the warmest rank so far → the strip (icon + number) and the tie-break (closer = higher)
P.onGuess = R => { if(!H) return; const b = CCE.band(R.best); H.api.progress({n: R.guesses.length, g: isFinite(R.best) ? 1000000 - R.best : 0, x: isFinite(R.best) && !R.found ? b.icon + ' #' + (R.best < 1000 ? R.best : Math.round(R.best / 1000) + 'k') : b.icon}); };
P.onFound = R => { if(H) H.api.done({n: R.guesses.length}); };
// the room stops a board: {won, mine, w} the round is over, everything else = put the board away
function stop(o){
  H = null; if(o && 'won' in o){ try{ WordPool.prefetch(room.V.hist[room.V.hist.length - 1].words.map(x => low(x.w))); }catch(e){} if(!G) return; G.R.over = true; if(o.won) markDone(low(o.w)); else if(o.mine) showMsg('🐶 The secret was <b>' + esc(low(o.w)) + '</b>.'); return; }
  shut(); P.stop(); const e = $id('ws-strip'); if(e) e.remove();
}
const trail = p => { const r = closest(p.g); return isFinite(r) ? CCE.band(r).icon + ' #' + r.toLocaleString('en-US') : ''; }, warm = p => closest(p.g) <= 50;
const points = wins => 300 * wins;
// my three rounds → the board + the feats: words I found, my hidden words and how many of them were found
function save(o){
  const V = room.V, all = V ? V.hist.reduce((a, h) => a.concat(h.words), []) : [], got = all.filter(x => x.to === V.you && x.done), hid = all.filter(x => x.from === V.you && !x.by), st = {found: got.length, guesses: all.filter(x => x.to === (V && V.you)).reduce((n, x) => n + x.n, 0), games: 1};
  if(got.length) st.fewest = Math.min(...got.map(x => x.n)); if(hid.length){ st.hid = hid.length; st.hidFound = hid.filter(x => x.done).length; }
  saveWin(0, {timeSec: Math.max(1, Math.round(o.ms / 1000)), stars: o.won ? 3 : o.wins ? 2 : 1, score: o.points, theme: '📱 Secret Swap', cleared: false, stats: st});
}

const game = {
  id: GAME_ID, game: 'Closecret', title: GAME_NAME, icon: GAME_ICON, page: 'closecret', mode: 'Secret Swap', url: WEBAPP_URL + '?page=closecret',
  me: () => S.player, avatar: n => myAvatar(n), cover: () => Cover, toMenu(){ shut(); backToMenu(); openCover(); },
  cfg: () => ({help: helpNow()}), label: c => (HELP[c.help] || HELP[0]).name,
  rows: () => [{k: 'help', icon: '🐶', label: 'Help', title: 'How much help in the hunt?', cur: helpNow(), opts: HELP.map((h, i) => ({v: i, ic: h.ic, name: h.name, sub: h.sub})), pick: (v, done) => { try{ localStorage.setItem('cc_swap_help:' + S.player, String(v)); }catch(e){} done(); }}],
  ready, why: (cfg, w, used) => { const c = CCW.check(w); return !(c.k === 'green' || c.k === 'amber') ? c.line || 'Type a word first.' : (used || []).includes(c.word.toUpperCase()) ? '“' + c.word + '” was already in this game. Hide a new one.' : ''; },
  idea: (cfg, used, rnd) => CCW.idea((used || []).map(low), rnd), write, sealed, timeUp, late, play, stop,
  strip: () => document.querySelector('#csw-scr .csw-strip') || document.querySelector('#cc-side .cc-tools'), wait,
  close: warm, near: (p, o) => warm(p) && !warm(o), onNear: n => { try{ UI.callout(n + ' is getting hot!', {who: 'me', rank: 'small'}); }catch(e){} },
  tiles: w => { const s = CCW.secret(low(w)); return '<b class="csw-w">' + (s && s.pic ? s.pic + ' ' : '') + esc(low(w)) + '</b>'; },
  mean: w => { const s = CCW.secret(low(w)); return {e: '', m: secretMean(s, low(w))}; }, open: (ws, i) => openDict(ws.map(low), i, 'result'),
  got: (x, n) => x.g ? n + ' got as close as ' + trail(x) : n + ' was still looking', points, save,
  say: {helper: 'Sniffy', did: 'found it', rule: 'Everyone hunts at the same time. The first to find it wins.', first: 'Hide a secret word for a friend!', next: 'Hide a new secret', nobody: 'Nobody found a secret', took: 'Found in ', champ: 'the best sniffer', none: 'Every secret stayed hidden', keep: 'Keep hunting'}
};
const room = WordSwap.make(game);
GameParts.css('Closecret_swap', `
body.cc-story{--ws-wall:linear-gradient(180deg,#8A2A1A,#3E1A0C 80%);--ws-plate:linear-gradient(180deg,#FFF6DF,#F3DDB0);--ws-edge:#C49A5A;--ws-ink:#3E2A10;--ws-soft:#7A2E0E;--ws-gold:linear-gradient(180deg,#FFE9A8,#FFD45E 45%,#E9A23A);--ws-row:rgba(255,255,255,.6);--ws-title:#FFE3B0;}
#csw-scr{position:fixed;inset:0;z-index:700;display:flex;flex-direction:column;gap:8px;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px var(--safe-b,20px);background:linear-gradient(180deg,#FFE3B0,#F6F1DA 48%,#CFE6B0);color:#3E2A10;font-family:SPThai,'Fredoka',sans-serif;user-select:none;-webkit-user-select:none;}
#csw-scr header{display:flex;align-items:center;gap:10px;font-size:1.05rem;} #csw-scr header b{flex:1;text-align:center;} .csw-out{width:44px;height:44px;border:2px solid #C49A5A;border-radius:12px;background:#FFF9EC;color:#7A2E0E;font-size:1.05rem;cursor:pointer;} .csw-t{min-width:58px;text-align:right;font-weight:700;font-variant-numeric:tabular-nums;} .csw-t.hurry{color:#C2280F;}
.csw-strip{display:flex;width:min(720px,100%);margin:0 auto;} .csw-strip .ws-c{background:#7A2E0E;} .csw-strip .ws-c.ok{background:#256B45;} .csw-in{flex:1 1 auto;min-height:0;width:min(1200px,100%);margin:0 auto;}
.csw-done{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;} .csw-done i{font-style:normal;font-size:5rem;line-height:1;} .csw-done h2{margin:0;font-size:1.6rem;color:#7A2E0E;} .csw-wait{margin:0;min-height:1.4em;font-weight:700;} .csw-w{font:700 1.15rem SPThai,'Fredoka',sans-serif;color:#7A2E0E;}
#scr-play.swap .cc-tools .cc-tool{flex:0 0 auto;padding:0 8px;font-size:.82rem;} #scr-play.swap .ws-c{overflow:hidden;} #scr-play.swap .cc-tools .ws-c{height:40px;}
#scr-play.swap .cc-wrap.short .cc-side{grid-template-rows:auto auto auto minmax(0,1fr);} #scr-play.swap .cc-wrap.short .cc-tools{display:contents;} #scr-play.swap .cc-wrap.short #btn-hint{grid-column:2;grid-row:1;} #scr-play.swap .cc-wrap.short #ws-strip{grid-column:1 / -1;grid-row:2;} #scr-play.swap .cc-wrap.short .ws-c{height:34px;} #scr-play.swap .cc-wrap.short .ws-c img{height:30px;} #scr-play.swap .cc-wrap.short .cc-msg{grid-row:3;} #scr-play.swap .cc-wrap.short .cc-list{grid-row:4;}
.csw{height:100%;display:grid;grid-template-columns:minmax(0,1fr);align-content:center;gap:10px;color:#3E2A10;font-family:SPThai,'Fredoka',sans-serif;}
.csw-l,.csw-r{display:flex;flex-direction:column;gap:8px;min-width:0;}
.csw h2{margin:0;text-align:center;font-size:1.45rem;line-height:1.1;color:#7A2E0E;} .csw-how{margin:0;text-align:center;font-size:1rem;line-height:1.25;} .csw-how b{color:#C2370F;}
.csw-ex{display:flex;align-items:center;justify-content:center;gap:8px;font-size:.95rem;} .csw-ex span{display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:12px;white-space:nowrap;} .csw-ex i{font-style:normal;font-size:.85rem;}
.csw-ex .s{background:#7A2E0E;color:#FFF6DA;font-weight:700;} .csw-ex .h{background:#FFD9B8;} .csw-ex .c{background:#D6EBFB;}
.csw-tabs{display:flex;gap:5px;margin-bottom:6px;} .csw-tabs button{flex:1 1 0;min-width:0;min-height:44px;border:2px solid transparent;border-radius:12px;background:transparent;color:#6B4A1E;font:600 .8rem SPThai,'Fredoka',sans-serif;padding:2px 0;cursor:pointer;} .csw-tabs i{display:block;font-style:normal;font-size:1.15rem;line-height:1.1;}
.csw-tabs button.on{background:#FFF8E8;border-color:#E8452C;color:#7A2E0E;}
.csw-six{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;} .csw-six button{min-height:48px;border:2px solid #D2AE70;border-radius:14px;background:#FFF9EC;color:#3E2A10;font:600 1rem SPThai,'Fredoka',sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;padding:2px 4px;cursor:pointer;overflow:hidden;} .csw-six i{font-style:normal;font-size:1.25rem;}
.csw-six .more{background:transparent;border-style:dashed;}
.csw-box input{width:100%;box-sizing:border-box;height:54px;border:3px solid #C49A5A;border-radius:16px;background:#fff;color:#3E2A10;text-align:center;font:700 1.5rem SPThai,'Fredoka',sans-serif;} .csw-box input:focus{outline:3px solid #FFC845;}
.csw-say{min-height:84px;border-radius:14px;padding:8px 10px;box-sizing:border-box;background:rgba(255,250,236,.85);display:flex;flex-direction:column;justify-content:center;gap:6px;text-align:center;line-height:1.25;} .csw-say p{margin:0;} .csw-say.green{background:#DDF3DC;} .csw-say.amber{background:#FFEBB8;} .csw-say.no{background:#DCEBF8;}
.csw-say .nr{font-size:.92rem;} .csw-say .tr{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;} .csw-say .tr button{min-height:40px;border:2px solid #3BB273;border-radius:12px;background:#fff;color:#1F5C3A;font:700 .98rem SPThai,'Fredoka',sans-serif;padding:0 12px;cursor:pointer;}
.csw-go{min-height:54px;border:3px solid #FFF6DA;border-radius:999px;background:linear-gradient(90deg,#E9793A,#E8452C);color:#fff;font:700 1.2rem SPThai,'Fredoka',sans-serif;box-shadow:0 5px 0 #8A2A1A;cursor:pointer;} .csw-go:disabled{background:#CDBFA6;color:#6B5A3C;box-shadow:0 5px 0 #A8977A;cursor:default;}
.csw-pad{display:none;flex-direction:column;gap:5px;} body.touchy .csw-pad{display:flex;} .csw-pad .row{display:flex;gap:4px;justify-content:center;}
.csw-six button:active,.csw-tabs button:active,.csw-say .tr button:active{transform:translateY(2px);}
@media (orientation:landscape){ .csw{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:center;} }
@media (orientation:landscape) and (max-height:480px){ #csw-scr{gap:3px;padding-top:calc(env(safe-area-inset-top,0px) + 4px);} .csw-out{height:40px;} #csw-scr .ws-c{height:36px;} #csw-scr .ws-c img{height:32px;} .csw{gap:12px;} .csw h2{font-size:1.15rem;} .csw-how{font-size:.88rem;} .csw-l,.csw-r{gap:5px;} .csw-six button{min-height:40px;font-size:.9rem;} .csw-tabs{margin-bottom:3px;} .csw-tabs button{min-height:40px;font-size:.72rem;} .csw-box input{height:40px;font-size:1.2rem;} .csw-say{min-height:62px;padding:4px 8px;font-size:.88rem;} .csw-go{min-height:42px;font-size:1rem;} .csw-pad .cc-key{height:32px;} }
@media (min-width:900px) and (min-height:600px){ .csw h2{font-size:2.2rem;} .csw-how{font-size:1.25rem;} .csw-ex{font-size:1.15rem;} .csw-l,.csw-r{gap:16px;} .csw-six button{min-height:72px;font-size:1.25rem;} .csw-six i{font-size:1.8rem;} .csw-tabs button{font-size:1rem;min-height:60px;} .csw-tabs i{font-size:1.5rem;} .csw-box input{height:72px;font-size:2rem;} .csw-say{min-height:120px;font-size:1.15rem;} .csw-go{min-height:64px;font-size:1.4rem;} }
@media (max-height:700px) and (orientation:portrait){ .csw{gap:6px;} #csw-scr{gap:5px;} .csw-how{font-size:.88rem;} .csw-ex{font-size:.85rem;gap:5px;} .csw-ex span{padding:3px 8px;} .csw-l,.csw-r{gap:5px;} .csw h2{font-size:1.2rem;} .csw-six button{min-height:42px;} .csw-say{min-height:74px;padding:5px 8px;font-size:.92rem;} .csw-box input{height:46px;} .csw-go{min-height:46px;} }
@media (max-height:650px) and (orientation:portrait){ .csw{gap:4px;} .csw-say{min-height:66px;} .csw-tabs{margin-bottom:3px;} }
`);
window.CCSwap = {game, room, rows: room.rows, write, play, stop, HELP, ask: () => { if(A) A.ask(); }, now: () => ({W, H}), version: 'cc-sw1'};
GameParts.loaded('Closecret_swap', 'cc-sw1');
});
