
/* ================= ① CONFIG ================= */
const GAME_ID = 'imaword';
const GAME_NAME = 'ImaWord';
const GAME_ICON = '🖼️';
const GAME_VERSION = '0.5.0';           // iw-r3 — 🗂️ 6 ways to play (4 Pics · Sound Alike · Word Chain · Inventor Lab · Daily)
const GAME_GOAL = 'Clap 2 pictures into 1 word!';
const GAME_STEPS = ['learn', 'understand', 'create', 'improvise'];   // 🌟 the 11 Steps of Creation this game trains (Motto.STEPS keys)
const MOOD_FAMILY = 'think';          // 🎵 a bright bubbling lab until the 🎵 lane gives ImaWord its own recipe
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting ImaWord ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Two pictures make one word: ☀️ + 🌸 = SUNFLOWER.', 'Tap the letters to fill the slots (tap a slot to send its letter back). Right = your avatar CLAPS the two pictures into the new one.', 'Stuck? 🤖 Mixo pops out a letter (💡), 🧹 sweeps Jumbles the raccoon\'s fake letters back to his crate, 🔤 says the first picture\'s word. Every word you make goes into your 📖 word journal.', 'More ways: 🖼️ 4 Pics 1 Word (one word fits 4 pictures) · 🔊 Sound Alike (say the pictures out loud: 🥧 + 🐀 = PIRATE) · 🔗 Word Chain (the 2nd picture starts the next word) · ✏️ Inventor Lab (clap ANY 2 pictures, name your invention, the family votes ⭐) · 🌟 Daily ImaWord (one word a day for the whole family).', '⏱️ One-minute sprint: solve as many hard pictures as you can in 60 seconds. Tap 📱 Own devices and 2 to 4 players race on their own phones, all with the same pictures.'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const stClamp = (v, a, b) => Math.max(a, Math.min(b, v));   // (AvatarKit owns `clamp`, `rnd`, `emo`, `shade` … — never redeclare them)
const S = {players: [], progress: {}, settings: {}, avatars: {}, lsk: {}, player: '', age: '', done: {}, words: {}};   // done = solved puzzle ids per player (server) · words = 📖 Words_<Name> rows
let G = null, rafId = 0, lockHandle = null;
$('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + PACKS + MODES ================= */
// the rules of each level live in ImaWordEngine.LEVELS (fakes · labels · count · hints · skip · run · 💀 timer); these are the menu words
const ENG = window.ImaWordEngine, PUZZLES = (ENG && ENG.PUZZLES) || [];
const LEVELS = [
  {name: 'Basic', emoji: '🌱', guided: true, blurb: 'Picture names shown · only the right letters'},
  {name: 'Junior', emoji: '🐣', blurb: 'Names hidden · 2 fake letters'},
  {name: 'Intermediate', emoji: '🔦', blurb: '4 fake letters · longer words'},
  {name: 'Hard', emoji: '⚡', blurb: '6 fake letters · no skipping'},
  {name: 'Extreme', emoji: '🌋', blurb: 'How many letters? You find out!'},
  {name: 'Hardcore', emoji: '💀', hardcore: true, blurb: '45 s a word · no hints · points ×3'}
].map((L, i) => Object.assign({}, ENG.LEVELS[i], L));
// 🗺️ the "map" = a picture pack (🎉 Mixed = every pack). A thin pack is topped up from the others so a run is always full.
const PACKS = [
  {k: 'mixed', icon: '🎉', name: 'Mixed'}, {k: 'animals', icon: '🐾', name: 'Animals'}, {k: 'food', icon: '🍔', name: 'Food'}, {k: 'home', icon: '🏠', name: 'Home'},
  {k: 'nature', icon: '🌦️', name: 'Nature'}, {k: 'go', icon: '🚗', name: 'Things that go'}, {k: 'school', icon: '🏫', name: 'School'}
];
// 🗂️ MODE GROUPS (mg-1) · iw-r3: 6 ways to play in 4 groups (same groups + order as Code.gs MODE_GROUPS_.imaword · the ids = MODES_ rows). A mode opens with its level
// (ENG.MODE_MIN: 🔗 Chain at 🐣 Junior · 🖼️ 4 Pics at 🔦 Intermediate · 🔊 Sound Alike at ⚡ Hard · 🎞️ 6 Pics at 🔥 Extreme, iw-r9 · 🧩 Triple Plus at 🔦 Intermediate, iw-r10) — until then its card says when.
const MODE_GROUPS = [
  {k: 'classic', icon: '🧩', en: 'Classic', th: 'คลาสสิก', c: '#FF9A2E'},
  {k: 'play', icon: '🔤', en: 'Word play', th: 'เล่นคำ', c: '#3FA9E0'},
  {k: 'make', icon: '✏️', en: 'Make', th: 'ประดิษฐ์', c: '#9B6BFF'},
  {k: 'daily', icon: '🌟', en: 'Daily', th: 'รายวัน', c: '#2EB872'},
  {k: 'duo', icon: '👥', en: 'Play together', th: 'เล่นด้วยกัน', c: '#FF5A7A'}   // 👥 iw-r12: two players, one device (ImaWordDuel.html)
];
const MODES = [
  {k: 'plus', g: 'classic', icon: '☀️', name: 'Picture Plus', short: 'Picture Plus', type: 'A picture-word puzzle', sub: '☀️ + 🌸 = SUNFLOWER — 2 pictures make 1 word'},
  {k: 'tri', g: 'classic', icon: '🧩', name: 'Triple Plus', short: 'Triple Plus', type: 'A picture-word puzzle', sub: '🐄 + 👦 + 👒 = COWBOY HAT — clap twice!'},   // 🧩 iw-r10
  {k: 'four', g: 'classic', icon: '🖼️', name: '4 Pics 1 Word', short: '4 Pics', type: 'A find-the-link puzzle', sub: '🔥 🚒 🧯 🌋 — 1 word fits all 4'},
  {k: 'six', g: 'classic', icon: '🎞️', name: '6 Pics 1 Word', short: '6 Pics', type: 'A find-the-link puzzle', sub: '6 pictures, 1 word — some are tricky!'},   // 🎞️ iw-r9
  {k: 'sound', g: 'play', icon: '🔊', name: 'Sound Alike', short: 'Sound Alike', type: 'A say-it-out-loud puzzle', sub: '🥧 + 🐀 sounds like PIRATE!'},
  {k: 'chain', g: 'play', icon: '🔗', name: 'Word Chain', short: 'Word Chain', type: 'A keep-it-going puzzle', sub: 'SEA·HORSE → HORSE·SHOE → …'},
  {k: 'lab', g: 'make', icon: '✏️', name: 'Inventor Lab', short: 'Inventor Lab', type: 'A make-your-own game', sub: '🐱 + 🚀 = ? Invent it — family votes ⭐'},
  {k: 'daily', g: 'daily', icon: '🌟', name: 'Daily ImaWord', short: 'Daily', type: 'A one-a-day puzzle', sub: 'One word a day for the whole family'},
  {k: 'duel', g: 'duo', icon: '👥', name: '1 v 1 · one device', short: '1 v 1', type: 'A two-player puzzle', sub: 'Take turns or race — steal a missed word! 🥷'},   // 👥 iw-r12
  {k: 'sprint', g: 'duo', icon: '⏱️', name: 'One-minute sprint', short: 'Sprint', type: 'A race-the-clock puzzle', sub: 'Most hard pictures in 60 seconds. Alone, or 2 to 4 on own phones'}   // ⏱️ iw-sp1 (ImaWordSprint.html)
];
window.MODE_TYPE = {}; MODES.forEach(m => { window.MODE_TYPE[m.k] = m.type; });
const LEVEL_MODES = {plus: 1, tri: 1, four: 1, six: 1, sound: 1, chain: 1, duel: 1};   // modes that use the 🗺️ pack + 🎚️ level picks (lab + daily have their own box)
const modeOf = k => MODES.find(m => m.k === k) || MODES[0];
const modeLocked = k => !canPlay(ENG.MODE_MIN[k] || 0);
// 👥 iw-r12: 1 v 1 plays one of the puzzle modes (Picture Plus · Triple Plus · 4 Pics · Sound Alike) — the level + pack picks follow THAT mode
const dmode = () => PICK.mode === 'duel' && window.IwDuel ? IwDuel.mode() : PICK.mode;
const minLevelName = k => { const L = LEVELS[ENG.MODE_MIN[k] || 0]; return L.emoji + ' ' + L.name; };
const pad2 = n => String(n).padStart(2, '0');
const todayStr = () => { if(S.today) return S.today; const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };   // the server's day (getLevelGameData out.today), else this device's
const dayLabel = () => new Date(todayStr() + 'T12:00:00').toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'});
const PART_OF = mode => null;   // 🌱 born split: a big new mode (4 Pics sets, chains) = a part file, mapped here
function partReady(mode){ const f = PART_OF(mode); return !f || (typeof GameParts !== 'undefined' && GameParts.has(f)); }

/* ================= ③ ENGINE = ImaWordEngine (ImaWordEngine.html) — pure rules, node-tested; the page only shows + animates it ================= */

/* ================= ④ SETUP PAGE ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const MULTI = m => m === 'four' || m === 'six';   // 🖼️ 4 Pics + 🎞️ 6 Pics (iw-r9): N pictures share 1 word — no parts, no 🔤 first word, no labels
const PICK = {mode: 'plus', pack: 'mixed', lvl: 0, labels: false, skin: 'classic'};
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
  titleFlip(name === 'play' ? null : $('scr-' + name).querySelector('.iw-title'));
}
// 🏷️ title rows: the code logo's 9 SUNFLOWER tiles flip in one by one, hold, and flip in again every ~6 s (Aowu's pick 2)
const TF = {cv: null, t0: 0, raf: 0};
function titleFlip(cv){
  cancelAnimationFrame(TF.raf); TF.cv = cv; if(!cv || !window.IwLogo) return; TF.t0 = performance.now();
  const step = now => { if(TF.cv !== cv || !cv.isConnected || !cv.offsetParent) return;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(40, Math.round(r.width)), H = Math.round(W * 31 / 100);
    if(cv.width !== Math.round(W * dpr)){ cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const t = ((now - TF.t0) / 1000) % 6.2, show = stClamp((t - 0.35) / 1.3 * 9, 0, 9), g2 = cv.getContext('2d');
    g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, W, H); IwLogo.draw(g2, 'wide', 0, 0, W, 'classic', show); cv.dataset.show = show.toFixed(2);
    TF.raf = requestAnimationFrame(step); };
  TF.raf = requestAnimationFrame(step);
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
function canPlay(i){ const u = progressOf(S.player).unlocked || 0; return i === 5 ? u >= 5 : i <= u; }
// 📖 iw-r2: solved puzzle ids live with the PLAYER on the server (Settings ImaWord_<Name> = {done}) — new batches feel new on every device.
// The device keeps only ids not sent yet (iw-r1's device list is sent with the first save, then cleared); saveImaWord also fills the shared
// 📖 word journal (Settings Words_<Name>, the Collection page's cards) with each word's kid meaning + picture.
const DONE_KEY = name => 'sp_imaword_done:' + (name || '');
function devIds(name){ try{ return JSON.parse(localStorage.getItem(DONE_KEY(name)) || '[]') || []; }catch(e){ return []; } }
function setDev(name, ids){ try{ if(ids.length) localStorage.setItem(DONE_KEY(name), JSON.stringify(ids.slice(-3000))); else localStorage.removeItem(DONE_KEY(name)); }catch(e){} }
function doneIds(name){ return ENG.mergeDone((S.done || {})[name], devIds(name)); }
function readServerDone(){ S.done = {}; S.words = {}; S.players.forEach(p => { let d = {}, w = []; try{ d = JSON.parse(S.settings['ImaWord_' + p.Name] || '{}') || {}; }catch(e){ d = {}; }
  try{ w = JSON.parse(S.settings['Words_' + p.Name] || '[]') || []; }catch(e){ w = []; } S.done[p.Name] = ENG.mergeDone(d.done || []); S.words[p.Name] = Array.isArray(w) ? w : []; }); }
function saveJournal(name, ids, rows){
  rows = rows || []; const pre = ENG.mergeDone(devIds(name), ids); if(pre.length) setDev(name, pre.filter(x => !(S.done[name] || []).includes(x)));   // on the device at once (📖 count) until the server says OK
  rows.forEach(r => { const L = S.words[name] || (S.words[name] = []), i = L.findIndex(x => x[0] === r.w); if(i >= 0) L[i][1] = (Number(L[i][1]) || 1) + 1; else L.unshift([r.w, 1, '', r.m, r.e]); });
  const wp = window.WordPool; if(!wp || !rows.length) return sendIma(name, ids, rows);
  // 📚 iw-r3b: words the pool knows in kid words → the shared journal (pool meanings + 'imaword'); the rest keep ImaWord's own kid meaning
  wp.prefetch(rows.map(r => r.w)).then(() => { const pool = [], own = []; rows.forEach(r => (poolKid(wp.peek(r.w)) ? pool : own).push(r));
      if(pool.length) wp.journal(name, pool.map(r => ({w: r.w, e: r.e})), GAME_ID); window.IW_JOURNAL = {pool: pool.map(r => r.w), own: own.map(r => r.w)}; sendIma(name, ids, own); },
    () => sendIma(name, ids, rows));
}
function sendIma(name, ids, rows){
  const send = ENG.mergeDone(devIds(name), ids); if(!send.length && !(rows || []).length) return;
  setDev(name, send.filter(x => !(S.done[name] || []).includes(x)));   // until the server says OK
  if(!(window.google && google.script && google.script.run)) return;
  google.script.run.withSuccessHandler(res => { S.done[name] = ENG.mergeDone(S.done[name], send); setDev(name, devIds(name).filter(x => !send.includes(x))); window.IW_SAVED = res; })
    .withFailureHandler(() => {}).saveImaWord(name, send.slice(-400), (rows || []).slice(0, 40));
}
const wordOf = p => ENG.say ? ENG.say(p) : p.word;
/* ================= 📖 MEANINGS + WORD BOOK + JOURNAL → 📚 the shared WordPool kit (iw-r3b, wp-1) =================
   The meaning of a word = WordPool (a grown-up's fix in the sheet → the pool's kid words); while the pool only has 🧑 grown-up words for one
   (k false — 75 of ImaWord's 108 on wp-1, some the wrong sense for a picture game: SEAHORSE = a walrus), ImaWord's OWN kid meaning stays.
   Tap the 📖 line = the shared card (WordPool.card) · 📖 My words = WordPool.book · solved words → WordPool.journal(name, words, 'imaword'). */
const BY_WORD = new Map(); function puzzleOf(w){ if(!BY_WORD.size) PUZZLES.forEach(p => { if(!BY_WORD.has(p.word)) BY_WORD.set(p.word, p); }); return BY_WORD.get(String(w || '').toUpperCase()); }
const poolKid = o => !!(o && o.m && (o.k || o.src === 'fix'));
function kidMeaning(p, o){ return poolKid(o) ? o.m : (ENG.meaningOf(p) || (o && o.m) || ''); }
// the line: at once from what is here (the round's words were prefetched), then the pool's answer if it comes later
function meaningOf(p, set){
  const wp = window.WordPool; if(!wp) return set(ENG.meaningOf(p));
  const now = wp.peek(p.word); set(kidMeaning(p, now)); if(now) return;
  wp.get(p.word, o => { if(o && !o.wait) set(kidMeaning(p, o)); });
}
function dictOpts(from){ return {game: GAME_ID, from, pic: w => { const p = puzzleOf(w); return p ? ENG.picOf(p) : ''; }, speak: t => speak(t),
  onOpen: () => { if(G) setPaused(true, 'dict'); }, onClose: () => { if(G) setPaused(false, 'dict'); }}; }
// 🃏 iw-r17 (Aowu 2026-12-13 11:53 "still so many words like POTHOLE, EARDRUM" in the 📖 Word Book): the book's chips + the word card show the word's Gemini sticker (Ta-da one, else a clue one) instead of the emoji pair — ImaWord-side only, WordPool untouched
const stickerURL = w => { w = String(w || '').toUpperCase(); const M = window.IwMash; return M ? (M.STK && M.STK[w]) || (M.CLU && M.CLU[w]) || '' : ''; };
function bookStickers(){ const card = document.getElementById('wpd-card'); if(!card) return;
  card.querySelectorAll('.wpd-chip[data-w]:not([data-iw])').forEach(b => { b.dataset.iw = '1'; const u = stickerURL(b.dataset.w); if(!u) return;
    const t = b.firstChild; if(t && t.nodeType === 3) t.textContent = b.dataset.w; const im = new Image(); im.src = u; im.alt = ''; im.className = 'iw-chip-stk'; b.insertBefore(im, b.firstChild); });
  const pic = card.querySelector('.wpd-pic:not([data-iw])'), wd = card.querySelector('.wpd-word'); if(pic && wd){ pic.dataset.iw = '1'; const u = stickerURL(wd.getAttribute('aria-label')); if(u){ pic.textContent = ''; const im = new Image(); im.src = u; im.alt = ''; im.className = 'iw-card-stk'; pic.appendChild(im); } } }
let BOOK_MO = null; function watchBook(){ bookStickers(); const card = document.getElementById('wpd-card'); if(!card || BOOK_MO || !window.MutationObserver) return; BOOK_MO = new MutationObserver(bookStickers); BOOK_MO.observe(card, {childList: true, subtree: true}); }
function openWordCard(words, at, from){ if(!window.WordPool){ speak(words[at || 0]); return; } WordPool.card(words, at || 0, dictOpts(from)); watchBook(); }
function closeBook(){ try{ if(window.WordPool && WordPool.isOpen()) WordPool.close(); }catch(e){} }
// 📖 My words = the shared word book: 🆕 this round's words first, then every ImaWord word this player made (newest first); a chip = its card
function openBook(){
  if(!S.player) return; const ids = doneIds(S.player), byId = new Map(PUZZLES.map(p => [p.id, p])), seen = new Set(), all = [];
  ids.slice().reverse().forEach(id => { const p = byId.get(id); if(p && !seen.has(p.word)){ seen.add(p.word); all.push(p.word); } });
  const total = new Set(PUZZLES.map(p => p.word)).size, fresh = ((G && G.done ? G.newWords : null) || []).filter((w, i, a) => a.indexOf(w) === i);
  if(!window.WordPool) return; UISound.play('pop');
  WordPool.book([{title: '🆕 THIS ROUND', words: fresh, bonus: true}, {title: 'ALL MY WORDS · ' + all.length + ' OF ' + total, words: all.filter(w => !fresh.includes(w))}],
    Object.assign(dictOpts('book'), {title: S.player + '\'s words — also in your Collection', empty: 'No words yet — make your first word! 🖼️ + 🖼️ = 📖', onOpen: null, onClose: null}));
  watchBook();
}
function bookCount(){ const b = $('btn-book'); if(b) b.textContent = '📖 My words · ' + new Set(doneIds(S.player).map(id => (PUZZLES.find(p => p.id === id) || {}).word).filter(Boolean)).size; }
function renderPlayers(){
  const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function skinOwned(){ return (S.lsk || {})[S.player] || 0; }
let DOOR = false;
function choosePlayer(name){
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : ''; invLoad(name);   // 🔬 iw-r13
  PICK.pack = PACKS.some(m => m.k === ls.get('pack')) ? ls.get('pack') : 'mixed';
  PICK.labels = ls.get('labels') === '1';
  PICK.mode = MODES.some(m => m.k === ls.get('mode')) && !modeLocked(ls.get('mode')) ? ls.get('mode') : 'plus'; PICK.lvl = levelOf(PICK.mode); fitLevel();
  const sk = typeof LetterSkins !== 'undefined' ? LetterSkins.get(name) : 'classic'; PICK.skin = sk === 'auto' || (typeof LetterSkins !== 'undefined' && !LetterSkins.canUse(sk, skinOwned())) ? 'classic' : sk;
  const link = UI.modeLink ? UI.modeLink(MODE_LINK) : MODE_LINK;
  if(link && MODES.some(m => m.k === link) && !modeLocked(link)){ PICK.mode = link; PICK.lvl = levelOf(link); fitLevel(); }   // ✨ ?mode= deep link (a locked one stays on the setup page)
  $('who-name').textContent = name; renderSetup(); showScreen('menu'); bookCount();
  if(devIds(name).length) saveJournal(name, [], []);
  try{ if(window.WordPool && WordPool.seen) WordPool.seen(name); }catch(e){}   // 🧠 iw-r6b: the words-seen list loads now, so ▶ Start picks never-met words at once   // ids from an earlier offline / iw-r1 game reach the server now
  if(link && PICK.mode === link) startSetup(); else openCover();
  if(!DOOR && window.Station && window.IwSprint){ DOOR = true; Station.params().then(p => { const c = String(p.link || '').replace(/[^0-9]/g, '').slice(0, 4); if(c.length === 4) IwSprint.door(c); }); }   // 📱 iw-sp1: a room's QR opens the room
  if(UI.alsoTry) UI.alsoTry({game: GAME_ID, player: name, current: () => PICK.mode, at: () => document.querySelector('#scr-menu .title'), skip: id => !MODES.some(m => m.k === id) || modeLocked(id), open: id => pickMode(id)});
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, logoSrc: window.IwLogo, logo: {kind: 'main'}, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 4}, own: C => { if(window.IwSprint) IwSprint.own(C); },   /* 📱 iw-sp1: ⏱️ sprint, everyone on their own phone */ steps: GAME_STEPS, acts: [GAME_ID + '.clap', GAME_ID + '.think', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: line => { Cover.hide(); const two = (line || []).filter(p => p.where === 'here'); if(two.length > 1 && window.IwDuel){ IwDuel.withPlayer(two[1].name); pickMode('duel'); if(two.length > 2) UI.toast('👥 One device is for 2 players. More players: 📱 Own devices'); } showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show(); titleFlip(null);
}
// a mode keeps the level inside what it opens (🔊 Sound Alike starts at ⚡ Hard …)
function fitLevel(){ const mn = ENG.MODE_MIN[dmode()] || 0; if(PICK.lvl < mn && lvOpen(mn)) PICK.lvl = mn; }
// 👥 iw-sp1 (Aowu 2026-12-25 "multiplay need hard images play"): 1 v 1 opens every level up to 🌋 Extreme for everyone and starts on ⚡ Hard (its own remembered level; the solo pick stays as it was)
const lvOpen = i => canPlay(i) || (PICK.mode === 'duel' && i <= 4);
function levelOf(mode){ if(mode === 'duel'){ const v = ls.get('duoLvl1'), n = v == null ? 3 : Number(v) || 0; return n <= 4 || canPlay(n) ? n : 3; } const n = Number(ls.get('lvl')) || 0; return canPlay(n) ? n : 0; }
function pickMode(k){
  if(!MODES.some(m => m.k === k)) return 'stop';
  if(modeLocked(k)){ UISound.play('error'); UI.toast(modeOf(k).icon + ' ' + modeOf(k).name + ' opens at ' + minLevelName(k) + ' — clear the level before it 🔓'); return 'stop'; }
  if((k === 'duel') !== (PICK.mode === 'duel')) PICK.lvl = levelOf(k); PICK.mode = k; ls.set('mode', k); fitLevel(); renderSetup(); return false;
}
// ✨ MODE SPOTLIGHT (modes-3, built in): which way to play is picked · open one (modegroups.js · modes3.js) — startGame / startLab call UI.modeTried
function msNow(){ return PICK.mode; }
function msOpen(id){ pickMode(id); }
function renderSetup(){
  // 🎮 1. ways to play — 6 modes in 4 groups (🔒 = opens with a later level)
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => { const lock = modeLocked(m.k); return Object.assign({}, m, {on: m.k === PICK.mode, soon: lock, sub: lock ? '🔒 Opens at ' + minLevelName(m.k) : m.sub}); }), {onPick: k => pickMode(k), next: () => LEVEL_MODES[PICK.mode] ? $('level-head') : $('mode-extra'), moreText: '👇 More below'});
  const lvlMode = !!LEVEL_MODES[PICK.mode], mn = ENG.MODE_MIN[dmode()] || 0, M0 = modeOf(dmode());
  ['map-head', 'map-list', 'level-head', 'level-list'].forEach(id => $(id).classList.toggle('hidden', !lvlMode));
  $('opt-head').textContent = lvlMode ? '⚙️ 4. Options' : '⚙️ 3. Options'; renderExtra();
  // 🗺️ 2. picture pack
  const mb = $('map-list'); mb.innerHTML = '';
  PACKS.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map'; b.dataset.k = m.k; b.setAttribute('data-sound', 'pop');
    const n = ENG.packCount(PUZZLES, m.k, PICK.lvl, dmode()), run = PICK.mode === 'duel' ? ENG.DUEL_TURNS * 2 : LEVELS[PICK.lvl].run;
    b.innerHTML = '<div class="big">' + m.icon + '</div><div class="nm">' + m.name + '</div><div class="sub">' + (m.k === 'mixed' ? 'Every pack · ' + n + ' puzzles' : n >= run ? n + ' puzzles' : n ? n + ' + some mixed in' : 'Mixed in for now · 🆕 soon') + '</div>';
    b.onclick = () => { PICK.pack = m.k; ls.set('pack', m.k); markPicks(); }; mb.appendChild(b); });
  // 🎚️ 3. levels
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const below = i < mn, open = lvOpen(i) && !below, done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">🧩 ' + L.run + ' words' + (L.timer ? ' · ⏱ ' + L.timer + ' s' : '') + '</div><div class="sub">' + (below ? M0.icon + ' ' + M0.short + ' starts at ' + minLevelName(dmode()) : L.hardcore && !open ? 'Beat Extreme to open 💀' : L.blurb) + '</div>';
    b.onclick = () => { if(below){ UISound.play('error'); UI.toast(M0.icon + ' ' + M0.name + ' starts at ' + minLevelName(dmode())); return; }
      if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open 💀 Hardcore!' : 'Clear the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set(PICK.mode === 'duel' ? 'duoLvl1' : 'lvl', i); renderSetup(); };
    lb.appendChild(b); });
  // ⚙️ 4. options: 🔤 tile look (shared LetterSkins) · 🏷️ picture names (🐣 Junior only — Basic always shows them, harder levels never)
  const ob = $('opt-list'); ob.innerHTML = '';
  if((PICK.lvl === 1 && lvlMode) || PICK.mode === 'daily'){ const nb = document.createElement('button'); nb.className = 'sp-btn sp-secondary chip'; nb.id = 'opt-labels'; nb.setAttribute('data-sound', 'pop');
    nb.onclick = () => { PICK.labels = !PICK.labels; ls.set('labels', PICK.labels ? 1 : 0); markPicks(); }; ob.appendChild(nb); }
  if(typeof LetterSkins !== 'undefined'){ const lab = document.createElement('div'); lab.className = 'opt-lab'; lab.textContent = '🔤 Letter tiles'; ob.appendChild(lab);
    const row = document.createElement('div'); row.className = 'opts'; row.id = 'skin-list'; ob.appendChild(row);
    LetterSkins.chips(row, PICK.skin, k => { PICK.skin = k; LetterSkins.set(S.player, k); }, {noAuto: true, noCraft: true, owned: skinOwned(), lockText: '🔒 Win it in 🔤 GeoRead / Lettercraft (🎨 Letter looks)'}); }
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.pack));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  const nb = $('opt-labels'); if(nb){ nb.textContent = '🏷️ Picture names: ' + (PICK.labels ? 'On' : 'Off'); gfPick(nb, PICK.labels); }
  const L = LEVELS[PICK.lvl], M = modeOf(PICK.mode), P = PACKS.find(p => p.k === PICK.pack);
  $('btn-start').textContent = PICK.mode === 'sprint' && window.IwSprint ? IwSprint.startText() : PICK.mode === 'duel' && window.IwDuel ? IwDuel.startText() : PICK.mode === 'lab' ? '▶ Start · ✏️ Inventor Lab' : PICK.mode === 'daily' ? (dailyMine() ? '▶ Play again · 🌟 ' : '▶ Start · 🌟 ') + dayLabel()
    : '👏 Clap! · ' + M.icon + ' ' + M.short + ' · ' + P.icon + ' ' + P.name + ' · ' + L.emoji + ' ' + L.name;
}
function startSetup(){ closeBook(); closeLab();
  if(modeLocked(PICK.mode)){ UISound.play('error'); UI.toast(modeOf(PICK.mode).name + ' opens at ' + minLevelName(PICK.mode)); return; }
  if(PICK.mode === 'lab') return startLab();
  if(PICK.mode === 'sprint') return window.IwSprint && IwSprint.start();   // ⏱️ iw-sp1
  if(PICK.mode === 'daily') return startGame(ENG.DAILY_LEVEL);
  if(PICK.mode === 'duel'){ if(!lvOpen(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } return window.IwDuel && IwDuel.start(); }   // 👥 iw-r12
  if(!canPlay(PICK.lvl) || PICK.lvl < (ENG.MODE_MIN[PICK.mode] || 0)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } startGame(PICK.lvl); }
// 🌟 the family's daily word (Settings ImaDaily = {date, who: {name: {secs, hints}}}) — the box on the setup page + the result card
function dailyData(){ let d = {}; try{ d = JSON.parse(S.settings.ImaDaily || '{}') || {}; }catch(e){ d = {}; } return d.date === todayStr() && d.who ? d.who : {}; }
const dailyMine = () => !!dailyData()[S.player];
function dailyBoardHtml(){ const who = dailyData(), names = Object.keys(who).sort((a, b) => (who[a].secs || 0) - (who[b].secs || 0));
  return names.length ? names.map(n => '<span class="' + (n === S.player ? 'me' : '') + '">✅ ' + UI.esc(n) + ' · ' + (who[n].secs || 0) + ' s' + (who[n].hints ? ' · 💡' + who[n].hints : '') + '</span>').join('') : '<span>Nobody yet — be the first! 🌟</span>'; }
// ✏️ the family's inventions (Settings ImaLab = [{id, by, t, word, what, a, b, aw, bw, votes}])
function labList(){ let L = []; try{ L = JSON.parse(S.settings.ImaLab || '[]') || []; }catch(e){ L = []; } return Array.isArray(L) ? L : []; }
function renderExtra(){
  const box = $('mode-extra'), k = PICK.mode; box.classList.toggle('hidden', k !== 'daily' && k !== 'lab' && k !== 'duel' && k !== 'sprint'); box.classList.remove('iw-duo', 'iw-sprint'); if(box.classList.contains('hidden')) return;
  if(k === 'sprint'){ if(window.IwSprint) IwSprint.box(box); return; }   // ⏱️ iw-sp1
  if(k === 'duel'){ if(window.IwDuel) IwDuel.box(box); return; }   // 👥 iw-r12: who plays with you · puzzle · how · levels · steal
  if(k === 'daily'){ const p = ENG.dailyPuzzle(PUZZLES, todayStr());
    box.innerHTML = '<h3>🌟 2. Today\'s family word · ' + UI.esc(dayLabel()) + '</h3><p>' + (p ? 'Everyone in the family gets the SAME ' + p.word.length + '-letter word today. A new one comes tomorrow!' : 'No word today.') + '</p>'
      + '<div class="iw-board" id="daily-board">' + dailyBoardHtml() + '</div>' + (dailyMine() ? '<p>✅ You made today\'s word! Play it again just for fun, or come back tomorrow.</p>' : '');
    return; }
  const W = ENG.labWall(labList(), S.player), top = W.slice().sort((a, b) => b.stars - a.stars)[0];
  box.innerHTML = '<h3>✏️ 2. Inventor Lab</h3><p>Pick ANY 2 pictures — your avatar claps them into a brand-new thing. Name it, say what it does, and the family votes the funniest ⭐</p>'
    + '<div class="opts"><button class="sp-btn sp-secondary chip" id="btn-wall" data-sound="pop">🧪 Family wall · ' + W.length + '</button>' + (top && top.stars ? '<span class="iw-board"><span>⭐ ' + top.stars + ' ' + UI.esc(top.word) + ' by ' + UI.esc(top.by) + '</span></span>' : '') + '</div>';
  $('btn-wall').onclick = () => openWall();
}

/* ================= ⑤ PLAY SCREEN — shared bar · 🧪 lab scene (canvas) · 🔤 slots + letter bank + tools (DOM, LetterSkins tiles) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.run.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => layout()});
const cv = $('cv'), g = cv.getContext('2d');
const V = {w: 1, h: 1, dpr: 1, side: false, cs: 80, k: 1, ax: 0, feet: 0, A: [0, 0], B: [0, 0], plus: [0, 0], ts: 52, tb: 52, bg: null};
function layout(){
  if(!G) return; const st = $('stage'), sr = st.getBoundingClientRect(), r = G.r, n = G.lab ? 1 : r ? r.p.word.length + (ENG.gapOf(r.p) > 0 ? 0.42 : 0) : 8, m = G.lab ? LAB_N : r ? r.bank.length : 8;
  const race = !!(G.duel && G.duel.way === 'race'), side = !race && sr.width > sr.height * 1.3 && sr.height < 620; st.classList.toggle('side', side); V.side = side; const wide = race && sr.width > sr.height; st.classList.toggle('wide', wide);   // 👥 ⚡ race: 2 halves — face to face (portrait) · side by side (landscape)
  const tight = sr.width < 420 || sr.height < 440; st.classList.toggle('tight', tight);
  const PW = side ? Math.min(sr.width * 0.56, Math.max(sr.width * 0.46, 420)) : wide ? sr.width / 2 : sr.width, gap = stClamp(Math.round(Math.min(PW, sr.height) / 90), 4, 8);
  if(side) st.style.setProperty('--pw', Math.round(PW) + 'px');
  const inner = PW - 16, maxH = side ? sr.height - 16 : race ? sr.height * (wide ? 0.42 : 0.27) : sr.height * (sr.height < 560 ? 0.62 : 0.54), toolH = 46, goalH = race ? 26 : 22;
  const TMAX = stClamp(Math.round(Math.min(sr.width, sr.height) / 6), 56, 84);   // big tiles on tablets, ≥ 30 px on the smallest phone
  let ts = Math.floor(Math.min(TMAX, (inner - 4 - gap * (n - 1)) / n)), tb = TMAX, rows = 1;
  for(tb = TMAX; tb >= 30; tb -= 2){ const cols = Math.max(1, Math.floor((inner + gap) / (tb + gap))); rows = Math.ceil(m / cols); const sl = Math.min(ts, tb + 6);
    if(goalH + sl + rows * (tb + gap) + toolH + gap * 4 + 18 <= maxH) break; }
  ts = Math.max(16, Math.min(ts, tb + 6));   // the slot row never wraps: long words get smaller slots
  st.style.setProperty('--ts', ts + 'px'); st.style.setProperty('--tb', tb + 'px'); st.style.setProperty('--tg', gap + 'px'); st.style.setProperty('--pg', Math.max(6, gap) + 'px');
  V.ts = ts; V.tb = tb;
  // the lab scene = whatever the panel leaves
  const sc = $('scene').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  V.w = Math.max(1, Math.round(sc.width)); V.h = Math.max(1, Math.round(sc.height)); V.dpr = dpr; cv.width = Math.round(V.w * dpr); cv.height = Math.round(V.h * dpr);
  // the avatar stands on the bench (≈ 42 % of the scene); the 2 cards + ➕ (later the NEW picture + its word) sit in the row above its head
  const up = G.sprint && G.sprint.race ? 50 : 0;   // ⏱️ iw-sp1: the other players' strip sits on top of the scene, the pictures below it
  V.k = Math.max(0.5, Math.min(V.h * (up ? 0.36 : 0.42) / 80, V.w * 0.26 / 52)); V.feet = V.h - Math.max(6, V.h * 0.04); V.ax = V.w / 2;
  // 🤖 Mixo on the bench at the left, 🦝 Jumbles' crate at the right — beside the avatar (+ its ride-on), never on the picture cards
  V.mk = Math.max(0.45, V.k * 0.85); V.mx = Math.max(22 * V.mk + 4, Math.min(V.w * 0.22, V.ax - 38 * V.k - 22 * V.mk)); V.jx = Math.min(V.w - 34 * V.mk - 4, Math.max(V.w * 0.78, V.ax + 38 * V.k + 20 * V.mk));
  const head = V.feet - 82 * V.k - up;
  // 🔍 iw-r16 (Aowu 10:39 "every image as big as it could"): the 2 clue cards use the whole width (card · ➕ · card, ≈ 0.68 card gap) — was ≤ 27 % of the width each
  V.cs = Math.round(Math.max(40, Math.min((V.w - 8) / 2.8, (head - 10) / 1.42, 190)));   // 2 × (0.84 + 0.55) cs = the width, tilt room included
  const cy = Math.max(V.cs * 0.55 + 6, Math.min(head - V.cs * 0.86, V.h * 0.3)), dx = V.cs * 0.84;
  V.A = [V.w / 2 - dx, cy]; V.B = [V.w / 2 + dx, cy]; V.plus = [V.w / 2, cy];
  // 🖼️ 4 Pics: 4 cards — one row when the scene is wide enough, else 2 × 2 (both above the avatar's head); the bigger cards win
  V.four = null; if(r && r.p.mode === 'four'){ const room = head - 10, row = Math.min((V.w - 16) / 4.5, room / 1.4, 150), grid = Math.min(V.w * 0.26, room / 2.45, 130);
    if(row >= grid){ const c = Math.round(row), y = Math.max(c * 0.55 + 6, Math.min(head - c * 0.86, V.h * 0.3)); V.four = {cs: c, at: [0, 1, 2, 3].map(i => [V.w / 2 + (i - 1.5) * c * 1.12, y])}; }
    else { const c = Math.round(grid), y0 = Math.max(c * 0.55 + 4, (head - c * 2.3) / 2 + c * 0.55); V.four = {cs: c, at: [0, 1, 2, 3].map(i => [V.w / 2 + (i % 2 ? 0.58 : -0.58) * c, y0 + (i > 1 ? c * 1.18 : 0)])}; }
    V.A = V.four.at[0]; V.B = V.four.at[3]; V.plus = [V.w / 2, (V.four.at[0][1] + V.four.at[3][1]) / 2]; }
  // 🎞️ iw-r9 6 Pics: 6 cards — one row of 6 on a wide scene, else 3 × 2 (phones), both above the avatar's head; the bigger cards win (no scroll)
  if(r && r.p.mode === 'six'){ const room = head - 10, row = Math.min((V.w - 16) / 6.8, room / 1.4, 130), grid = Math.min((V.w - 16) / 3.45, room / 2.42, 122);
    if(row >= grid){ const c = Math.round(row), y = Math.max(c * 0.55 + 6, Math.min(head - c * 0.86, V.h * 0.3)); V.four = {cs: c, at: [0, 1, 2, 3, 4, 5].map(i => [V.w / 2 + (i - 2.5) * c * 1.1, y])}; }
    else { const c = Math.round(grid), y0 = Math.max(c * 0.55 + 4, (head - c * 2.3) / 2 + c * 0.55); V.four = {cs: c, at: [0, 1, 2, 3, 4, 5].map(i => [V.w / 2 + (i % 3 - 1) * c * 1.1, y0 + (i > 2 ? c * 1.16 : 0)])}; }
    V.A = V.four.at[0]; V.B = V.four.at[5]; V.plus = [V.w / 2, (V.four.at[0][1] + V.four.at[5][1]) / 2]; }
  // 🧩 iw-r10 Triple Plus: 3 cards in ONE row with a ➕ between each pair, above the avatar's head (phones: smaller cards, never a 2nd row)
  V.tri = null; if(r && r.p.mode === 'tri'){ const room = head - 10, c = Math.round(Math.max(38, Math.min((V.w - 12) / 3.95, room / 1.42, 150))), dx = c * 1.38;
    const y = Math.max(c * 0.55 + 6, Math.min(head - c * 0.86, V.h * 0.3)); V.tri = {cs: c, dx, at: [0, 1, 2].map(i => [V.w / 2 + (i - 1) * dx, y]), plus: [[V.w / 2 - dx / 2, y], [V.w / 2 + dx / 2, y]]};
    V.cs = c; V.A = V.tri.at[0]; V.B = V.tri.at[2]; V.plus = [V.w / 2, y]; }
  if(up) new Set([V.A, V.B, V.plus].concat(V.four ? V.four.at : [])).forEach(q => { q[1] += up; });
  V.bg = null; renderPanel(); calloutSetup();
}
let LAYOUT_T = 0; const relayout = () => { clearTimeout(LAYOUT_T); LAYOUT_T = setTimeout(() => { if(G) layout(); }, 30); };
if(window.ResizeObserver){ new ResizeObserver(relayout).observe($('stage')); new ResizeObserver(() => { const sc = $('scene').getBoundingClientRect(); if(G && sc.width > 0 && (Math.abs(sc.width - V.w) > 1 || Math.abs(sc.height - V.h) > 1)) relayout(); }).observe($('scene')); }   // 📐 iw-fit1: the scene box itself (it changes when the letter panel settles AFTER layout() measured it — the canvas was drawn squeezed until a turn)
addEventListener('resize', relayout); addEventListener('orientationchange', relayout); addEventListener('pageshow', relayout); if(window.visualViewport) visualViewport.addEventListener('resize', relayout);
function setPaused(on, why){ if(!G || (G.sprint && G.sprint.race)) return;   /* ⏱️ a race never stops */ G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
const tileImg = (ch, state) => typeof LetterSkins !== 'undefined' ? LetterSkins.img(PICK.skin, ch, '', {upper: true, state: state || undefined}) : '<b>' + ch + '</b>';
// 🔤 the slots + bank, drawn from the engine round (+ what is still waiting for an act's CONTACT: a wrong guess stays in the slots until the
// fumble's clap, a hint letter appears at the think's "aha!")
function renderPanel(){
  if(G && G.lab) return renderLab();
  ['slots', 'bank'].forEach(id => $(id).classList.remove('hidden')); $('tray').classList.add('hidden'); $('lab-tools').classList.add('hidden');
  if(!G || !G.r) return; const r = G.r, L = r.L, hold = G.hold || {}, sl = $('slots'), bk = $('bank');
  const shown = hold.guess ? hold.guess : r.slots.map((s, k) => s >= 0 && !(hold.hide === k) ? r.bank[s].ch : '');
  const next = shown.indexOf('');
  sl.innerHTML = '';
  const gap = L.count ? ENG.gapOf(r.p) : -1;   // ␣ BUS STOP: a gap where the space goes (hidden with the letter count on 🌋 Extreme+)
  shown.forEach((ch, k) => { if(!L.count && !ch && k !== next) return;   // 🌋 Extreme+: the letter count is hidden — only the filled slots + the next one
    if(k === gap){ const sp = document.createElement('span'); sp.className = 'iw-gap'; sp.setAttribute('aria-hidden', 'true'); sl.appendChild(sp); }
    const b = document.createElement('button'); b.className = 'iw-slot' + (ch ? '' : ' empty') + (k === next && !hold.guess ? ' next' : '') + (r.lock[k] && ch ? ' lock' : ''); b.dataset.k = k; b.setAttribute('data-sound', 'none');
    b.setAttribute('aria-label', ch ? 'Letter ' + ch : 'Empty slot ' + (k + 1)); if(ch) b.innerHTML = tileImg(ch, hold.guess ? 'wrong' : r.lock[k] ? 'lit' : '');
    b.onclick = () => tapSlot(k); sl.appendChild(b); });
  bk.innerHTML = '';
  r.bank.forEach((t, i) => { const b = document.createElement('button'); const used = hold.guess ? t.used >= 0 || (hold.usedB || []).includes(i) : t.used >= 0 && hold.hide !== t.used;
    b.className = 'iw-tile' + (used ? ' used' : '') + (t.gone && !hold.sweep ? ' gone' : '') + (t.fake && hold.wait ? ' wait' : '') + (t.fake && G.landT && G.t - G.landT < 0.35 ? ' land' : ''); b.dataset.i = i; b.setAttribute('data-sound', 'none'); b.setAttribute('aria-label', 'Letter ' + t.ch);
    b.innerHTML = tileImg(t.ch); b.onclick = () => tapBank(i); bk.appendChild(b); });
  // tools: what this level allows (🌱 Basic: no fakes → no 🧹, names shown → no 🔤 · 💀 no hints · ⏭ only below Hard)
  const busy = !!G.busy || r.state !== 'play';
  const md = G.run.mode, noFirst = MULTI(md);   // 🖼️ 4 Pics + 🎞️ 6 Pics have no first word · 🔊 Sound Alike: the tool says BOTH sounds out loud
  $('h-first').querySelector('.ic').textContent = md === 'sound' ? '🔊' : '🔤'; $('h-first').querySelector('.tx').textContent = md === 'sound' ? 'Hear it' : '1st word';
  $('h-first').title = md === 'sound' ? 'Say the 2 pictures out loud (−25)' : 'Say the first picture\'s word (−25)';
  $('h-letter').classList.toggle('hidden', !L.hints); $('h-sweep').classList.toggle('hidden', !L.hints || !L.fakes); $('h-first').classList.toggle('hidden', !L.hints || labelsOn() || noFirst);
  $('btn-skip').classList.toggle('hidden', !L.skip || md === 'daily'); $('tools').classList.remove('hidden'); $('tools').classList.toggle('hidden', !L.hints && (!L.skip || md === 'daily'));
  $('tools').classList.toggle('many', [...$('tools').children].filter(b => !b.classList.contains('hidden')).length >= 4);
  $('h-letter').disabled = busy; $('h-sweep').disabled = busy || !r.bank.some(b => b.fake && !b.gone && b.used < 0); $('h-first').disabled = busy || G.first; $('btn-skip').disabled = busy;
  if(G.sprint) IwSprint.panel();   // ⏱️ iw-sp1
  if(G.duel && window.IwDuel) IwDuel.panel();   // 👥 iw-r12: ⏭ = Pass · ⚡ race: the top half too
  guide();
}
const labelsOn = () => !!(G && G.r && !MULTI(G.r.p.mode) && (G.r.L.labels || (G.lvl === 1 && PICK.labels)));
// 🌱 Basic guide: the next right letter glows and a hand points at it (the whole first word; later only after 8 s without a tap) + one goal line
function guideTarget(){
  if(!G || !G.r || !G.L.guided || G.busy || G.r.state !== 'play' || (G.run.i > 0 && G.t - G.lastTap < 8)) return -1;
  const r = G.r, k = r.slots.indexOf(-1); if(k < 0) return -1;
  for(let i = 0; i < k; i++) if(r.slots[i] >= 0 && r.bank[r.slots[i]].ch !== r.p.word[i]) return -2;   // a wrong letter first → point at it to send it back
  return r.bank.findIndex(b => b.ch === r.p.word[k] && b.used < 0 && !b.gone);
}
function guide(){
  const hand = $('guide-hand'), gl = $('goal-line'); let tgt = guideTarget();
  document.querySelectorAll('#bank .iw-tile.guide').forEach(b => b.classList.remove('guide'));
  const md = G.run.mode, play = G.r.state === 'play';
  gl.classList.toggle('mean', !!(G.merged && G.meanTxt));   // 📖 iw-r3 dictionary: after the clap the word's kid meaning shows here (tap = hear it)
  gl.textContent = G.merged && G.meanTxt ? G.meanTxt : G.L.guided && G.run.i === 0 && play ? '👆 Make a word from the 2 pictures!' : G.L.timer || !play ? '' : md === 'tri' ? 'What word do the 3 pictures make?' : md === 'four' ? 'What ONE word fits all 4 pictures?' : md === 'six' ? 'What ONE word fits all 6? Some are tricky!'
    : md === 'sound' ? '🔊 Say them out loud — what word do they sound like?' : md === 'daily' ? '🌟 Today\'s word for the whole family!'
    : md === 'chain' ? (G.r.p.link ? '🔗 Keep the chain going! ' + G.r.p.parts[0].w + ' + ?' : '🔗 Start a chain — what word do the 2 pictures make?') : 'What word do the 2 pictures make?';
  if(tgt === -2){ const r = G.r, k = r.slots.findIndex((s, i) => s >= 0 && r.bank[s].ch !== r.p.word[i]), el = $('slots').querySelector('.iw-slot[data-k="' + k + '"]'); return pointAt(el); }
  if(tgt < 0) return pointAt(null);
  const el = $('bank').querySelector('.iw-tile[data-i="' + tgt + '"]'); if(el) el.classList.add('guide'); pointAt(el);
}
function pointAt(el){ const hand = $('guide-hand'); if(!el){ hand.classList.add('hidden'); return; } const s = $('stage').getBoundingClientRect(), r = el.getBoundingClientRect();
  hand.classList.remove('hidden'); hand.style.left = Math.round(r.left - s.left + r.width * 0.55) + 'px'; hand.style.top = Math.round(r.top - s.top + r.height * 0.5) + 'px'; }
// ✈️ a letter flies from the bank to its slot on a small arc (wrong = it hops back the same way)
function flyLetter(fromEl, toEl, ch){
  if(!fromEl || !toEl || !fromEl.animate) return; const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(); if(!a.width || !b.width) return;
  const d = document.createElement('div'); d.className = 'iw-fly'; d.style.left = a.left + 'px'; d.style.top = a.top + 'px'; d.style.width = a.width + 'px'; d.style.height = a.height + 'px';
  d.innerHTML = tileImg(ch); document.body.appendChild(d); const dx = b.left - a.left, dy = b.top - a.top, sc = b.width / a.width;
  d.animate([{transform: 'translate(0,0) scale(1)'}, {transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 26) + 'px) scale(' + (1 + sc) / 2 * 1.08 + ')'}, {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')'}],
    {duration: 170, easing: 'ease-out'}).onfinish = () => d.remove();
  setTimeout(() => d.remove(), 400);
}
// input: tap a letter → first empty slot · tap a filled slot → back home · keys: A–Z, ⌫ (computer; 🌋 Extreme+ is made for typing)
function tapBank(i){
  if(!G || G.busy || G.paused || G.r.state !== 'play') return; const r = G.r, t = r.bank[i]; if(!t || t.used >= 0 || t.gone) return;
  const from = $('bank').querySelector('.iw-tile[data-i="' + i + '"]'), k = r.slots.indexOf(-1); G.lastTap = G.t;
  if(!ENG.place(r, i)) return; snd('land.soft', 'tap', {v: .5, rate: 1.2, delay: .15});   /* 🔊 tu-2c: stick a letter, peel it off */ G.taps++;
  const to = $('slots').querySelector('.iw-slot[data-k="' + k + '"]'); flyLetter(from, to, t.ch);
  afterMove();
}
function tapSlot(k){
  if(!G || G.busy || G.paused || G.r.state !== 'play') return; const r = G.r; if(r.slots[k] < 0) return; G.lastTap = G.t;
  if(r.lock[k]){ UISound.play('bump'); return; }
  const bi = r.slots[k], from = $('slots').querySelector('.iw-slot[data-k="' + k + '"]');
  if(ENG.unplace(r, k)){ snd('cloth', 'drop', {v: .6}); renderPanel(); flyLetter(from, $('bank').querySelector('.iw-tile[data-i="' + bi + '"]'), r.bank[bi].ch); }
}
addEventListener('keydown', e => { if(!G || G.busy || G.paused || G.r.state !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.key === 'Backspace'){ const r = G.r; for(let k = r.slots.length - 1; k >= 0; k--) if(r.slots[k] >= 0 && !r.lock[k]){ tapSlot(k); break; } e.preventDefault(); return; }
  if(/^[a-z]$/i.test(e.key)){ const ch = e.key.toUpperCase(), i = G.r.bank.findIndex(b => b.ch === ch && b.used < 0 && !b.gone); if(i >= 0) tapBank(i); else UISound.play('bump'); e.preventDefault(); } });
// the round changed → right (✔ = CLAP) · wrong (fumble) · or just show it
function afterMove(){
  const r = G.r, last = r.events[r.events.length - 1];
  if(r.state === 'solved'){ G.solveSec = G.t - G.tp; G.busy = 'clap'; renderPanel(); scStart(G.me, r.p.mode === 'tri' && !G.half ? 'clap1' : 'clap', G.t + (G.sprint ? 0.24 : 0.42)); return; }   // 🧩 iw-r10: Triple Plus claps twice
  if(last && last.type === 'wrong' && !last.seen){ last.seen = true;   // engine bounced the letters already; keep the guess on show until the fumble's clap
    G.hold = {guess: last.guess.split(''), usedB: (last.slots || []).filter(x => x >= 0)}; G.busy = 'fumble'; renderPanel(); scStart(G.me, 'fumble', G.t + 0.34); return; }
  renderPanel();
}
['h-letter', 'h-sweep', 'h-first'].forEach(id => $(id).addEventListener('click', () => useHint(id.slice(2))));
$('btn-skip').addEventListener('click', () => skipWord());
function useHint(kind){
  if(G && G.sprint) return IwSprint.hint(kind);
  if(!G || G.busy || G.paused || G.r.state !== 'play') return; const r = G.r; G.lastTap = G.t;
  if(kind === 'first' && (G.first || MULTI(G.run.mode))) return;
  const res = ENG.hint(r, kind); if(res == null){ UISound.play('bump'); return; }
  G.hold = kind === 'letter' ? {hide: res} : kind === 'sweep' ? {sweep: true} : {}; G.hintKind = kind; G.hintSlot = kind === 'letter' ? res : -1; G.busy = 'think'; renderPanel();
  scStart(G.me, 'think', G.t + 0.3);
}
function skipWord(){
  if(G && G.sprint) return IwSprint.skip();
  if(G && G.duel && window.IwDuel) return IwDuel.pass(0);   // 👥 iw-r12: a pass → the other player can steal it
  if(!G || G.busy || G.paused || G.r.state !== 'play' || !G.L.skip || G.run.mode === 'daily') return;
  UI.confirm({icon: '⏭', title: 'Skip this word?', body: 'It was ' + wordOf(G.r.p) + '. A skipped word gets no ⭐.', okText: 'Skip', cancelText: 'Keep trying'}).then(ok => { if(!ok || !G || G.busy) return;
    ENG.runSkip(G.run, G.r); snd('page.turn', 'whoosh'); say('It was ' + wordOf(G.r.p) + '!', 'small'); nextPuzzle(0.5); });
}

/* ================= ⑥ BEATS — every avatar ACTION = 3–5 beats; the game reacts on CONTACT ================= */
// 👏 clap: the 2 pictures fly into the avatar's hands (ready) · arms swing wide (anticipation) · CLAP = the merge: the score, the "ding!", the new picture
// (contact) · the new picture rises with squash-stretch (follow) · proud hold-up (settle). 🤷 fumble: same swing, the pictures BOUNCE apart at contact —
// the slots shake and the letters hop home. 🤔 think: chin-scratch, "aha!" = the hint shows at contact. 🎉 cheer = the run is done. Acts: 🎭 BLOCK imaword.
const SCB_HAS = typeof Acting !== 'undefined' && typeof Acting.play === 'function';
const SCB_ACTS = {clap: GAME_ID + '.clap', clap1: GAME_ID + '.clap', fumble: GAME_ID + '.fumble', think: GAME_ID + '.think', cheer: GAME_ID + '.cheer'};
window.SCB_LOG = []; window.EVLOG = window.EVLOG || [];
function scStart(A, kind, atT){
  const prev = A.act && A.act.run.last, t = G.t;
  const done = () => { window.SCB_LOG.push({kind, t: G.t}); if(window.SCB_LOG.length > 300) window.SCB_LOG.shift(); onContact(kind); };
  if(!SCB_HAS || !Acting.act(SCB_ACTS[kind])){ A.act = {kind, run: null, end: atT + 0.5}; A.pendingContact = {at: atT, fn: done}; return; }   // no 🎭 kit → the same timing, no body
  const run = Acting.play(A.who, SCB_ACTS[kind], {t0: t, contactAt: atT, from: prev || undefined, speed: G.sprint ? 1.6 : G.L.guided ? 1.1 : 1, onContact: done});
  A.act = {kind, run, ci: run.beats.findIndex(b => b.contact)}; run.at(t);
}
function scTick(A){
  if(!A || !A.act) return;
  if(!A.act.run){ if(A.pendingContact && G.t >= A.pendingContact.at){ const f = A.pendingContact.fn; A.pendingContact = null; f(); } if(G.t > A.act.end){ const k = A.act.kind; A.act = null; actDone(k); } return; }
  const f = A.act.run.at(G.t + 1e-7); if(f.done){ const k = A.act.kind; A.act = null; actDone(k); }
}
// where the act is: 0..1 inside its ready / anticipation / contact / after part (the pictures follow the hands with it)
function actPhase(A){
  const run = A.act && A.act.run; if(!run) return null; const el = (G.t - run.t0) * 1000, ci = A.act.ci, ai = Math.max(0, ci - 1);
  const s0 = run.start[ai], cm = run.contactMs;
  return {el, pre: el < s0 ? el / Math.max(1, s0) : 1, held: el >= s0 && el < cm, after: el >= cm ? (el - cm) / Math.max(1, run.total - cm) : 0, contact: el >= cm, pose: run.last ? run.last.pose : null};
}
function onContact(kind){
  const r = G.r; (window.EVLOG = window.EVLOG || []).push({type: kind, t: G.t, id: r ? r.p.id : null, score: G.run.score});
  if(kind === 'clap' && G.lab){   // ✏️ the INVENTION: the 2 pictures squash into a brand-new thing (no points — no right answer)
    G.merge = {t: G.t, pts: 0}; const at = handsMid(); puff(at[0], at[1], 26, true); snd('body.hit', '', {v: .7}); snd('ui.good', 'success', {delay: .12}); if(G.mood && G.mood.lift) G.mood.lift();
    speak(r.p.parts[0].w + ' ' + r.p.parts[1].w); G.mixCheer = G.t; G.merged = true; say(['Ta-da! A new invention!', 'What IS it?! 🤩', 'Never seen before!'][Math.floor(Math.random() * 3)], 'good'); renderPanel(); return; }
  if(kind === 'clap1'){   // 🧩 iw-r10 clap 1: two neighbour parts become the half-way card (COW + BOY → 🤠 COWBOY) — no points yet, the part left waits
    const hf = ENG.halfOf(r.p), at = handsMid(); G.half = {t: G.t, from: at}; puff(at[0], at[1], 12, true); snd('body.hit', '', {v: .5}); UISound.play('unlock');
    speak(hf.w || hf.words.join(' ')); return; }
  if(kind === 'clap'){   // ✔ the MERGE: points + streak land now, the new picture pops, the word is spoken
    const pts = G.sprint ? IwSprint.solved(r) : G.duel && window.IwDuel ? IwDuel.solved(r, G.solveSec) : ENG.runSolved(G.run, r, G.solveSec); G.merge = {t: G.t, pts}; if(!G.duel && !G.sprint) BAR.score(G.run.score); hud();   // 👥 iw-r12: the duel scores it
    if(!G.sprint) meaningOf(r.p, mn => { if(!G || G.r !== r) return; G.meanTxt = mn ? (r.p.trick && ENG.trickLine ? ENG.trickLine(r.p, mn) : '📖 ' + wordOf(r.p) + ' — ' + mn) : ''; if(G.merged) renderPanel(); });   // 📖 the dictionary line (📚 WordPool)
    const at = handsMid(); puff(at[0], at[1], 22, true); G.pops.push({x: V.w / 2 + V.cs * 0.95, y: V.plus[1], t: G.t, text: '+' + pts});
    snd('body.hit', '', {v: .7}); UISound.play('success'); if(G.mood && G.mood.lift) G.mood.lift(); speak(wordOf(r.p)); G.mixCheer = G.t; G.sulk = G.t;
    if(G.run.mode === 'chain' && G.run.chain >= 2){ BAR.count('chain', '🔗', G.run.chain, 'Chain'); say('🔗 Chain ×' + G.run.chain + '!' + (G.run.chain >= 4 ? ' 🔥' : ''), G.run.chain >= 4 ? 'good' : 'small'); }
    else if(G.run.streak >= 3 && G.run.streak % 3 === 0) say(G.run.streak + ' in a row! 🔥', 'good'); else if(Math.random() < 0.35) say(['Clap-tastic!', 'You made a word!', 'Ding! 🔔', 'Super!'][Math.floor(Math.random() * 4)], 'small');
    G.merged = true; renderPanel(); }
  if(kind === 'fumble'){ G.hold = null; UISound.play('error'); const sl = $('slots'); sl.classList.remove('shake'); void sl.offsetWidth; sl.classList.add('shake'); renderPanel();
    const at = handsMid(); puff(at[0], at[1], 8, false); if(G.L.guided) say('Almost! Try again 💪', 'small'); }
  if(kind === 'think'){ const kd = G.hintKind; G.hold = null; UISound.play('unlock');
    if(kd === 'first'){ G.first = true; speak(G.run.mode === 'sound' ? r.p.parts.map(x => x.w).join(' … ') : r.p.parts[0].w); } renderPanel();
    G.mixPop = G.t;   // 🤖 Mixo's hopper pops: the hint letter flies out of it into its slot · 🧹 Jumbles' fakes fly back into his crate
    if(kd === 'letter'){ const el = $('slots').querySelector('.iw-slot[data-k="' + G.hintSlot + '"]'); flyPoint(mixoTop(), el, r.p.word[G.hintSlot]); if(el && el.animate) el.animate([{transform: 'scale(1.4)'}, {transform: 'scale(1)'}], {duration: 280, easing: 'ease-out'}); }
    if(kd === 'sweep'){ G.gasp = G.t; G.sulk = G.t + 0.7; const ct = window.IwArt ? IwArt.crateTop(V.jx, V.feet, V.mk) : [V.w - 30, V.feet - 30]; r.bank.forEach((t, i) => { if(t.fake && t.gone) flyPoint(ct, $('bank').querySelector('.iw-tile[data-i="' + i + '"]'), t.ch, true); }); } }
  if(kind === 'cheer'){ snd('star.string', 'success'); const at = handsMid(); puff(at[0], at[1] - V.cs * 0.3, 26, true); G.mixCheer = G.t; }
  if(kind === 'throw'){ G.hold = G.hold ? Object.assign({}, G.hold, {wait: false}) : null; if(G.busy === 'throw') G.busy = null; G.landT = G.t; renderPanel(); UISound.did('throw', 'air', {size: .6, or: 'whoosh'});
    const pw = jbPaw(); r.bank.forEach((t, i) => { if(t.fake) flyPoint(pw, $('bank').querySelector('.iw-tile[data-i="' + i + '"]'), t.ch); }); puff(pw[0], pw[1], 6, false); }
}
function actDone(kind){
  if(!G) return;
  if(kind === 'clap' && G.lab){ G.busy = 'shown'; renderPanel(); setTimeout(() => { if(G && G.lab && G.merged) openNameSheet(); }, 450); return; }
  if(kind === 'clap1'){ G.busy = 'clap'; scStart(G.me, 'clap', G.t + 0.6); return; }   // 🧩 clap 2 follows (a slower wind-up: time to read the half-way word)
  if(kind === 'clap'){ G.busy = 'shown'; nextPuzzle(G.meanTxt && G.r && G.r.p.trick ? 2.6 : G.meanTxt && !G.L.timer ? (G.L.guided ? 2.6 : 2.0) : G.L.guided ? 1.0 : 0.75); }   // 📖 longer to read the meaning (💀 stays quick — a 🎭 trick line gets time to read, iw-r6b)
  else if(kind === 'fumble' || kind === 'think'){ G.busy = null; if(G.r.state === 'solved') afterMove(); else renderPanel(); }
  else if(kind === 'cheer'){ G.busy = 'end'; setTimeout(() => finishGame(), 350); }
}
// 🦝 Jumbles' THROW (IwArt.THROW, 5 beats): a puzzle with fake letters starts with Jumbles peeking out of his crate, winding up and THROWING —
// the CONTACT is the moment his fake letters land in the bank (until then they wait in his paw: the bank shows gaps, no tapping). 🌱 Basic has
// no fakes → Jumbles naps in the crate. He giggles after a throw, sulks after your clap, gasps when 🧹 sweeps his letters back.
let JB_TL_ = null; const jbTL = () => JB_TL_ || (JB_TL_ = window.IwArt ? IwArt.timeline(IwArt.THROW) : null);   // made on first use: ImaWordArt loads AFTER this script
function jbStart(){
  G.jb = null; if(!G.r || !G.r.bank.some(b => b.fake)) return;
  if(!jbTL()) return;   // no art file → the fakes are simply there
  G.jb = {t0: G.t, fired: false}; G.hold = Object.assign({}, G.hold || {}, {wait: true}); G.busy = 'throw';
}
function jbTick(){
  const J = G.jb, TL = jbTL(); if(!J || !TL) return; const el = (G.t - J.t0) * 1000;
  if(!J.fired && el >= TL.contactMs){ J.fired = true; window.SCB_LOG.push({kind: 'throw', t: G.t}); onContact('throw'); }
  if(el >= TL.total) G.jb = null;
}
function jbPose(){
  if(!window.IwArt) return {rise: 0, arm: 0, mood: 'peek'};
  const J = G.jb; if(J) return IwArt.throwPose(jbTL().at((G.t - J.t0) * 1000));
  if(G.gasp != null && G.t - G.gasp < 0.7) return {rise: 1, arm: 0, mood: 'gasp'};
  if(G.sulk != null && G.t - G.sulk < 1.6) return {rise: Math.min(1, (G.t - G.sulk) * 4) * 0.75, arm: 0, mood: 'sulk'};
  return G.r && !G.r.bank.some(b => b.fake) ? {rise: 0.22, arm: 0, mood: 'sleep'} : {rise: 0.3, arm: 0, mood: 'peek'};
}
// a DOM letter tile flies from a point in the lab scene (Jumbles' paw · Mixo's hopper) to a tile / slot — or back to the crate
function flyPoint(pt, toEl, ch, back){
  if(!toEl || !toEl.animate) return; const c = cv.getBoundingClientRect(), b = toEl.getBoundingClientRect(); if(!b.width) return;
  const px = c.left + pt[0], py = c.top + pt[1], w = b.width * 0.62, d = document.createElement('div'); d.className = 'iw-fly';
  const from = back ? [b.left, b.top] : [px - w / 2, py - w / 2], to = back ? [px - w / 2, py - w / 2] : [b.left, b.top];
  d.style.left = from[0] + 'px'; d.style.top = from[1] + 'px'; d.style.width = d.style.height = (back ? b.width : w) + 'px'; d.innerHTML = tileImg(ch);
  document.body.appendChild(d); const dx = to[0] - from[0], dy = to[1] - from[1], s1 = back ? w / b.width : b.width / w;
  d.animate([{transform: 'translate(0,0) scale(1) rotate(0deg)'}, {transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 40) + 'px) scale(' + (1 + s1) / 2 + ') rotate(' + (back ? -200 : 200) + 'deg)'},
    {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s1 + ') rotate(' + (back ? -360 : 360) + 'deg)'}], {duration: 260, easing: 'ease-out'}).onfinish = () => d.remove();
  setTimeout(() => d.remove(), 600);
}
const jbPaw = () => window.IwArt ? IwArt.paw(V.jx, V.feet, V.mk, {rise: 1, arm: 1}) : [V.w - 30, V.feet - 40];
const mixoTop = () => window.IwArt ? IwArt.mixoTop(V.mx, V.feet, V.mk) : [30, V.feet - 40];
// the 2 hands in the scene (Motion.rigPoints = the same maths as the drawing) — the pictures ride in them
function handsAt(P){
  let L = [-18, -40], R = [18, -40];
  try{ if(P && window.Motion && Motion.rigPoints){ const q = Motion.rigPoints(P); L = q.handL; R = q.handR; } }catch(e){}
  return [[V.ax + L[0] * V.k, V.feet + L[1] * V.k], [V.ax + R[0] * V.k, V.feet + R[1] * V.k]];
}
function handsMid(){ const F = G.me.act && G.me.act.run && G.me.act.run.last, H = handsAt(F ? F.pose : null); return [(H[0][0] + H[1][0]) / 2, (H[0][1] + H[1][1]) / 2]; }

/* ================= the game loop ================= */
// 🧠 iw-r6b (📚 wp-5): before a run, ask WordPool.fresh which words this player never met → those come first (inside the level band).
// 🌟 Daily stays the family's word · no WordPool / no server / slow (> 0.9 s) = the run is picked like before. Returns a Promise (tests await it).
let STARTING = 0;
function snd(code, old, o){ if(UISound.sfx) return UISound.sfx(code, Object.assign({or: old}, o)); if(old) UISound.play(old); return false; }   // 🔊 tu-2c: the old sound plays while a real one is not there yet
UISound.need && UISound.need(['body', 'page', 'win']);
function startGame(lvl){
  const wp = window.WordPool, mode = PICK.mode, tok = ++STARTING;
  return new Promise(done => {
    const go = met => { if(tok !== STARTING) return done(false); STARTING++; startRun(lvl, met); done(true); };
    if(mode === 'daily' || !wp || !wp.fresh || !S.player) return go(null);
    let words = []; try{ words = ENG.runWords(PUZZLES, mode, lvl); }catch(e){}
    const t = setTimeout(() => go(null), 900);
    wp.fresh(S.player, words, 0).then(order => { clearTimeout(t); let met = null; try{ met = ENG.metMap(order, w => wp.isSeen(w, S.player)); }catch(e){} go(met && met.size ? met : null); },
      () => { clearTimeout(t); go(null); });
  });
}
function startRun(lvl, met){
  cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide(); if(window.IwDuel) IwDuel.leave();
  const L = LEVELS[lvl], seed = ((Date.now() >>> 0) ^ 0x1a2b3c) >>> 0;
  const run = ENG.newRun(PUZZLES, {level: lvl, pack: PICK.pack, mode: PICK.mode, seed, done: doneIds(S.player), date: todayStr(), met: met || null});
  if(!run.list.length){ UISound.play('error'); UI.toast('No puzzles here yet — pick another pack 🗺️'); return; }
  if(UI.modeTried) try{ UI.modeTried(S.player, GAME_ID, PICK.mode); }catch(e){}
  if(window.WordPool) try{ WordPool.prefetch(run.list.map(p => p.word)); }catch(e){}   // 📚 the round's meanings are here before the first clap
  G = {lvl, L, run, r: null, t: 0, tp: 0, last: performance.now(), pz: {}, paused: false, busy: null, hold: null, fx: [], pops: [], taps: 0, lastTap: 0, first: false, merged: false,
    left: L.timer || 0, me: {key: 'me', who: {name: S.player, av: myAvatar()}, act: null}};
  const M = modeOf(run.mode); BAR.level(run.mode === 'daily' ? '🌟 Daily · ' + dayLabel() : M.icon + ' ' + L.emoji + ' ' + L.name + ' · ' + PACKS.find(p => p.k === PICK.pack).icon, L.hardcore ? 'hc' : ''); BAR.score(0);
  showScreen('play'); G.mood = startMood();
  nextPuzzle(0);
  UI.banner && UI.banner(run.mode === 'daily' ? '🌟 Today\'s word — the same for the whole family!' : run.mode === 'chain' ? '🔗 The 2nd picture starts the next word — keep the chain going!'
    : run.mode === 'tri' ? '🧩 3 pictures make 1 word — your avatar claps twice!' : run.mode === 'four' ? '🖼️ One word fits all 4 pictures!' : run.mode === 'six' ? 'One word fits all 6 pictures — look for a 2nd meaning!' : run.mode === 'sound' ? '🔊 Say the pictures out loud!' : L.guided ? '👆 Tap the letters — 2 pictures make 1 word!' : L.timer ? '💀 ' + L.timer + ' seconds a word — go!' : 'Make ' + run.list.length + ' words! 🧩', {icon: run.mode === 'plus' ? GAME_ICON : M.icon});
  G.last = performance.now(); rafId = requestAnimationFrame(loop);
}
function nextPuzzle(delay){
  if(G && G.sprint) return IwSprint.next(delay);   // ⏱️ iw-sp1
  if(G && G.duel && window.IwDuel) return IwDuel.next(delay);   // 👥 iw-r12: whose turn · the turn card · ⚡ both rounds
  const go = () => { if(!G) return;
    if(G.run.over){ G.busy = 'cheer'; G.r.state = G.r.state === 'play' ? 'done' : G.r.state; scStart(G.me, 'cheer', G.t + 0.2); return; }
    const prev = G.r && G.r.p; G.meanTxt = ''; G.r = ENG.runRound(G.run); try{ if(window.IwMash && IwMash.need && G.r && G.r.p) IwMash.need([G.r.p.word].concat((G.r.p.parts || []).map(q => q.w), (G.r.p.pics || []).map(e => IwMash.emoOf ? IwMash.emoOf(e) : null), [G.r.p.mode === 'tri' && ENG.halfOf ? (ENG.halfOf(G.r.p) || {}).w : null]));   /* 🔍 iw-r19b: + the Triple Plus half-way word's sticker */ }catch(e){}   /* ⚡ iw-r17: this round's stickers first */ G.tp = G.t; G.busy = null; G.hold = null; G.first = false; G.merged = false; G.merge = null; G.half = null; G.left = G.L.timer || 0; G.born = G.t;
    // 🔗 chain: the last word's 2nd picture SLIDES over to start this one · a strand that ended → "New chain!"
    G.carry = G.run.mode === 'chain' && G.r.p.link && prev ? {t: G.t} : null; if(G.run.mode === 'chain' && !G.r.p.link && G.run.i > 0){ say('🔗 New chain!', 'small'); BAR.count('chain', '🔗', 0, 'Chain'); }
    jbStart(); hud(); layout(); };
  if(!delay) return go(); G.wait = {at: G.t + delay, go};
}
function loop(now){
  if(!G) return; const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
  if(!G.paused){ G.t += dt;
    if(G.wait && G.t >= G.wait.at){ const w = G.wait; G.wait = null; w.go(); }
    if(G.L.timer && !G.busy && G.r && G.r.state === 'play' && !G.run.over){ G.left -= dt; if(G.left <= 0){ G.left = 0; timeUp(); } }
    if(window.IW_AUTO) autoStep();
    scTick(G.me); jbTick(); hud(); moodTick();
    if(G.L.guided && G.r && G.r.state === 'play' && !G.busy && G.run.i > 0 && G.t - G.lastTap > 8 && !G.guided8){ G.guided8 = true; guide(); }
    if(G.t - G.lastTap <= 8) G.guided8 = false;
  }
  if(G && G.sprint) IwSprint.tick();   // ⏱️ iw-sp1: the minute runs on in a race, whatever is open on the screen
  if(!G) return; draw(now / 1000); rafId = requestAnimationFrame(loop);
}
function timeUp(){ if(G.duel && window.IwDuel) return IwDuel.timeout(); UISound.did('lose', {or: 'error'}); ENG.runTimeout(G.run, G.r); say('Time! It was ' + wordOf(G.r.p), 'big'); G.busy = 'end'; renderPanel(); setTimeout(() => finishGame(), 1200); }
// 🤖 tests: tap the right letter every 0.2 s (window.IW_AUTO = true; IW_AUTO = 'wrong' tries one wrong word first)
function autoStep(){
  const r = G.r; if(!r || G.busy || r.state !== 'play' || G.t - (G.autoT || 0) < 0.2) return; G.autoT = G.t;
  if(window.IW_AUTO === 'wrong' && !r.wrong && r.slots.indexOf(-1) === 0){ const ord = r.bank.map((b, i) => i).filter(i => !r.bank[i].fake).reverse(); if(ord.map(i => r.bank[i].ch).join('') !== r.p.word){ ord.forEach(i => ENG.place(r, i)); afterMove(); return; } }
  const k = r.slots.indexOf(-1); if(k < 0) return; const i = r.bank.findIndex(b => b.ch === r.p.word[k] && b.used < 0 && !b.gone);
  if(i >= 0) tapBank(i); else useHint('letter');
}
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); }catch(e){} }
function speak(word){ try{ if(!window.speechSynthesis || (UISound.isOn && !UISound.isOn())) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(word).toLowerCase()); u.rate = 0.95; speechSynthesis.speak(u); }catch(e){} }
function hud(){
  if(!G) return; if(G.sprint) return IwSprint.hud(); const run = G.run; if(G.lab){ BAR.count('words', '✏️', G.lab.made, 'Inventions'); return; } BAR.count('words', '🧩', Math.min(run.i + 1, run.list.length) + '/' + run.list.length, 'Word');
  if(G.lab) return;
  if(G.L.timer) BAR.time(Math.ceil(G.left), G.left < 10); if(run.mode === 'chain') BAR.count('chain', '🔗', run.chain, 'Chain'); if(run.streak >= 2) BAR.count('streak', '🔥', run.streak, 'No-hint streak'); else BAR.count('streak', '🔥', 0, 'No-hint streak');
}
function puff(x, y, n, gold){ for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2 + Math.random() * 0.3, s = (gold ? 60 : 35) + Math.random() * 50; G.fx.push({x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, t: 0, col: gold ? (i % 3 ? '#FFE27A' : '#FFFFFF') : '#C9D3FF', r: gold ? 3 : 4}); } }

/* ---------- 🖌️ the lab scene: backdrop · picture cards · ➕ · avatar · the merge ---------- */
function bgCanvas(){
  if(V.bg) return V.bg; const c = document.createElement('canvas'); c.width = Math.round(V.w * V.dpr); c.height = Math.round(V.h * V.dpr); const b = c.getContext('2d'); b.scale(V.dpr, V.dpr);
  const W = V.w, H = V.h, gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1E2A55'); gr.addColorStop(0.75, '#2C3C78'); gr.addColorStop(1, '#3A3F86'); b.fillStyle = gr; b.fillRect(0, 0, W, H);
  b.fillStyle = 'rgba(255,214,140,.07)'; for(let i = 0; i < 7; i++){ b.beginPath(); b.arc(W * (0.1 + i * 0.14), H * 0.5 + (i % 2) * 12, 60 + (i % 3) * 20, 0, 7); b.fill(); }   // warm lab glow spots
  const shelf = H * 0.14; b.fillStyle = 'rgba(0,0,0,.18)'; b.fillRect(0, shelf + 4, W, 6); b.fillStyle = '#5B4A86'; b.fillRect(0, shelf, W, 5);
  // 🧪 bubbling flasks + jars on the shelf (painted once)
  const fl = [['#7BE0FF', 0.06], ['#FF8AC2', 0.13], ['#9BFF8A', 0.87], ['#FFD45E', 0.94]];
  fl.forEach(([c2, fx]) => { const x = W * fx, s = Math.min(24, H * 0.07); b.fillStyle = 'rgba(255,255,255,.22)'; b.beginPath(); b.moveTo(x - s * 0.18, shelf - s * 1.3); b.lineTo(x + s * 0.18, shelf - s * 1.3); b.lineTo(x + s * 0.18, shelf - s * 0.7); b.lineTo(x + s * 0.55, shelf); b.lineTo(x - s * 0.55, shelf); b.lineTo(x - s * 0.18, shelf - s * 0.7); b.closePath(); b.fill();
    b.fillStyle = c2; b.beginPath(); b.moveTo(x - s * 0.36, shelf - s * 0.35); b.lineTo(x + s * 0.36, shelf - s * 0.35); b.lineTo(x + s * 0.55, shelf); b.lineTo(x - s * 0.55, shelf); b.closePath(); b.fill(); });
  b.fillStyle = 'rgba(0,0,0,.16)'; b.fillRect(0, V.feet, W, H - V.feet); b.fillStyle = 'rgba(255,214,140,.25)'; b.fillRect(0, V.feet, W, 2);   // the bench line
  return (V.bg = c);
}
// 🎯 iw-r2: IwArt.pic centres a picture by its PIXELS (Aowu's iPhone: ☀️ 🖌️ sat off-centre with emo()); emo() stays the fallback
// ✏️ iw-r4b: a word with its own DRAWN picture (IwArt.part — SAND · CUP) uses it instead of the stand-in emoji
const picAt = (c, ch, x, y, size, w) => { if(window.IwArt) (IwArt.part ? IwArt.part(c, ch, w, x, y, size) : IwArt.pic(c, ch, x, y, size)); else if(typeof emo === 'function') emo(c, ch, x, y, size); };
function picPaint(ch, w){ return (c, r) => picAt(c, ch, 0, r * 0.06, r * 2.25, w); }
// 🧩 iw-r10: the half-way card = its own picture (🤠) or the 2 pictures squeezed · the answer card without its own picture = half-way + the part left
// ✨ iw-r17 (Aowu 12:03 "keep the game's images consistent"): a Gemini sticker of the WHOLE word wins on every answer card (Ta-da sticker, else the word's clue sticker), any mode
const wordSticker = w => { const M = window.IwMash; return w && M ? (M.stickerOf && M.stickerOf(w)) || (M.clueOf && M.clueOf(w)) || null : null; };
const drawSticker = (c, im, r, k) => { const d = r * (k || 2.7); c.drawImage(im, -d / 2, r * 0.06 - d / 2, d, d); };
function halfPaint(hf){ return (c, r) => { const st = wordSticker(hf.w); if(st){ drawSticker(c, st, r); return; } if(hf.pic){ picAt(c, hf.pic, 0, r * 0.06, r * 2.25); return; }
  picAt(c, hf.pics[0], -r * 0.5, -r * 0.28, r * 1.5, hf.words[0]); picAt(c, hf.pics[1], r * 0.5, r * 0.32, r * 1.5, hf.words[1]); }; }
function mergePaint(p){ return (c, r) => { const st = wordSticker(p.word); if(st){ drawSticker(c, st, r); if(window.IwLogo && IwLogo.art.sparkle) IwLogo.art.sparkle(c, r * 0.85, -r * 0.85, r * 0.3); return; } if(p.merge){ picAt(c, p.merge, 0, r * 0.06, r * 2.35); return; }
  if(p.mode === 'plus' && window.IwMash && IwMash.paint(c, p, r, picAt)) return;   // 🧩 iw-r14b Sticker-mash: ONE picture for a word with no merge emoji (ImaWordMash)
  if(p.mode === 'tri'){ const hf = ENG.halfOf(p), lp = p.parts[hf.left], sL = hf.left ? 1 : -1;   // the part left sits on its own side
    const hst = wordSticker(hf.w); if(hst){ c.save(); c.translate(-sL * r * 0.42, -sL * r * 0.22 - r * 0.06); drawSticker(c, hst, r, 1.65); c.restore(); } else if(hf.pic) picAt(c, hf.pic, -sL * r * 0.42, -sL * r * 0.22, r * 1.5); else { picAt(c, hf.pics[0], -sL * r * 0.62 - r * 0.2, -r * 0.42, r * 1.05, hf.words[0]); picAt(c, hf.pics[1], -sL * r * 0.62 + r * 0.22, -r * 0.02 + 0.02, r * 1.05, hf.words[1]); }
    picAt(c, lp.pic, sL * r * 0.5, sL * r * 0.3 + r * 0.1, r * 1.4, lp.w); if(window.IwLogo) IwLogo.art.sparkle(c, r * 0.85, -r * 0.85, r * 0.3); return; }
  if(p.mode === 'four'){ p.pics.forEach((e, i) => picAt(c, e, (i % 2 ? 0.5 : -0.5) * r, (i > 1 ? 0.5 : -0.42) * r, r * 1.05)); return; }   // 🖼️ the 4 pictures in one card
  if(p.mode === 'six'){ p.pics.forEach((e, i) => picAt(c, e, (i % 3 - 1) * r * 0.66, (i > 2 ? 0.4 : -0.34) * r, r * 0.62)); return; }   // 🎞️ the 6 pictures in one card, 3 × 2
  picAt(c, p.parts[0].pic, -r * 0.5, -r * 0.28, r * 1.55, p.parts[0].w); picAt(c, p.parts[1].pic, r * 0.5, r * 0.32, r * 1.55, p.parts[1].w);   // fused: the two pictures squeezed into one card
  if(window.IwLogo) IwLogo.art.sparkle(c, r * 0.85, -r * 0.85, r * 0.3); }; }
function label(text, x, y, size){ g.save(); g.font = '700 ' + Math.round(size) + 'px SPThai,Fredoka, Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = Math.max(3, size * 0.28); g.strokeStyle = '#1D2A5C'; g.strokeText(text, x, y); g.fillStyle = '#FFF4D6'; g.fillText(text, x, y); g.restore(); }
function card(x, y, s, rot, paint, edge, glow, sx, sy){ if(!window.IwLogo) return; g.save(); g.translate(x, y); g.scale(sx || 1, sy || 1); IwLogo.art.card(g, 0, 0, s, rot, edge, paint, glow); g.restore(); }
const lerp = (a, b, q) => a + (b - a) * q, ease = q => 1 - Math.pow(1 - q, 3);
// 🧩 iw-r10 Triple Plus cards. Before clap 1: 3 cards + ➕ ➕ (a fumble swings all 3 in and bounces them home) · clap 1: the 2 joined parts fly into the hands
// (ready · anticipation), CONTACT = gone → the half-way card rises out of the hands to where they stood (follow-through · settle) · clap 2: the half-way
// card + the part left fly in, CONTACT = the answer card (drawn by the merge code below, like Picture Plus)
function drawTri(p, A, ph, H, pop, tt){
  const T = V.tri, cs = T.cs, hf = ENG.halfOf(p), k1 = A && A.kind === 'clap1', k2 = A && A.kind === 'clap', fum = A && A.kind === 'fumble';
  if(G.merged && !k2) return;
  const COL = [null, ['#7BE06A', '#3FB8E0'], ['#C38BFF', '#7A5CFA']], swing = k1 || k2 || fum;
  const tag = (w, x, y, s, j) => { if(w && !swing && (labelsOn() || (G.first && j === 0))) label(w, x, y + s * 0.62, Math.max(12, cs * 0.17)); };
  const fly = (spot, hand, s0) => { if(ph.held) return [hand[0], hand[1] - cs * 0.15, cs * 0.55]; const q = ease(ph.pre); return [lerp(spot[0], hand[0], q), lerp(spot[1], hand[1] - cs * 0.15, q), lerp(s0, cs * 0.55, q)]; };
  const plus = (x, y, k) => { if(window.IwLogo) IwLogo.art.plus(g, x, y + Math.sin(tt * 3 + x) * 3, Math.max(16, cs * 0.26) * k, '#1D2A5C'); };
  if(!G.half){   // ① the 3 parts
    p.parts.forEach((x, j) => { let X = T.at[j][0], Y = T.at[j][1], s = cs * pop, sx = 1;
      const joins = j === hf.i || j === hf.i + 1, hand = fum ? (j === 1 ? [(H[0][0] + H[1][0]) / 2, (H[0][1] + H[1][1]) / 2 - cs * 0.12] : H[j ? 1 : 0]) : H[j === hf.i ? 0 : 1];
      if((k1 && joins) || fum){
        if(!ph.contact) [X, Y, s] = fly(T.at[j], hand, cs);
        else if(k1) return;   // ✔ squashed into the half-way card
        else { const b = ease(Math.min(1, ph.after * 2.2)); X = lerp(hand[0], T.at[j][0], b); Y = lerp(hand[1], T.at[j][1], b) - Math.sin(b * Math.PI) * cs * 0.5; s = lerp(cs * 0.55, cs, b); sx = 1 + Math.sin(b * Math.PI * 3) * 0.08 * (1 - b); } }
      card(X, Y, s, [-0.1, 0.04, 0.1][j], picPaint(x.pic, x.w), COL[j], null, sx, 2 - sx); tag(x.w, X, Y, s, j); });
    if(!swing) T.plus.forEach(([x, y]) => plus(x, y, pop));
    else if(k1 && !ph.contact) plus(T.plus[hf.i ? 0 : 1][0], T.plus[0][1], 1);   // the ➕ to the part left stays
    return; }
  // ② the half-way card (out of clap 1's hands) + the part left → clap 2
  const lp = p.parts[hf.left], LS = T.at[hf.left], HA = [(T.at[hf.i][0] + T.at[hf.i + 1][0]) / 2, LS[1]], q0 = stClamp((G.t - G.half.t) / 0.35, 0, 1), rise = ease(q0);
  let hx = lerp(G.half.from[0], HA[0], rise), hy = lerp(G.half.from[1], HA[1], rise), hs = cs * lerp(0.55, 1.05, rise), st = 1 + Math.sin(q0 * Math.PI) * 0.2, lx = LS[0], ly = LS[1], lsz = cs;
  if(k2){ if(ph.contact) return;   // ✔ clap 2 = the answer card
    [hx, hy, hs] = fly([hx, hy], H[hf.left ? 0 : 1], hs); [lx, ly, lsz] = fly(LS, H[hf.left ? 1 : 0], cs); st = 1; }
  card(hx, hy, hs, -0.04, halfPaint(hf), ['#FFD45E', '#FF9A2E'], 'rgba(255,214,110,.55)', 1 / Math.sqrt(st), st);
  if(hf.w && !(k2 && ph.held)) label(hf.w, hx, hy + hs * 0.64, Math.max(12, cs * (k2 ? 0.15 : 0.17)));   // the half-way word stays readable while it flies in
  card(lx, ly, lsz, hf.left ? 0.1 : -0.1, picPaint(lp.pic, lp.w), COL[hf.left], null, 1, 1); tag(lp.w, lx, ly, lsz, hf.left);
  if(!k2) plus((HA[0] + LS[0]) / 2, LS[1], 1);
}
function draw(tt){
  if(!G) return; g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.drawImage(bgCanvas(), 0, 0, V.w, V.h);
  const r = G.r, cs = V.cs, A = G.me.act, ph = A ? actPhase(G.me) : null, P = ph && ph.pose, H = handsAt(P);
  // 💡 bubbles rising from the flasks (cheap: 6 dots)
  g.fillStyle = 'rgba(255,255,255,.35)'; for(let i = 0; i < 6; i++){ const fx = [0.06, 0.13, 0.87, 0.94, 0.1, 0.9][i], y = V.h * 0.14 - ((tt * 18 + i * 13) % 34); g.beginPath(); g.arc(V.w * fx + Math.sin(tt * 3 + i) * 3, y - 10, 2 + (i % 2), 0, 7); g.fill(); }
  if(r && !(G.sprint && G.paused)){   // ⏱️ no peeking at the picture while the minute is paused
    const p = r.p, born = stClamp((G.t - (G.born || 0)) / 0.3, 0, 1), pop = born < 1 ? 0.6 + 0.4 * ease(born) + Math.sin(born * Math.PI) * 0.12 : 1;
    const clap = A && (A.kind === 'clap' || A.kind === 'fumble'), merged = G.merged && !clap;
    // the picture cards (2 · 🖼️ 4 · ✏️ the lab's picks): at their spots → fly into the hands (ready) → ride the hands (anticipation) → clap (gone at a ✔ · bounce home at a fumble)
    if(p.mode === 'tri' && V.tri) drawTri(p, A, ph, H, pop, tt); else {   // 🧩 iw-r10
    const four = MULTI(p.mode) && V.four, nP = four ? p.pics.length : 2, cards = four ? p.pics.map((e, i) => [V.four.at[i], H[i < nP / 2 ? 0 : 1], (nP === 6 ? [-0.1, 0.06, -0.04, 0.08, -0.07, 0.1] : [-0.12, 0.08, -0.06, 0.12])[i], i, e, '', i * (nP === 6 ? 0.055 : 0.07)])
      : [[V.A, H[0], -0.1, 0, (p.parts[0] || {}).pic, (p.parts[0] || {}).w, 0], [V.B, H[1], 0.1, 1, (p.parts[1] || {}).pic, (p.parts[1] || {}).w, 0]];
    const ccs = four ? V.four.cs : cs;
    cards.forEach(([spot, hand, rot, j, pic, word, late]) => {
      if(merged) return; let x = spot[0], y = spot[1], s = ccs * pop, sx = 1; const cs = ccs;
      if(G.lab && !pic){ card(x, y, cs * 0.92, rot, (c, r2) => label('?', 0, 0, r2 * 0.9), null, null, 1, 1); return; }   // ✏️ an empty spot waits for a picture
      if(four && late){ const b2 = stClamp((G.t - (G.born || 0) - late) / 0.3, 0, 1); s = cs * (b2 < 1 ? 0.6 + 0.4 * ease(b2) + Math.sin(b2 * Math.PI) * 0.12 : 1); }
      if(G.lab && G.lab.bornAt && G.lab.bornAt[j] != null){ const b3 = stClamp((G.t - G.lab.bornAt[j]) / 0.3, 0, 1); s = cs * (b3 < 1 ? 0.6 + 0.4 * ease(b3) + Math.sin(b3 * Math.PI) * 0.12 : 1); }
      if(G.carry && !clap){ const q = ease(stClamp((G.t - G.carry.t) / 0.45, 0, 1));   // 🔗 the carried picture slides from the right spot to the left, the new one pops in after it
        if(j === 0){ x = lerp(V.B[0], V.A[0], q); y = V.A[1] - Math.sin(q * Math.PI) * cs * 0.25; s = cs; }
        else { const b4 = stClamp((G.t - G.carry.t - 0.35) / 0.3, 0, 1); if(b4 <= 0) return; s = cs * (0.6 + 0.4 * ease(b4) + Math.sin(b4 * Math.PI) * 0.12 * (b4 < 1 ? 1 : 0)); } }
      if(clap){ const q = ph.contact ? 0 : ease(ph.pre);
        if(!ph.contact){ x = lerp(spot[0], hand[0], q); y = lerp(spot[1], hand[1] - cs * 0.15, q); s = lerp(cs, cs * 0.55, q); if(ph.held){ x = hand[0]; y = hand[1] - cs * 0.15; s = cs * 0.55; } }
        else if(A.kind === 'clap') return;   // ✔ squashed into the new picture
        else { const b = ease(Math.min(1, ph.after * 2.2)); x = lerp(hand[0], spot[0], b); y = lerp(hand[1], spot[1], b) - Math.sin(b * Math.PI) * cs * 0.5; s = lerp(cs * 0.55, cs, b); sx = 1 + Math.sin(b * Math.PI * 3) * 0.08 * (1 - b); } }
      card(x, y, s, rot, picPaint(pic, four ? '' : word), four ? [['#FFB020', '#FF7A59'], ['#7BE06A', '#3FB8E0'], ['#C38BFF', '#7A5CFA'], ['#FF8AC2', '#FF5A7A'], ['#5CE1E6', '#3F7BE0'], ['#FFE15A', '#F0A020']][j] : j ? ['#7BE06A', '#3FB8E0'] : null, null, sx, 2 - sx);
      if(word && (labelsOn() || G.lab) && !clap) label(word, x, y + s * 0.62, Math.max(12, cs * 0.17));
      if(word && G.first && !labelsOn() && !clap && (j === 0 || G.run.mode === 'sound')) label(word, x, y + s * 0.62, Math.max(12, cs * 0.17));   // 🔤 hint: the first picture's word (🔊 both sounds)
    });
    // ➕ between them (= ? before the clap)
    if(!merged && !four && !(clap && ph.contact && A.kind === 'clap')){ const bob = Math.sin(tt * 3) * 3; if(window.IwLogo) IwLogo.art.plus(g, V.plus[0], V.plus[1] + bob, Math.max(18, cs * 0.3) * pop, '#1D2A5C'); } }
  }
  // 🤖 Mixo (left) cranks while the avatar thinks or winds up a clap · 🦝 Jumbles (right) in his crate
  if(window.IwArt){ const think = A && A.kind === 'think' && ph && !ph.contact, wind = A && (A.kind === 'clap' || A.kind === 'clap1') && ph && !ph.contact;
    try { IwArt.mixo(g, V.mx, V.feet, V.mk, {t: G.t, work: !!(think || wind), pop: G.mixPop != null ? G.t - G.mixPop : null, cheer: G.mixCheer != null ? G.t - G.mixCheer : null});
      IwArt.jumbles(g, V.jx, V.feet, V.mk, Object.assign({t: G.t}, jbPose())); } catch(e){} }
  // the avatar (its act frame, else breathing idle)
  const F = A && A.run && A.run.last, k = V.k;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(V.ax, V.feet - 1, 18 * k, 4 * k, 0, 0, 7); g.fill();
  if(G.duel && window.IwDuel) IwDuel.drawOther(g);   // 👥 the waiting player, small at the side
  try { if(F && !F.done) Acting.draw(g, G.me.who, V.ax, V.feet, k, F, {t: G.t, keep: true}); else drawAvatar(g, G.me.who, V.ax, V.feet, k, {t: G.t}); } catch(e){ try{ drawAvatar(g, G.me.who, V.ax, V.feet, k, {t: G.t}); }catch(x){} }
  // ✨ the NEW picture in FRONT of the avatar (it rises out of the clapped hands)
  if(r){ const p = r.p, clap = A && (A.kind === 'clap' || A.kind === 'fumble');
    // the NEW picture: rises out of the hands with squash-stretch (follow-through), then floats up to the middle (settle) and stays
    if(G.merge){ const k = clap ? ph.after : 1, rise = ease(stClamp(k * 1.6, 0, 1)), st = 1 + Math.sin(stClamp(k * 2, 0, 1) * Math.PI) * 0.22, m0 = clap ? handsMid() : [V.w / 2, V.plus[1] + cs * 0.4];
      const TS = Math.max(cs * 1.1, Math.min(cs * 1.6, V.w - 36, (V.h - 30) / 1.78)), ty = Math.max(V.plus[1] - cs * 0.08, TS * 0.5 + 8);   // 🔍 iw-r16: the Ta-da card is the BIG one (≈ 1.6 × a clue card, was 1.1 ×) so the word + its picture read at a glance
      const x = clap ? lerp(m0[0], V.w / 2, rise) : V.w / 2, y = clap ? lerp(m0[1], ty, rise) : ty + Math.sin(tt * 2) * 3, s = clap ? lerp(cs * 0.5, TS, rise) : TS;
      card(x, y, s, 0, mergePaint(p), ['#FFD45E', '#FF9A2E', '#FF6E5A'], 'rgba(255,214,110,.8)', 1 / Math.sqrt(st), st);
      if(p.word) label(wordOf(p), x, y + s * 0.62, Math.max(13, Math.min(s * 0.16, cs * 0.26))); }
    }
  // sparkles + score pops
  G.fx = G.fx.filter(q => (q.t += 1 / 60) < 0.8); G.fx.forEach(q => { q.x += q.vx / 60; q.y += q.vy / 60; q.vy += 90 / 60; g.globalAlpha = 1 - q.t / 0.8; g.fillStyle = q.col; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  G.pops = G.pops.filter(q => G.t - q.t < 1.1); G.pops.forEach(q => { const a = (G.t - q.t) / 1.1; g.globalAlpha = 1 - a * a; label(q.text, q.x, q.y - a * 40, Math.max(16, V.cs * 0.24)); g.globalAlpha = 1; });
  // 💀 the clock ring on the hardcore timer
  if(G.L.timer && r && r.state === 'play'){ const q = G.left / G.L.timer, R2 = Math.max(14, V.cs * 0.18); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(V.w - R2 - 10, R2 + 10, R2, 0, 7); g.stroke();
    g.strokeStyle = q < 0.25 ? '#FF5A5A' : '#FFD45E'; g.beginPath(); g.arc(V.w - R2 - 10, R2 + 10, R2, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); g.stroke(); }
  if(G.duel && window.IwDuel) IwDuel.drawTop();   // 👥 ⚡ race: the finished scene → player 2's half (turned to face them)
}
// 🎵 mood: tension = how far into the run (24u rules)
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function moodTick(){ if(!G.mood || !G.mood.tension) return; G.mood.tension(G.run.i / Math.max(1, G.run.list.length)); }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
// 💬 words during play go through UI.callout: keep the avatar + the cards clear, words beside them
function calloutSetup(){ try{ if(!(UI.callout && UI.callout.setup) || !G) return; const box = () => cv.getBoundingClientRect();
  UI.callout.setup({keep: () => { const r = box(); return [{l: r.left + V.ax - 30 * V.k, t: r.top + V.feet - 80 * V.k, r: r.left + V.ax + 30 * V.k, b: r.top + V.feet}, {l: r.left + V.A[0] - V.cs * 0.6, t: r.top + V.A[1] - V.cs * 0.6, r: r.left + V.B[0] + V.cs * 0.6, b: r.top + V.A[1] + V.cs * 0.8}]; },
    inside: (x, y) => { const r = box(); return x > r.left && x < r.right && y > r.top && y < r.bottom; },
    at: () => { const r = box(); return {x: r.left + V.ax, y: r.top + V.feet - 84 * V.k}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE — the shared 🏁 card, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(G && G.sprint && G.sprint.race){ IwSprint.ask(); return; }   // ⏱️ iw-sp1: the room is told
  if(!G || G.run.over || G.lab){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: 'Leave this game?', body: 'The words you made so far will be saved.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ finishGame(true); backToMenu(); } });
}
function backToMenu(){ if(window.IwDuel) IwDuel.leave(); if(window.IwSprint) IwSprint.leave(); closeBook(); closeLab(); stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} cancelAnimationFrame(rafId); G = null; $('guide-hand').classList.add('hidden'); hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(quiet){
  if(G && G.sprint) return IwSprint.finish(quiet);   // ⏱️ iw-sp1
  if(G && G.duel && window.IwDuel) return IwDuel.finish(quiet);   // 👥 iw-r12: both players' journals + the winner's card
  if(!G || G.done) return; G.done = true; const thisGame = G, run = G.run, L = G.L, cleared = run.cleared, stars = ENG.runStars(run);
  const words = run.res.filter(x => !x.skipped && !x.timeout), secs = Math.max(1, Math.round(G.t));
  const firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl;
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} $('guide-hand').classList.add('hidden');
  const byId = new Map(run.list.map(p => [p.id, p])), rows = words.map(x => ENG.journalRow(byId.get(x.id))); thisGame.newWords = words.map(x => x.word);
  saveJournal(S.player, words.map(x => x.id), rows); bookCount();
  const M = modeOf(run.mode), pk = PACKS.find(p => p.k === PICK.pack).name;   // the theme starts with the mode (MODES_ tried.themeStart) — Picture Plus keeps the plain pack name
  if(run.mode === 'daily'){ if(cleared) saveDaily(run, words, secs); }
  else if(words.length) saveWin(G.lvl, {timeSec: secs, stars, score: run.score, theme: run.mode === 'plus' ? pk : M.icon + ' ' + M.short + ' · ' + pk, cleared,
    stats: Object.assign({words: words.length, streak: run.best, hints: run.hints, games: 1}, run.mode === 'chain' ? {chain: run.bestChain} : {})});
  if(quiet) return;
  const hasNext = cleared && G.lvl < LEVELS.length - 1, byW = new Map(run.list.map(p => [p.word, p])), list = run.res.map(x => (x.skipped ? '⏭ ' : x.timeout ? '⏱ ' : '') + wordOf(byW.get(x.word) || {word: x.word})).join(' · ');
  const rew = words.length ? [{icon: '📖', text: words.length + (words.length === 1 ? ' word' : ' words') + ' in your journal'}].concat(words.slice(0, 5).map(x => ({icon: ENG.picOf(byW.get(x.word)), text: wordOf(byW.get(x.word))}))) : [];
  setTimeout(() => {
    if(G !== thisGame) return;
    const daily = run.mode === 'daily', chainTxt = run.mode === 'chain' ? [['🔗', 'longest chain ' + run.bestChain]] : [];
    GF.result({wrap: $('result'), card: $('result-card'), win: cleared, icon: cleared ? (daily ? '🌟' : '🏆') : GAME_ICON,
      title: daily ? (cleared ? 'Today\'s word: ' + list + '!' : 'Out of time!') : cleared ? words.length + ' words made!' : 'Out of time!',
      sub: daily ? '🌟 ' + dayLabel() + ' — the same word for the whole family. A new one tomorrow!' : list, stars: cleared && !daily ? stars : null, steps: GAME_STEPS, misses: run.wrong, first: firstClear && !daily,
      score: run.score, stats: [['🧩', words.length + (words.length === 1 ? ' word' : ' words')], ['💡', run.hints + (run.hints === 1 ? ' hint' : ' hints')]].concat(chainTxt, [['🔥', 'best streak ' + run.best], ['⏱', secs + ' s']]).slice(0, 4), rewards: rew,
      extra: words.length ? [{text: '📖 My words', fn: () => openBook(), id: 'btn-res-book'}] : [],
      save: daily ? 'Adding you to today\'s family board…' : 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl),
      next: hasNext && !daily ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: G.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next level ▶'});
  }, 200);
}
// 🌟 the daily word → the family board (ONE try a day counts — a replay is just for fun) · Daily_<Name>.iwDaily = the 🎁 daily treasure goal
function saveDaily(run, words, secs){
  const name = S.player, rec = {date: run.date, secs: Math.max(1, Math.round(G.solveSec || secs)), hints: run.hints, id: words[0] ? words[0].id : ''};
  const put = h => { const n2 = $('save-note'); if(n2) n2.innerHTML = h; else setTimeout(() => { const n3 = $('save-note'); if(n3) n3.innerHTML = h; }, 1500); };
  if(!(window.google && google.script && google.script.run)) return;
  google.script.run.withSuccessHandler(res => { if(res && res.daily){ S.settings.ImaDaily = JSON.stringify(res.daily); }
      const who = dailyData(), names = Object.keys(who); put((res && res.already ? '🌟 Just for fun — your first try today is on the board.' : res && res.late ? '🌙 That was yesterday\'s word — try today\'s!' : '🌟 You are on today\'s family board!') + '<br>' + names.map(n => (n === name ? '<b>' : '') + '✅ ' + UI.esc(n) + ' ' + (who[n].secs || 0) + ' s' + (n === name ? '</b>' : '')).join(' · ')); })
    .withFailureHandler(() => put('⚠️ Could not reach the family board — try again later.')).saveImaDaily(name, rec);
}
const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveWin(lvlIdx, extra, tries){
  tries = tries || 0; const name = S.player;
  const p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: [], best: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best; S.progress[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending();
      const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = saveText(res); invCheck(name, true); }; if(!$('save-note')) setTimeout(put, 1500); else put();   // 🔬 iw-r13: then did it earn an Inventor step?
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(lvlIdx, extra, tries + 1), 1200); return; }
      writePending(readPending().concat([{name, lvl: lvlIdx, extra}]));
      const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = '⚠️ Could not save yet — it will be sent again next time.'; }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).saveLevelResult(GAME_ID, name, lvlIdx, extra);
}
// 🔬 iw-r13 — the 🔬 Inventor set (ITEM_LINES 'inventor', drawn everywhere by AvatarKitInventor): learn my step when I pick a player, and after a save tell me when I earned the next one
const INV_STEPS = [['🥽', 'Inventor goggles'], ['🥼', 'Lab coat'], ['🎒', 'Gadget backpack'], ['⚡', 'Spark gloves'], ['🌟', 'Master Inventor']], INV = {};
function invLoad(name){ if(!name || INV[name] != null || !(window.google && google.script && google.script.run)) return;
  google.script.run.withSuccessHandler(r => { if(r && r.owned && INV[name] == null) INV[name] = Math.min(INV_STEPS.length, r.owned.inventor || 0); }).getMyItems(name); }
function invCheck(name, onCard){ if(!name || INV[name] == null || !(window.google && google.script && google.script.run)) return;
  google.script.run.withSuccessHandler(r => { if(!r || !r.owned) return; const was = INV[name], now = Math.min(INV_STEPS.length, r.owned.inventor || 0); INV[name] = Math.max(was, now); if(now <= was) return;
    const got = INV_STEPS.slice(was, now); window.IW_INV = {name, was, now};
    try{ UISound.play('success'); }catch(e){}
    UI.toast(got.map(s => s[0] + ' You earned ' + s[1] + '!').join(' ') + ' 🔬 Wear it in the Wardrobe');
    const n = onCard && $('save-note'); if(n) n.innerHTML += got.map(s => '<br>' + s[0] + ' New look: <b>' + UI.esc(s[1]) + '</b> · 🔬 Inventor set').join(''); }).getMyItems(name); }
function saveText(res){
  let h = res.newBadge ? '🏅 New badge: ' + UI.esc(res.newBadge) : res.newHighScore && !res.firstTime ? '🎉 New high score!' : res.best && res.best.score ? 'Your best: 🏆 ' + Number(res.best.score).toLocaleString() : '✅ Score saved';
  const fe = res.feats; if(fe){ (fe.newTitles || []).forEach(t => { h += '<br>🏷️ New title: ' + t.icon + ' ' + UI.esc(t.name); }); (fe.newBadges || []).forEach(b => { h += '<br>' + b.medal + ' ' + b.icon + ' ' + UI.esc(b.name) + ' · ' + b.tierName; }); }
  return h;
}
function hideResult(){ $('result').classList.add('hidden'); }
function sessionQuery(){ let q = ''; if(S.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(S.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goGameroom(){ UI.back(WEBAPP_URL + '?page=gameroom' + sessionQuery(), 'rooms'); }

/* ================= ✏️ INVENTOR LAB (iw-r3) — pick 2 pictures · the avatar CLAPS them · name it · 🧪 the family wall · ⭐ one vote each ================= */
const LAB_N = 12;   // pictures in the tray at once (🔀 shows 12 others)
function startLab(){
  cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide();
  const L = LEVELS[0], tray = ENG.labTray(PUZZLES), seed = ((Date.now() >>> 0) ^ 0x51ab) >>> 0;
  G = {lab: {tray, order: tray.map((x, i) => i).sort((a, b) => ENG.rng(seed + a)() - ENG.rng(seed + b)()), page: 0, pick: [], made: 0, name: '', what: '', bornAt: []},
    lvl: 0, L, run: {mode: 'lab', i: 0, list: [], over: false, score: 0, streak: 0, chain: 0, res: []}, r: null, t: 0, tp: 0, last: performance.now(), pz: {}, paused: false, busy: null, hold: null,
    fx: [], pops: [], taps: 0, lastTap: 0, first: false, merged: false, left: 0, me: {key: 'me', who: {name: S.player, av: myAvatar()}, act: null}};
  if(UI.modeTried) try{ UI.modeTried(S.player, GAME_ID, 'lab'); }catch(e){}
  BAR.level('✏️ Inventor Lab', ''); BAR.score(0); showScreen('play'); G.mood = startMood(); labRound();
  UI.banner && UI.banner('✏️ Pick ANY 2 pictures — clap them into something new!', {icon: '✏️'});
  G.last = performance.now(); rafId = requestAnimationFrame(loop);
}
function labRound(){ if(!G || !G.lab) return;
  G.r = {p: {id: 'lab', mode: 'lab', word: '', parts: [], merge: null}, L: G.L, state: 'play', bank: [], slots: [], lock: [], events: [], hints: 0, wrong: 0};
  Object.assign(G.lab, {pick: [], name: '', what: '', bornAt: []}); G.merged = false; G.merge = null; G.busy = null; G.born = G.t; hud(); layout(); }
function labShown(){ const L = G.lab, n = L.order.length; return Array.from({length: Math.min(LAB_N, n)}, (_, i) => L.tray[L.order[(L.page * LAB_N + i) % n]]); }
function renderLab(){
  const L = G.lab, done = G.merged, tr = $('tray'); ['slots', 'bank', 'tools'].forEach(id => $(id).classList.add('hidden')); tr.classList.toggle('hidden', done); $('lab-tools').classList.remove('hidden');
  $('goal-line').textContent = done ? '✨ A brand-new invention! Give it a name ✏️' : L.pick.length ? 'Now pick the 2nd picture!' : '✏️ Pick ANY 2 pictures to clap together';
  $('lab-more').classList.toggle('hidden', done); $('lab-name').classList.toggle('hidden', !done);
  [$('lab-more'), $('lab-name'), $('lab-wall')].forEach(b => b.disabled = !!G.busy && G.busy !== 'shown');
  tr.innerHTML = ''; if(done) return;
  labShown().forEach(x => { const b = document.createElement('button'); b.className = 'iw-pic' + (L.pick.some(q => q.w === x.w) ? ' on' : ''); b.dataset.w = x.w; b.setAttribute('data-sound', 'none'); b.setAttribute('aria-label', x.w.toLowerCase()); b.title = x.w.toLowerCase();
    b.textContent = x.pic; b.onclick = () => labPick(x); tr.appendChild(b); });
}
function labPick(x){
  if(!G || !G.lab || G.busy || G.paused || G.merged) return; const L = G.lab; if(L.pick.some(q => q.w === x.w) || L.pick.length >= 2) return;
  L.pick.push(x); L.bornAt[L.pick.length - 1] = G.t; G.r.p.parts = L.pick.map(q => ({w: q.w, pic: q.pic})); snd('cloth', 'pop', {v: .6}); speak(x.w); G.lastTap = G.t;
  if(L.pick.length === 2){ G.r.p.word = ENG.labName(L.pick[0], L.pick[1]); L.name = G.r.p.word; G.busy = 'clap'; renderPanel(); scStart(G.me, 'clap', G.t + 0.55); return; }
  renderPanel();
}
$('lab-more').addEventListener('click', () => { if(!G || !G.lab || G.busy || G.merged) return; snd('page.turn', 'whoosh', {v: .7}); G.lab.page++; G.lab.pick = []; G.lab.bornAt = []; G.r.p.parts = []; renderPanel(); });
$('lab-name').addEventListener('click', () => { if(G && G.lab && G.merged) openNameSheet(); });
$('lab-wall').addEventListener('click', () => { if(G && G.lab && G.busy && G.busy !== 'shown') return; openWall(); });
$('lab-close').addEventListener('click', () => closeLab());
$('goal-line').addEventListener('click', () => { if(G && G.merged && G.meanTxt && G.r) openWordCard([G.r.p.word], 0, 'line'); });   // 📖 tap the meaning = the shared 📖 card (pauses the game)
function closeLab(){ const el = $('lab'); if(!el) return; el.classList.add('hidden'); if(G) setPaused(false, 'lab'); }
function labPreview(){ const L = G.lab, w = L.name || '?';
  return '<div class="iw-lab-prev"><span class="e">' + UI.esc(L.pick.map(q => q.pic).join('')) + '</span><div><b id="lab-word">' + UI.esc(w) + '</b><small id="lab-what">'
    + UI.esc(L.what ? 'A ' + w + ' ' + L.what + '!' : L.pick.map(q => q.w).join(' + ') + ' = ' + w) + '</small></div></div>'; }
// the name sheet: A–Z tiles (the shared LetterSkins look) · ⌫ · ✨ glue the 2 words again · what does it do? · 💾 save to the family wall
function openNameSheet(){
  if(!G || !G.lab || !G.merged) return; const L = G.lab; setPaused(true, 'lab'); $('lab-title').textContent = '✏️ Name your invention'; $('lab-close').textContent = '◀ Lab';
  const body = $('lab-body');
  body.innerHTML = labPreview() + '<div class="iw-lab-sec">🔤 Its name (3–14 letters)</div><div class="iw-keys" id="lab-keys"></div>'
    + '<div class="iw-lab-sec">🎯 What does it do?</div><div class="iw-whats" id="lab-whats"></div>'
    + '<div class="iw-lab-go"><button class="btn sp-btn sp-primary" id="lab-save" data-sound="pop">💾 Save to the family wall</button><button class="btn sp-btn sp-secondary" id="lab-again" data-sound="tap">🔄 New pictures</button></div>';
  const keys = $('lab-keys'); 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(ch => { const b = document.createElement('button'); b.setAttribute('data-sound', 'none'); b.setAttribute('aria-label', 'Letter ' + ch); b.innerHTML = tileImg(ch);
    b.onclick = () => { if(L.name.length >= 14){ UISound.play('bump'); return; } L.name += ch; UISound.play('tap'); nameShow(); }; keys.appendChild(b); });
  const back = document.createElement('button'); back.className = 'wide'; back.textContent = '⌫ Back'; back.setAttribute('data-sound', 'none'); back.onclick = () => { L.name = L.name.slice(0, -1); UISound.play('drop'); nameShow(); }; keys.appendChild(back);
  const glue = document.createElement('button'); glue.className = 'wide'; glue.id = 'lab-glue'; glue.textContent = '✨ Glue'; glue.title = 'Glue the 2 words together again'; glue.setAttribute('data-sound', 'pop'); glue.onclick = () => { L.name = ENG.labName(L.pick[0], L.pick[1]); nameShow(); }; keys.appendChild(glue);
  const wb = $('lab-whats'); ENG.LAB_WHAT.forEach(t => { const b = document.createElement('button'); b.textContent = t; b.setAttribute('data-sound', 'pop'); b.className = L.what === t ? 'on' : '';
    b.onclick = () => { L.what = L.what === t ? '' : t; wb.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.textContent === L.what)); nameShow(); }; wb.appendChild(b); });
  $('lab-save').onclick = () => saveInvention(); $('lab-again').onclick = () => { closeLab(); labRound(); };
  $('lab').classList.remove('hidden'); nameShow(); $('lab-body').scrollTop = 0;
}
function nameShow(){ const L = G.lab, w = L.name || '?'; $('lab-word').textContent = w; G.r.p.word = L.name;
  $('lab-what').textContent = L.what ? 'A ' + w + ' ' + L.what + '!' : L.pick.map(q => q.w).join(' + ') + ' = ' + w; $('lab-save').disabled = L.name.length < 3; }
function saveInvention(){
  const L = G.lab, inv = ENG.labClean({word: L.name, what: L.what, a: L.pick[0].pic, b: L.pick[1].pic, aw: L.pick[0].w, bw: L.pick[1].w});
  if(!inv){ UISound.play('error'); UI.toast('Give it a name with 3 letters or more ✏️'); return; }
  const btn = $('lab-save'); btn.disabled = true; btn.textContent = '💾 Saving…'; UISound.play('success'); speak(inv.word);
  const local = Object.assign({id: 'iv-local-' + Date.now(), by: S.player, t: Date.now(), votes: []}, inv);
  const done = list => { if(Array.isArray(list)) S.settings.ImaLab = JSON.stringify(list); else S.settings.ImaLab = JSON.stringify([local].concat(labList()).slice(0, 60));
    if(G && G.lab){ G.lab.made++; hud(); } openWall(inv.word); if(G && G.lab) labRound(); };
  if(!(window.google && google.script && google.script.run)) return done(null);
  google.script.run.withSuccessHandler(res => { done(res && res.wall); invCheck(S.player); }).withFailureHandler(() => { UI.toast('⚠️ Could not save it — check the connection', 'err'); btn.disabled = false; btn.textContent = '💾 Save to the family wall'; })
    .saveImaLab(S.player, inv);
}
// 🧪 the family wall: every invention, newest first · ⭐ = votes · one vote per player (it moves when you vote again; your own can't get yours)
function openWall(fresh){
  const W = ENG.labWall(labList(), S.player), top = W.reduce((m, x) => Math.max(m, x.stars), 0); if(G) setPaused(true, 'lab');
  $('lab-title').innerHTML = '🧪 Family inventions<small>' + W.length + ' made · ⭐ vote for the funniest — one vote each</small>'; $('lab-close').textContent = G && G.lab ? '◀ Lab' : '◀ ImaWord';
  const body = $('lab-body'); body.innerHTML = '<div class="iw-book-list" id="wall-list" style="padding:0;overflow:visible"></div>'; const box = $('wall-list');
  if(!W.length) box.innerHTML = '<div class="iw-book-more">No inventions yet — be the first inventor! ✏️</div>';
  W.forEach(x => { const d = document.createElement('div'); d.className = 'iw-inv' + (top && x.stars === top ? ' top' : ''); d.dataset.id = x.id;
    d.innerHTML = '<span class="e">' + UI.esc(x.a + x.b) + '</span><b>' + UI.esc(x.word) + (fresh === x.word && x.by === S.player ? ' 🆕' : '') + '</b><small>' + UI.esc(x.what ? 'A ' + x.word.toLowerCase() + ' ' + x.what : (x.aw + ' + ' + x.bw).toLowerCase()) + '</small><small>by ' + UI.esc(x.by) + '</small>';
    const v = document.createElement('button'); v.className = 'vote' + (x.mine ? ' on' : ''); v.setAttribute('data-sound', 'pop'); v.textContent = (x.mine ? '⭐ My vote · ' : '☆ Vote · ') + x.stars;
    if(x.by === S.player){ v.disabled = true; v.textContent = '🧑‍🔬 Yours · ⭐ ' + x.stars; } else v.onclick = () => voteInvention(x.id, v);
    d.appendChild(v); box.appendChild(d); });
  $('lab').classList.remove('hidden'); body.scrollTop = 0;
}
function voteInvention(id, btn){
  if(!(window.google && google.script && google.script.run)) return; btn.disabled = true; btn.textContent = '⭐ …';
  google.script.run.withSuccessHandler(res => { if(res && res.wall) S.settings.ImaLab = JSON.stringify(res.wall); UISound.play('success'); openWall(); renderExtra(); })
    .withFailureHandler(e => { UI.toast(String(e && e.message || e).indexOf('own') >= 0 ? 'You can\'t vote for your own invention 🙂' : '⚠️ Could not vote — check the connection', 'err'); openWall(); })
    .voteImaLab(S.player, id);
}

/* ================= ⑧ BOOT — one server call, then the cover ================= */
function boot(){
  UI.loading(GAME_ID);
  if(!ENG || !PUZZLES.length){ UI.loaded(); UI.toast('🖼️ ImaWord could not load its puzzles — reopen the game', 'err'); return; }
  google.script.run.withSuccessHandler(d => {
      UI.loaded();
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.lsk = d.letterSkins || {}; S.today = d.today || ''; readServerDone();
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: pauseGame});
      flushPending();
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
