
/* ================= ① CONFIG ================= */
const GAME_ID = 'crackaword';
const GAME_NAME = 'Crackaword';
const GAME_ICON = '🔐';
const GAME_VERSION = '0.1';
const GAME_GOAL = 'Find the secret word and open the vault!';
const GAME_STEPS = ['learn', 'rules', 'plan'];
const MOOD_FAMILY = 'detective';
/* 🎵 cw-r4 Vault suspense (plan §10): a soft low hum + a sparse glass melody while you think · from the last tries (tension ≥ .75) the dial clicks tick in
   + a soft lub-dub heartbeat (kick on 0 + 3) + a low pedal · the door opening = mood.lift() = a bright horn fanfare. Built on the 🔍 detective family as a
   recipe object, so UiKitMusic stays untouched; when ✨ adds GAME_MOODS.crackaword, that row wins (startMood). */
const CW_MOOD = {fam: 'detective', id: 'crackaword', name: 'Vault suspense', icon: '🔐', key: 'C', scale: 'minor', bpm: 72, lead: 'glass', leadOct: 4, leadGain: .75, leadLen: 2.8,
  density: .26, leadRange: 6, bassHits: [0, 8], bassAlways: true, bassGain: .7, sparkle: .3, spark: 'musicbox', percFrom: .75, tick: true, kick: [0, 3], kickGain: .4,
  pedal: 4, speedUp: .05, liftInst: 'horn', filtMax: 5200, hushLead: .03};
window.cwMoodRecipe = () => Object.assign({}, CW_MOOD);
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Crackaword ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Find the secret word and open the vault! Every guess turns the dial.',
  'Type a word (or tap the vault keys) and press ⏎. Each tile turns 🟩 right spot · 🟨 in the word, other spot · ⬛ not in the word.',
  'Start with a word that has lots of different letters. Keep the 🟩 letters where they are, move the 🟨 ones, skip the ⬛ ones.'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: '', lsk: {}, cw: {}};   // cw-r1: lsk = extra letter looks owned · cw = Crackaword_<Name> rows {skin, done, won}
let G = null, rafId = 0, lockHandle = null;
['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + SIZES + MODES ================= */
// 6 levels: tries, help and how well-known the secret word is (🏭 WordMaker bands: 1 = known by age ~4 … 5 = harder).
// 🌱 Basic = guided first vault (the row glows, 👆 on the keys, one-line goal), the 🖼️ picture shows at the start, 2 peeks.
const LEVELS = [
  {name: 'Basic', emoji: '🌱', tries: 8, pic: 'start', peeks: 2, size: 3, guided: true, always: true, blurb: 'Picture clue · Keyko always helps'},   // 🌱 cw-r1: always winnable (CWE.keyko)
  {name: 'Junior', emoji: '🐣', tries: 7, pic: 'after3', peeks: 1, size: 4, blurb: 'Picture after 3 tries · 7 tries'},
  {name: 'Intermediate', emoji: '🔦', tries: 6, pic: '', peeks: 1, size: 5, blurb: 'Everyday words · 1 peek'},
  {name: 'Hard', emoji: '⚡', tries: 6, pic: '', peeks: 0, size: 5, hard: true, blurb: 'Hard rule on · no picture'},
  {name: 'Extreme', emoji: '🌋', tries: 5, pic: '', peeks: 0, size: 6, hard: true, blurb: 'Hard words · 5 tries'},
  {name: 'Hardcore', emoji: '💀', tries: 5, pic: '', peeks: 0, size: 7, hard: true, timer: 60, hardcore: true, mult: 3, blurb: 'Hardest words · 60 s a guess · points ×3'}
];
// 🗺️ the "map" of this game = the word length, picked apart from the level (P3e rule): 🎚️ Level size first, then 3 · 4 · 5 · 6 · 7
const SIZES = [{k: 'lvl', icon: '🎚️', name: 'Level size', sub: 'The level picks'}, {k: '3', n: 3, name: '3 letters', sub: '×0.6 points'}, {k: '4', n: 4, name: '4 letters', sub: '×0.8 points'},
  {k: '5', n: 5, name: '5 letters', sub: 'Classic · ×1'}, {k: '6', n: 6, name: '6 letters', sub: '×1.25 points'}, {k: '7', n: 7, name: '7 letters', sub: '×1.5 points'}];
const MODE_GROUPS = [{k: 'classic', icon: '🔐', en: 'Classic', th: 'คลาสสิก', c: '#2F3A5C'}, {k: 'chase', icon: '🏦', en: 'Chase', th: 'ไล่จับ', c: '#7A3B1E'}, {k: 'speed', icon: '⚡', en: 'Challenge', th: 'ท้าทาย', c: '#A2400E'}, {k: 'daily', icon: '🌟', en: 'Daily', th: 'ประจำวัน', c: '#8A6A10'}, {k: 'family', icon: '👥', en: 'Family', th: 'ครอบครัว', c: '#2E6B5A'}];
const MODES = [
  {k: 'classic', g: 'classic', icon: '🔐', name: 'Classic Crack', type: 'A word puzzle', sub: '5 letters · 6 tries · real rules'},
  {k: 'any', g: 'classic', icon: '📏', name: 'Any Size', type: 'A word puzzle', sub: '3 to 7 letters · tries by level'},
  {k: 'double', g: 'speed', icon: '🗝️', name: 'Double Vault', type: 'A word puzzle', sub: '2 words · 1 keypad · ⚡ Hard+'},   // 🗝️ cw-r3b (Crackaword_more)
  // 🏦 cw-r3a door chase (Crackaword_chase part): Lockjaw the thief runs from vault to vault
  {k: 'corner', g: 'chase', icon: '🏦', name: 'Corner Bank', type: 'A word chase', sub: '3 doors · catch Lockjaw'},
  {k: 'grand', g: 'chase', icon: '🏛️', name: 'Grand Vault', type: 'A word chase', sub: '5 doors · harder each 2'},
  {k: 'endless', g: 'chase', icon: '♾️', name: 'Endless Chase', type: 'A word chase', sub: 'Until a door beats you'},
  {k: 'rush', g: 'speed', icon: '⚡', name: 'Vault Rush', type: 'A speed puzzle', sub: 'Most vaults in 3 min'},   // ⚡ cw-r3b (Crackaword_chase engine)
  // 🌟 cw-r3a Daily Vault: one 6–7 letter word a day, the same for everyone (Crackaword_daily) + a 🟩🟨⬛ grid to share
  {k: 'daily', g: 'daily', icon: '🌟', name: 'Daily Vault', type: 'A daily puzzle', sub: 'One word a day · share the grid'},
  // 👥 cw-r3b Set a Code (Crackaword_more): Player 1 types a hidden real word, Player 2 cracks it — one device
  {k: 'setcode', g: 'family', icon: '👥', name: 'Set a Code', type: 'A family puzzle', sub: 'Hide a word · pass · crack it'},
  // 📱 cw-link1 Secret Swap (WordSwap + Crackaword_link): 2 to 4 own phones, everyone writes a word, the words are shuffled, first door open wins, 3 rounds
  {k: 'swap', g: 'family', icon: '📱', name: 'Secret Swap', type: 'A family race', sub: '2 to 4 phones · write, swap, race'}
];
window.MODE_TYPE = {classic: 'A word puzzle', any: 'A word puzzle', double: 'A word puzzle', corner: 'A word chase', grand: 'A word chase', endless: 'A word chase', rush: 'A speed puzzle', daily: 'A daily puzzle', setcode: 'A family puzzle', swap: 'A family race'};
const CHASE = {corner: 1, grand: 1, endless: 1, rush: 1}, isChase = m => !!CHASE[m], MORE = {double: 1, setcode: 1};
const DBL_MIN = 3;   // 🗝️ Double Vault opens at ⚡ Hard
const PART_OF = mode => isChase(mode) ? 'Crackaword_chase' : MORE[mode] ? 'Crackaword_more' : mode === 'daily' ? 'Crackaword_daily' : null;   // the word parts (one per length) load in ③
const DAILY_LEN = {min: 6, max: 7};   // 🌟 Aowu ⭐ 2026-12-04: the Daily Vault is 6–7 letters
function today(){ if(window.CW_TODAY) return window.CW_TODAY; const d = new Date(), z = n => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
function levelFor(i, mode, sizeKey){
  const L = Object.assign({}, LEVELS[i]);
  if(mode === 'classic'){ L.len = 5; L.tries = L.hardcore ? 5 : 6; }
  else if(mode === 'daily'){ const w = window.CW_DAILY ? CWE.daily(today(), CW_DAILY, DAILY_LEN) : ''; L.len = w ? w.length : 6; L.word = w; }   // 🌟 the day's word sets the length
  else { L.len = sizeKey === 'lvl' || !sizeKey ? L.size : Number(sizeKey); }
  if(mode === 'double') L.tries += 1;   // 🗝️ two words → one more try
  L.theme = L.len + ' letters'; return L;
}

/* ================= ③ DATA — the word parts (GameParts: site → backup copy; inline in the 📲 offline app + tests) ================= */
function needPart(name){ return new Promise(res => {
  if(typeof GameParts === 'undefined' || !GameParts.need) return res(name === 'Crackaword_daily' ? !!window.CW_DAILY : !!(window.CW_DATA && CW_DATA[name.slice(-1)]));
  GameParts.need(name, ok => res(!!ok)); }); }
function lenReady(n){ if(CWE.ready(n)) return Promise.resolve(true); return needPart('Crackaword_w' + n).then(ok => ok && !!(window.CW_DATA && CW_DATA[n]) && CWE.init(n, CW_DATA[n])); }
// 💾 cw-r1: the words met + the tile look follow the PLAYER (Settings Crackaword_<Name> = {skin, done, won} via saveCrackaword) — the device keeps
// only the words not sent yet; every finished vault's word also goes into the shared 📖 word journal (📚 WordPool.journal → Words_<Name>, game 'crackaword')
const doneKey = () => 'cw_done:' + (S.player || '');
function devDone(){ try{ return JSON.parse(localStorage.getItem(doneKey()) || '[]') || []; }catch(e){ return []; } }
function cwRow(name){ name = name || S.player; return S.cw[name] || (S.cw[name] = {}); }
function doneSet(){ return new Set((cwRow().done || []).concat(devDone())); }
function markDone(w, won, info){
  const name = S.player, row = cwRow(name), dev = devDone().filter(x => x !== w).concat([w]);
  row.done = (row.done || []).filter(x => x !== w).concat([w]); if(won) row.won = (row.won || []).filter(x => x !== w).concat([w]);
  try{ localStorage.setItem(doneKey(), JSON.stringify(dev.slice(-900))); }catch(e){}
  sendCw(name, {done: dev.slice(-400), won: won ? [w] : []}); bookCount();
  if(typeof WordPool !== 'undefined') WordPool.journal(name, [{w, e: (info && info.p) || ''}], GAME_ID);
}
function sendCw(name, d){
  if(!(window.google && google.script && google.script.run)) return;
  google.script.run.withSuccessHandler(res => { window.CW_SAVED = res; const sent = new Set(d.done || []); if(!sent.size) return;
      const k = 'cw_done:' + name; try{ const left = (JSON.parse(localStorage.getItem(k) || '[]') || []).filter(x => !sent.has(x)); if(left.length) localStorage.setItem(k, JSON.stringify(left)); else localStorage.removeItem(k); }catch(e){} })
    .withFailureHandler(() => {}).saveCrackaword(name, d);
}
function readRows(){ S.players.forEach(p => { let d = {}; try{ d = JSON.parse(S.settings['Crackaword_' + p.Name] || '{}') || {}; }catch(e){ d = {}; } S.cw[p.Name] = d && typeof d === 'object' ? d : {}; }); }
// 🔤 cw-r1 tile look: 'wordle' = Crackaword's own colour tiles · else a LetterSkins key (🔐 'vault' = default). Player-based (server row) + a device copy.
const HAS_LSK = typeof LetterSkins !== 'undefined';
function skinOwned(){ return (S.lsk || {})[S.player] || 0; }
function skinOk(k){ return k === 'wordle' || (HAS_LSK && !!k && !!LetterSkins.SKINS[k] && LetterSkins.canUse(k, skinOwned())); }
function loadSkin(){ const r = cwRow().skin, dev = ls.get('skin'); PICK.skin = skinOk(r) ? r : skinOk(dev) ? dev : (HAS_LSK ? 'vault' : 'wordle'); }
function setSkin(k){ if(!skinOk(k)) return; PICK.skin = k; ls.set('skin', k); cwRow().skin = k; sendCw(S.player, {skin: k}); window.CW_LOG && CW_LOG.push({ev: 'skin', k}); }
const SK = () => HAS_LSK && PICK.skin !== 'wordle';
const SKU = new Map();   // one short blob: URL per skin + letter (a data: URL in every tile would re-parse ~10 KB a tile on every key press)
function skUrl(ch){ const k = PICK.skin + ':' + ch; let u = SKU.get(k); if(u) return u; const d = LetterSkins.url(PICK.skin, ch, 96, {upper: true, flat: true});
  try{ const b = atob(d.split(',')[1]), a = new Uint8Array(b.length); for(let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); u = URL.createObjectURL(new Blob([a], {type: 'image/png'})); }catch(e){ u = d; }
  SKU.set(k, u); return u; }
const streakKey = () => 'cw_streak:' + (S.player || '');
function streakGet(){ try{ return Number(localStorage.getItem(streakKey())) || 0; }catch(e){ return 0; } }
function streakSet(n){ try{ localStorage.setItem(streakKey(), String(n)); }catch(e){} }

/* ================= ④ SETUP PAGE — cover first, then ONE page ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'classic', size: 'lvl', lvl: 0, shapes: 'on', pic: 'auto', skin: 'vault'};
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
  PICK.mode = MODES.some(m => m.k === ls.get('mode') && m.k !== 'swap') ? ls.get('mode') : 'classic'; PICK.size = SIZES.some(m => m.k === ls.get('size')) ? ls.get('size') : 'lvl';
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0;
  PICK.shapes = ls.get('shapes') === 'off' ? 'off' : 'on'; PICK.pic = ls.get('pic') === 'off' ? 'off' : 'auto';
  if(MODE_LINK && MODE_LINK !== 'swap' && MODES.some(m => m.k === MODE_LINK)) PICK.mode = MODE_LINK;
  loadSkin(); $('who-name').textContent = name; bookCount(); renderSetup(); showScreen('menu');
  lenReady(levelFor(PICK.lvl, PICK.mode, PICK.size).len);   // the word part starts loading while the kid picks
  if(MODE_LINK && MODE_LINK !== 'swap') startSetup(); else openCover(); cwDoor();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 4}, own: C => cwOwn(C), steps: GAME_STEPS, acts: [GAME_ID + '.dial', GAME_ID + '.wheel', GAME_ID + '.peek'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: line => { if(line && line.length > 1 && PICK.mode !== 'setcode'){ PICK.mode = 'setcode'; renderSetup(); }   /* 👥 two or more on this device = Set a Code is picked */ Cover.hide(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
/* 📱 cw-link1: Secret Swap, everyone on their own phone. The code lives in two parts, loaded the first time a room is used
   (📱 Own devices on the cover, the 📱 Secret Swap mode card, or a ?link=<room> QR). Here only the door to it. */
function cwNeed(go){
  if(!(window.Link && Link.cover)){ UI.toast('📡 Own devices need the internet'); return; }
  if(window.CWL) return go();
  UI.loading(GAME_ID, '📡 Getting the room ready…');
  GameParts.need('WordSwap').then(ok => ok && GameParts.need('Crackaword_link')).then(ok => { UI.loaded(); if(ok && window.CWL) return go(); UISound.play('error'); UI.toast('📡 The room did not load. Check the internet, then tap 📱 Own devices again', 'err'); });
}
function cwOwn(C){ cwNeed(() => { CWL.wire(); Link.cover(C, CWL.room.ROOM); }); }
function cwRoom(){ openCover(); if(!Cover) return; Cover.setMode('own'); cwOwn(Cover); }
let doorDone = false;
function cwDoor(){ if(doorDone) return; doorDone = true; if(MODE_LINK === 'swap') return cwRoom(); if(!window.Station) return;
  Station.params().then(p => { const c = String(p.link || '').replace(/[^0-9]/g, '').slice(0, 4); if(c.length === 4) cwNeed(() => { CWL.wire(); if(Cover.mode !== 'own') Cover.setMode('own');   /* else LinkKit reads "same device" and closes the room again */ Link.cover(Cover, CWL.room.ROOM); Link.cover.join(c); }); }); }
function renderSetup(){
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: k => { if(k === 'swap'){ cwRoom(); return false; } PICK.mode = k; ls.set('mode', k); if(k === 'double' && PICK.lvl < DBL_MIN && canPlay(DBL_MIN)){ PICK.lvl = DBL_MIN; ls.set('lvl', DBL_MIN); } renderSetup(); return false; }});
  const mb = $('map-list'), daily = PICK.mode === 'daily', classic = PICK.mode === 'classic' || daily; mb.innerHTML = '';   // 🌟 daily: the day's word sets the length (no map pick)
  $('map-note').classList.toggle('hidden', !classic); $('map-note').textContent = daily ? '🌟 The Daily Vault is one 6–7 letter word a day — the same word for everyone.' : '🔐 Classic Crack is always 5 letters + 6 tries — pick 📏 Any Size for 3 to 7 letters.';
  if(daily) needPart('Crackaword_daily').then(() => { if(PICK.mode === 'daily') markPicks(); });
  SIZES.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map'; b.dataset.k = m.k; b.setAttribute('data-sound', 'pop'); b.disabled = classic && (daily || m.k !== '5');
    const tiles = m.n ? '<div class="tiles">' + '<i></i>'.repeat(m.n) + '</div>' : '<div class="big">' + m.icon + '</div>';
    b.innerHTML = tiles + '<div class="nm">' + m.name + '</div><div class="sub">' + (m.k === 'lvl' ? LEVELS[PICK.lvl].emoji + ' ' + LEVELS[PICK.lvl].size + ' letters' : m.sub) + '</div>';
    if(classic && (daily || m.k !== '5')){ b.style.opacity = '.45'; b.style.cursor = 'default'; }
    b.onclick = () => { if(classic) return; PICK.size = m.k; ls.set('size', m.k); markPicks(); lenReady(levelFor(PICK.lvl, PICK.mode, PICK.size).len); }; mb.appendChild(b); });
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const dl = PICK.mode === 'double' && i < DBL_MIN, open = canPlay(i) && !dl, done = (pr.unlocked || 0) > i, b = document.createElement('button'), Lx = levelFor(i, PICK.mode, PICK.size);
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">🔐 ' + Lx.tries + ' tries</div><div class="sub">' + (dl ? '🗝️ Double opens at ⚡ Hard' : L.hardcore && !open ? 'Beat Extreme to open 💀' : L.blurb) + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(dl ? '🗝️ Double Vault is for ⚡ Hard and up — pick Hard, Extreme or Hardcore' : i === 5 ? 'Beat Extreme to open 💀 Hardcore!' : 'Crack a vault on the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); lenReady(levelFor(i, PICK.mode, PICK.size).len); };
    lb.appendChild(b); });
  const ob = $('opt-list'); ob.innerHTML = '';
  const sb = document.createElement('button'); sb.className = 'sp-btn sp-secondary chip'; sb.id = 'opt-shapes'; sb.setAttribute('data-sound', 'pop');
  sb.onclick = () => { PICK.shapes = PICK.shapes === 'on' ? 'off' : 'on'; ls.set('shapes', PICK.shapes); markPicks(); }; ob.appendChild(sb);
  const pb = document.createElement('button'); pb.className = 'sp-btn sp-secondary chip'; pb.id = 'opt-pic'; pb.setAttribute('data-sound', 'pop');
  pb.onclick = () => { PICK.pic = PICK.pic === 'auto' ? 'off' : 'auto'; ls.set('pic', PICK.pic); markPicks(); }; ob.appendChild(pb);
  if(HAS_LSK){   // 🔤 cw-r1 tile look: 🟩 Colour tiles · 🔐 Brass vault · 💎 Gems first, then every shared letter look (extras unlock in 🎨 Letter looks)
    const sub = document.createElement('div'); sub.className = 'opt-sub'; sub.textContent = '🔤 Tile look — the 🟩 🟨 ⬛ frame + ✔ ● ✖ always tell you the clue'; ob.appendChild(sub);
    const row = document.createElement('div'); row.className = 'opts lsk-row'; row.id = 'skin-list'; row.style.width = '100%'; ob.appendChild(row);
    LetterSkins.chips(row, PICK.skin, k => setSkin(k), {noAuto: true, noCraft: true, owned: skinOwned(), lockText: '🔒 Win it in 🔤 GeoRead / Lettercraft (🎨 Letter looks)'});
    const w = document.createElement('button'); w.className = 'chip lsk-chip cw-lsk-wordle' + (PICK.skin === 'wordle' ? ' on' : ''); w.dataset.skin = 'wordle'; w.setAttribute('data-sound', 'pop');
    w.innerHTML = '<span class="cw-mini"><i style="background:#3BB273"></i><i style="background:#F2C230"></i><i style="background:#59607A"></i></span><span>Colour tiles</span>';
    w.onclick = () => { row.querySelectorAll('.lsk-chip').forEach(x => x.classList.toggle('on', x === w)); setSkin('wordle'); };
    row.prepend(w); ['gem', 'vault'].forEach(k => { const c = row.querySelector('[data-skin="' + k + '"]'); if(c) w.after(c); }); }
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, PICK.mode === 'daily' ? false : PICK.mode === 'classic' ? b.dataset.k === '5' : b.dataset.k === PICK.size));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  const sb = $('opt-shapes'); if(sb) sb.textContent = '✔ ● ✖ Shapes: ' + (PICK.shapes === 'on' ? 'On' : 'Off');
  const pb = $('opt-pic'); if(pb) pb.textContent = '🖼️ Picture clue: ' + (PICK.pic === 'auto' ? 'By level' : 'Off');
  const L = levelFor(PICK.lvl, PICK.mode, PICK.size), M = MODES.find(m => m.k === PICK.mode);
  $('btn-start').textContent = PICK.mode === 'rush' ? '▶ Start the rush · ⚡ Vault Rush · 3 min · ' + L.len + ' letters · ' + L.emoji + ' ' + L.name
    : PICK.mode === 'double' ? '▶ Open both vaults · 🗝️ Double Vault · ' + L.len + ' letters · ' + L.tries + ' tries · ' + L.emoji + ' ' + L.name
    : PICK.mode === 'setcode' ? '▶ Set a code · 👥 ' + L.len + ' letters · ' + L.emoji + ' ' + L.name
    : isChase(PICK.mode) ? '▶ Start the chase · ' + M.icon + ' ' + M.name + ' · ' + (PICK.mode === 'endless' ? '♾️ doors' : (PICK.mode === 'grand' ? 5 : 3) + ' doors') + ' · ' + L.len + ' letters · ' + L.emoji + ' ' + L.name
    : PICK.mode === 'daily' ? '▶ Open today\'s vault · ' + M.icon + ' ' + M.name + ' · ' + (L.word ? L.len : '6–7') + ' letters · ' + L.emoji + ' ' + L.name
    : '▶ Open the vault · ' + M.icon + ' ' + M.name + ' · ' + L.len + ' letters · ' + L.emoji + ' ' + L.name;
}
function startSetup(){ if(PICK.mode === 'double' && PICK.lvl < DBL_MIN){ UISound.play('error'); UI.toast('🗝️ Double Vault is for ⚡ Hard and up — pick Hard, Extreme or Hardcore'); return; }
  if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } startGame(PICK.lvl); }

/* ================= ⑤ PLAY SCREEN — the shared bar, the vault canvas, the tile board, the vault keypad ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.R.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => layout()});
const cv = $('cv'), g = cv.getContext('2d');
const V = {w: 0, h: 0, dpr: 1};
const SHAPE = {g: '✔', y: '●', b: '✖'};
function layout(){
  const wrap = $('cw-wrap'), pr = $('scr-play').getBoundingClientRect(), wide = pr.width > pr.height * 1.15;
  wrap.classList.toggle('wide', wide);
  const keyH = Math.max(30, Math.min(52, Math.floor(pr.height * (wide ? 0.1 : 0.058))));
  document.documentElement.style.setProperty('--cw-key', keyH + 'px');
  if(G){ const bd = $('cw-board'), br = bd.getBoundingClientRect(), n = G.dbl ? G.R.len * 2 + 0.6 : G.R.len, rows = G.R.tries, gap = Math.max(3, Math.min(6, Math.round(br.width / 90)));
    const t = Math.floor(Math.min((br.width - (n - 1) * gap - 4) / n, (br.height - (rows - 1) * gap - 4) / rows, 66));
    document.documentElement.style.setProperty('--cw-tile', Math.max(18, t) + 'px'); document.documentElement.style.setProperty('--cw-gap', gap + 'px'); }
  const r = $('stage').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  V.w = Math.max(1, Math.round(r.width)); V.h = Math.max(1, Math.round(r.height)); V.dpr = dpr; cv.width = Math.round(V.w * dpr); cv.height = Math.round(V.h * dpr);
}
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
// ⌨️ the vault keypad (every screen — it IS the control; a computer can type too)
const PAD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', '⏎ZXCVBNM⌫'];
(function buildPad(){
  const pad = $('cw-pad'); pad.innerHTML = '';
  PAD_ROWS.forEach(row => { const r = document.createElement('div'); r.className = 'row';
    [...row].forEach(ch => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cw-key' + (ch === '⌫' || ch === '⏎' ? ' wide' : ''); b.textContent = ch;
      b.setAttribute('data-sound', 'none'); b.dataset.k = ch; b.setAttribute('aria-label', ch === '⌫' ? 'Delete' : ch === '⏎' ? 'Enter' : ch);
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('pz-down'); padKey(ch); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, () => b.classList.remove('pz-down')));
      r.appendChild(b); });
    pad.appendChild(r); });
})();
function padKey(ch){
  if(G && G.code){ if(!G.paused && !G.busy) (G.code.ui ? G.code.ui.key(G, ch) : CWMore.codeKey(G, ch)); return; }   // 👥 Player 1 types the hidden code
  if(!G || G.R.over || G.paused || G.busy) return;
  if(ch === '⏎'){ doGuess(); return; }
  if(ch === '⌫'){ if(G.typed.length){ G.typed = G.typed.slice(0, -1); UISound.play('tap'); renderBoard(); } return; }
  if(G.typed.length >= G.R.len){ UISound.play('error'); return; }
  G.typed += ch; snd('latch', 'tap', {v: .4, rate: 1.2}); renderBoard(true);
}
addEventListener('keydown', e => { if(!G || G.R.over || G.paused || !$('result').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '') || (typeof WordPool !== 'undefined' && WordPool.isOpen())) return;
  if(e.key === 'Enter'){ e.preventDefault(); padKey('⏎'); } else if(e.key === 'Backspace'){ e.preventDefault(); padKey('⌫'); } else if(/^[a-zA-Z]$/.test(e.key)) padKey(e.key.toUpperCase()); });
if(window.ResizeObserver) new ResizeObserver(() => { if(G) layout(); }).observe($('scr-play')); addEventListener('resize', () => { if(G) layout(); });

function showMsg(html){ $('cw-msg').innerHTML = html; }
// 📖 tap a guessed row → what that word means (never a hint: only words already typed)
$('cw-board').addEventListener('click', e => { const row = e.target.closest('.cw-row.done'); if(row && row.dataset.w && G) openDict(row.dataset.w); });
// one tile: m = 'g' | 'y' | 'b' | '' · skin tiles = the LetterSkins picture + the clue frame / glow / badge (CSS .cw-tile.sk.g …)
function tileHtml(ch, m, cls){
  if(!SK()) return '<div class="cw-tile' + (m ? ' ' + m : '') + (cls ? ' ' + cls : '') + '">' + (ch || '') + (m ? '<span class="sh">' + SHAPE[m] + '</span>' : '') + '</div>';
  const c = String(ch || '').trim().toUpperCase(), img = c ? '<img alt="' + c + '" draggable="false" src="' + skUrl(c) + '">' : '';
  return '<div class="cw-tile sk' + (m ? ' ' + m : img ? '' : ' empty') + (cls ? ' ' + cls : '') + '">' + img + (m ? '<span class="sh">' + SHAPE[m] + '</span>' : '') + '</div>';
}
// the board: done rows (coloured once the dial CONTACT lands, a tile every 0.12 s) · the row being typed · empty rows
function renderBoard(popLast){
  if(!G) return; if(G.code) return G.code.ui ? G.code.ui.render(G) : CWMore.codeRender(G); if(G.dbl) return CWMore.render(G); $('cw-board').classList.remove('dbl'); const R = G.R, box = $('cw-board'); let h = '';
  for(let r = 0; r < R.tries; r++){
    const gs = R.guesses[r], now = r === R.guesses.length && !R.over, done = gs && !gs.timeout && (G.shown[r] || 0) >= R.len, cls = 'cw-row' + (now ? ' now' : '') + (now && G.guide ? ' glow' : '') + (done ? ' done' : '');
    h += '<div class="' + cls + '" data-r="' + r + '"' + (done ? ' data-w="' + gs.w + '" title="📖 What does ' + gs.w + ' mean?"' : '') + '>';
    for(let i = 0; i < R.len; i++){
      if(gs){ const shown = G.shown[r] || 0, m = gs.marks[i], ch = gs.w[i] || ''; h += i < shown ? tileHtml(ch, m, (G.newFlip && G.newFlip.r === r && G.newFlip.i === i ? 'flip' : '') + (gs.timeout ? ' timeout' : '')) : tileHtml(ch, '', 'typed'); }
      else if(now){ const ch = G.typed[i] || '', fr = (R.free || []).includes(i), pk = (R.reveals.includes(i) || fr) && !ch;
        h += ch ? tileHtml(ch, '', 'typed') : pk ? tileHtml(SK() ? R.answer[i] : R.answer[i].toLowerCase(), '', 'peek' + (fr ? ' free' : '')) : tileHtml('', '', ''); }
      else h += tileHtml('', '', '');
    }
    h += '</div>';
  }
  box.innerHTML = h; if(!popLast) box.querySelectorAll('.cw-tile.typed').forEach(t => { t.style.animation = 'none'; });
  paintKeys(); tools();
}
function paintKeys(){
  if(!G || (G.code && !G.code.ui)) return; if(G.dbl) return CWMore.keys(G); const k = G.code ? {} : CWE.keys({guesses: (G.old || []).concat(G.R.guesses.filter((x, r) => (G.shown[r] || 0) >= G.R.len)), reveals: G.R.reveals, free: G.R.free, answer: G.R.answer});
  const R = G.R, hint = R.always && !R.over && R.tries - R.guesses.length === 1 ? R.answer[G.typed.length] || '' : '', sk = SK();   // 🌱 last Basic try: the next key glows
  document.querySelectorAll('.cw-key').forEach(b => { const ch = b.dataset.k; if(ch.length !== 1 || !/[A-Z]/.test(ch)) return; const m = k[ch] || '', cls = 'cw-key' + (sk ? ' sk' : '') + (m ? ' ' + m : '') + (ch === hint ? ' hint' : '');
    const html = (sk ? '<img alt="' + ch + '" draggable="false" src="' + skUrl(ch) + '">' : ch) + (m ? '<span class="sh">' + SHAPE[m] + '</span>' : '');
    if(b.className !== cls) b.className = cls; if(b.dataset.h !== html){ b.dataset.h = html; b.innerHTML = html; } });
}
function tools(){
  if(!G) return; if(G.lx) return G.lx.tools(); const R = G.R, L = G.L;
  const picOk = G.picAllowed && !!(R.info && R.info.p), picOpen = picOk && (L.pic === 'start' || (L.pic === 'after3' && R.guesses.length >= 3));
  const pb = $('btn-pic'); pb.disabled = R.over || !picOpen; pb.textContent = !G.picAllowed || !L.pic ? '🖼️ —' : !picOk ? '🖼️ No picture' : picOpen ? (G.pic ? '🖼️ Hide' : '🖼️ Picture') : '🖼️ After 3';
  const left = peeksLeft(), kb = $('btn-peek'); kb.disabled = R.over || left <= 0 || G.busy || !!G.code; kb.textContent = '💡 Peek ' + Math.max(0, left) + '/' + L.peeks;
  $('btn-giveup').disabled = R.over || !!G.code; $('btn-giveup').textContent = G.chase && G.chase.rush ? '⏭️ Skip' : G.chase ? '🏳️ Stop chase' : '🏳️ Give up';
}
// 💡 peeks: the level's peeks — in a 🏦 chase ONE pool for every door (Aowu ⭐ 2026-12-04)
function peeksLeft(){ return G ? G.L.peeks - G.R.reveals.length - (G.chase ? CWChase.peeksUsed(G) : 0) : 0; }

/* ================= ⑥ BEATS + VAULT ART — the avatar at the vault door; every action = beats on the shared timeline ================= */
// dial = every guess (contact = the dial clicks = the row's FIRST tile flips) · wheel = cracked (contact = the bolts slide, the door swings)
// slump = out of tries (contact = the answer card shows) · peek = 💡 (contact = the letter lights gold). The guess is checked at once, APPLIED on contact.
const SCB_HAS = typeof Acting !== 'undefined' && typeof Acting.play === 'function';
const SCB_ACTS = {dial: GAME_ID + '.dial', wheel: GAME_ID + '.wheel', slump: GAME_ID + '.slump', peek: GAME_ID + '.peek'};
window.SCB_LOG = []; window.CW_LOG = [];
/* ================= 💥 COMICS + 📣 CROWD HOOKS (cw-r4, for the 💥 Comics chat ck-cw1 + the 📣 Cheer chat — the game draws no comics itself) =================
   GameComic.listen(fn) → fn('crackaword', e, G) for every moment (e = {k, t, …}):
     start {mode, chase, lvl, len, tries, daily, hard} · row {row, marks 'gyb…', left, gN, yN, found, len} (after the flip — tiles only, never letters) · refused {why} ·
     peek {i} · timeout {left} · open {used, tries, streak, first, reveals, mode, lvl} (wheel contact of the LAST door / the vault) · lost {gaveUp, used, mode} (slump contact) ·
     chase {ev: lock | open | run | slide | miss | time | end, door, of, place, mode} (Crackaword_chase hand-off) · place {place, door} (♾️ new place) ·
     chaseEnd {caught, cleared, opened, of, stars, rush}
   .log() = this game's moments · .hold(true|false) → the result card waits (max 8 s) + a chase door's lock → play step waits (play stays stopped)
   .area() = #stage (the vault canvas box) · .mini() = a free {x, y, w, h} in #stage beside the door (not the door, not the avatar) for #comic-mini-slot
   .mode() = 'crackaword' while a vault is open, else null · .state() = G · ._feed(k, info) = a part file's moment · ._reset()
   Slots: #comics-slot-setup (⚙️ 4. Help) · #comic-strip-slot (result card, GameFrame comic: true) · #comic-mini-slot (in #stage, empty = nothing). */
const GC_LOG = [], GC_LISTEN = [];
function moment(k, info){ const e = Object.assign({k, t: G ? Math.round(G.t * 10) / 10 : 0}, info || {}); GC_LOG.push(e); if(GC_LOG.length > 300) GC_LOG.shift();
  if(!(G && G.mode === 'swap')) GC_LISTEN.forEach(f => { try{ f(GAME_ID, e, G); }catch(err){} }); return e; }
window.GameComic = {
  listen(fn){ GC_LISTEN.push(fn); return () => { const i = GC_LISTEN.indexOf(fn); if(i >= 0) GC_LISTEN.splice(i, 1); }; },
  log(){ return GC_LOG.slice(); },
  hold(on){ if(G) G.held = !!on; },
  held(){ return !!(G && G.held); },
  area(){ return $('stage'); },
  mini(){ const vg = vaultGeo(V.w, V.h), k = Math.max(0.3, Math.min(2.1, V.h * 0.46 / 105)), w = Math.max(0, vg.cx - vg.r * 1.08 - 12), h = Math.max(0, vg.ay - 118 * k - 10);
    return {x: 6, y: 6, w: Math.round(w), h: Math.round(h)}; },
  mode(){ return G && !G.done ? GAME_ID : null; },
  state(){ return G; },
  _feed(k, info){ return moment(k, info); },
  _reset(){ GC_LOG.length = 0; GC_LISTEN.length = 0; }
};
function scStart(A, kind, atT, onContact){
  const fire = () => { window.SCB_LOG.push({who: A.key, kind, t: G.t}); if(window.SCB_LOG.length > 300) window.SCB_LOG.shift(); if(onContact) onContact(); };
  if(!SCB_HAS || !A || !Acting.act(SCB_ACTS[kind])){ A.act = null; A.later = {at: atT, fire}; return false; }
  const t = G.t, prev = A.act && A.act.run.last;
  const run = Acting.play(A.who, SCB_ACTS[kind], {t0: t, contactAt: atT, from: prev || undefined, speed: 1, onContact: () => fire()});
  A.act = {kind, run}; A.later = null; run.at(t); return true;
}
function scTick(A){
  if(!A) return; if(A.later && G.t >= A.later.at){ const f = A.later.fire; A.later = null; f(); }
  if(A.act){ const f = A.act.run.at(G.t + 1e-7); if(f.done) A.act = null; }
}
function firstOpen(){ const R = G.R; for(let i = 0; i < R.len; i++) if(!G.greens[i] && !G.lit[i]) return i; return -1; }
function vaultGeo(W, H){ const wide = W > H * 1.3, r = Math.min(H * 0.4, W * (wide ? 0.22 : 0.34)); return {cx: W * (wide ? 0.64 : 0.66), cy: H * 0.5, r, ax: W * (wide ? 0.24 : 0.22), ay: H * 0.93}; }
function drawField(t){
  if(!G) return; const W = V.w, H = V.h, R = G.R; g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  const vg = vaultGeo(W, H), {cx, cy, r} = vg, last = G.lastTry && R.tries - R.guesses.length === 1 && !R.over;
  // 🎨 cw-r2: everything below is CWArt (CrackawordArt.html) — the same painters the 💥 comic strips use
  CWArt.room(g, W, H, {theme: G.theme, t});   // (the last-try hush dims the whole stage at the end, avatar included)
  // the door: dial clicks round on every guess · one tumbler pin per letter mirrors the clue (🟩 springs up · 🟨 jiggles · ⬛ stays down)
  // 🗝️ win = the wheel act's CONTACT (G.open): the wheel spins 0.35 s → the 4 bolts slide back 0.25 s → the door swings 0.8 s
  G.dialA += (G.dialTo - G.dialA) * 0.12;
  const oa = G.open ? t - G.open : -1, E = CWArt.ease;
  const open = oa < 0 ? 0 : E((oa - 0.55) / 0.8), wheel = oa < 0 ? 0 : E(oa / 0.35) * Math.PI * 1.5, bolts = oa < 0 ? 0 : E((oa - 0.3) / 0.25);
  const peekI = G.me.act && G.me.act.kind === 'peek' ? R.reveals.length : -1;   // 💡 the next spot pulses while the avatar leans in (the real letter lands on contact)
  const dop = {theme: G.theme, t, len: R.len, tumblers: G.tum, dial: G.dialA, wheel, bolts, open, lit: G.lit, peek: peekI >= 0 ? firstOpen() : -1};
  const doorX = G.chase ? CWChase.drawDoor(g, G, vg, W, CWChase.doorOpts(G, dop)) : (CWArt.door(g, cx, cy, r, dop), cx);   // 🏦 cw-r3a: the next door slides in · bolts snap shut
  // a 🟩 click = a gold ring flash on the dial · 🟨 = a jiggle
  if(G.flash && t - G.flash.t < 0.5){ const q = (t - G.flash.t) / 0.5; g.strokeStyle = G.flash.k === 'g' ? 'rgba(255,220,110,' + (1 - q) + ')' : 'rgba(242,194,48,' + (0.7 - q * 0.7) + ')'; g.lineWidth = r * 0.06 * (1 - q); g.beginPath(); g.arc(cx, cy - r * 0.12, r * (0.3 + q * 0.5), 0, 7); g.stroke(); }
  // 🔒 Lockjaw on the door frame (rides the door as it swings) · 🗝️ Keyko floating by it — moods from lj() / kk()
  const sx = Math.max(0.1, 1 - open * 0.9), L = G.lj, K = G.kk;
  let lm = L.mood, lk = (t - L.at) / (lm === 'faint' ? 0.8 : 0.6); if(lk < 0){ lm = L.prev || 'grump'; lk = 1; }
  if(lk > 1.6 && (lm === 'chomp' || lm === 'gulp') && !last && !(lm === 'gulp' && Object.keys(G.greens).length >= R.len - 1)) lm = 'grump';
  const ls = r / 110, ks = r / 115;   // both sit on the door's top rim (clear of the 🖼️ clue card on the left), clamped inside the stage box
  const lp = {x: Math.max(28 * ls, cx - r * (1 - sx) - r * 0.6 * sx), y: Math.max(34 * ls, cy - r * 0.9)}, lq = G.chase ? CWChase.ljAt(G, t, lp.x, lp.y, W, vg, doorX) : lp;   // 🏦 he runs off · rides in on the next door
  CWArt.lockjaw(g, lq.x, lq.y, ls, {t, mood: lm, k: lk});
  let km = K.mood, kq = (t - K.at) / 0.5; if(kq < 0){ km = 'idle'; kq = 1; } if(kq > 1 && km === 'hop') km = 'idle'; if(kq > 3 && km === 'whisper') km = 'idle';
  CWArt.keyko(g, Math.min(cx + r * 0.95, W - 24 * ks), Math.max(32 * ks, cy - r * 0.92), ks, {t, mood: km, k: kq});
  // 🖼️ the picture clue: a framed card on the wall
  // cw-r1 polish: a polaroid clue card hanging from a brass pin — pops in on beats (squash 0–120 ms = contact + sparkles · overshoot 1.12 · settle by 420 ms), then sways
  if(G.pic && R.info && R.info.p && typeof emo === 'function'){ const ps = Math.min(W, H) * 0.21, px = vg.ax, pinY = Math.max(ps * 0.12, H * 0.27 - ps * 0.95), a = Math.max(0, t - (G.picT || 0));
    const sc = a < 0.12 ? 0.3 + a / 0.12 * 0.7 : a < 0.24 ? 1 + (a - 0.12) / 0.12 * 0.12 : a < 0.42 ? 1.12 - (a - 0.24) / 0.18 * 0.12 : 1, sw = Math.sin(t * 1.7) * 0.06 * Math.min(1, a / 0.6);
    if(!G.picFx && a >= 0.12){ G.picFx = true; for(let i = 0; i < 14; i++){ const an = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 2.2; G.fx.push({x: px, y: pinY + ps * 0.8, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 1.4, t: 0, col: i % 2 ? '#FFE9A8' : '#FFFFFF', r: 1.6 + Math.random() * 1.6, life: 0.7}); } }
    const cw = ps * 1.3, ch = ps * 1.55, top = ps * 0.34;
    g.save(); g.translate(px, pinY); g.rotate(sw); g.scale(sc, sc);
    g.strokeStyle = 'rgba(255,233,168,.8)'; g.lineWidth = Math.max(1, ps * 0.025); g.beginPath(); g.moveTo(-cw * 0.36, top); g.lineTo(0, 0); g.lineTo(cw * 0.36, top); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.roundRect ? g.roundRect(-cw / 2 + ps * 0.05, top + ps * 0.07, cw, ch, ps * 0.07) : g.rect(-cw / 2 + ps * 0.05, top + ps * 0.07, cw, ch); g.fill();
    g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect ? g.roundRect(-cw / 2, top, cw, ch, ps * 0.07) : g.rect(-cw / 2, top, cw, ch); g.fill();
    const iw = cw * 0.84, ih = ch * 0.64, ix = -iw / 2, iy = top + cw * 0.08; let ig = g.createLinearGradient(0, iy, 0, iy + ih); ig.addColorStop(0, '#FFF1C9'); ig.addColorStop(1, '#FFD98A'); g.fillStyle = ig; g.fillRect(ix, iy, iw, ih);
    emo(g, R.info.p, 0, iy + ih * 0.52, Math.round(ih * 0.78));
    g.fillStyle = '#8A5A20'; g.font = '700 ' + Math.max(8, Math.round(ch * 0.14)) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CLUE', 0, top + ch * 0.86);
    const pg = g.createRadialGradient(-ps * 0.03, -ps * 0.03, 0, 0, 0, ps * 0.09); pg.addColorStop(0, '#FFF3B8'); pg.addColorStop(1, '#B8862E'); g.fillStyle = pg; g.beginPath(); g.arc(0, 0, ps * 0.08, 0, 7); g.fill();
    g.restore(); }
  // the avatar (its act on the shared timeline, else idle)
  const A = G.me, F = A.act && A.act.run.last, k = Math.max(0.3, Math.min(2.1, H * 0.46 / 105)), ax = Math.min(vg.ax, cx - r * 1.35), ay = vg.ay;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(ax, ay, 22 * k, 5 * k, 0, 0, 7); g.fill();
  try{ if(F && !F.done) Acting.draw(g, A.who, ax, ay, k, F, {t, keep: true}); else drawAvatar(g, A.who, ax, ay, k, {t}); }
  catch(e){ try{ drawAvatar(g, A.who, ax, ay, k, {t}); }catch(x){} }
  // last try: lights dim, a soft heartbeat glow (suspense, never scary)
  if(last){ g.fillStyle = 'rgba(10,12,30,' + (0.22 + 0.06 * Math.sin(t * 6.3)) + ')'; g.fillRect(0, 0, W, H); }
  // sparkles + coins
  G.fx = G.fx.filter(p => (p.t += 1 / 60) < (p.life || 0.9)); G.fx.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; g.globalAlpha = Math.max(0, 1 - p.t / (p.life || 0.9)); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r || 2.4, 0, 7); g.fill(); }); g.globalAlpha = 1;
  // 👆 Basic guide: a hand bobs on the first key row until the first guess
  if(G.guide && !R.guesses.length && !G.typed && typeof emo === 'function') emo(g, '👆', cx, cy + r * 0.2 + Math.abs(Math.sin(t * 4)) * 6, Math.round(r * 0.4));
}
function coins(n){ const vg = vaultGeo(V.w, V.h); for(let i = 0; i < n; i++){ const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 3; G.fx.push({x: vg.cx, y: vg.cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, t: 0, col: i % 3 ? '#FFC84A' : '#FFF3B8', r: 2.5 + Math.random() * 2}); } }

/* ================= the game loop ================= */
function snd(code, old, o){ if(UISound.sfx) return UISound.sfx(code, Object.assign({or: old}, o)); if(old) UISound.play(old); return false; }   // 🔊 tu-2c: the old sound plays while a real one is not there yet
UISound.need && UISound.need(['metal', 'card', 'win']);
function markSnd(m){ if(m === 'g'){ snd('latch', 'success', {v: .5}); snd('ui.good', '', {v: .5, delay: .06}); } else if(m === 'y') snd('ui.pop', 'pop'); else snd('ui.tick', 'tap', {v: .7}); }
function startGame(lvl){
  cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide();
  const mode = PICK.mode, part = PART_OF(mode), fail = () => UI.toast('📡 The word list did not load — check the internet, then tap ▶ Open the vault again', 'err');
  if(mode === 'daily'){ const seen = dailySeen(); if(seen){ showDailyDone(seen); return; } }   // 🌟 one Daily Vault a day — show today's grid again
  UI.loading(GAME_ID);
  (part ? needPart(part) : Promise.resolve(true)).then(pok => {
    const L = levelFor(lvl, mode, PICK.size);   // (the 🌟 daily part is in now → the day's word + its length)
    if(!pok || (mode === 'daily' && !L.word)){ UI.loaded(); fail(); return; }
    lenReady(L.len).then(ok => {
      UI.loaded();
      if(!ok){ fail(); return; }
      if(mode === 'daily'){ begin(lvl, L, mode, CWE.info(L.len, L.word) || {w: L.word}); return; }
      if(isChase(mode)){ const c = CWChase.start(mode, lvl, L), ans = CWChase.pick(c, doneSet()); begin(lvl, L, mode, ans, c); return; }
      if(mode === 'setcode'){ begin(lvl, L, mode, {w: 'A'.repeat(L.len)}); CWMore.codeStart(G); return; }   // 👥 a stand-in until Player 1 locks the code
      if(mode === 'double'){ const pool = CWE.pool(L.len, lvl), a = CWE.pick(pool, doneSet()), b = CWE.pick(pool.filter(x => x.w !== a.w), doneSet()); begin(lvl, L, mode, a); CWMore.dblStart(G, b); renderBoard(); layout(); hud(); return; }
      let pool = CWE.pool(L.len, lvl); if(L.pic === 'start' && PICK.pic !== 'off'){ const withPic = pool.filter(a => a.p); if(withPic.length >= 10) pool = withPic; }
      const ans = CWE.pick(pool, doneSet()); begin(lvl, L, mode, ans);
    });
  });
}
// 🌟 Daily Vault: today's play is kept per player on this device (cw_daily:<Name> = {day, won, grid}) — the grid never shows the word
const dailyKey = () => 'cw_daily:' + (S.player || '');
function dailySeen(){ try{ const d = JSON.parse(localStorage.getItem(dailyKey()) || 'null'); return d && d.day === today() ? d : null; }catch(e){ return null; } }
function dailyKeep(R){ const d = {day: today(), won: R.won, grid: CWE.shareDaily(R, today())}; try{ localStorage.setItem(dailyKey(), JSON.stringify(d)); }catch(e){} return d; }
function copyGrid(text){ const done = () => { UISound.play('success'); UI.toast('📋 Grid copied — paste it to your family!'); };
  try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done, () => UI.toast(text)); return; } }catch(e){} UI.toast(text); }
function showDailyDone(d){
  UI.confirm({icon: '🌟', title: d.won ? 'You cracked today\'s vault!' : 'Today\'s vault is done', body: 'A new Daily Vault opens tomorrow.\n\n' + d.grid, okText: '📋 Copy grid', cancelText: 'OK'})
    .then(ok => { if(ok) copyGrid(d.grid); });
  window.CW_LOG && CW_LOG.push({ev: 'daily-seen'});
}
// 🎭 cw-r2: Lockjaw + Keyko moods = {mood, at} on the game clock (CWArt draws them) — at may be in the future (a beat later)
function lj(mood, later){ if(G) G.lj = {mood, at: G.t + (later || 0), prev: G.lj && G.lj.mood}; }
function kk(mood, later){ if(G) G.kk = {mood, at: G.t + (later || 0)}; }
function begin(lvl, L, mode, ans, chase){
  const R = CWE.round({answer: ans.w, tries: L.tries, hard: !!L.hard, always: !!L.always, info: ans});
  G = {lvl, L, mode, R, t: 0, last: performance.now(), pz: {}, paused: false, fx: [], ended: false, busy: false, typed: '', shown: {}, greens: {},
    dialA: 0, dialTo: 0, open: 0, flash: null, tum: [], lit: {}, lj: {mood: 'grump', at: -9}, kk: {mood: 'idle', at: -9}, theme: 'steel', lastTry: true, guide: !!L.guided && !lsSeen(), picAllowed: PICK.pic !== 'off', pic: false, clock: L.timer || 0,
    me: {key: 'me', who: {name: S.player, av: myAvatar()}, act: null, later: null}};
  G.pic = G.picAllowed && L.pic === 'start' && !!ans.p; G.picT = 0.35; G.picFx = false;
  if(chase) G.chase = chase; if(mode === 'daily') G.daily = {day: today()}; if(BAR.hide){ if(!chase) BAR.hide('doors'); if(!chase || !chase.rush) BAR.hide('rush'); }
  if(typeof WordPool !== 'undefined') WordPool.prefetch([ans.w]);   // 📚 the secret's pool file is here before the result card   // 🖼️ the clue card pops in just after the start
  document.body.classList.toggle('no-shapes', PICK.shapes === 'off');
  BAR.level(L.emoji + ' ' + L.name + ' · ' + L.len + ' letters', L.hardcore ? 'hc' : ''); BAR.score(0); hud();
  showMsg(''); showScreen('play'); BAR.fit(); layout(); renderBoard(); layout();
  G.mood = startMood(); calloutSetup();
  UI.banner && mode !== 'setcode' && mode !== 'swap' && UI.banner(G.guide ? '👆 Type a ' + L.len + '-letter word, then press ⏎ to turn the dial!' : G.chase && G.chase.rush ? 'Vault Rush — 3 minutes, go!' : G.chase ? 'Catch Lockjaw! 🚪 Door 1' + (G.chase.of ? ' of ' + G.chase.of : '') : mode === 'double' ? 'Two secret words — one keypad!' : mode === 'setcode' ? '' : G.daily ? '🌟 Today\'s Daily Vault · ' + L.len + ' letters' : 'Find the secret word! ' + GAME_ICON, {icon: G.chase ? G.chase.M.icon : mode === 'double' ? '🗝️' : G.daily ? '🌟' : GAME_ICON});
  GC_LOG.length = 0; moment('start', {mode: chase ? (chase.rush ? 'rush' : 'chase') : mode, chase: chase ? chase.mode : null, lvl, len: L.len, tries: L.tries, daily: mode === 'daily', hard: !!L.hardcore});   // 💥
  if(G.chase) CWChase.opening(G);   // 🏦 Lockjaw laughs, door 1 locks with a clunk
  G.last = performance.now(); rafId = requestAnimationFrame(loop);
}
function lsSeen(){ try{ return localStorage.getItem('cw_guided:' + S.player) === '1'; }catch(e){ return false; } }
function loop(now){
  if(!G) return; const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now; G.dt = G.paused ? 0 : dt;
  if(!G.paused){ G.t += dt; if(G.L.timer && !G.R.over && !G.busy){ G.clock -= dt; if(G.clock <= 0) onTimeout(); } }
  scTick(G.me); flipTick(); if(G.chase) CWChase.tick(G); drawField(G.t); hud(); moodTick();
  rafId = requestAnimationFrame(loop);
}
function shakeRow(){ const el = document.querySelector('.cw-row.now'); if(el){ el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } }
function doGuess(){
  if(!G || G.R.over || G.paused || G.busy) return; const R = G.R;
  if(G.dbl) return CWMore.guess(G);   // 🗝️ one guess → both boards
  const r = CWE.guess(R, G.typed); if(r.ok && G.lx) G.lx.guess(r);
  if(r.ok && typeof WordPool !== 'undefined') WordPool.prefetch([r.word || G.typed]);   // 📖 tap-a-row opens at once
  if(!r.ok){ UISound.play('error'); shakeRow(); window.CW_LOG.push({t: G.t, ev: 'refused', why: r.why}); moment('refused', {why: r.why});
    if(r.why === 'keyko'){ G.typed = ''; kk('whisper'); showMsg('🗝️ Type Keyko\'s gold letters — they spell the secret word! (no try lost)'); renderBoard(); return; }
    showMsg(r.why === 'unknown' ? '🔒 Lockjaw doesn\'t know “' + UI.esc(r.word) + '” — try a real word (no try lost)' : UI.esc(r.msg)); return; }
  if(G.guide){ G.guide = false; try{ localStorage.setItem('cw_guided:' + S.player, '1'); }catch(e){} }
  G.busy = true; G.typed = ''; showMsg(''); renderBoard();
  const row = R.guesses.length - 1; G.dialTo += Math.PI * (0.55 + Math.random() * 0.5) * (row % 2 ? -1 : 1);
  scStart(G.me, 'dial', G.t + 0.25, () => { G.flipRow = {row, at: G.t}; window.CW_LOG.push({t: G.t, ev: 'flip', row}); });
  for(let k = 0; k < 4; k++) snd('ui.tick', k ? '' : 'tap', {v: .7, rate: .8, delay: k * .12});   /* 🔊 tu-2c: the dial clicks round */
}
// the tiles of the guessed row flip one by one after the dial contact; then the keys + the win / lose
function flipTick(){
  if(!G || !G.flipRow) return; if(G.dbl) return CWMore.flipTick(G); const {row, at} = G.flipRow, R = G.R, gs = R.guesses[row], n = Math.min(R.len, 1 + Math.floor((G.t - at) / 0.12));
  if(n > (G.shown[row] || 0)){
    for(let i = G.shown[row] || 0; i < n; i++){ const m = gs.marks[i]; if(m === 'g' && !G.greens[i]){ G.greens[i] = 1; kk('hop'); } if(!(G.tum[i] && G.tum[i].k === 'g')) G.tum[i] = {k: m, at: G.t}; G.flash = {t: G.t, k: m}; markSnd(m); }
    G.shown[row] = n; G.newFlip = {r: row, i: n - 1}; renderBoard(); G.newFlip = null;
  }
  if(n >= R.len && G.t - at >= R.len * 0.12 + 0.15){ G.flipRow = null; afterRow(row); }
}
function afterRow(row){
  const R = G.R, gs = R.guesses[row]; G.busy = false; G.clock = G.L.timer || 0;
  const gN = gs.marks.filter(m => m === 'g').length, yN = gs.marks.filter(m => m === 'y').length;
  moment('row', {row, marks: gs.marks.join(''), left: R.tries - R.guesses.length, gN, yN, found: Object.keys(G.greens).length, len: R.len});   // 💥 tiles only — never the letters
  if(!gN && !yN){ lj('chomp'); say('Chomp!', 'small'); }
  else if(!R.won && Object.keys(G.greens).length >= R.len - 1) lj('gulp');   // 🔒 one spot left: Lockjaw sweats
  if(R.won){ crackIt(); return; }
  const lxMsg = G.lx ? G.lx.row() : '';   // 📱 cw-link1: a race never runs out of tries
  if(R.over){ lostIt(); return; }
  const left = R.tries - R.guesses.length;
  showMsg(lxMsg ? lxMsg : gN ? '🟩 ' + gN + ' in the right spot' + (yN ? ' · 🟨 ' + yN + ' to move' : '') : yN ? '🟨 ' + yN + ' letter' + (yN > 1 ? 's are' : ' is') + ' in the word — move ' + (yN > 1 ? 'them' : 'it') : '⬛ None of those — try new letters');
  if(G.lx){ if(gN >= R.len - 1) say('So close!', 'good'); renderBoard(); return; }
  // 🖼️ 🐣 Junior: after 3 tries Keyko brings the picture clue by itself (the button glows a moment)
  if(R.guesses.length === 1 && !dictTipSeen()){ dictTipSeen(true); setTimeout(() => { if(G && !G.R.over) showMsg('📖 Tip: tap a row to see what that word means'); }, 1600); }
  if(G.L.pic === 'after3' && R.guesses.length === 3 && G.picAllowed && R.info && R.info.p && !G.pic){ G.pic = true; G.picT = G.t; G.picFx = false; kk('hop'); say('Keyko found a clue! 🖼️', 'good'); const pb = $('btn-pic'); pb.classList.add('glow'); setTimeout(() => pb.classList.remove('glow'), 2600); }
  // 🌱 Basic: Keyko's free gold letters (CWE.keyko) — one from try 5 when a row found nothing new · every spot before the last try
  const got = CWE.keyko(R);
  if(got.length){ kk('whisper'); kk('hop', 0.9); got.forEach(x => { G.lit[x.i] = 1; }); G.flash = {t: G.t, k: 'g'}; markSnd('g'); window.CW_LOG.push({t: G.t, ev: 'keyko', n: got.length});
    showMsg(left === 1 ? '🗝️ Last try — Keyko lit every spot gold: type the gold letters!' : '🗝️ Keyko found a letter: spot ' + (got[0].i + 1) + ' is <b>' + got[0].ch + '</b>'); }   // no pop-up word here: it landed on the tiles (words never cover play)
  else if(left === 1){ lj('gulp'); say('Last try…', 'big'); if(G.mood && G.mood.tension) G.mood.tension(1); }   // 🎵 cw-r4: last try = full tension (ticks + heartbeat) · the fanfare waits for the door
  else if(gN >= R.len - 1) say('So close!', 'good');
  renderBoard();
}
function crackIt(){
  const R = G.R; G.busy = true;
  if(G.chase && !CWChase.isLast(G)){   // 🏦 not the last door: the wheel opens it, Lockjaw runs, the next door comes (no result card yet)
    scStart(G.me, 'wheel', G.t + 0.3, () => { window.CW_LOG.push({t: G.t, ev: 'open'}); moodLift(); CWChase.opened(G); });
    showMsg('🔓 Door ' + G.chase.door + ' open: <b>' + UI.esc(R.answer) + '</b>!'); renderBoard(); return; }
  scStart(G.me, 'wheel', G.t + 0.3, () => { G.open = G.t; lj('faint', 0.9); kk('cheer', 0.9); coins(40); snd('metal.big', 'success', {v: .8}); snd('coins.get', '', {delay: .5}); snd('win.string', '', {v: .8, delay: .7}); window.CW_LOG.push({t: G.t, ev: 'open'}); moodLift();
    moment('open', {used: R.guesses.length, tries: R.tries, streak: streakGet(), first: ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl, reveals: R.reveals.length,
      mode: G.mode === 'double' ? 'double' : G.mode === 'setcode' ? 'code' : G.chase ? (G.chase.rush ? 'rush' : 'chase') : G.daily ? 'daily' : G.mode, lvl: G.lvl}); });
  if(!G.lx) streakSet(streakGet() + 1);
  showMsg('🎉 Cracked it: <b>' + UI.esc(R.answer) + '</b>!'); if(R.guesses.length <= 2 && !G.old) say('One-shot wonder!', 'big'); else say('Cracked it!', 'big');
  renderBoard(); endRound();
}
function lostIt(){
  if(G.chase && G.chase.rush && !G.chase.timeUp){ CWChase.missed(G); return; }   // ⚡ Rush: a missed vault = the next one
  const R = G.R; G.busy = true; streakSet(0);
  scStart(G.me, 'slump', G.t + 0.3, () => { lj('laugh'); window.CW_LOG.push({t: G.t, ev: 'slump'}); moment('lost', {gaveUp: !!R.gaveUp, used: R.guesses.length, mode: G.chase ? (G.chase.rush ? 'rush' : 'chase') : G.mode}); });
  showMsg('🔒 The word was <b>' + UI.esc(R.answer) + '</b> — ' + (G.chase ? 'Lockjaw got away!' : 'next vault!')); snd('soft.string', 'error'); renderBoard(); endRound();
}
function onTimeout(){   // 💀 Hardcore: 60 s a guess — the clock runs out = that try is used up
  if(!G || G.R.over) return; if(G.dbl){ CWMore.timeout(G); return; } const R = G.R; R.guesses.push({w: ' '.repeat(R.len), marks: new Array(R.len).fill('b'), timeout: true}); R.over = R.guesses.length >= R.tries;
  G.shown[R.guesses.length - 1] = R.len; G.typed = ''; G.clock = G.L.timer; UISound.play('error'); showMsg('⏱ Time ran out — that try is gone'); shakeRow(); moment('timeout', {left: R.tries - R.guesses.length});
  if(R.over){ lostIt(); return; } renderBoard();
}
function doPicture(){ if(!G || G.R.over) return; G.pic = !G.pic; if(G.pic){ G.picT = G.t; G.picFx = false; } UISound.play('pop'); tools(); }
function doPeek(){
  if(!G || G.R.over || G.paused || G.busy) return; if(peeksLeft() <= 0){ UISound.play('error'); showMsg(G.chase ? 'No peeks left in this chase 💡' : 'No peeks left on this level 💡'); return; }
  G.busy = true; kk('whisper');
  scStart(G.me, 'peek', G.t + 0.22, () => { G.busy = false; const rv = CWE.reveal(G.R); if(!rv){ showMsg('Every spot is already found 🟩'); tools(); return; } G.lit[rv.i] = 1; moment('peek', {i: rv.i}); kk('hop'); G.flash = {t: G.t, k: 'g'}; UISound.play('success'); showMsg('💡 Spot ' + (rv.i + 1) + ' is <b>' + rv.ch + '</b>'); window.CW_LOG.push({t: G.t, ev: 'peek', i: rv.i}); renderBoard(); });
}
function doGiveUp(){
  if(!G || G.R.over || G.code) return;
  if(G.chase && G.chase.rush){ if(G.busy) return; CWE.giveUp(G.R); lostIt(); return; }   // ⚡ ⏭️ Skip = this vault is missed, the clock keeps going
  setPaused(true, 'ask');
  const ch = G.chase;   // 🏦 in a chase: 🏳️ Stop chase keeps every door you opened
  UI.confirm(ch ? {icon: '🏳️', title: 'Stop the chase?', body: 'You keep the ' + ch.opened + ' door' + (ch.opened === 1 ? '' : 's') + ' you opened and see this secret word.', okText: 'Stop', cancelText: 'Keep chasing'}
    : {icon: '🏳️', title: 'Give up?', body: 'You will see the secret word and what it means.', okText: 'Show me', cancelText: 'Keep cracking'}).then(ok => {
    if(!G) return; setPaused(false, 'ask'); if(!ok) return; CWE.giveUp(G.R); lostIt(); });
}
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); }catch(e){} }
function hud(){
  if(!G) return; if(G.lx) return G.lx.hud(); const R = G.R, used = R.guesses.length;
  if(G.dbl){ CWMore.hud(G); if(G.L.timer) BAR.count('clock', '⏱', Math.max(0, Math.ceil(G.clock)) + 's', 'Time for this guess'); return; }
  BAR.score(G.chase ? CWChase.points(G) : CWE.score(R, G.lvl, G.L.mult) || 0);   // 🏦 a chase: every opened door (+ the bonus at the end)
  BAR.count('tries', '🔐', (R.tries - used) + '/' + R.tries, 'Tries left');
  BAR.count('greens', '🟩', Object.keys(G.greens).length + '/' + R.len, 'Spots found');
  if(G.L.timer) BAR.count('clock', '⏱', Math.max(0, Math.ceil(G.clock)) + 's', 'Time for this guess');
}
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : cwMoodRecipe()); }catch(e){ return null; } }   // 🎵 cw-r4: own Vault suspense recipe
function moodTick(){ if(!G || !G.mood || !G.mood.tension) return; if(G.lx) return G.mood.tension(G.code ? .1 : Math.min(.9, .3 + Object.keys(G.greens).length / G.R.len * .6)); const left = G.R.tries - G.R.guesses.length; G.mood.tension(!G.R.over && left === 1 ? 1 : Math.min(0.95, G.R.guesses.length / G.R.tries + Object.keys(G.greens).length / G.R.len * 0.3)); }
function moodLift(){ try{ if(G && G.mood && G.mood.lift) G.mood.lift(); }catch(e){} }   // 🎵 cw-r4: the door opens = the fanfare
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
function calloutSetup(){ try{ if(!(UI.callout && UI.callout.setup)) return; const box = () => cv.getBoundingClientRect();
  UI.callout.setup({keep: () => { const r = box(), vg = vaultGeo(V.w, V.h), k = Math.max(0.3, Math.min(2.1, V.h * 0.46 / 105)); return [{l: r.left + vg.ax - 30 * k, t: r.top + vg.ay - 110 * k, r: r.left + vg.ax + 30 * k, b: r.top + vg.ay}]; },
    inside: (x, y) => { const r = box(); return x > r.left && x < r.right && y > r.top && y < r.bottom; },
    at: () => { const r = box(), vg = vaultGeo(V.w, V.h); return {x: r.left + vg.cx, y: r.top + V.h * 0.12}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE ================= */
function leavePlay(){
  if(G && G.lx) return G.lx.leave();   // 📱 cw-link1
  if(!G || G.R.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: 'Leave this vault?', body: 'The secret word stays locked — you can crack a new one later.', okText: 'Leave', cancelText: 'Keep cracking'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok) backToMenu(); });
}
// 🏷️ cw-r4: the 🏷️ Logo chat's approved `crackaword` logo (wide) replaces the 🔐 emoji on the title rows — on demand, the emoji stays if it can't come
function titleLogo(){ try{ const L = window.GameLogos; if(!L || !L.need || !L.ok || document.body.dataset.cwLogo) return;
  const put = got => { if(!got || !L.has('crackaword') || !L.ok('crackaword')) return; const u = L.url('crackaword', 'wide', 'classic', 300); if(!u) return; document.body.dataset.cwLogo = '1';
    document.querySelectorAll('#scr-player .title, #scr-menu .title').forEach(t => { const lg = t.querySelector('.logo'); if(!lg) return; lg.classList.add('cw-logo'); lg.innerHTML = '<img alt="Crackaword" draggable="false" src="' + u + '">'; t.classList.add('has-logo'); });
    window.CW_LOG && CW_LOG.push({ev: 'logo'}); };
  L.need('crackaword', put); }catch(e){} }   // need() = once the block + the fonts are in
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', titleLogo); else setTimeout(titleLogo, 0);
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} cancelAnimationFrame(rafId); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function endRound(){ if(!G || G.ended || G.lx) return; G.ended = true; const me = G, t0 = Date.now();   // 💥 cw-r4: a comic page that holds (GameComic.hold) makes the card wait (max 8 s)
  const go = () => { if(G !== me) return; if(G.held && Date.now() - t0 < 8000) return setTimeout(go, 150); finishGame(); };
  setTimeout(go, G.R.won ? 2000 : 1200); }
function speak(w){ try{ if(UI.speak){ UI.speak(w); return; } const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){} }
window.cwSpeak = () => { if(window.CW_LAST) speak(CW_LAST.w + '. ' + (CW_LAST.m || '')); };
function finishGame(){
  if(!G || G.done) return; G.done = true; const thisGame = G, R = G.R, L = G.L, won = G.dbl ? CWMore.won(G) : R.won, secs = Math.max(1, Math.round(G.t));
  const CH = G.chase ? CWChase.finish(G) : null, DB = G.dbl ? CWMore.finish(G) : null, M = MODES.find(m => m.k === G.mode) || MODES[0];   // 🗝️ the pair   // 🏦 the chase totals (doors · bonus · every door's word)
  const stars = CH ? CH.stars : DB ? DB.stars : CWE.stars(R), score = CH ? CH.score : DB ? DB.score : CWE.score(R, G.lvl, L.mult), used = DB ? DB.used : R.guesses.length, streak = streakGet(), cleared = CH ? CH.cleared : won;
  const firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl;
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  const theme = M.icon + ' ' + M.name + ' · ' + L.theme;   // Scores row: the mode rides in the theme ('🏦 Corner Bank · 5 letters' · cw-r3c: '🔐 Classic Crack · 5 letters' too = 🎁 Collection modes tried)
  const opened = CH ? CH.opened : DB ? DB.words.filter(x => x.won).length : won ? 1 : 0;   // 🏆 cw-r3c feats: every vault / door / board cracked counts
  saveWin(G.lvl, {timeSec: secs, stars, score, theme, cleared, stats: {cracked: opened, bestStreak: won ? streak : 0, fewest: won && !CH && !DB ? used : 0, reveals: CH ? CH.peeks : R.reveals.length, games: 1,
    daily: G.daily && won ? 1 : 0, rushBest: CH && CH.rush ? CH.opened : 0, chaseDoors: CH && !CH.rush ? CH.opened : 0, chases: CH && !CH.rush ? 1 : 0, rushes: CH && CH.rush ? 1 : 0,
    doubleWins: DB && won ? 1 : 0, codes: G.mode === 'setcode' ? 1 : 0}});   // 🌟 daily → the server's Daily Streak (cwDaily_) · 🚪 doors in one chase · ⚡ Rush best
  const inf = R.info || {}, hasNext = cleared && !G.daily && G.lvl < LEVELS.length - 1;   // 🌟 one Daily Vault a day: no Next window.CW_LAST = {w: R.answer, m: inf.m || ''};
  if(DB) markDone(DB.words[1].w, DB.words[1].won, DB.words[1].info);   // 🗝️ the second word too
  markDone(R.answer, DB ? DB.words[0].won : won, inf);   // 📖 the word (cracked or shown) → the player's row + the word journal (a chase's opened doors were marked as they opened)
  const DY = G.daily ? dailyKeep(R) : null;   // 🌟 today's grid is kept (one Daily Vault a day)
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: CH ? CH.cleared : won, icon: CH ? (CH.caught ? '🏆' : CH.M.icon) : won ? (G.daily ? '🌟' : '🏆') : GAME_ICON,
      title: CH ? CH.title : DB ? DB.title : G.mode === 'setcode' ? (won ? '👥 Player 2 cracked the code!' : 'The secret code was…') : won ? (G.daily ? 'You cracked today\'s vault!' : 'You cracked the vault!') : (R.gaveUp ? 'The secret word was…' : 'Out of tries — Lockjaw kept it!'),
      sub: null,
      stars: (CH ? CH.cleared : won) ? stars : null, steps: GAME_STEPS, misses: CH ? CH.peeks : R.reveals.length, first: firstClear,
      score, stats: CH && CH.rush ? [['🔓', CH.opened + ' vaults'], ['💡', CH.peeks + ' peeks'], ['⏱', '3 min']]
        : CH ? [['🚪', CH.opened + (CH.of ? '/' + CH.of : '') + ' doors'], ['💰', '+' + CH.bonus + ' chase bonus'], ['💡', CH.peeks + ' peeks'], ['⏱', secs + ' s']]
        : DB ? [['🗝️', DB.words.filter(x => x.won).length + '/2 doors'], ['🔐', DB.used + '/' + R.tries + ' tries'], ['⏱', secs + ' s']]
        : [['🔐', used + '/' + R.tries + ' tries'], ['💡', R.reveals.length + ' peeks'], ['🔥', streak + ' in a row'], ['⏱', secs + ' s']],
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()}, comic: true,   // 💥 cw-r4: #comic-strip-slot on the card
      levels: () => backToMenu(), again: G.daily ? null : () => startGame(G.lvl), againText: CH && CH.rush ? '🔄 Rush again' : CH ? '🔄 Chase again' : G.mode === 'setcode' ? '👥 New code' : undefined,
      next: hasNext ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: G.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next vault ▶', extra: [{text: '📖 My words', fn: () => openBook(), id: 'btn-res-book'}].concat(DY ? [{text: '📋 Copy grid', fn: () => copyGrid(DY.grid), id: 'btn-res-grid'}] : [])});
      if(CH) CWChase.words($('result-card'), thisGame); else if(DB) CWMore.words($('result-card'), thisGame, DB.words, '🗝️ Double Vault · ' + DB.words.filter(x => x.won).length + '/2 doors'); else meaningCard($('result-card'), R.answer, inf);
      if(DY){ const top = $('result-card').querySelector('.cw-mean') || $('result-card').querySelector('.gf-r-top'); if(top){ const gd = document.createElement('div'); gd.className = 'cw-daily'; gd.id = 'cw-daily';
        gd.innerHTML = '<pre>' + UI.esc(CWE.share(R)) + '</pre>'; top.after(gd); } }
    try{ if(window.speechSynthesis && speechSynthesis.getVoices().length) speak(R.answer); }catch(e){}   // read aloud where the device has a voice (no toast over the card)
  }, 200);
}
// 📖 cw-r1 the meaning card (under the result title): the word in the player's tiles (all 🟩) · its picture · kid meaning + example · 🔊 hear it
function meaningCard(card, w, inf){   // the result's summary — meaning from the 📚 Word Pool (kid words win), tap = the shared 📖 card (SYL·LA·BLES · ‹ › …)
  const top = card.querySelector('.gf-r-top'); if(!top) return; const old = card.querySelector('.cw-mean'); if(old) old.remove();
  const wp = (typeof WordPool !== 'undefined' && WordPool.peek(w)) || {}, m = wp.m || inf.m || '', x = wp.m ? (wp.x || '') : (inf.x || '');
  const mc = document.createElement('div'); mc.className = 'cw-mean'; mc.id = 'cw-mean'; mc.title = '📖 More about ' + w;
  const tiles = w.split('').map(c => SK() ? '<span class="mt sk"><img alt="' + c + '" draggable="false" src="' + skUrl(c) + '"></span>' : '<span class="mt">' + c + '</span>').join('');
  mc.innerHTML = '<div class="pic">' + UI.esc(inf.p || wp.e || '🔐') + '</div><div class="wtiles" aria-label="' + w + '">' + tiles + '</div>' +
    '<div class="m"><b>' + UI.esc(w) + '</b>' + (m ? ' — ' + UI.esc(m) : '') + '</div>' + (x ? '<div class="x">“' + UI.esc(x) + '”</div>' : '') +
    '<div class="acts"><button class="btn sp-btn sp-secondary" id="btn-hear" type="button" data-sound="none">🔊 Hear it</button><button class="btn sp-btn sp-secondary" id="btn-mean" type="button" data-sound="pop">📖 More</button><span class="saved">In your words now</span></div>';
  top.after(mc); mc.querySelector('#btn-hear').onclick = () => window.cwSpeak();
  mc.querySelector('#btn-mean').onclick = () => WordPool.card([w], 0, Object.assign(dictOpts('result'), {onOpen: null, onClose: null}));
}
// 📖 My words = the 📚 WordPool.book of every vault word this player met (🔓 cracked · 🔒 met)
function bookCount(){ const b = $('btn-book'); if(b && S.player) b.textContent = '📖 My words · ' + doneSet().size; }
function openBook(){   // 📚 WordPool.book: 🔓 cracked + 🔒 met (newest first) → a chip = its meaning card (✕ goes back to the book)
  if(!S.player) return; const won = new Set(cwRow().won || []), done = [...doneSet()].reverse();
  WordPool.book([{title: '🔓 VAULTS YOU CRACKED', words: done.filter(w => won.has(w)).slice(0, 200)}, {title: '🔒 WORDS YOU MET', words: done.filter(w => !won.has(w)).slice(0, 200), bonus: true}], Object.assign(dictOpts('book'), {onOpen: null, onClose: null}));
  window.CW_LOG && CW_LOG.push({ev: 'book', n: done.length});
}
function closeBook(){ WordPool.close(); }
// 📖 cw-r1b dictionary (Aowu 2026-11-29 "add dictionary on what a word means") = the shared 📚 Word Pool card (model: Spellspin's 📖 block):
// tap any guessed row → WordPool.card(every word typed this vault, that row) · ‹ › through them · only words already typed, so never a hint · play pauses
function cwPic(w){ const a = CWE.info(w.length, w); return (a && a.p) || ''; }
function dictOpts(from){ return {game: GAME_ID, from, pic: cwPic, speak: (t, r) => speak(t, r), onOpen: () => { if(G && !G.R.over) setPaused(true, 'dict'); }, onClose: () => { if(G) setPaused(false, 'dict'); }}; }
function dictTipSeen(set){ const k = 'cw_dicttip:' + S.player; try{ if(set){ localStorage.setItem(k, '1'); return true; } return localStorage.getItem(k) === '1'; }catch(e){ return true; } }
function openDict(w){ const list = G ? [...new Set(G.R.guesses.filter(g => !g.timeout).map(g => g.w))] : []; if(!list.includes(w)) list.push(w);
  WordPool.card(list, list.indexOf(w), dictOpts('row')); window.CW_LOG && CW_LOG.push({ev: 'dict', w}); }
function closeDict(){ WordPool.close(); }
const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveWin(lvlIdx, extra, tries){
  tries = tries || 0; const name = S.player;
  const p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: [], best: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best; S.progress[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending();
      const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = saveText(res); }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(lvlIdx, extra, tries + 1), 1200); return; }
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
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.lsk = d.letterSkins || {}; readRows();
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: pauseGame});
      flushPending();
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
