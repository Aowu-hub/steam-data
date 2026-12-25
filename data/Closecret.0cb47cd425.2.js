
/* ================= ① CONFIG ================= */
const GAME_ID = 'closecret';
const GAME_NAME = 'Closecret';
const GAME_ICON = '🌡️';
const GAME_VERSION = '0.5';
const GAME_GOAL = 'Guess any word — get warmer, find the secret!';
const GAME_STEPS = ['learn', 'understand', 'explore', 'plan'];
const MOOD_FAMILY = 'detective';
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Closecret ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Find the secret word. Every word you guess gets a 🌡️ — how close its MEANING is to the secret.',
  'Type ANY word and press Guess (or ↵). The warmer it is, the closer you walk to the hidden box. #1 = the secret! 💡 Hint shows a closer word. 🖼️ Peek (🌱 Basic) shows the secret\'s picture, a bit clearer each time.',
  'Look at your warmest words — what do they have in common? An animal? Something in the kitchen? Guess more words like them.'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
let G = null, rafId = 0, lockHandle = null;
['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + PACKS + MODES ================= */
// 6 levels: the secret's word level + help. 🌱 Basic = guided first hunt, thermometer, category chip, 5 hints, no way to lose (Give up shows the answer).
const LEVELS = [
  {name: 'Basic', emoji: '🌱', hints: 5, cat: true, pic: true, nums: false, guided: true, blurb: 'Picture words · 5 hints · 🖼️ peeks'},
  {name: 'Junior', emoji: '🐣', hints: 3, cat: true, nums: false, blurb: 'Common words · 3 hints'},
  {name: 'Intermediate', emoji: '🔦', hints: 2, nums: true, blurb: 'Everyday words · numbers'},
  {name: 'Hard', emoji: '⚡', hints: 1, nums: true, blurb: 'Ideas + actions · 1 hint'},
  {name: 'Extreme', emoji: '🌋', hints: 0, nums: true, blurb: 'Any word · no hints'},
  {name: 'Hardcore', emoji: '💀', hints: 0, nums: true, max: 30, hardcore: true, mult: 3, blurb: '30 guesses · points ×3'}
];
// 🗺️ the "map" of a word game = the word pack, picked apart from the level (P3e rule)
const PACKS = [
  {k: 'animals', icon: '🐾', name: 'Animals', is: 'an animal'}, {k: 'food', icon: '🍔', name: 'Food', is: 'a food'},
  {k: 'home', icon: '🏠', name: 'Home', is: 'a home thing'}, {k: 'nature', icon: '🌦️', name: 'Nature', is: 'in nature'},
  {k: 'go', icon: '🚗', name: 'Things that go', is: 'a thing that goes'}, {k: 'everything', icon: '🎉', name: 'Everything', is: 'anything'}];
const PACK_OF = k => PACKS.find(p => p.k === k) || PACKS[5];
const MODE_GROUPS = [{k: 'classic', icon: '🌡️', en: 'Classic', th: 'คลาสสิก', c: '#3A8FD9'}, {k: 'daily', icon: '🌟', en: 'Daily', th: 'ประจำวัน', c: '#E8A93A'}, {k: 'speed', icon: '⚡', en: 'Speed', th: 'ความเร็ว', c: '#8E5CD9'}, {k: 'family', icon: '👥', en: 'Family', th: 'ครอบครัว', c: '#3BB273'}];   // 🌟 ⚡ cc-r5 · 👥 cc-r6
const MODES = [
  {k: 'classic', g: 'classic', icon: '🔢', name: 'Classic Closecret', type: 'A word hunt', sub: 'Rank numbers + the thermometer'},
  {k: 'warm', g: 'classic', icon: '🌡️', name: 'Warm & Cold', type: 'A word hunt', sub: 'Thermometer only · category + 🖼️ picture'},
  {k: 'daily', g: 'daily', icon: '🌟', name: 'Daily Secret', type: 'A word hunt', sub: 'ONE secret a day · the whole family'},   // 🌟 cc-r5
  {k: 'speed', g: 'speed', icon: '⚡', name: 'Fewest Guesses', type: 'A word hunt', sub: '⭐⭐⭐ in 8 · ⭐⭐ in 15 words'},   // ⚡ cc-r5
  {k: 'hide', g: 'family', icon: '🕵️', name: 'Hide a Secret', type: 'Family hunt', sub: 'You pick it · pass the phone · they hunt'},   // 🕵️ cc-r6
  {k: 'swap', g: 'family', icon: '📱', name: 'Secret Swap', type: 'A family race', sub: '2 to 4 phones · hide, swap, hunt'}   // 🤝 cc-sw1
];
window.MODE_TYPE = {swap: 'A family race', classic: 'A word hunt', warm: 'A word hunt', daily: 'A word hunt', speed: 'A word hunt', hide: 'Family hunt'};
/* 🌟 cc-r5 Daily Secret: the SERVER's day (S.cc.today, one family board whatever the phone clock says; device date offline) picks ONE secret from the
   🌱 + 🐣 kid list — the same on every phone. Junior help (3 hints, category chip, 🖼️ peeks), saved on the 🌱 Basic board with theme
   "🌟 Daily Secret · N" (N = words used, the family line + 🎯 Dashboard goal read it — never the word). One go a day (found or given up).
   ⚡ Fewest Guesses: a fresh secret from the picked pack × level, stars by count (⭐⭐⭐ ≤ 8 · ⭐⭐ ≤ 15 · ⭐ found), your best count on the mode card. */
const DAILY_THEME = '🌟 Daily Secret', SPEED_THEME = '⚡ Fewest Guesses', SPEED_STARS = [8, 15];
function dayKey(){ const c = S.cc && S.cc.today; if(c && /^\d{4}-\d\d-\d\d$/.test(c)) return c; const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function dayHash(s){ let h = 2166136261; for(const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function dailySecret(day){ const p = CCE.pool({pack: 'everything', level: 1}).slice().sort((a, b) => a.word < b.word ? -1 : a.word > b.word ? 1 : 0); return p[dayHash('closecret|' + (day || dayKey())) % p.length]; }
function dailyLevel(){ return Object.assign({}, LEVELS[1], {name: 'Daily Secret', emoji: '🌟', pic: true, cat: true, pack: 'everything', theme: DAILY_THEME, daily: true, blurb: 'Same secret for the whole family'}); }
const ccLocal = k => 'cc_' + k + ':' + (S.player || '');
const ccFam = () => (S.cc && S.cc.fam) || [], ccRun = () => Number(S.cc && S.cc.runs && S.cc.runs[S.player]) || 0;
function dailyDone(){ if(S.cc && S.cc.today === dayKey() && ccFam().some(f => f.name === S.player)) return true; try{ return localStorage.getItem(ccLocal('day')) === dayKey(); }catch(e){ return false; } }
function speedBest(){ let b = Number(S.cc && S.cc.bests && S.cc.bests[S.player]) || 0; try{ const l = Number(localStorage.getItem(ccLocal('best'))) || 0; if(l && (!b || l < b)) b = l; }catch(e){} return b; }
function speedStars(n, found){ return !found ? 0 : n <= SPEED_STARS[0] ? 3 : n <= SPEED_STARS[1] ? 2 : 1; }
/* 🕵️ cc-r6 Hide a Secret (one device): the player on the phone = the HIDER picks one of 6 secrets from the pack × level (🔄 6 others), picks who hunts
   (a family player, or 👨‍👩‍👧 Everyone), then a "pass the phone · look away" screen hides the word until the hunter taps ▶. The hunt = the level's rules,
   with the HUNTER's avatar. Result: "<Hunter> found <Hider>'s secret in N words · ⏱". Saves: the hunter's Scores row (theme "🕵️ Hide a Secret · by <Hider>",
   a real player only) + the hider's feats hid / hidFound (saveFeats). No 💾 continue (the next hider picks a new one). */
const HIDE_THEME = '🕵️ Hide a Secret';
function hideSix(pool, not){ const got = new Set(not || []), w = pool.filter(x => !got.has(x.word)), pic = w.filter(x => x.pic), from = (pic.length >= 6 ? pic : w).slice(), out = [];
  while(out.length < 6 && from.length) out.push(from.splice(Math.floor(Math.random() * from.length), 1)[0]); return out; }
function hidePick(pool){ return new Promise(done => {
  const box = document.createElement('div'); box.className = 'cc-hide'; box.id = 'cc-hide'; document.body.appendChild(box);
  let six = hideSix(pool), seen = six.map(x => x.word), sec = null, who = null;
  const others = S.players.filter(p => p.Name !== S.player).map(p => p.Name);
  const close = v => { box.remove(); done(v); };
  const step1 = () => { box.innerHTML = '<div class="box"><div class="big">🕵️</div><h2>' + UI.esc(S.player) + ', hide a secret word!</h2><div class="tip">🤫 Don\'t let the hunters see the screen</div>' +
      '<div class="six">' + six.map((x, i) => '<button type="button" data-i="' + i + '" class="' + (sec === x ? 'on' : '') + '" data-sound="pop"><span class="e">' + (x.pic || '🔤') + '</span>' + UI.esc(x.word) + '</button>').join('') + '</div>' +
      '<div class="row"><button type="button" class="sp-btn sp-secondary" data-a="more" data-sound="pop">🔄 6 other words</button><button type="button" class="sp-btn sp-secondary" data-a="x" data-sound="pop">✖ Cancel</button></div></div>'; };
  const step2 = () => { box.innerHTML = '<div class="box"><div class="big">' + (sec.pic || '🔤') + '</div><h2>🔒 “' + UI.esc(sec.word) + '” is hidden!</h2><div class="tip">Who will hunt it?</div>' +
      '<div class="who">' + others.map(n => '<button type="button" data-w="' + UI.esc(n) + '" data-sound="pop">' + UI.esc(n) + '</button>').join('') + '<button type="button" data-w="" data-sound="pop">👨‍👩‍👧 Everyone</button></div>' +
      '<div class="row"><button type="button" class="sp-btn sp-secondary" data-a="back" data-sound="pop">◀ Pick another word</button></div></div>'; };
  const step3 = () => { box.innerHTML = '<div class="box"><div class="big">📱</div><h2>Pass the phone to ' + UI.esc(who || 'the hunters') + '!</h2><div class="tip">' + UI.esc(S.player) + ', look away now 🙈 — no peeking, no hints!</div>' +
      '<div class="row"><button type="button" class="sp-btn sp-primary" data-a="go" data-sound="pop">▶ I\'m ' + UI.esc(who || 'a hunter') + ' — start the hunt!</button></div></div>'; };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.i != null){ sec = six[+b.dataset.i]; UISound.play('success'); step2(); return; }
    if(b.dataset.w != null){ who = b.dataset.w || null; step3(); return; }
    const a = b.dataset.a; if(a === 'x') return close(null); if(a === 'back'){ sec = null; step1(); return; }
    if(a === 'more'){ six = hideSix(pool, seen); if(six.length < 6){ seen = []; six = hideSix(pool, []); } seen = seen.concat(six.map(x => x.word)); step1(); return; }
    if(a === 'go') close({sec, hunter: who}); });
  step1(); }); }
function modeSub(m){ if(m.k === 'daily') return dailyDone() ? '✅ Found today — come back tomorrow!' : (ccRun() ? '🔥 ' + ccRun() + '-day streak · ' : '') + 'ONE secret a day · the whole family';
  if(m.k === 'speed'){ const b = speedBest(); return '⭐⭐⭐ in 8 · ⭐⭐ in 15' + (b ? ' · 🏆 best ' + b : ''); } return m.sub; }
const PART_OF = mode => null;   // modes have no part of their own — the word data parts load in ③
function levelFor(i, pack){ const L = Object.assign({}, LEVELS[i]); L.pack = pack; L.theme = PACK_OF(pack).name; return L; }

/* ================= ③ DATA — the word parts (GameParts: site → backup copy; inline in the 📲 offline app + tests) ================= */
function needPart(name){ return new Promise(res => {
  if(typeof GameParts === 'undefined' || !GameParts.need) return res(true);
  GameParts.need(name, ok => res(!!ok)); }); }
let DATA_OK = false;
function wordsReady(){ if(DATA_OK) return Promise.resolve(true);
  return Promise.all([needPart('Closecret_words'), needPart('Closecret_more')]).then(([ok, ok2]) => { DATA_OK = ok && CCE.init(window.CC_DATA); if(DATA_OK && ok2) CCE.more(window.CC_MORE); return DATA_OK; }); }
// 🔢 cc-r3a: the far-number vectors (3 parts) load in the background once a hunt starts — guesses made before they arrive get their number then
const FAR_PARTS = ['Closecret_far1', 'Closecret_far2', 'Closecret_far3'];
let FAR_P = null;
function farReady(){ if(!FAR_P) FAR_P = Promise.all(FAR_PARTS.map(needPart)).then(oks => oks.every(Boolean) && CCE.far(window.CC_FAR)); return FAR_P; }
function farLater(){ farReady().then(ok => { if(ok && G && !G.R.over && CCE.refar(G.R)){ renderList(); hud(); } }); }
// 💾 cc-r3a continue a hunt (Aowu Tell us 11-30): one unfinished hunt per player × level × pack × way to play, kept on this device
const huntKey = (lvl, pack, mode) => 'cc_hunt:' + (S.player || '') + ':' + lvl + ':' + pack + ':' + mode;
function huntGet(lvl, pack, mode){ try{ const o = JSON.parse(localStorage.getItem(huntKey(lvl, pack, mode)) || 'null'); return o && o.s && Array.isArray(o.g) && o.g.length && (mode !== 'daily' || o.d === dayKey()) ? o : null; }catch(e){ return null; } }   // 🌟 a daily hunt only continues on its own day
function huntSave(){ if(!G || G.R.over || !G.R.guesses.length || G.mode === 'hide' || G.mode === 'swap') return; try{ localStorage.setItem(huntKey(G.lvl, G.L.pack, G.mode), JSON.stringify(Object.assign(CCE.snap(G.R), {t: Math.round(G.t), m: G.mapK}, G.mode === 'daily' ? {d: G.day} : {}))); }catch(e){} }
function huntDrop(lvl, pack, mode){ try{ localStorage.removeItem(huntKey(lvl, pack, mode)); }catch(e){} }
const doneKey = () => 'cc_done:' + (S.player || '');
function doneSet(){ try{ return new Set(JSON.parse(localStorage.getItem(doneKey()) || '[]')); }catch(e){ return new Set(); } }
function markDone(w){ const d = doneSet(); d.add(w); try{ localStorage.setItem(doneKey(), JSON.stringify([...d].slice(-600))); }catch(e){} }

/* ================= ④ SETUP PAGE — cover first, then ONE page ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'classic', pack: 'everything', lvl: 0, nums: 'auto', map: 'random'};
// 🗺️ cc-r3b Journey Maps: 🎲 Random (a new map each hunt, never the same twice in a row) · or one map · 🌡️ Garden = the thermometer trail (Aowu: stays a ⚙️ choice)
const JOURNEYS = [{k: 'random', icon: '🎲', name: 'Random'}, {k: 'toilet', icon: '🚽', name: 'Toilet queue'}, {k: 'space', icon: '🚀', name: 'Space → Moon'},
  {k: 'boat', icon: '🚣', name: 'Long-boat race'}, {k: 'cube', icon: '🧊', name: 'Cube solving'}, {k: 'box', icon: '📦', name: 'Puzzle box'}, {k: 'volcano', icon: '🌋', name: 'Volcano climb'},
  {k: 'egg', icon: '🥚', name: 'Dragon egg'}, {k: 'potion', icon: '🧪', name: 'Potion brew'}, {k: 'tree', icon: '🌱', name: 'Seed → tree'}, {k: 'castle', icon: '🏰', name: 'Drawbridge raid'},
  {k: 'garden', icon: '🌡️', name: 'Garden'}];
const MAP_KEYS = ['toilet', 'space', 'boat', 'cube', 'box', 'volcano', 'egg', 'potion', 'tree', 'castle'];   // what 🎲 picks from (cc-r3c: all 10 journey maps)
let MAP = null;   // the map of the hunt being played (CCMaps entry), null = 🌡️ garden
function pickMap(saved){ if(saved && (saved === 'garden' || MAP_KEYS.includes(saved))) return saved; if(PICK.map !== 'random') return PICK.map;
  const last = ls.get('lastmap'), list = MAP_KEYS.filter(k => k !== last); const k = list[Math.floor(Math.random() * list.length)] || MAP_KEYS[0]; ls.set('lastmap', k); return k; }   // cc-r1 (Aowu): 🎉 Everything is the default pack
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
function canPlay(i){ const u = progressOf(S.player).unlocked || 0; return i === 5 ? u >= 5 : i <= u; }
function renderPlayers(){
  const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function choosePlayer(name){
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : '';
  PICK.mode = MODES.some(m => m.k === ls.get('mode') && m.k !== 'swap') ? ls.get('mode') : 'classic'; PICK.pack = PACKS.some(m => m.k === ls.get('pack')) ? ls.get('pack') : 'everything';
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.nums = ['auto', 'on', 'off'].includes(ls.get('nums')) ? ls.get('nums') : 'auto';
  PICK.map = JOURNEYS.some(j => j.k === ls.get('map')) ? ls.get('map') : 'random';
  if(MODE_LINK && MODE_LINK !== 'swap' && MODES.some(m => m.k === MODE_LINK)) PICK.mode = MODE_LINK;
  $('who-name').textContent = name; renderSetup(); showScreen('menu'); wordsReady();   // the word data starts loading while the kid picks
  if(MODE_LINK && MODE_LINK !== 'swap') startSetup(); else { openCover(); swDoor(); }
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 4}, own: C => swOwn(C), steps: GAME_STEPS, acts: [GAME_ID + '.catch', GAME_ID + '.leap', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: line => { if(line && line.length > 1 && PICK.mode !== 'hide'){ PICK.mode = 'hide'; renderSetup(); }   /* two or more on this device = Hide a Secret is picked */ Cover.hide(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
/* 🤝 cc-sw1 Secret Swap (Aowu 2026-12-25): 2–4 own phones, everyone hides a word, the words are shuffled, first to find theirs wins, 3 rounds.
   The room = WordSwap (🔐 Crackaword chat, shared), the word maker + word help = the part Closecret_swap, both loaded the first time a room is used. Here only the door. */
const coverAway = () => { if(Cover) Cover.hide(); };
let SWAP = null, doorDone = false;
function swNeed(go){
  if(!(window.Link && Link.cover)){ UI.toast('📡 Own devices need the internet'); return; }
  if(SWAP) return go();
  UI.loading(GAME_ID, '📡 Getting the room ready…');
  needPart('WordSwap').then(ok => ok && needPart('Closecret_swap')).then(ok => { UI.loaded(); if(ok && window.CCSwap){ SWAP = CCSwap.room; return go(); }
    UISound.play('error'); UI.toast('📡 The room did not load. Check the internet, then tap 📱 Own devices again', 'err'); });
}
function swOwn(C){ swNeed(() => { SWAP.wire(); Link.cover(C, SWAP.ROOM); }); }
function swRoom(){ openCover(); if(!Cover) return; Cover.setMode('own'); swOwn(Cover); }   // the 📱 Secret Swap mode card
function swDoor(){   // opened by a room's QR
  if(doorDone) return; doorDone = true; if(MODE_LINK === 'swap') return swRoom(); if(!window.Station) return;
  Station.params().then(p => { const c = String(p.link || '').replace(/[^0-9]/g, '').slice(0, 4); if(c.length !== 4 || !Cover) return;
    swNeed(() => { SWAP.wire(); if(Cover.mode !== 'own') Cover.setMode('own'); Link.cover(Cover, SWAP.ROOM); Link.cover.join(c); }); });
}
// what the word maker part uses from this page
window.CC_SWAP_UI = {need: needPart, map: () => pickMap(), onGuess: null, onFound: null,
  begin: (lvl, L, sec, mk, from) => { cancelAnimationFrame(rafId); stopMood(); hideResult(); coverAway(); begin(lvl, L, 'swap', sec, null, mk, null, from); },
  stop: () => { stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} cancelAnimationFrame(rafId); G = null; MAP = null; $('scr-play').classList.remove('swap'); }};
function showNums(L, mode){ return mode !== 'warm' && (PICK.nums === 'on' || (PICK.nums === 'auto' && L.nums)); }
function renderSetup(){
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode, sub: modeSub(m)})), {onPick: k => { if(k === 'swap'){ swRoom(); return false; } PICK.mode = k; ls.set('mode', k); renderSetup(); return false; }});
  renderDaily(); const day = PICK.mode === 'daily';   // 🌟 cc-r5: the daily secret has no pack or level to pick
  ['map-head', 'map-list', 'level-head', 'level-list'].forEach(id => $(id).classList.toggle('hidden', day)); $('opt-head').textContent = '🎒 ' + (day ? 2 : 4) + '. Hunt kit';
  const mb = $('map-list'); mb.innerHTML = '';
  PACKS.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map'; b.dataset.k = m.k; b.setAttribute('data-sound', 'pop');
    b.innerHTML = '<div class="big">' + m.icon + '</div><div class="nm">' + m.name + '</div><div class="sub">' + (m.k === 'everything' ? 'Any secret word' : 'Secrets: ' + m.name.toLowerCase()) + '</div>';
    b.onclick = () => { PICK.pack = m.k; ls.set('pack', m.k); markPicks(); }; mb.appendChild(b); });
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">' + (L.max ? '🎯 ' + L.max + ' guesses' : '💡 ' + L.hints + ' hint' + (L.hints === 1 ? '' : 's')) + '</div><div class="sub">' + (L.hardcore && !open ? 'Beat Extreme to open 💀' : L.blurb) + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open 💀 Hardcore!' : 'Find a secret on the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  const ob = $('opt-list'); ob.innerHTML = '';
  const nb = document.createElement('button'); nb.className = 'sp-btn sp-secondary chip'; nb.id = 'opt-nums'; nb.setAttribute('data-sound', 'pop');
  nb.onclick = () => { PICK.nums = {auto: 'on', on: 'off', off: 'auto'}[PICK.nums]; ls.set('nums', PICK.nums); markPicks(); }; ob.appendChild(nb);
  const jb = document.createElement('button'); jb.className = 'sp-btn sp-secondary chip'; jb.id = 'opt-map'; jb.setAttribute('data-sound', 'pop');   // 🗺️ cc-r3b
  jb.onclick = () => { const i = JOURNEYS.findIndex(j => j.k === PICK.map); PICK.map = JOURNEYS[(i + 1) % JOURNEYS.length].k; ls.set('map', PICK.map); markPicks(); }; ob.appendChild(jb);
  markPicks();
}
function famLine(){ const fam = ccFam(), by = {}; fam.forEach(f => { by[f.name] = f; });
  return S.players.map(p => { const f = by[p.Name], me = p.Name === S.player;
    return '<span class="' + (f && f.found ? 'ok' : '') + (me ? ' me' : '') + '">' + UI.esc(p.Name) + ' ' + (f ? (f.found ? '✅ ' + f.n + (f.n === 1 ? ' word' : ' words') : '🏳️') : '🔎 not yet') + '</span>'; }).join(''); }
function renderDaily(){ let box = $('cc-daily');
  if(PICK.mode !== 'daily'){ if(box) box.remove(); return; }
  if(!box){ box = document.createElement('div'); box.className = 'cc-day'; box.id = 'cc-daily'; $('mode-box').insertAdjacentElement('afterend', box); }
  const d = new Date(dayKey() + 'T12:00:00'), date = d.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'}), run = ccRun();
  box.innerHTML = '<div class="dt">🌟 Today\'s secret · 📅 ' + UI.esc(date) + (run ? '<span class="st">🔥 ' + run + (run === 1 ? ' day' : ' days') + ' in a row</span>' : '') + '</div>' +
    '<div class="fam" aria-label="Who found it today">' + famLine() + '</div>' +
    '<div class="rule">👨‍👩‍👧 Same secret on every phone · 🐣 kid word · 💡 3 hints · 🖼️ peeks · one go a day — keep the word a secret 🤫</div>'; }
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.pack));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  const nb = $('opt-nums'); if(nb) nb.textContent = '🔢 Rank numbers: ' + {auto: 'Auto', on: 'On', off: 'Off'}[PICK.nums];
  const jb = $('opt-map'), J = JOURNEYS.find(j => j.k === PICK.map) || JOURNEYS[0]; if(jb) jb.textContent = '🗺️ Journey: ' + J.icon + ' ' + J.name;
  const L = LEVELS[PICK.lvl], M = MODES.find(m => m.k === PICK.mode), P = PACK_OF(PICK.pack);
  const day = PICK.mode === 'daily', H = day ? huntGet(0, 'everything', 'daily') : huntGet(PICK.lvl, PICK.pack, PICK.mode), nw = $('btn-new');
  $('btn-start').textContent = day ? (dailyDone() ? '✅ Today\'s secret is done · new one tomorrow 🌙' : H ? '🐾 Back on the 🌟 Daily trail · ' + H.g.length + (H.g.length === 1 ? ' word' : ' words') : '🐾 Sniff it out · 🌟 Daily Secret')
    : H ? '🐾 Back on the trail · ' + H.g.length + (H.g.length === 1 ? ' word' : ' words') + ' · ' + L.emoji + ' ' + L.name
    : '🐾 Sniff it out · ' + M.icon + ' ' + M.name + ' · ' + P.icon + ' ' + P.name + ' · ' + L.emoji + ' ' + L.name;
  $('btn-start').classList.toggle('cc-done', day && dailyDone());
  if(nw) nw.classList.toggle('hidden', !H || day); $('btn-start').parentNode.classList.toggle('two', !!H && !day);
}
function newSecret(){ huntDrop(PICK.lvl, PICK.pack, PICK.mode); markPicks(); startSetup(); }
function startSetup(){ if(PICK.mode === 'daily'){ if(dailyDone()){ UISound.play('error'); UI.toast('🌟 You did today\'s secret — a new one comes tomorrow! 🌙'); return; } startGame(0); return; }
  if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } startGame(PICK.lvl); }

/* ================= ⑤ PLAY SCREEN — the shared bar, the trail canvas, the guess list, the letter pad ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.R.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => layout()});
const cv = $('cv'), g = cv.getContext('2d');
const V = {w: 0, h: 0, dpr: 1, short: false};
const HEAT = {found: '#3BB273', boil: '#E8452C', hot: '#F2772E', warm: '#F2B33D', cold: '#7CC8F2', freeze: '#5AA9F0'};
function layout(){
  const wrap = $('cc-wrap'), pr = $('scr-play').getBoundingClientRect(), wide = pr.width > pr.height * 1.15, short = wide && pr.height < 560;
  wrap.classList.toggle('wide', wide); wrap.classList.toggle('short', short); V.short = short;
  const pad = $('cc-pad'), home = short ? $('cc-left') : $('cc-side'); if(pad.parentNode !== home) home.appendChild(pad);   // 📱 sideways phone: the pad goes under the trail
  const keyH = short ? Math.max(30, Math.min(44, Math.floor(pr.height * 0.095))) : Math.max(34, Math.min(52, Math.floor(pr.height * (wide ? 0.085 : 0.058))));
  document.documentElement.style.setProperty('--cc-key', keyH + 'px');
  const r = $('stage').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  V.w = Math.max(1, Math.round(r.width)); V.h = Math.max(1, Math.round(r.height)); V.dpr = dpr; cv.width = Math.round(V.w * dpr); cv.height = Math.round(V.h * dpr);
  if(G) renderList();
}
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
// ⌨️ the letter pad (touch screens) — the input stays read-only there so the phone keyboard never pops up over the game
const PAD_ROWS = ['qwertyuiop', 'asdfghjkl', '⌫zxcvbnm↵'];
(function buildPad(){
  const pad = $('cc-pad'); pad.innerHTML = '';
  PAD_ROWS.forEach(row => { const r = document.createElement('div'); r.className = 'row';
    [...row].forEach(ch => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cc-key' + (ch === '⌫' || ch === '↵' ? ' wide' : ''); b.textContent = ch === '↵' ? 'Guess' : ch;
      b.setAttribute('data-sound', 'none'); b.dataset.k = ch; b.setAttribute('aria-label', ch === '⌫' ? 'Delete' : ch === '↵' ? 'Guess' : ch);
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('pz-down'); padKey(ch); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, () => b.classList.remove('pz-down')));
      r.appendChild(b); });
    pad.appendChild(r); });
})();
function padKey(ch){
  if(!G || G.R.over || G.paused || G.cg) return; const inp = $('cc-in');
  if(ch === '↵'){ doGuess(); return; }
  if(ch === '⌫') inp.value = inp.value.slice(0, -1); else if(inp.value.length < 16) inp.value += ch;
  UISound.play('tap'); onTyping();
}
function setTouchy(){ if(document.body.classList.contains('touchy')) return; document.body.classList.add('touchy'); const inp = $('cc-in'); inp.readOnly = true; inp.setAttribute('inputmode', 'none'); layout(); }
addEventListener('touchstart', setTouchy, {passive: true});
if(window.matchMedia && matchMedia('(pointer: coarse)').matches) setTouchy();
$('cc-in').addEventListener('input', onTyping);
function onTyping(){ const inp = $('cc-in'); if(G && G.guide && inp.value) inp.classList.remove('cc-glow'); }
addEventListener('keydown', e => { if(!G || G.R.over || G.paused || !$('result').classList.contains('hidden')) return;
  const inp = $('cc-in'); if(document.activeElement === inp) return;
  if(/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey){ inp.focus(); }   // typing anywhere lands in the box
});
if(window.ResizeObserver) new ResizeObserver(() => { if(G) layout(); }).observe($('scr-play')); addEventListener('resize', () => { if(G) layout(); });

function showMsg(html){ $('cc-msg').innerHTML = html; }
function rankText(gs){ if(gs.rank === 1) return '🎉 #1'; const b = CCE.band(gs.rank); if(!G.nums) return V.short ? b.icon : b.icon + ' ' + b.name.toLowerCase(); return isFinite(gs.rank) ? '#' + gs.rank.toLocaleString('en-US') : b.icon + ' 1,000+'; }
// 🏅 cc-r1 ranked list (Aowu: "more design"): a heat-coloured stripe + tint per row, a gradient heat bar, a rank chip in the band colour
// (number, or icon + name when numbers are off), 🥇🥈🥉 on the three warmest words, NEW on the last guess, a glow on the warmest row.
// 📨 wp-2c (cc-r2b): the secret's meaning = the 📚 Word Pool's TRUE everyday meaning (grown-up fixes land there), Closecret's own line only as a fallback
function secretMean(info, w){ let o = null; try{ o = WordPool.peek(w); }catch(e){} return (o && o.m) || (info && info.mean) || ''; }
function rowHtml(gs, last, place){
  const b = CCE.band(gs.rank), pct = Math.round(Math.max(0.04, CCE.trail(gs.rank)) * 100), medal = place && isFinite(gs.rank) ? ['🥇', '🥈', '🥉'][place - 1] || '' : '';
  return '<div class="cc-row b-' + b.k + (last ? ' last' : '') + (place === 1 && isFinite(gs.rank) ? ' top' : '') + (gs.how === 'hint' ? ' hint' : '') + '" style="--hc:' + HEAT[b.k] + '" role="button" aria-label="' + UI.esc(gs.word) + ' — tap to see what it means" data-word="' + UI.esc(gs.word) + '" data-rank="' + (isFinite(gs.rank) ? gs.rank : 9999) + '">' +
    '<span class="w">' + (medal ? '<i class="md">' + medal + '</i>' : '') + UI.esc(gs.word) + (last ? '<em class="nw">NEW</em>' : '') + '</span><span class="bar"><i style="width:' + pct + '%"></i></span><span class="r">' + rankText(gs) + '</span></div>';
}
function renderList(){
  if(!G) return; const box = $('cc-list'), R = G.R, last = R.guesses[R.guesses.length - 1];
  const lead = R.over ? '' : clueHtml() + (G.lad ? ladderHtml() : ''); let leadH = 0; if(lead){ box.innerHTML = lead; const lc = box.lastElementChild; leadH = lc ? lc.getBoundingClientRect().bottom - box.getBoundingClientRect().top + (parseFloat(getComputedStyle(lc).marginBottom) || 0) + 4 : 0; }   // 🐞 cc-r4 (Aowu 15:19): scrollHeight is never less than the box, so the strip ate the whole list → only the NEW row showed   // 🦴 🔺 cc-r3d: the clue strip + ladder take their room first
  const pitch = V.short ? 31 : 38, fit = Math.max(1, Math.floor((box.clientHeight - leadH + 4) / pitch));
  const sorted = R.guesses.slice().sort((a, b) => a.rank - b.rank || a.n - b.n);
  const place = new Map(sorted.map((x, i) => [x, i + 1]));
  let html = lead; if(last) html += rowHtml(last, true, place.get(last));   // 🦴 🔺 cc-r3d
  const rest = sorted.filter(x => x !== last), fitM = Math.max(1, Math.floor((box.clientHeight - leadH - 18) / pitch)), room = rest.length > fit - (last ? 1 : 0) ? Math.max(0, fitM - (last ? 1 : 0)) : rest.length;
  rest.slice(0, room).forEach(x => { html += rowHtml(x, false, place.get(x)); });
  if(rest.length > room) html += '<div class="cc-more">+ ' + (rest.length - room) + ' more (colder) words</div>';
  if(!R.guesses.length) html = lead + '<div class="cc-more" style="margin-top:8px">' + (G.L.guided ? '👆 Type any word you like — ' + (MAP ? 'the closer it is, the further you get ' + MAP.icon + '!' : 'the thermometer tells you how warm it is!') : 'Your guesses show here, warmest first') + '</div>';
  box.innerHTML = html;
  $('btn-hint').textContent = (V.short ? '💡 ' : '💡 Hint ') + (R.hints - R.hintsUsed) + '/' + R.hints; $('btn-hint').disabled = R.over || R.hintsUsed >= R.hints;
  const tools = document.querySelector('.cc-tools'), tight = V.short || ($('cc-side').clientWidth < 430 && R.pics);   // 🖼️ 4 tools on a narrow phone → icons + counts
  tools.classList.toggle('tight', tight); if(tight) $('btn-hint').textContent = '💡 ' + (R.hints - R.hintsUsed) + '/' + R.hints;
  if(R.pics){ const left = R.pics - R.peeks; $('btn-pic').textContent = (tight ? '🖼️ ' : '🖼️ Peek ') + left; $('btn-pic').disabled = R.over || !left; if(!left) $('btn-pic').classList.remove('cc-glow'); }
  $('btn-giveup').textContent = V.short || tight ? '🏳️' : '🏳️ Give up';
  const slim = V.short && R.pics; $('btn-guess').textContent = slim ? '↵' : 'Guess ↵'; $('btn-guess').classList.toggle('slim', slim); $('cc-in').placeholder = slim ? 'Type a word…' : 'Type any word…';   // 📱 sideways + 4 tools: room for the word box $('btn-giveup').setAttribute('aria-label', 'Give up'); $('btn-giveup').disabled = R.over;
}

/* ================= ⑥ BEATS + TRAIL ART — the avatar walks the trail with Sniffy; every action = beats on the shared timeline ================= */
// closeness = distance: the avatar walks to the spot of the BEST rank so far (gate = cold, the hidden box = #1).
// leap = a new best (contact = the hop lands on the new spot) · oops = a freezing guess (contact = the shiver) · cheer = found (contact = the lid pops)
const SCB_HAS = typeof Acting !== 'undefined' && typeof Acting.play === 'function';
const SCB_ACTS = {catch: GAME_ID + '.catch', leap: GAME_ID + '.leap', oops: GAME_ID + '.oops', cheer: GAME_ID + '.cheer'};
window.SCB_LOG = [];
function scStart(A, kind, atT){
  if(!SCB_HAS || !A || !Acting.act(SCB_ACTS[kind])) return false;
  const t = G.t, prev = A.act && A.act.run.last;
  const run = Acting.play(A.who, SCB_ACTS[kind], {t0: t, contactAt: atT, from: prev || undefined, speed: 1,
    onContact: r => { window.SCB_LOG.push({who: A.key, kind, t: G.t, at: r.contactT}); if(window.SCB_LOG.length > 300) window.SCB_LOG.shift(); if(A.onContact) A.onContact(kind); }});
  A.act = {kind, run}; run.at(t); return true;
}
function scTick(A){ if(!A || !A.act) return; const f = A.act.run.at(G.t + 1e-7); if(f.done) A.act = null; }
// the winding trail: a cubic curve from the garden gate (low left) to the half-buried box (upper right)
function trailPt(t, W, H){
  if(MAP) return MAP.path(t, W, H);   // 🗺️ cc-r3b a journey map has its own route
  const P = [[W * 0.1, H * 0.86], [W * 0.62, H * 0.98], [W * 0.18, H * 0.42], [W * 0.8, H * 0.47]], u = 1 - t;
  const x = u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0];
  const y = u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]; return {x, y};
}
function drawSniffy(x, y, s, st, t){   // 🐶 Sniffy — cream puppy, brown ears, from the logo (code-drawn, one piece: body · head · ears · tail · legs)
  if(G && !G.cgDrawing) G.pupAt = {x, y, s};   // 🐶 cc-r3d where Sniffy is (tap him for a clue)
  if(window.MotionDog){ const D = MotionDog.draw(g, x, y, s, {t, coat: 'sniffy', dir: st.dir || 1, mood: st.mood, dig: st.dig, sneeze: st.sneeze, carry: st.carry, act: st.act, ...(st.trT === t ? {walk: st.nose > 0.05 ? st.walk : null, tilt: st.tilt, nose: st.nose} : {}), ms: st.act ? (t - (st.act0 || 0)) * 1000 : 0}); if(G && !G.cgDrawing) G.dogA = D; return; }   // 🐕 mo-45: MotionDog draws Sniffy (st.act = 'sniff.trail' | 'sniff.thing' | 'dig.clue' from st.act0 s) — the old drawing below = fallback
  g.save(); g.translate(x, y); const dir = st.dir || 1; g.scale(dir * s, s);
  const wag = st.mood === 'hot' || st.mood === 'boil' || st.mood === 'found' ? Math.sin(t * 22) * 0.6 : st.mood === 'warm' ? Math.sin(t * 9) * 0.4 : 0.1;
  const sit = st.mood === 'freeze' || st.mood === 'cold', dig = st.dig > 0, bob = dig ? Math.abs(Math.sin(t * 18)) * 2 : Math.sin(t * 4) * 0.8;
  g.lineWidth = 2.2; g.strokeStyle = '#5A3B22';
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 1, 22, 5, 0, 0, 7); g.fill();
  // tail
  g.save(); g.translate(-17, sit ? -10 : -20); g.rotate(-0.8 + wag); g.fillStyle = '#F2E3C6'; g.beginPath(); g.ellipse(0, -8, 4, 10, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  // legs
  g.fillStyle = '#F2E3C6'; [-12, -5, 6, 13].forEach((lx, i) => { const ly = sit && i < 2 ? -6 : 0, kick = dig && i >= 2 ? Math.sin(t * 18 + i) * 3 : 0; g.beginPath(); g.roundRect ? g.roundRect(lx - 3 + kick, -12 + ly, 6, 12 - ly, 3) : g.rect(lx - 3 + kick, -12 + ly, 6, 12 - ly); g.fill(); g.stroke(); });
  // body
  g.save(); g.translate(0, -18 + bob); g.rotate(sit ? -0.35 : dig ? 0.25 : 0); g.fillStyle = '#F2E3C6'; g.beginPath(); g.ellipse(0, 0, 19, 11, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#C98A4E'; g.beginPath(); g.ellipse(-4, -4, 7, 5, 0.3, 0, 7); g.fill(); g.restore();
  // head
  const hy = (sit ? -38 : dig ? -16 : -32) + bob, hx = 16;
  g.save(); g.translate(hx, hy); g.rotate(dig ? 0.6 : st.sneeze > 0 ? -0.3 : 0);
  g.fillStyle = '#F2E3C6'; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#B07A45'; g.beginPath(); g.ellipse(-9, 2, 5, 10, 0.35 + wag * 0.15, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(8, 2, 5, 10, -0.35 - wag * 0.15, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#FFF6E6'; g.beginPath(); g.ellipse(4, 5, 8, 6, 0, 0, 7); g.fill();
  g.fillStyle = '#2A1A10'; g.beginPath(); g.arc(-2, -2, 2.1, 0, 7); g.arc(6, -2, 2.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(6, 3, 3.2, 2.3, 0, 0, 7); g.fill();
  if(st.mood !== 'freeze'){ g.fillStyle = '#F07A8A'; g.beginPath(); g.ellipse(5, 9, 2.4, 3, 0, 0, 7); g.fill(); }
  g.restore(); g.restore();
}
function drawHush(x, y, s, found, t){   // 🐱 Hush — the sneaky cat who hid the box, peeking from a bush ("shhh!"), sulks when it's found
  if(window.MotionCat) try{ return drawHushCat(x, y, s, found, t); }catch(e){}   // 🐱 mo-48: MotionCat draws Hush + her acts — the old drawing below = fallback
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#3F8F4A'; [[-18, 0, 16], [0, -6, 19], [18, 0, 16]].forEach(([bx, by, r]) => { g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); });
  const peek = found ? -6 : -14 - Math.max(0, Math.sin(t * 0.9)) * 10;
  g.fillStyle = '#6F6A7E'; g.strokeStyle = '#3A3546'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-10, peek - 6); g.lineTo(-7, peek - 18); g.lineTo(-1, peek - 9); g.lineTo(5, peek - 18); g.lineTo(8, peek - 6); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-1, peek, 11, 9, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = found ? '#3A3546' : '#C8F06A';
  if(found){ g.lineWidth = 2; g.beginPath(); g.moveTo(-7, peek - 1); g.lineTo(-3, peek); g.moveTo(1, peek); g.lineTo(5, peek - 1); g.stroke(); }
  else { g.beginPath(); g.ellipse(-5, peek - 1, 2.2, 2.8, 0, 0, 7); g.ellipse(3, peek - 1, 2.2, 2.8, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.fillRect(-5.5, peek - 3, 1, 4); g.fillRect(2.5, peek - 3, 1, 4); }
  g.fillStyle = '#3F8F4A'; g.beginPath(); g.arc(-1, peek + 10, 13, 0, 7); g.fill();
  g.restore();
}
// 🐱 mo-48 (🎬 Motion): Hush by MotionCat — the bush back · Hush (in it, or out in front) · the bush's front leaves; G.hush = {act, act0} from hushAct()
function drawHushCat(x, y, s, found, t){
  const H = G.hush || (G.hush = {}); if(H.act && !found && (t - H.act0) * 1000 > MotionCat.total(H.act) + 50) H.act = null;
  const ms = H.act ? (t - H.act0) * 1000 : 0, look = MotionCat.draw, P0 = H.act ? MotionCat.sample(H.act, ms) : null, sh = P0 && P0.shake > 0.01 ? Math.sin(t * 60) * 2 * P0.shake : 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#3F8F4A'; [[-18, 0, 16], [0, -6, 19], [18, 0, 16]].forEach(([bx, by, r]) => { g.beginPath(); g.arc(bx + sh, by, r, 0, 7); g.fill(); });
  const leaves = hd => { g.fillStyle = '#4A9E55'; [[-16, 7, 12], [0, 5, 14], [16, 7, 12]].forEach(([bx, by, r]) => { g.beginPath(); g.arc(bx - sh, by, r, 0, 7); g.fill(); });
    if(hd) { g.beginPath(); g.arc(hd[0] - 2 - sh, hd[1] + 11, 12, 0, 7); g.fill(); } };
  const o = {t, dir: -1, act: H.act, ms, mood: found && !H.act ? 'sulk' : 'sneaky'};
  if(P0 && P0.front > 0.5){ leaves(null); g.restore(); G.hushFront = () => { g.save(); g.translate(x, y); g.scale(s, s); look(g, 0, 14, 1, o); g.restore(); }; return; }   // out in front: drawn after the box (garden calls G.hushFront)
  else { g.save(); const A = look(g, 0, 14, 1, o); g.restore(); leaves(A.head); }
  g.restore();
}
function hushAct(kind){ if(!kind || !window.MotionCat || !G) return; const H = G.hush || (G.hush = {});
  if(H.act && kind !== 'cat.pounce' && (G.t - H.act0) * 1000 < MotionCat.total(H.act)) return;   // let the act she is in finish (the pounce always wins)
  H.act = kind; H.act0 = G.t; }
// 🌡️ cc-r1 thermometer (Aowu: redesign) — a small wooden plaque in the top-left corner, never bigger than ~200 px: glass tube, 5 heat zones with
// their icons, mercury that eases to the warmest guess (bubbles when hot, steam at 🌋), a bulb face that shivers cold / sweats hot / grins at the find,
// and the warmest band's name on a tag. Returns its box so the test can prove it stays inside the trail picture.
const THERMO_ZONES = [['freeze', 0.08, '🥶'], ['cold', 0.3, '❄️'], ['warm', 0.55, '🙂'], ['hot', 0.75, '🔥'], ['boil', 0.92, '🌋']];
function drawThermo(W, H, heat, t, bandK){
  const h = Math.max(64, Math.min(200, Math.min(H * 0.5, W * 0.42))), tw = Math.max(8, Math.min(18, h * 0.11)), br = tw * 1.05;
  const x = 12 + br + tw * 0.9, top = Math.max(10, H * 0.05), bot = top + h, by = bot + br * 0.55;   // tube x · tube top / bottom · bulb centre
  G.therm = G.therm == null ? 0.05 : G.therm + (heat - G.therm) * 0.06;   // mercury eases up (and down)
  const lv = Math.max(0.03, Math.min(1, G.therm)), col = lv > 0.85 ? '#E8452C' : lv > 0.66 ? '#F2772E' : lv > 0.45 ? '#F2B33D' : lv > 0.2 ? '#7CC8F2' : '#5AA9F0';
  const cold = bandK === 'freeze' || bandK === 'cold', shake = cold ? Math.sin(t * 40) * 0.9 : 0;
  g.save(); g.translate(shake, 0);
  // wooden plaque + nail
  const px = x - tw * 1.9, pw = tw * 4.6, py = top - tw * 0.9, ph = by + br * 1.25 - py;
  g.fillStyle = 'rgba(0,0,0,.18)'; rr(px + 3, py + 4, pw, ph, tw); g.fill();
  const wood = g.createLinearGradient(px, 0, px + pw, 0); wood.addColorStop(0, '#E3B47A'); wood.addColorStop(1, '#C98E55');
  g.fillStyle = wood; g.strokeStyle = '#7A4A1E'; g.lineWidth = 2; rr(px, py, pw, ph, tw); g.fill(); g.stroke();
  g.fillStyle = '#7A4A1E'; g.beginPath(); g.arc(x, py + tw * 0.45, 2.2, 0, 7); g.fill();
  // zone stripes on the right of the tube (cold blue → boiling red) + their icons
  const zy = k => bot - (h - tw) * k;
  THERMO_ZONES.forEach(([k, at, ic], i) => { const y0 = zy(i ? (THERMO_ZONES[i - 1][1] + at) / 2 : 0), y1 = zy(i < 4 ? (at + THERMO_ZONES[i + 1][1]) / 2 : 1.02);
    g.fillStyle = HEAT[k]; g.globalAlpha = bandK === k ? 1 : 0.55; rr(x + tw * 0.75, y1, tw * 0.42, y0 - y1 - 1, 2); g.fill(); g.globalAlpha = 1;
    if(typeof emo === 'function' && h > 90) emo(g, ic, x + tw * 1.55, zy(at), Math.max(9, tw * 0.9), bandK === k ? 1 : 0.55); });
  // glass tube + bulb
  g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = '#5A3B22'; g.lineWidth = 2;
  rr(x - tw / 2, top, tw, h + br * 0.2, tw / 2); g.fill(); g.stroke();
  g.beginPath(); g.arc(x, by, br, 0, 7); g.fill(); g.stroke();
  // mercury (+ bubbles when hot)
  const my = bot - (h - tw) * lv; g.fillStyle = col;
  rr(x - tw * 0.26, my, tw * 0.52, by - my, tw * 0.26); g.fill();
  g.beginPath(); g.arc(x, by, br * 0.76, 0, 7); g.fill();
  if(lv > 0.6) for(let i = 0; i < 3; i++){ const q = (t * 0.7 + i / 3) % 1; g.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - q)) + ')'; g.beginPath(); g.arc(x + Math.sin(t * 6 + i) * tw * 0.1, by - (by - my) * q, tw * 0.09, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.55)'; rr(x - tw * 0.36, top + tw * 0.4, tw * 0.14, h * 0.8, 2); g.fill();   // glass shine
  // bulb face
  const ey = by - br * 0.15, mood = G && G.found ? 'found' : bandK;
  g.fillStyle = '#2A1A10'; g.beginPath(); g.arc(x - br * 0.32, ey, Math.max(1.4, br * 0.1), 0, 7); g.arc(x + br * 0.32, ey, Math.max(1.4, br * 0.1), 0, 7); g.fill();
  g.strokeStyle = '#2A1A10'; g.lineWidth = Math.max(1.4, br * 0.09); g.beginPath();
  if(cold){ for(let i = 0; i <= 4; i++){ const mx = x - br * 0.34 + i * br * 0.17, my2 = by + br * 0.32 + (i % 2 ? -br * 0.07 : br * 0.07); i ? g.lineTo(mx, my2) : g.moveTo(mx, my2); } }   // teeth chatter
  else g.arc(x, by + br * 0.12, br * (mood === 'found' || mood === 'boil' ? 0.36 : 0.26), 0.15, Math.PI - 0.15);
  g.stroke();
  if(cold){ g.fillStyle = 'rgba(120,190,255,.55)'; g.beginPath(); g.arc(x - br * 0.55, by + br * 0.1, br * 0.15, 0, 7); g.arc(x + br * 0.55, by + br * 0.1, br * 0.15, 0, 7); g.fill(); }
  if(mood === 'hot' || mood === 'boil'){ const dq = (t * 1.3) % 1; g.fillStyle = '#7CC8F2'; g.beginPath(); g.ellipse(x + br * 0.78, by - br * 0.6 + dq * br * 0.6, br * 0.12, br * 0.18, 0, 0, 7); g.fill(); }
  if(mood === 'boil') for(let i = 0; i < 3; i++){ const q = (t * 0.8 + i / 3) % 1; g.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - q)) + ')'; g.beginPath(); g.arc(x + Math.sin(t * 3 + i * 2) * tw, top - q * tw * 2.4, tw * (0.25 + q * 0.3), 0, 7); g.fill(); }
  g.restore();
  // the warmest band's name tag (under the plaque)
  const bd = CCE.BANDS.find(z => z.k === (G && G.found ? 'found' : bandK)) || CCE.BANDS[5], fs = Math.max(10, Math.min(15, tw * 0.95));
  if(G && G.R.guesses.length){ g.font = '800 ' + fs + 'px SPThai,Fredoka, sans-serif'; const txt = bd.name, tw2 = g.measureText(txt).width + fs * 1.1, tx = Math.max(4, x - tw2 / 2), ty = py + ph + 5;
    if(ty + fs * 1.5 < H){ g.fillStyle = HEAT[bd.k]; rr(tx, ty, tw2, fs * 1.45, fs * 0.7); g.fill(); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, tx + tw2 / 2, ty + fs * 0.75); g.textBaseline = 'alphabetic'; } }
  return {x0: px + shake, y0: py, x1: px + pw + shake, y1: py + ph};
}
function rr(x, y, w, h, r){ g.beginPath(); if(g.roundRect) g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else g.rect(x, y, w, h); }
// 🪧 cc-r1 word signposts (Aowu: "make the name more") — every NEW warmest word plants a little sign with its NAME on the trail spot it reached,
// so the walk tells the story of the hunt: cold words near the gate, warm ones near the box. The newest sign pops up; the avatar walks to it.
function drawSigns(W, H, t, headY){   // headY given = draw ONLY the newest sign, floating above the avatar's head (drawn after the avatar)
  const k = Math.max(0.6, Math.min(1.25, Math.min(W, H) / 260)), fs = Math.round(11 * k + 1);
  const all = G.signs.filter((sg, i, a) => !a.slice(i + 1).some(nx => Math.abs(nx.p - sg.p) < 0.09)).slice(-6);   // a newer sign close by wins (no pile-ups at the gate)
  const list = headY == null ? all.slice(0, -1) : all.slice(-1);
  g.font = '800 ' + fs + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  list.forEach((sg, i) => {
    const p = trailPt(sg.p, W, H), age = t - sg.t0, pop = Math.min(1, Math.max(0, age * 4)), sc = pop < 1 ? 0.4 + 0.6 * pop + Math.sin(pop * Math.PI) * 0.18 : 1, newest = headY != null;
    const up = (i % 2 ? 1 : 1.55) * 26 * k, tx = sg.word.length > 10 ? sg.word.slice(0, 9) + '…' : sg.word, w = g.measureText(tx).width + 12 * k, hh = fs + 8 * k;
    const ax = newest ? headY.x : p.x - 14 * k, sx = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, ax)), sy = Math.max(hh / 2 + 2, newest ? headY.y - hh * 0.9 : p.y - up);
    g.save(); g.translate(sx, sy); g.scale(sc, sc); g.globalAlpha = newest ? 1 : 0.85;
    if(!newest){ g.strokeStyle = '#7A4A1E'; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(ax - sx, hh / 2); g.lineTo(ax - sx, p.y - sy); g.stroke(); }   // the post
    else { g.fillStyle = HEAT[sg.band]; g.beginPath(); g.moveTo(ax - sx - 6 * k, hh / 2 - 1); g.lineTo(ax - sx + 6 * k, hh / 2 - 1); g.lineTo(ax - sx, hh / 2 + 8 * k); g.fill(); }   // the newest: a pointer down to the avatar
    g.fillStyle = 'rgba(0,0,0,.2)'; rr(-w / 2 + 2, -hh / 2 + 3, w, hh, 6 * k); g.fill();
    g.fillStyle = '#FFF4DC'; g.strokeStyle = HEAT[sg.band]; g.lineWidth = (newest ? 3.2 : 2.2) * k; rr(-w / 2, -hh / 2, w, hh, 6 * k); g.fill(); g.stroke();
    g.fillStyle = '#3A2A1A'; g.fillText(tx, 0, 1); g.restore();
  });
  g.textBaseline = 'alphabetic'; g.globalAlpha = 1;
}
function drawField(now){
  if(!G) return; if(MAP) return drawMapField(now); const W = V.w, H = V.h, t = now, R = G.R; g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  // golden-hour sky + garden
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#FFD9A0'); gr.addColorStop(0.35, '#FFE9C2'); gr.addColorStop(0.36, '#8CCB72'); gr.addColorStop(1, '#4E9A4E');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if(!G.peek){ g.fillStyle = 'rgba(255,240,190,.9)'; g.beginPath(); g.arc(W * 0.86, H * 0.16, Math.min(W, H) * 0.09, 0, 7); g.fill(); }
  // fence
  g.strokeStyle = '#C9935B'; g.lineWidth = Math.max(2, H * 0.012); for(let x = W * 0.02; x < W; x += Math.max(18, W * 0.045)){ g.beginPath(); g.moveTo(x, H * 0.36); g.lineTo(x, H * 0.24); g.stroke(); }
  g.beginPath(); g.moveTo(0, H * 0.28); g.lineTo(W, H * 0.28); g.moveTo(0, H * 0.33); g.lineTo(W, H * 0.33); g.stroke();
  // the trail
  g.strokeStyle = '#E8C98E'; g.lineCap = 'round'; g.lineWidth = Math.max(10, H * 0.07); g.beginPath();
  for(let i = 0; i <= 40; i++){ const p = trailPt(i / 40, W, H); if(i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(2, H * 0.012); g.setLineDash([6, 10]); g.stroke(); g.setLineDash([]);
  // the garden gate (start)
  const gp = trailPt(0, W, H), gs = Math.min(W, H) / 260;
  g.fillStyle = '#8B5A2B'; g.fillRect(gp.x - 26 * gs, gp.y - 46 * gs, 6 * gs, 46 * gs); g.fillRect(gp.x + 20 * gs, gp.y - 46 * gs, 6 * gs, 46 * gs);
  g.strokeStyle = '#8B5A2B'; g.lineWidth = 4 * gs; g.beginPath(); g.arc(gp.x, gp.y - 44 * gs, 23 * gs, Math.PI, 0); g.stroke();
  // the hidden box (end) — glows warmer as you get closer, the lid pops when found
  const bp = trailPt(1, W, H), bs = Math.min(Math.min(W, H) / 220, W * 0.2 / 58), heat = isFinite(R.best) ? CCE.band(R.best).heat : 0.05;
  const glow = g.createRadialGradient(bp.x, bp.y - 6 * bs, 0, bp.x, bp.y - 6 * bs, 50 * bs); glow.addColorStop(0, 'rgba(255,220,110,' + (0.15 + heat * 0.6 * (0.8 + 0.2 * Math.sin(t * 5))) + ')'); glow.addColorStop(1, 'rgba(255,220,110,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(bp.x, bp.y - 6 * bs, 50 * bs, 0, 7); g.fill();
  drawHush(Math.min(W - 26 * bs, bp.x + 32 * bs), bp.y - 14 * bs, bs * 0.75, !!G.found, t);   // 🐱 Hush peeks from a bush BEHIND the box (drawn first)
  g.fillStyle = '#7A4A1E'; g.fillRect(bp.x - 18 * bs, bp.y - 16 * bs, 36 * bs, 18 * bs); g.fillStyle = '#E0A93A'; g.fillRect(bp.x - 3 * bs, bp.y - 14 * bs, 6 * bs, 8 * bs);
  const lid = G.found ? Math.min(1, (t - G.found) * 3) : 0;
  g.save(); g.translate(bp.x - 18 * bs, bp.y - 16 * bs); g.rotate(-lid * 1.9); g.fillStyle = '#8F5A25'; g.fillRect(0, -7 * bs, 36 * bs, 8 * bs); g.restore();
  g.fillStyle = '#6E4A2A'; g.beginPath(); g.ellipse(bp.x, bp.y + 2 * bs, 26 * bs, 6 * bs, 0, 0, 7); g.fill();   // the dirt mound (half-buried)
  if(G.hushFront){ try{ G.hushFront(); }catch(e){} G.hushFront = null; }   // 🐱 mo-48 Hush out in front of the bush (stalk · pounce onto the box) = after the box
  G.th = drawThermo(W, H, heat, t, isFinite(R.best) ? CCE.band(R.best).k : 'freeze');
  drawSigns(W, H, t);   // the older signs stand on the trail behind the walkers
  const head = drawWalker(W, H, t, R, 0.045);
  drawSigns(W, H, t, head);   // 🪧 the warmest word floats above the avatar's head
  drawPeek(W, H, t);   // 🖼️ cc-r2 the picture-hint polaroid (top-right, on the fence)
  drawFx(t);
  // the found word bursts out of the box
  if(G.found){ const q = Math.min(1, (t - G.found) * 1.6), fs = Math.max(16, Math.min(W * 0.08, H * 0.14));
    g.font = '700 ' + Math.round(fs * (0.6 + 0.4 * q)) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#5A3B22'; g.fillStyle = '#FFF4C2';
    const wy = bp.y - 30 * bs - q * H * 0.18; g.strokeText(R.secret.toUpperCase(), Math.min(W - fs * 2, bp.x - W * 0.08), wy); g.fillText(R.secret.toUpperCase(), Math.min(W - fs * 2, bp.x - W * 0.08), wy); }
  // 👆 Basic guide: before the first guess a hand points at the box ("that's where the secret is hiding")
  if(G.guide && !R.guesses.length && typeof emo === 'function') emo(g, '👆', bp.x - 4, bp.y + 26 * bs + Math.abs(Math.sin(t * 4)) * 6, Math.round(22 * bs));
  drawClue(t);   // 🐶 cc-r3d
}

// 🧑🐶 the avatar walks the route with Sniffy on the lead (closeness = distance) — garden + every walking journey map; returns the head point for the newest sign
function drawWalker(W, H, t, R, rate, hideMe){
  const want = R.found ? 1 : CCE.trail(R.best); G.pos += (want - G.pos) * Math.min(1, rate); const walking = Math.abs(want - G.pos) > 0.004;
  const ap = trailPt(Math.min(0.94, G.pos), W, H), k = Math.max(0.35, Math.min(1.3, H * 0.4 / 105));
  const uD = window.MotionDog && MotionDog.ahead ? MotionDog.ahead(u => trailPt(u, W, H), Math.min(0.94, G.pos), 46 * k, 0.97) : Math.min(0.97, G.pos + 0.06);   // 🐕 mo-47 a lead's length ahead ALONG the path
  let dp = trailPt(uD, W, H), dir = dp.x >= ap.x ? 1 : -1;
  // the lead (avatar's hand → Sniffy's collar)
  const ds = k * 0.9, sn = G.sniff; sn.dir = dir; sn.mood = R.found ? 'found' : R.guesses.length ? G.lastBand : 'warm';
  const handX = ap.x + 18 * k * dir, handY = ap.y - 52 * k, colX = dp.x + 14 * ds * dir, colY = dp.y - 30 * ds;
  if(window.MotionDog && MotionDog.trail) try{ const tr = MotionDog.trail(g, sn, u => trailPt(u, W, H), uD, {t, s: ds, side: 30 * k, heat: isFinite(R.best) ? CCE.band(R.best).heat : 0.05, scent: !MAP && !R.found}); dp = {x: tr.x, y: tr.y}; dir = sn.dir; }catch(e){}   // 🐕 mo-47 Sniffy follows the scent ALONG the trail (nose down, real steps, slope, beside you on the steep bits, 🐾 prints, 👃 "this way!" on arrival)
  G.dp = {x: dp.x, y: dp.y, ds, dir};
  if(!hideMe && !window.MotionDog){ g.strokeStyle = '#D9363E'; g.lineWidth = Math.max(1.5, 2.4 * k); g.beginPath(); g.moveTo(handX, handY); g.quadraticCurveTo((handX + colX) / 2, Math.max(handY, colY) + 14 * k * (sn.mood === 'hot' || sn.mood === 'boil' ? 0.2 : 1), colX, colY); g.stroke(); }
  drawSniffy(dp.x, dp.y, ds, sn, t);
  // the avatar (its act on the shared timeline, else idle / walking bob)
  const A = G.me, F = A.act && A.act.run.last, feet = ap.y - (walking ? Math.abs(Math.sin(t * 10)) * 4 * k : 0);
  if(hideMe) return {x: ap.x, y: ap.y - 112 * k};
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(ap.x, ap.y, 22 * k, 5 * k, 0, 0, 7); g.fill();
  try{ if(F && !F.done) Acting.draw(g, A.who, ap.x, feet, k, F, {t, keep: true}); else drawAvatar(g, A.who, ap.x, feet, k, {t}); }
  catch(e){ try{ drawAvatar(g, A.who, ap.x, feet, k, {t}); }catch(x){} }
  if(window.MotionDog && G.dogA) try{ const h = MotionDog.hand(A.who, F && !F.done ? F : null, ap.x, feet, k), c = G.dogA.collar, d = Math.hypot(c[0] - h[0], c[1] - h[1]);   // 🐕 mo-45 🪢 the lead from the avatar's REAL hand (after the avatar = in the front hand)
    MotionDog.lead(g, h, c, {len: d * (sn.mood === 'hot' || sn.mood === 'boil' ? 1.02 : 1.14), t, tugT: G.tugT, w: Math.max(1.5, 2.4 * k)}); }catch(e){}
  return {x: ap.x, y: feet - 112 * k};
}
// particles: dirt when Sniffy digs, a sneeze puff when freezing, sparkles at the find (garden + every map)
function drawFx(t){ const sn = G.sniff, D = G.dp || {x: 0, y: 0, ds: 1, dir: 1}, dp = D, ds = D.ds, dir = D.dir;
  if(sn.dig > 0){ sn.dig -= 1 / 60; if(G.dp && Math.random() < 0.5) G.fx.push({x: dp.x + 20 * ds * dir, y: dp.y - 4, vx: -dir * (1 + Math.random() * 2), vy: -2 - Math.random() * 2, t: 0, col: '#7A5230', r: 2.5}); }
  if(sn.sneeze > 0){ sn.sneeze -= 1 / 60; }
  G.fx = G.fx.filter(p => (p.t += 1 / 60) < (p.life || 0.8)); G.fx.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.15; g.globalAlpha = Math.max(0, 1 - p.t / (p.life || 0.8)); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r || 2, 0, 7); g.fill(); }); g.globalAlpha = 1;
}
// 🗺️ cc-r3b a journey map: the map draws its scenery, gauge and gimmicks (Closecret_maps); the avatar + Sniffy walk its route (or ride, 🚀)
function drawMapField(now){
  const W = V.w, H = V.h, t = now, R = G.R, heat = isFinite(R.best) ? CCE.band(R.best).heat : 0.05; g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  const C = {g, W, H, t, G, R, heat, k: Math.max(0.6, Math.min(1.4, Math.min(W, H) / 260)), helpers: {emo,
    drawMe: (x, feet, k) => { G.meAt = {x, y: feet, k}; try{ drawAvatar(g, G.me.who, x, feet, k, {t}); }catch(e){} },   // 📏 cc-r4: where the avatar stands (Sniffy keeps clear of it)
    drawPup: (x, y, s, mood) => { const sn = G.sniff; sn.dir = 1; sn.mood = mood || 'warm'; drawSniffy(x, y, s, sn, t); }}};
  MAP.back(C);
  G.th = MAP.gauge(C);
  if(!MAP.noSigns) drawSigns(W, H, t);   // 🚀 a fly-into-the-screen map shows only the newest word, above your head
  let head;
  if(MAP.ride){ G.dp = null; const want = R.found ? 1 : CCE.trail(R.best); G.pos += (want - G.pos) * Math.min(1, MAP.rate(C)); head = MAP.ride(C); }
  else head = drawWalker(W, H, t, R, MAP.rate ? MAP.rate(C) : 0.045, MAP.hideMe && MAP.hideMe(C));
  if(MAP.front) MAP.front(C);
  if(!G.found) drawSigns(W, H, t, head);
  drawPeek(W, H, t);
  drawFx(t);
  const bp = trailPt(1, W, H);
  if(G.found){ const q = Math.min(1, (t - G.found) * 1.2), fs = Math.max(16, Math.min(W * 0.08, H * 0.13));   // the found word bursts up from the goal
    g.font = '700 ' + Math.round(fs * (0.6 + 0.4 * q)) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#5A3B22'; g.fillStyle = '#FFF4C2';
    const at = MAP.wordAt ? MAP.wordAt({W, H, G}) : {x: bp.x - W * 0.1, y: H * 0.3}, wx = Math.max(fs * 2.5, Math.min(W - fs * 2.5, at.x)), wy = Math.max(fs, at.y + (1 - q) * H * 0.06); g.strokeText(R.secret.toUpperCase(), wx, wy); g.fillText(R.secret.toUpperCase(), wx, wy); }
  if(G.guide && !R.guesses.length) emo(g, '👆', bp.x, Math.min(H - 14, bp.y + 22) + Math.abs(Math.sin(t * 4)) * 6, 22);
  drawClue(t);   // 🐶 cc-r3d
}

/* ================= 🐶 cc-r3d Sniffy's clue game + 🔺 the pyramid ladder (plan §16 #3 + #4, Aowu "ok go" 11:18) =================
   🐶 tap Sniffy (a 🦴? bubble bounces over him) → a 10-second play (🎾 fetch · 🪢 tug · 🌿 sniff 3 bushes) → he digs up a clue:
      1 = a link word ("it goes with bake") · 2 = the category · 3 = the first letter + length. 🌱 Basic + 🐣 Junior: free · 🔦 Intermediate + ⚡ Hard: uses a 💡 hint.
   🔺 after 5 far (❄️ / 🥶) guesses in a row on 🌱 / 🐣 / 🔦 the message offers the ladder: pick the category → pick the warm card of 3 → pick the hot card of 3; each right card walks the map. */
const CLUE_SAY = {fetch: '🎾 Fetch! Tap to throw the ball — 3 throws!', tug: '🪢 Tug-of-war! Tap tap tap to pull!', sniff: '🌿 Which bush? Tap all 3 bushes for Sniffy to sniff!'};
const CLUE_PLAYS = ['fetch', 'tug', 'sniff'];
function clueFree(){ return !!G && G.lvl <= 1; }
function clueLeft(){ return G ? CCE.CLUE_STEPS - (G.R.clues || 0) : 0; }
function clueReady(){ if(!G || G.R.over || G.cg || G.found || !CCE.clue) return false; const R = G.R; return clueLeft() > 0 && (clueFree() || R.hintsUsed < R.hints); }
function clueText(c){ if(!c) return ''; if(c.kind === 'link') return c.word ? 'it goes with “' + c.word + '”' : 'it is close by!';
  if(c.kind === 'cat'){ const P = PACK_OF(c.pack); return P.k === 'everything' ? 'it can be anything!' : 'it is ' + P.is + ' ' + P.icon; }
  return 'it starts with “' + c.letter + '” · ' + c.len + ' letters'; }
function clueList(){ if(!G) return []; const R = G.R, out = []; for(let i = 1; i <= (R.clues || 0); i++) out.push(i === 1 ? {kind: 'link', word: R.clueWord} : i === 2 ? {kind: 'cat', pack: (R.info || {}).pack || G.sec.pack} : {kind: 'letter', letter: R.secret[0].toUpperCase(), len: R.secret.length}); return out; }
function startClue(){
  if(!G || G.R.over || G.cg) return;
  if(!clueReady()){ UISound.play('error'); showMsg(clueLeft() <= 0 ? '🐶 Sniffy dug up all 3 clues — you can do it!' : '🐶 Sniffy needs a 💡 hint to dig up a clue — none left'); return; }
  const opts = CLUE_PLAYS.filter(k => k !== G.cgLast), k = opts[Math.floor(Math.random() * opts.length)]; G.cgLast = k;
  G.cg = {k, t0: G.t, n: 0, tug: 0, done: 0, rev: 0, ball: null, at: -1, atT: -9, bush: [0, 0, 0], sx: null, clue: null, late: false, dirt: []};
  snd('dog', 'pop', {v: .6}); showMsg(CLUE_SAY[k]); say('Play with me! 🐶', 'small');
}
function cgFinish(late){ const c = G.cg; if(c.done) return; c.done = G.t; c.late = !!late; UISound.play(late ? 'tap' : 'success'); showMsg(late ? '🐶 Good try! Sniffy digs anyway…' : '🐶 Yay! Now Sniffy digs…'); }
function cgReveal(){ const c = G.cg; if(c.clue) return; const r = CCE.clue(G.R, {cost: !clueFree()});
  if(!r.ok){ G.cg = null; showMsg('🐶 No clue this time'); return; }
  c.clue = r; c.rev = G.t; snd('page.turn', 'success'); showMsg('🦴 <b>Clue ' + r.step + ':</b> ' + UI.esc(clueText(r)) + (clueFree() ? '' : ' · 💡 −1')); renderList(); hud(); huntSave(); }
// the card layout (shared by the drawing + the taps): the play card in the middle of the field
function cgBox(W, H){ const cw = Math.min(W * 0.92, 560), ch = Math.min(H * 0.88, 320), x = (W - cw) / 2, y = (H - ch) / 2; return {x, y, w: cw, h: ch, gy: y + ch * 0.84, s: Math.max(0.6, ch / 150)}; }
function cgBush(B, i){ return {x: B.x + B.w * (0.5 + i * 0.18), y: B.gy}; }
function cgTap(x, y){ const c = G.cg; if(!c || c.done) { if(c && c.clue && G.t - c.rev > 0.6) G.cg = null; return; }
  const B = cgBox(V.w, V.h);
  if(c.k === 'fetch'){ if(c.ball) return; c.ball = {t0: G.t, tx: B.x + B.w * (0.62 + Math.random() * 0.24)}; UISound.did('throw', 'air', {size: .3, or: 'tap'}); }
  else if(c.k === 'tug'){ c.tug = Math.min(1, c.tug + 0.13); snd('cloth', 'tap', {v: .7, rate: .9 + c.tug * .4}); if(c.tug >= 1) cgFinish(false); }
  else { let hit = -1, bd = 1e9; for(let i = 0; i < 3; i++){ const p = cgBush(B, i), d = Math.hypot(x - p.x, y - (p.y - 18 * B.s)); if(d < bd){ bd = d; hit = i; } }
    if(hit >= 0 && bd < 60 * B.s && !c.bush[hit] && G.t - c.atT > 0.55){ c.at = hit; c.atT = G.t; c.bush[hit] = 1; snd('step.grass', 'tap'); } }
}
function drawClue(t){
  const W = V.w, H = V.h, R = G.R;
  // 🦴? the bubble over Sniffy while a clue is ready (bounces after the first guess, sleeps otherwise)
  if(!G.cg && G.pupAt && clueReady() && R.guesses.length){ const P = G.pupAt, b = Math.abs(Math.sin(t * 3)) * 5, r = Math.max(13, 16 * P.s), bx = P.x + 8 * P.s, by = P.y - 62 * P.s - r - b;
    g.save(); g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = '#C98A4E'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bx - r * 0.3, by + r * 0.85); g.lineTo(bx - r * 0.05, by + r * 1.45); g.lineTo(bx + r * 0.25, by + r * 0.85); g.fill();
    emo(g, '🦴', bx - r * 0.2, by, r * 1.0); g.fillStyle = '#7A4A1E'; g.font = '800 ' + Math.round(r * 0.9) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', bx + r * 0.45, by + 1); g.textBaseline = 'alphabetic'; g.restore();
    G.pupHit = {x0: Math.min(P.x - 30 * P.s, bx - r) - 10, x1: Math.max(P.x + 30 * P.s, bx + r) + 10, y0: by - r - 8, y1: P.y + 10}; }
  else G.pupHit = G.pupAt && !G.cg ? {x0: G.pupAt.x - 30 * G.pupAt.s - 10, x1: G.pupAt.x + 30 * G.pupAt.s + 10, y0: G.pupAt.y - 56 * G.pupAt.s - 10, y1: G.pupAt.y + 10} : null;
  const c = G.cg; if(!c) return;
  const a = t - c.t0, B = cgBox(W, H), s = B.s, sn = G.cgSn || (G.cgSn = {dir: 1, mood: 'hot', dig: 0, sneeze: 0});
  if(!c.done && a > 10) cgFinish(true);
  if(c.done && !c.clue && t - c.done > 1.1) cgReveal(); if(!G.cg) return;
  if(c.clue && t - c.rev > 3.2){ G.cg = null; return; }
  const fade = Math.min(1, a * 4);
  g.save(); g.globalAlpha = fade; g.fillStyle = 'rgba(25,14,45,.55)'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.25)'; rr(B.x + 3, B.y + 5, B.w, B.h, 18); g.fill();
  const bg = g.createLinearGradient(0, B.y, 0, B.y + B.h); bg.addColorStop(0, '#CFEFFF'); bg.addColorStop(0.62, '#E9F8FF'); bg.addColorStop(0.63, '#9ED67A'); bg.addColorStop(1, '#7CC45A'); g.fillStyle = bg; rr(B.x, B.y, B.w, B.h, 18); g.fill();
  g.strokeStyle = '#FFC845'; g.lineWidth = 3; rr(B.x, B.y, B.w, B.h, 18); g.stroke();
  g.save(); rr(B.x, B.y, B.w, B.h, 18); g.clip();
  // title + the 10-second ring
  const fs = Math.max(12, Math.min(20, B.h * 0.07)); g.font = '800 ' + Math.round(fs) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3A2A5A';
  const title = c.clue ? '🦴 Sniffy found a clue!' : c.done ? '⛏️ dig dig dig…' : c.k === 'fetch' ? '🎾 Tap to throw! ' + c.n + ' / 3' : c.k === 'tug' ? '🪢 Tap fast to pull!' : '🌿 Tap the bushes! ' + c.bush.filter(Boolean).length + ' / 3';
  g.fillText(title, B.x + B.w / 2, B.y + fs * 1.1);
  if(!c.done){ const rx = B.x + B.w - fs * 1.4, ry = B.y + fs * 1.2, q = Math.max(0, 1 - a / 10); g.fillStyle = 'rgba(58,42,90,.15)'; g.beginPath(); g.arc(rx, ry, fs * 0.8, 0, 7); g.fill();
    g.fillStyle = q < 0.3 ? '#FF6B5A' : '#3A8FD9'; g.beginPath(); g.moveTo(rx, ry); g.arc(rx, ry, fs * 0.8, -Math.PI / 2, -Math.PI / 2 + q * 6.283); g.fill(); g.fillStyle = '#FFF'; g.font = '800 ' + Math.round(fs * 0.7) + 'px SPThai,Fredoka, sans-serif'; g.fillText(Math.ceil(10 - Math.min(10, a)), rx, ry + 1); }
  // 🧑 the avatar on the left (throws · holds the rope · cheers)
  const ax = B.x + B.w * 0.16, ak = Math.max(0.35, (B.gy - B.y) * 0.62 / 112);
  try{ drawAvatar(g, G.me.who, ax, B.gy, ak, {t}); }catch(e){}
  const home = B.x + B.w * 0.34; let px = home, dir = 1; sn.dig = 0; sn.mood = 'hot';
  if(c.k === 'fetch' && !c.done){ const bl = c.ball; if(bl){ const q = t - bl.t0, hand = {x: ax + 20 * ak, y: B.gy - 70 * ak};
      if(q < 0.5){ const u = q / 0.5; emo(g, '🎾', lerp0(hand.x, bl.tx, u), lerp0(hand.y, B.gy - 8 * s, u) - Math.sin(u * Math.PI) * B.h * 0.32, 18 * s); px = lerp0(home, bl.tx, Math.max(0, q - 0.15) / 0.35 * 0.6); }
      else if(q < 0.75){ px = lerp0(lerp0(home, bl.tx, 0.6), bl.tx, (q - 0.5) / 0.25); emo(g, '🎾', bl.tx + 10 * s, B.gy - 8 * s, 18 * s); }
      else if(q < 1.3){ px = lerp0(bl.tx, home, (q - 0.75) / 0.55); dir = -1; emo(g, '🎾', px - 26 * s, B.gy - 30 * s, 16 * s); }
      else { c.ball = null; c.n++; snd('land.soft', 'pop', {v: .7}); if(c.n >= 3) cgFinish(false); } }
    else emo(g, '🎾', ax + 24 * ak, B.gy - 72 * ak, 16 * s); }
  else if(c.k === 'tug' && !c.done){ px = home + B.w * 0.06 + Math.sin(t * 14) * 3 * s - c.tug * B.w * 0.08; dir = -1; c.tug = Math.max(0, c.tug - 0.0025);
    g.strokeStyle = '#B5652A'; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(ax + 18 * ak, B.gy - 58 * ak); g.quadraticCurveTo((ax + px) / 2, B.gy - 20 * s + Math.sin(t * 20) * 3, px - 24 * s, B.gy - 30 * s); g.stroke();
    const mx = B.x + B.w * 0.3, mw = B.w * 0.4, my = B.y + B.h * 0.24; g.fillStyle = 'rgba(58,42,90,.18)'; rr(mx, my, mw, 10 * s, 5 * s); g.fill(); g.fillStyle = '#FF8A3A'; rr(mx, my, Math.max(10 * s, mw * c.tug), 10 * s, 5 * s); g.fill(); }
  else if(c.k === 'sniff' || c.done){ for(let i = 0; c.k === 'sniff' && i < 3; i++){ const p = cgBush(B, i), wig = c.at === i && t - c.atT < 0.9 ? Math.sin(t * 30) * 0.12 : 0;
      g.save(); g.translate(p.x, p.y); g.rotate(wig); [[-14, -12, 14], [12, -12, 14], [0, -24, 16], [-4, -10, 13]].forEach(([bx, by, br], j) => { g.fillStyle = j % 2 ? '#4FAE4A' : '#62C25A'; g.beginPath(); g.arc(bx * s, by * s, br * s, 0, 7); g.fill(); }); g.restore(); if(c.bush[i] && !(c.at === i && t - c.atT < 0.9)) emo(g, '✔️', p.x + 16 * s, p.y - 46 * s, 14 * s); }
    if(c.k === 'sniff' && c.at >= 0){ const p = cgBush(B, c.at), q = Math.min(1, (t - c.atT) / 0.4); px = lerp0(c.sx == null ? home : c.sx, p.x - 30 * s, q); if(q >= 1) c.sx = px;
      if(t - c.atT > 0.4 && t - c.atT < 0.9){ sn.dig = 0.2; g.fillStyle = '#5A3B22'; g.font = '800 ' + Math.round(12 * s) + 'px SPThai,Fredoka, sans-serif'; g.fillText('sniff sniff', p.x - 20 * s, B.gy - 58 * s); }
      if(!c.done && c.bush.every(Boolean) && t - c.atT > 0.9) cgFinish(false); }
    else if(c.k === 'sniff' && c.sx != null) px = c.sx; }
  if(c.k !== 'sniff' && c.done) px = c.sxDone == null ? (c.sxDone = Math.max(home, Math.min(B.x + B.w * 0.7, px))) : c.sxDone; if(c.k === 'sniff' && c.done && c.sx != null) px = c.sx;
  // ⛏️ dig → 🦴 the clue pops out
  if(c.done && !c.clue){ sn.dig = 1; if(Math.random() < 0.6) c.dirt.push({x: px + 22 * s, y: B.gy, vx: -1 - Math.random() * 2.5, vy: -2 - Math.random() * 2.5, t: 0}); }
  c.dirt = c.dirt.filter(d => (d.t += 1 / 60) < 0.7); c.dirt.forEach(d => { d.x += d.vx * s; d.y += d.vy * s; d.vy += 0.18; g.fillStyle = '#7A5230'; g.beginPath(); g.arc(d.x, d.y, 2.6 * s, 0, 7); g.fill(); });
  sn.dir = dir; G.cgDrawing = true; drawSniffy(px, B.gy, s * 1.25, sn, t); G.cgDrawing = false;
  if(c.clue){ const q = Math.min(1, (t - c.rev) / 0.35), sc = q < 1 ? 0.4 + q * 0.75 : 1.15 - Math.min(0.15, (t - c.rev - 0.35) * 0.6), cx = B.x + B.w * 0.6, cy = B.y + B.h * 0.33;
    const txt1 = clueText(c.clue), f2 = Math.max(13, Math.min(24, B.w / Math.max(14, txt1.length) * 1.3)); g.font = '800 ' + Math.round(f2) + 'px SPThai,Fredoka, sans-serif'; const tw = Math.min(B.w * 0.7, g.measureText(txt1).width + f2 * 1.6);
    g.save(); g.translate(cx, cy); g.scale(sc, sc); g.fillStyle = 'rgba(0,0,0,.2)'; rr(-tw / 2 + 3, -f2 * 1.4 + 4, tw, f2 * 2.8, 14); g.fill(); g.fillStyle = '#FFF8E1'; g.strokeStyle = '#C98A4E'; g.lineWidth = 3; rr(-tw / 2, -f2 * 1.4, tw, f2 * 2.8, 14); g.fill(); g.stroke();
    g.fillStyle = '#B07A45'; g.font = '800 ' + Math.round(f2 * 0.6) + 'px SPThai,Fredoka, sans-serif'; g.fillText('🦴 CLUE ' + c.clue.step + ' of 3', 0, -f2 * 0.65); g.fillStyle = '#3A2A1A'; g.font = '800 ' + Math.round(f2) + 'px SPThai,Fredoka, sans-serif'; g.fillText(txt1, 0, f2 * 0.45, tw - f2 * 0.6); g.restore();
    for(let i = 0; i < 8; i++){ const an = i / 8 * 6.283 + t, rr2 = (tw * 0.5 + 10) * Math.min(1, (t - c.rev) * 2); g.fillStyle = 'rgba(255,214,90,' + Math.max(0, 1 - (t - c.rev) / 1.2) + ')'; g.beginPath(); g.arc(cx + Math.cos(an) * rr2, cy + Math.sin(an) * rr2 * 0.5, 3, 0, 7); g.fill(); } }
  g.restore(); g.textBaseline = 'alphabetic'; g.restore();
}
function lerp0(a, b, q){ q = Math.max(0, Math.min(1, q)); return a + (b - a) * q; }
function fieldTap(e){ if(!G) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if(G.cg){ e.preventDefault(); cgTap(x, y); return; }
  const h = G.pupHit; if(h && x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1 && !G.R.over){ e.preventDefault(); startClue(); } }
cv.addEventListener('pointerdown', fieldTap);
// 🔺 the ladder
function ladderOn(){ return !!G && G.lvl <= 2 && !G.R.over && !!CCE.ladder; }
function ladderOpen(){ if(!ladderOn() || G.lad || G.cg) return; const pk = (G.R.info || {}).pack || G.sec.pack, known = PICK.pack !== 'everything' || !PACKS.some(p => p.k === pk && p.k !== 'everything');
  G.lad = {step: known ? 2 : 1, no: [], cards: null, pk}; ladderStep(); UISound.play('pop'); showMsg('🔺 Lost in the cold? Climb Sniffy\'s ladder — 3 steps to HOT!'); renderList(); }
function ladderStep(){ const L = G.lad; L.no = [];
  if(L.step === 1){ const others = PACKS.filter(p => p.k !== 'everything' && p.k !== L.pk).sort(() => Math.random() - 0.5).slice(0, 2); L.cards = [PACK_OF(L.pk)].concat(others).sort(() => Math.random() - 0.5).map(p => ({k: p.k, word: p.icon + ' ' + p.is, ok: p.k === L.pk})); }
  else { L.cards = CCE.ladder(G.R, L.step).filter(c => !G.R.seen.has(c.word)); if(L.cards.filter(c => c.ok).length !== 1){ G.lad = null; } } }
function ladderHtml(){ const L = G.lad; if(!L || !L.cards) return '';
  const q = L.step === 1 ? 'What kind of thing is it?' : L.step === 2 ? 'Which word is WARMER?' : 'Which word is HOT?';
  return '<div class="cc-lad"><div class="lt"><span>🔺 ' + ['', '①', '②', '③'][L.step] + ' ' + q + '</span><button type="button" class="x" data-lad="x" aria-label="Close the ladder">✖</button></div><div class="lb">' +
    L.cards.map((c, i) => '<button type="button" data-lad="' + i + '"' + (L.no.includes(i) ? ' class="no" disabled' : '') + '>' + UI.esc(c.word) + '</button>').join('') + '</div></div>'; }
function ladderTap(i){ const L = G.lad; if(!L || G.R.over || G.cg) return; if(i === 'x'){ G.lad = null; G.farN = 0; renderList(); return; }
  const c = L.cards[+i]; if(!c || L.no.includes(+i)) return;
  if(!c.ok){ L.no.push(+i); UISound.play('error'); showMsg(L.step === 1 ? '🐶 Sniffy shakes his head — not ' + UI.esc(c.word.replace(/^\S+\s/, '')) + '. Try again!' : '🥶 “' + UI.esc(c.word) + '” is far away — try another!'); renderList(); return; }
  if(L.step === 1){ UISound.play('success'); L.step = 2; ladderStep(); showMsg('✅ Yes — ' + UI.esc(c.word) + '! Now step ②…'); renderList(); return; }
  const r = CCE.ladderPick(G.R, c.word); if(!r.ok){ L.no.push(+i); renderList(); return; }
  const step = L.step; if(step >= 3 || r.found){ G.lad = null; G.farN = 0; } else { L.step = 3; ladderStep(); }
  onResult(r); if(!r.found) showMsg('🔺 ' + (step >= 3 ? 'Top of the ladder! ' : 'Good pick! ') + $('cc-msg').innerHTML);
}
$('cc-list').addEventListener('click', e => { const b = e.target.closest('[data-lad]'); if(!b || !G) return; e.stopPropagation(); ladderTap(b.dataset.lad); });
function clueHtml(){ const L = clueList(); if(!L.length) return ''; return '<div class="cc-clues">🦴 ' + L.map(c => UI.esc(clueText(c))).join(' · ') + '</div>'; }

/* ================= the game loop ================= */
function snd(code, old, o){ if(UISound.sfx) return UISound.sfx(code, Object.assign({or: old}, o)); if(old) UISound.play(old); return false; }   // 🔊 tu-2c: the old sound plays while a real one is not there yet
UISound.need && UISound.need(['page', 'step', 'beast', 'body', 'win']);
function startGame(lvl){
  cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide();
  const mode = PICK.mode, daily = mode === 'daily', L = daily ? dailyLevel() : levelFor(lvl, PICK.pack), hk = daily ? [0, 'everything', 'daily'] : [lvl, L.pack, mode];
  if(daily && dailyDone()){ backToMenu(); UI.toast('🌟 You did today\'s secret — a new one comes tomorrow! 🌙'); return; }
  UI.loading(GAME_ID);
  wordsReady().then(ok => {
    if(!ok){ UI.loaded(); UI.toast('📡 The word list did not load — check the internet, then tap 🐾 Sniff it out again', 'err'); return; }
    const H = huntGet(...hk), day = daily ? dailySecret() : null, saved = H && CCE.data.bySecret.get(H.s) && (!day || H.s === day.word) ? CCE.data.bySecret.get(H.s) : null;
    if(mode === 'hide'){ UI.loaded(); return hidePick(CCE.pool({pack: L.pack, level: lvl})).then(hp => { if(!hp){ backToMenu(); return; } UI.loading(GAME_ID);   // 🕵️ cc-r6
      return Promise.all([needPart(hp.sec.part), PICK.map === 'garden' ? true : needPart('Closecret_maps')]).then(([ok2, okm]) => { UI.loaded();
        if(!ok2 || !window.CC_RANKS || !CC_RANKS[hp.sec.word]){ UI.toast('📡 This secret did not load — check the internet, then tap 🐾 Sniff it out again', 'err'); return; }
        begin(lvl, L, mode, hp.sec, null, okm && window.CCMaps ? pickMap() : 'garden', {hider: S.player, hunter: hp.hunter}); }); }); }
    const sec = saved || day || CCE.pick(CCE.pool({pack: L.pack, level: lvl}), doneSet());
    if(H && !saved) huntDrop(...hk);
    const mk = pickMap(saved && H.m);
    return Promise.all([needPart(sec.part), mk === 'garden' ? true : needPart('Closecret_maps')]).then(([ok2, okm]) => {
      UI.loaded();
      if(!ok2 || !window.CC_RANKS || !CC_RANKS[sec.word]){ UI.toast('📡 This secret did not load — check the internet, then tap 🐾 Sniff it out again', 'err'); return; }
      begin(lvl, L, mode, sec, saved ? H : null, okm && window.CCMaps ? mk : 'garden');
    });
  });
}
function begin(lvl, L, mode, sec, H, mk, hide, swap){
  const R = CCE.round({secret: sec.word, ranks: CC_RANKS[sec.word], hints: L.hints, maxGuesses: L.max || 0, pics: !!(L.pic || mode === 'warm')});
  if(H) CCE.restore(R, H);   // 💾 back where you left it
  G = {lvl, L, mode, R, sec, swap: swap || null, day: mode === 'daily' ? dayKey() : '', t: 0, last: performance.now(), pz: {}, paused: false, fx: [], ended: false, pos: 0.02, found: 0, guide: !!L.guided && !lsSeen(),
    nums: showNums(L, mode), lastBand: 'warm', sniff: {dig: 0, sneeze: 0}, signs: [], therm: null, th: null, peek: null, peekImg: null, pk: null,
    me: {key: 'me', who: {name: hide && hide.hunter || S.player, av: myAvatar(hide && hide.hunter || S.player)}, act: null}, hide: hide || null, mapK: mk || 'garden', mp: null, cg: null, lad: null, farN: 0, pupAt: null, pupHit: null};
  MAP = (window.CCMaps && CCMaps.get(G.mapK)) || null; if(!MAP) G.mapK = 'garden'; else MAP.init(G);   // 🗺️ cc-r3b
  const P = PACK_OF(sec.pack), cat = $('cc-cat'), showCat = (L.cat || mode === 'warm') && (L.daily || PICK.pack === 'everything');
  cat.innerHTML = '<span class="ct">It\'s </span>' + P.icon + '<span class="ct"> ' + UI.esc(P.is) + '</span>'; cat.title = 'It\'s ' + P.is; cat.classList.toggle('hidden', !showCat);
  $('scr-play').classList.toggle('swap', !!swap); $('btn-giveup').classList.toggle('hidden', !!swap); $('btn-hint').classList.toggle('hidden', !!swap && !L.hints);   // 🤝 a race: nobody gives up
  $('btn-pic').classList.toggle('hidden', !R.pics); $('btn-pic').classList.remove('cc-glow'); if(R.pics) G.peekImg = peekPictures(sec.pic);
  BAR.level(swap ? '🤝 Secret Swap' : hide ? '🕵️ ' + S.player + '\'s secret · ' + L.emoji + ' ' + L.name : L.daily ? '🌟 Daily Secret' : (mode === 'speed' ? '⚡ ' : '') + L.emoji + ' ' + L.name + ' · ' + PACK_OF(L.pack).icon + ' ' + PACK_OF(L.pack).name, L.hardcore ? 'hc' : ''); BAR.score(0); hud();
  $('cc-in').value = ''; $('cc-in').classList.toggle('cc-glow', G.guide); showMsg('');
  showScreen('play'); BAR.fit(); layout(); renderList();
  G.mood = startMood(); calloutSetup();
  if(swap) showMsg('🐶 Guess by meaning, not by letters. Start with a big idea: animal, food, house…');
  UI.banner && UI.banner(swap ? (swap.from ? swap.from + ' hid a word for you!' : 'Find your secret word!') : hide ? '🕵️ Find ' + S.player + '\'s secret word' + (hide.hunter ? ', ' + hide.hunter : '') + '!' : L.daily && !H ? '🌟 Today\'s secret — the same for the whole family!' : mode === 'speed' && !H ? '⚡ Find it in as FEW words as you can!' + (speedBest() ? ' Best: ' + speedBest() : '') : G.guide ? '👆 Guess ANY word — get warmer and go to ' + (MAP ? MAP.goal : 'the box') + '!' : 'Find the secret word! ' + GAME_ICON, {icon: GAME_ICON});
  if(!document.body.classList.contains('touchy')) setTimeout(() => { try{ $('cc-in').focus(); }catch(e){} }, 300);
  if(H){ G.t = H.t || 0; G.guide = false; $('cc-in').classList.remove('cc-glow'); if(R.peeks) G.peek = {step: R.peeks, prev: R.peeks, t0: -9}; renderList(); hud();
    showMsg('💾 Welcome back! ' + R.guesses.length + (R.guesses.length === 1 ? ' word' : ' words') + ' so far — keep sniffing 🐶'); }
  farLater();
  G.last = performance.now(); rafId = requestAnimationFrame(loop);
}
function lsSeen(){ try{ return localStorage.getItem('cc_guided:' + S.player) === '1'; }catch(e){ return false; } }
function loop(now){
  if(!G) return; const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
  if(!G.paused) G.t += dt;
  scTick(G.me); drawField(G.t); hud(); moodTick();
  rafId = requestAnimationFrame(loop);
}
function doGuess(){
  if(!G || G.R.over || G.paused || G.cg) return; const inp = $('cc-in'), text = inp.value.trim(); if(!text) { UISound.play('error'); showMsg('Type a word first ✏️'); return; }
  const r = CCE.guess(G.R, text);
  if(!r.ok){
    if(r.why === 'unknown'){ UISound.play('error'); showMsg('🐶 Sniffy doesn\'t know “' + UI.esc(r.word) + '”.' + (r.suggest ? ' Did you mean <button type="button" onclick="useSuggest(\'' + r.suggest + '\')">' + UI.esc(r.suggest) + '</button>?' : ' Try a simpler word.')); }
    else if(r.why === 'dup'){ UISound.play('error'); showMsg('You already tried “' + UI.esc(r.word) + '” — ' + rankText(r)); flashRow(r.word); inp.value = ''; }
    return;
  }
  inp.value = ''; onResult(r);
}
function useSuggest(w){ $('cc-in').value = w; doGuess(); }
function doHint(){
  if(!G || G.R.over || G.paused || G.cg) return; const r = CCE.hint(G.R);
  if(!r.ok){ UISound.play('error'); showMsg(r.why === 'none' ? 'No hints left on this level 💡' : ''); return; }
  snd('page.turn', 'pop', {v: .6}); onResult(r);
}
// 🖼️ cc-r2 picture hint: Sniffy sniffs the box, the polaroid by the box flips to a clearer picture (beats: squash → edge-on swap → overshoot → settle)
const PEEK_SAY = ['🖼️ Sniffy sniffs the box… a shape! What could it be?', '🖼️ Fuzzy… it is getting clearer!', '🖼️ There it is! Now — what is it called?'];
function doPeek(){
  if(!G || G.R.over || G.paused || G.cg) return; const r = CCE.peek(G.R);
  if(!r.ok){ UISound.play('error'); showMsg(r.why === 'none' ? 'No more peeks — you saw the whole picture 🖼️' : ''); return; }
  const prev = G.peek ? G.peek.step : 0; G.peek = {step: r.step, prev, t0: G.t}; $('btn-pic').classList.remove('cc-glow');
  G.sniff.dig = 0.5; snd('page.turn', 'pop', {v: .6}); if(r.last) setTimeout(() => { if(G && G.peek && G.peek.step === r.step) UISound.play('success'); }, 330);
  showMsg(PEEK_SAY[r.step - 1]); say(r.last ? 'There it is!' : 'Peek!', 'small'); renderList(); hud(); huntSave();
}
// the 3 pictures of a peek, made ONCE a round from the shared emoji cache (🐢 emoji lag rule): 🌫️ a dark shape · 🔍 a mosaic · 🖼️ the picture
function peekPictures(pic){
  if(!pic || typeof emoSprite !== 'function') return null; const sp = emoSprite(pic, 120), n = sp.width;
  const shape = document.createElement('canvas'); shape.width = shape.height = n; const a = shape.getContext('2d');
  a.drawImage(sp, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = '#2A1B48'; a.fillRect(0, 0, n, n);
  const fuzzy = document.createElement('canvas'), m = 13; fuzzy.width = fuzzy.height = m; fuzzy.getContext('2d').drawImage(sp, 0, 0, m, m);
  return [shape, fuzzy, sp];
}
function drawPeek(W, H, t){   // the polaroid hangs on the fence, top-right (thermometer = top-left), above the box it peeks into
  const P = G.peek; if(!P || !G.peekImg) { G.pk = null; return; }
  const out = G.found ? Math.min(1, (t - G.found) * 2.5) : 0; if(out >= 1){ G.pk = null; return; }
  const cw = Math.round(Math.max(54, Math.min(132, Math.min(W * 0.2, H * 0.34)))), chh = Math.round(cw * 1.2), cx = W - cw / 2 - Math.max(8, W * 0.02), cy = Math.max(8, H * 0.04) + chh / 2;
  const a = t - P.t0, swap = 0.2;   // beats: 0–0.12 squash (anticipation) · 0.2 edge-on = the picture swaps (contact) · → 0.45 overshoot (follow-through) · → 0.6 settle
  let sx = 1, sy = 1, st = P.step;
  if(a < 0.12){ const q = a / 0.12; sx = 1 - 0.08 * q; sy = 1 + 0.06 * q; st = P.prev; }
  else if(a < swap){ const q = (a - 0.12) / (swap - 0.12); sx = 0.92 * (1 - q); st = P.prev; }
  else if(a < 0.45){ const q = (a - swap) / (0.45 - swap); sx = Math.sin(q * Math.PI / 2) * 1.12; sy = 1 + 0.06 * Math.sin(q * Math.PI); }
  else if(a < 0.6){ const q = (a - 0.45) / 0.15; sx = 1.12 - 0.12 * q; }
  const swing = Math.sin(t * 1.7) * 0.035 * (a < 0.6 ? 0.3 : 1);
  g.save(); g.globalAlpha = 1 - out; g.translate(cx, cy - chh / 2); g.rotate(-0.05 + swing); g.translate(0, chh / 2); g.scale(Math.max(0.02, sx), sy);
  g.fillStyle = 'rgba(0,0,0,.22)'; rr(-cw / 2 + 3, -chh / 2 + 4, cw, chh, 6); g.fill();
  g.fillStyle = '#FFFDF6'; g.strokeStyle = '#C9B48A'; g.lineWidth = 1.5; rr(-cw / 2, -chh / 2, cw, chh, 6); g.fill(); g.stroke();
  const ip = cw * 0.09, iw = cw - ip * 2, ix = -iw / 2, iy = -chh / 2 + ip;
  const bg = g.createLinearGradient(0, iy, 0, iy + iw); bg.addColorStop(0, st >= 3 ? '#FFF1C9' : '#EDE6FF'); bg.addColorStop(1, st >= 3 ? '#FFD98A' : '#C3B3F0');
  g.fillStyle = bg; rr(ix, iy, iw, iw, 4); g.fill();
  g.save(); rr(ix, iy, iw, iw, 4); g.clip();
  const im = G.peekImg[Math.max(0, st - 1)], d = iw * 1.25;
  if(st <= 0){ g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '800 ' + Math.round(iw * 0.5) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, iy + iw / 2 + 2); }
  else { g.imageSmoothingEnabled = st !== 2; g.drawImage(im, -d / 2, iy + iw / 2 - d / 2, d, d); g.imageSmoothingEnabled = true; }
  if(st === 1) for(let i = 0; i < 3; i++){ const q = (t * 0.35 + i / 3) % 1; g.fillStyle = 'rgba(255,255,255,' + (0.22 * Math.sin(q * Math.PI)) + ')'; g.beginPath(); g.ellipse(ix + iw * (0.1 + 0.3 * i) + q * iw * 0.3, iy + iw * (0.22 + 0.28 * i), iw * 0.22, iw * 0.07, 0, 0, 7); g.fill(); }   // 🌫️ a thin drifting mist (the shape stays readable)
  g.restore();
  const fs = Math.max(9, Math.round(cw * 0.12)), lab = st >= 3 ? 'What is it?' : st === 2 ? 'fuzzy…' : st === 1 ? 'a shape…' : '';
  g.fillStyle = '#5A4A7A'; g.font = '800 ' + fs + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, 0, iy + iw + (chh / 2 - (iy + iw)) / 2 + 1);
  g.textBaseline = 'alphabetic'; g.restore();
  // the red pin + 3 peek dots on the pin's tape
  const px = cx - Math.sin(0.05) * chh / 2, py = cy - chh / 2 + 2;
  g.save(); g.globalAlpha = 1 - out; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(px + 1.5, py + 2, cw * 0.055, 0, 7); g.fill();
  g.fillStyle = '#D9363E'; g.beginPath(); g.arc(px, py, cw * 0.055, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(px - cw * 0.015, py - cw * 0.018, cw * 0.018, 0, 7); g.fill();
  if(a >= swap && a < 0.7) for(let i = 0; i < 6; i++){ const ang = i / 6 * 6.28 + P.step, rr2 = cw * (0.55 + (a - swap) * 1.4); g.fillStyle = 'rgba(255,214,90,' + (1 - (a - swap) / 0.5) + ')'; g.beginPath(); g.arc(cx + Math.cos(ang) * rr2, cy + Math.sin(ang) * rr2 * 0.9, Math.max(1.5, cw * 0.03), 0, 7); g.fill(); }   // ✨ sparkles at the swap
  g.restore();
  G.pk = {x0: cx - cw / 2 - 4, y0: cy - chh / 2 - 6, x1: cx + cw / 2 + 4, y1: cy + chh / 2 + 6, step: P.step, shown: a >= swap ? P.step : P.prev};
}
function doGiveUp(){
  if(!G || G.R.over || G.cg) return; setPaused(true, 'ask');
  UI.confirm({icon: '🏳️', title: 'Give up?', body: 'You will see the secret word and its closest words.', okText: 'Show me', cancelText: 'Keep looking'}).then(ok => {
    if(!G) return; setPaused(false, 'ask'); if(!ok) return; CCE.giveUp(G.R); renderList(); endRound(); });
}
function onResult(r){
  const R = G.R, b = CCE.band(r.rank); G.lastBand = b.k; if(G.swap && CC_SWAP_UI.onGuess) CC_SWAP_UI.onGuess(R);
  try{ WordPool.prefetch([r.word]); }catch(e){} dictTip();   // 📖 cc-r2c: the guess's meaning is ready when it is tapped
  if(r.better && !r.found) G.signs.push({word: r.word, p: Math.min(0.94, CCE.trail(r.rank)), band: b.k, t0: G.t});   // 🪧 a sign with the word's name
  if(G.guide){ G.guide = false; $('cc-in').classList.remove('cc-glow'); try{ localStorage.setItem('cc_guided:' + S.player, '1'); }catch(e){} }
  mapOn(r.found ? 'found' : (b.k === 'freeze' || b.k === 'cold') ? b.k : r.better ? 'better' : b.k);   // 🗺️ cc-r3b the map's gimmick
  if(r.found){ G.found = G.t; G.sniff.dig = 1.2; hushAct('cat.pounce'); scStart(G.me, 'cheer', G.t + 0.25); snd('win.string', 'success'); snd('dog', '', {v: .6, delay: .5}); showMsg('🎉 You found it: <b>' + UI.esc(R.secret) + '</b>!'); markDone(R.secret); renderList(); endRound(); return; }
  const say1 = (r.hint ? '💡 Hint: ' : '') + '“' + UI.esc(r.word) + '” is ' + b.icon + ' ' + b.name.toLowerCase() + (G.nums && isFinite(r.rank) ? ' (#' + r.rank.toLocaleString('en-US') + ')' : '') + (r.from ? ' · ' + UI.esc(r.from) + ' = ' + UI.esc(r.word) : '');
  showMsg(say1 + (r.better && R.guesses.length > 1 ? ' — your warmest yet! 🔥' : ''));
  if(!MAP) hushAct(b.k === 'freeze' || b.k === 'cold' ? 'cat.stalk' : b.k === 'hot' || b.k === 'boil' ? 'cat.hide' : null);   // 🐱 mo-48 Hush: cold = sneaks out · hot = hides
  if(b.k === 'freeze' || b.k === 'cold'){ G.sniff.sneeze = 0.6; if(b.k === 'freeze') scStart(G.me, 'oops', G.t + 0.12); snd('step.snow', b.k === 'freeze' ? 'error' : 'tap', {delay: .18}); }   /* 🔊 tu-2c: snow when cold, grass when warm, Sniffy barks when hot */
  else { if(b.k === 'hot' || b.k === 'boil') G.sniff.dig = 0.9; if(r.better) scStart(G.me, 'leap', G.t + 0.22); if(b.k === 'hot' || b.k === 'boil') snd('dog', r.better ? 'success' : 'pop', {v: .7, delay: .18}); else snd('step.grass', r.better ? 'success' : 'pop', {delay: .18}); if(r.better) snd('ui.good', '', {v: .6, delay: .3}); if(r.better && G.mood && G.mood.lift) G.mood.lift(); }
  if(G.R.pics && !G.R.peeks && G.L.guided && R.guesses.length >= 4 && CCE.band(R.best).heat < 0.3 && !G.peekNudged){ G.peekNudged = true; $('btn-pic').classList.add('cc-glow'); showMsg(say1 + ' · Stuck? Tap 🖼️ to peek at the box!'); }   // 🌱 guide
  if(r.better && (b.k === 'boil')) say('So close!', 'big'); else if(r.better && b.k === 'hot') say('Getting hot!', 'good');
  if(r.how === 'guess'){ G.farN = b.k === 'freeze' || b.k === 'cold' ? (G.farN || 0) + 1 : 0;   // 🔺 cc-r3d 5 far guesses in a row → the ladder
    if(G.farN >= 5 && !G.lad && ladderOn()) showMsg(say1 + ' · <button type="button" class="cc-ladgo" onclick="ladderOpen()">🔺 Lost? Climb the ladder</button>');   // offered, the kid opens it
    else if(G.L.guided && clueReady() && R.guesses.length >= 3 && b.heat < 0.5 && !G.clueNudged){ G.clueNudged = true; showMsg(say1 + ' · Psst — tap 🐶 Sniffy for a clue!'); } }
  renderList(); huntSave();
  if(R.over) endRound();
}
function mapOn(kind){ if(!MAP || !MAP.on) return; try{ MAP.on({g, W: V.w, H: V.h, t: G.t, G, R: G.R, k: Math.max(0.6, Math.min(1.4, Math.min(V.w, V.h) / 260))}, kind); }catch(e){} }
function flashRow(w){ const el = [...document.querySelectorAll('.cc-row')].find(x => x.dataset.word === w); if(el && el.animate) el.animate([{transform: 'scale(1)'}, {transform: 'scale(1.04)'}, {transform: 'scale(1)'}], {duration: 380}); }
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); }catch(e){} }
function hud(){
  if(!G) return; const R = G.R, n = CCE.guessCount(R);
  BAR.score(CCE.score(R, G.lvl, G.L.mult) || 0);
  BAR.count('guesses', '🔤', G.L.max ? n + '/' + G.L.max : n, 'Words guessed');
  const bw = isFinite(R.best) ? R.guesses.find(x => x.rank === R.best) : null, bn = bw ? (bw.word.length > 9 ? bw.word.slice(0, 8) + '…' : bw.word) : '';
  BAR.count('best', '🌡️', bw ? bn + ' ' + (G.nums ? '#' + R.best : CCE.band(R.best).icon) : '—', 'Warmest so far');   // cc-r1: the warmest word by name
}
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function moodTick(){ if(!G || !G.mood || !G.mood.tension) return; G.mood.tension(isFinite(G.R.best) ? CCE.band(G.R.best).heat : 0.05); }   // 🎵 warmer = brighter
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
function calloutSetup(){ try{ if(!(UI.callout && UI.callout.setup)) return; const box = () => cv.getBoundingClientRect();
  UI.callout.setup({keep: () => { const r = box(), p = trailPt(Math.min(0.94, G.pos), V.w, V.h), k = Math.max(0.35, Math.min(1.3, V.h * 0.4 / 105)); return [{l: r.left + p.x - 30 * k, t: r.top + p.y - 110 * k, r: r.left + p.x + 30 * k, b: r.top + p.y}]; },
    inside: (x, y) => { const r = box(); return x > r.left && x < r.right && y > r.top && y < r.bottom; },
    at: () => { const r = box(), p = trailPt(Math.min(0.94, G.pos), V.w, V.h); return {x: r.left + p.x, y: r.top + p.y - V.h * 0.45}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE ================= */
function leavePlay(){
  if(G && G.mode === 'swap'){ CCSwap.ask(); return; }   // 🤝 the room asks
  if(!G || G.R.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: 'Leave this hunt?', body: 'The secret stays hidden — you can hunt a new one later.', okText: 'Leave', cancelText: 'Keep looking'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok) backToMenu(); });
}
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} cancelAnimationFrame(rafId); G = null; MAP = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function endRound(){ if(!G || G.ended) return; G.ended = true; if(G.mode === 'swap'){ if(G.R.found && CC_SWAP_UI.onFound) CC_SWAP_UI.onFound(G.R); return; }   // 🤝 the room's round card takes over
  if(G.mode === 'daily') huntDrop(0, 'everything', 'daily'); else huntDrop(G.lvl, G.L.pack, G.mode); setTimeout(() => finishGame(), G.R.found ? (MAP && MAP.finaleMs) || 1700 : 500); }   // 🗺️ the map's finale plays first
function finishGame(){
  if(!G || G.done) return; G.done = true; const thisGame = G, R = G.R, L = G.L, found = R.found, secs = Math.max(1, Math.round(G.t)), n = CCE.guessCount(R);
  const daily = G.mode === 'daily', speed = G.mode === 'speed', nW = R.guesses.length;
  const stars = speed ? speedStars(nW, found) : CCE.stars(R), score = CCE.score(R, G.lvl, L.mult);
  const firstClear = found && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl;
  const st = {found: found ? 1 : 0, fewest: found ? nW : 0, guesses: n, hints: R.hintsUsed + (R.peeks || 0), games: 1};
  let theme = L.theme, extraLine = '', newBest = false;
  if(daily){ theme = DAILY_THEME + ' · ' + (found ? nW : '🏳️'); const cc = S.cc && S.cc.today === G.day ? S.cc : (S.cc = {today: G.day, fam: [], runs: Object.assign({}, S.cc && S.cc.runs), bests: Object.assign({}, S.cc && S.cc.bests)}); cc.runs = cc.runs || {};
    if(!ccFam().some(f => f.name === S.player)){ if(found){ st.daily = 1; st.dailyStreak = ccRun() + 1; cc.runs[S.player] = st.dailyStreak; } cc.fam = ccFam().concat([{name: S.player, n: nW, found}]); }
    try{ localStorage.setItem(ccLocal('day'), G.day || dayKey()); }catch(e){}
    extraLine = found ? '🔥 ' + Math.max(1, ccRun()) + (ccRun() <= 1 ? ' day' : ' days') + ' in a row · 🤫 keep it secret!' : '🌙 A new Daily Secret comes tomorrow'; }
  if(speed){ theme = SPEED_THEME + ' · ' + PACK_OF(L.pack).name; if(found){ st.speed = nW; const b = speedBest(); newBest = !b || nW < b;
      if(newBest){ S.cc = S.cc || {}; S.cc.bests = Object.assign({}, S.cc.bests, {[S.player]: nW}); try{ localStorage.setItem(ccLocal('best'), String(nW)); }catch(e){} } }
    extraLine = found ? (newBest ? '🏆 NEW BEST!' : '🏆 Your best: ' + speedBest() + ' words') : '⚡ ⭐⭐⭐ in 8 words · ⭐⭐ in 15'; }
  const hide = G.mode === 'hide' && G.hide, hunter = hide ? hide.hunter : S.player;
  if(hide){ theme = HIDE_THEME + ' · by ' + hide.hider; extraLine = '⏱ ' + secs + ' s · 📱 pass the phone back to ' + hide.hider;
    try{ google.script.run.withFailureHandler(() => {}).saveFeats(hide.hider, GAME_ID, {hid: 1, hidFound: found ? 1 : 0}); }catch(e){} }
  if(newBest){ G.sniff.dig = 1.4; setTimeout(() => say('🐶 Woof! New best — ' + nW + ' words!', 'big'), 150); }
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  if(!hide || hunter) saveWin(G.lvl, {timeSec: secs, stars, score, theme, cleared: found, stats: st}, 0, hunter);   // 🕵️ the hunter's board (Everyone = no board)
  const hasNext = found && !daily && !hide && G.lvl < LEVELS.length - 1, info = R.info || {};
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: found, icon: found ? '🏆' : GAME_ICON,
      title: hide ? (found ? '🕵️ ' + (hunter || 'The family') + ' found it!' : R.gaveUp ? hide.hider + '\'s secret was…' : 'Out of guesses!') : found ? 'You found the secret!' : (R.gaveUp ? 'The secret was…' : 'Out of guesses!'),
      sub: (hide ? '🕵️ ' + hide.hider + '\'s secret: ' : daily ? '🌟 ' : speed ? '⚡ ' : '🌡️ ') + (info.pic ? info.pic + ' ' : '') + R.secret.toUpperCase() + (found ? ' · found in ' + R.guesses.length + ' words' : '') + (extraLine ? ' · ' + extraLine : ''), stars: found ? stars : null,
      steps: GAME_STEPS, misses: R.hintsUsed, first: firstClear,
      score, stats: [['🔤', R.guesses.length + (R.guesses.length === 1 ? ' word' : ' words')], ['💡', R.hintsUsed + (R.hintsUsed === 1 ? ' hint' : ' hints')]].concat(R.clues ? [['🦴', R.clues + (R.clues === 1 ? ' clue' : ' clues')]] : []).concat(R.peeks ? [['🖼️', R.peeks + (R.peeks === 1 ? ' peek' : ' peeks')]] : []).concat([['⏱', secs + ' s']]),
      save: hide && !hunter ? '👨‍👩‍👧 A family hunt — great teamwork!' : 'Saving your score…', buddy: {name: hunter || S.player, av: myAvatar(hunter || S.player)}, extra: [{text: '📖 Word book', fn: () => openBook(thisGame), id: 'cc-book'}],
      levels: () => backToMenu(), again: daily ? null : () => startGame(G.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: G.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next level ▶'});
    addFamily(R, found);
  }, 200);
}
// 📖 cc-r1 the word-family map (the secret + its 8 closest words, nearer = closer meaning, ✔ = you guessed it) + the 📖 word journal (after a find)
function familyLayout(fam){
  const n = fam.length, lr = fam.map(x => Math.log(x.rank)), lo = Math.min(...lr), hi = Math.max(...lr) + 1e-6;
  return fam.map((x, i) => { const a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n, k = 0.55 + 0.45 * (lr[i] - lo) / (hi - lo);
    return {x: 160 + Math.cos(a) * 128 * k, y: 85 + Math.sin(a) * 66 * k}; });
}
function addFamily(R, found){
  const card = $('result-card'), row = card && card.querySelector('.gf-r-btns'); if(!row || card.querySelector('.cc-fam')) return;
  const fam = CCE.family(R, 8), pos = familyLayout(fam), info = R.info || {}, el = document.createElement('div');
  el.className = 'cc-fam'; el.id = 'cc-fam';
  el.setAttribute('aria-label', 'Word family of ' + R.secret + ': ' + fam.map(x => x.word).join(', '));
  el.innerHTML = '<h3>🗺️ Its word family</h3><div class="map"><svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">' +
    pos.map((p, i) => '<line x1="160" y1="85" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" style="animation-delay:' + (0.1 + i * 0.07).toFixed(2) + 's"/>').join('') + '</svg>' +
    '<span class="b mid" data-word="' + UI.esc(R.secret) + '" style="left:50%;top:50%">' + (info.pic ? '<span class="pic">' + info.pic + '</span>' : '') + UI.esc(R.secret) + '</span>' +
    fam.map((x, i) => '<span class="b' + (x.guessed ? ' got' : '') + '" data-word="' + UI.esc(x.word) + '" style="left:' + (pos[i].x / 3.2).toFixed(1) + '%;top:' + (pos[i].y / 1.7).toFixed(1) + '%;animation-delay:' + (0.25 + i * 0.07).toFixed(2) + 's">' + UI.esc(x.word) + '</span>').join('') + '</div>' +
    '<div class="mean" id="cc-mean"' + (secretMean(info, R.secret) ? '' : ' hidden') + '>📖 <b>' + UI.esc(R.secret) + '</b> — <span>' + UI.esc(secretMean(info, R.secret)) + '</span></div>' + '<div class="mean tap">👆 Tap a word to see what it means</div>' +
    (found ? '<div class="jr" id="cc-journal">📖 Adding it to your word journal…</div>' : '<div class="mean">🔎 Next time, try words like these!</div>');
  row.parentNode.insertBefore(el, row); el.addEventListener('click', familyTap);   // 📖 cc-r2c tap a word = its meaning card
  try{ WordPool.prefetch([R.secret].concat(fam.map(x => x.word))).then(() => { const m = secretMean(info, R.secret), d = $('cc-mean'); if(d && m){ d.lastElementChild.textContent = m; d.hidden = false; } }, () => {}); }catch(e){}
  fitFamily(el);
  if(found) saveJournal(R.secret, info);
}
function fitFamily(el){   // a long word near the edge: nudge it back inside the map (never clipped)
  const map = el.querySelector('.map'), mr = map.getBoundingClientRect(); if(!mr.width) return;
  el.querySelectorAll('.b:not(.mid)').forEach(b => { const half = b.offsetWidth / 2 + 2, cx = parseFloat(b.style.left) / 100 * mr.width;
    const nx = Math.max(half, Math.min(mr.width - half, cx)); if(Math.abs(nx - cx) > 0.5) b.style.left = (nx / mr.width * 100).toFixed(1) + '%'; });
}
function saveJournal(word, info){   // 📚 cc-r2c: the shared journal (Settings Words_<Name>, Collection cards) — kid meaning from the 📚 Word Pool + which game
  const note = t => { const n = $('cc-journal'); if(n) n.textContent = t; }, name = S.player;
  try{ WordPool.journal(name, [{w: word, e: info.pic || ''}], GAME_ID).then(r => note(r ? '📖 Added to your word journal' + (r.count ? ' (' + r.count + (r.count === 1 ? ' word)' : ' words)') : '') + ' ✔' : '📖 Could not reach the word journal — it is fine, play on!')); }
  catch(e){ note('📖 Word journal: not saved'); }
}
/* ================= 📖 MEANINGS (cc-r2c → the shared 📚 WordPool kit) =================
   Tap a guess in the list → its 📖 meaning card (‹ › through the words in the list, in the order shown) · tap a word on the result's 🗺️ word-family map
   → the same card for the secret + its family · 📖 Word book on the result = 🔑 the secret · 🌡️ your warmest words · 🗺️ its family. Play pauses while
   a card is open. The secret's letter file is NOT fetched during a hunt (a network peek must not give away its first letter) — only guesses are. */
function ccPic(w){ const x = CCE.data.bySecret.get(String(w || '').toLowerCase()); return (x && x.pic) || ''; }
// onOpen also clears a top UI.banner — the banner lane sits above the card (📨 Word Pool chat)
function dictOpts(from){ return {game: GAME_ID, from, pic: ccPic,
  onOpen: () => { if(G && !G.R.over) setPaused(true, 'dict'); try{ $('cc-in').blur(); document.querySelectorAll('#ui-lane .ui-ban').forEach(b => b.remove()); }catch(e){} }, onClose: () => { if(G) setPaused(false, 'dict'); }}; }
function openDict(list, at, from){ WordPool.card(list, at, dictOpts(from)); }
$('cc-list').addEventListener('click', e => { const row = e.target.closest('.cc-row'); if(!row || !G || WordPool.isOpen()) return;
  const words = [...$('cc-list').querySelectorAll('.cc-row')].map(x => x.dataset.word); UISound.play('tap'); openDict(words, words.indexOf(row.dataset.word), 'list'); });
function familyTap(e){ const b = e.target.closest('.cc-fam .b'); if(!b || !G) return; const R = G.R, fam = CCE.family(R, 8).map(x => x.word), list = [R.secret].concat(fam);
  UISound.play('tap'); openDict(list, b.classList.contains('mid') ? 0 : list.indexOf(b.dataset.word), 'family'); }
function openBook(game){
  const g = game || G; if(!g) return; const R = g.R, fam = CCE.family(R, 8).map(x => x.word);
  const warm = R.guesses.filter(x => isFinite(x.rank) && x.word !== R.secret).sort((a, b) => a.rank - b.rank).slice(0, 10).map(x => x.word);
  WordPool.book([{title: '🔑 THE SECRET', words: [R.secret]}, {title: '🌡️ YOUR WARMEST WORDS', words: warm}, {title: '🗺️ ITS WORD FAMILY', words: fam, bonus: true}],
    Object.assign(dictOpts('book'), {onOpen: null, onClose: null, title: 'Words from this hunt'}));
}
function dictTip(){ if(!G || G.R.guesses.length !== 2) return; const k = 'sp_closecret_dicttip:' + S.player; try{ if(localStorage.getItem(k)) return; localStorage.setItem(k, '1'); }catch(e){}
  setTimeout(() => { if(G && !G.R.over && !G.R.found) say('📖 Tap a word to see what it means!', 'small'); }, 1300); }   // 🌱 once a player
const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveWin(lvlIdx, extra, tries, who){
  tries = tries || 0; const name = who || S.player;
  const p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: [], best: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best; S.progress[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending();
      const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = saveText(res); }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(lvlIdx, extra, tries + 1, name), 1200); return; }
      writePending(readPending().concat([{name, lvl: lvlIdx, extra}]));
      const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = '⚠️ Could not save yet — it will be sent again next time.'; }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).saveLevelResult(GAME_ID, name, lvlIdx, extra);
}
function saveText(res){
  let h = res.newBadge ? '🏅 New badge: ' + UI.esc(res.newBadge) : res.newHighScore && !res.firstTime ? '🎉 New high score!' : res.best && res.best.score ? 'Your best: 🏆 ' + Number(res.best.score).toLocaleString() : '✅ Score saved';
  const fe = res.feats; if(fe){ (fe.newTitles || []).forEach(t => { h += '<br>🏷️ New title: ' + t.icon + ' ' + UI.esc(t.name); }); (fe.newBadges || []).forEach(b => { h += '<br>' + b.medal + ' ' + b.icon + ' ' + UI.esc(b.name) + ' · ' + b.tierName; }); }
  return h;
}
function hideResult(){ $('result').classList.add('hidden'); }
function sessionQuery(){ let q = ''; if(S.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(S.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goGameroom(){ UI.back(WEBAPP_URL + '?page=gameroom' + sessionQuery(), 'rooms'); }

/* ================= ⑧ BOOT ================= */
function boot(){
  UI.loading(GAME_ID);
  google.script.run.withSuccessHandler(d => {
      UI.loaded();
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.cc = d.cc || null;   // 🌟 ⚡ cc-r5
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: pauseGame});
      flushPending();
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
