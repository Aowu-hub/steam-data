
/* ================= ① CONFIG — 🧩 the ONE block a new game edits first (new_game.py fills it) ================= */
const GAME_ID = 'creatursue';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Creatursue';
const GAME_ICON = '🔭';
const GAME_VERSION = '1.7';           // shown on the cover footer — bump with each round of your game
const GAME_GOAL = 'Find them, snap them, learn their secrets!';   // one line kids read (cover story + setup)
const GAME_STEPS = ['study', 'learn', 'understand'];   // 🌟 b6b: the 2–4 of the 11 Steps of Creation this game trains (Game Pitch "Steps" · Motto.STEPS keys) — null = by its Gameroom group
const MOOD_FAMILY = 'climb';          // 🎵 UiKit mood family until the 🎵 lane gives your game its own recipe (think · detective · climb · arena · story · board · sport)
const DEMO = GAME_ID === 'starter';   // the starter itself never writes to the Sheet (no Games-tab row); a real game saves with saveLevelResult
// 🧩 loader + ❓ card: registered at runtime until the ✨ UiKit lane moves them into UiKit (rule "A new game while UiKit is another lane's")
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Creatursue ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Roam the wild quietly, open the 📷 camera and snap each creature back into the old field book.',
  'Walk with the stick (or WASD), drag to look. Tap 📷 (or F) to lift the camera to your eyes, turn the lens ring (up to 12×), then SNAP. The stick still walks you while you look through it: a little = tiptoe, all the way = walk. Take as many photos as you like, and go back to camp (◀) when you are done. Walking is quiet, running (Shift, or the stick pushed all the way) is loud. Crouch, or lie down and crawl, to get really close. Jump (or Space) also takes you up onto stones and logs.',
  'Leaves, bark and water in front of a creature spoil the photo: step aside until the two little circles turn green. After a photo the animal walks, swings or flies on. Follow it to see where it lands! Open your 🎒 backpack (or press B) to see every creature on this map and where it lives. In Coral Ocean you dive: the stick swims where you look, the arrows take you up and down.'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});   // loader + menus in the player's look before the server answers
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const stClamp = (v, a, b) => Math.max(a, Math.min(b, v));   // (AvatarKit already owns `clamp`, `rnd`, `emo`, `shade` … — never redeclare them)
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
let G = null, rafId = 0, lockHandle = null;
['t-icon'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_ICON; }); ['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + MAPS + MODES — 🔭 cs-r2: the engine's 3 ways to explore (cs-r6) · 🌴 Rainforest S / M (L / XL in B2) · one way to play: 🚙 Safari ================= */
const CE = window.CreatursueEngine;
const LEVELS = CE.LEVELS.map((L, i) => ({name: L.name, emoji: L.em, guided: i === 0, hints: ['With hints', 'A few hints', 'No hints'][i],
  blurb: ['Your watch points to them · slow, calm animals', 'A rustle now and then · quicker animals, they flee from noise', 'Day and night animals together · the quickest ones · points ×2.5'][i]}));
const MAP_SIZES = [
  {k: 's', icon: '🌱', name: 'Small', sub: '100 m · ×1'},
  {k: 'm', icon: '🌳', name: 'Medium', sub: '160 m · ×1.25'},
  {k: 'l', icon: '🌲', name: 'Large', sub: 'Soon · 240 m', soon: true},
  {k: 'xl', icon: '🏔️', name: 'Huge', sub: 'Soon · 360 m', soon: true}
];
const BADGES = ['Guide Badge', 'Tracker Badge', 'Wild Badge'];   /* = GameData LEVEL_GAMES creatursue.badges */
function levelFor(i, sizeKey){ const L = Object.assign({}, LEVELS[i]); L.size = MAP_SIZES.some(m => m.k === sizeKey && !m.soon) ? sizeKey : 's';
  L.name = levelName(i); L.emoji = wayEm(i); L.em2 = CE.MAPS[MAP].em; L.theme = L.em2 + ' ' + CE.MAPS[MAP].name + ' ' + L.size.toUpperCase(); return L; }
/* cs-r21b: the name on the card, in Thai when the field book is Thai (the result page keeps the English one) */
const WAY_TH = {walk: 'เดินกับผู้นำทาง', dive: 'ดำน้ำกับครู', track: 'นักแกะรอย', rainforest: 'ลุยป่าฝน', river: 'ลุยแม่น้ำ', coral: 'ลุยทะเล', desert: 'ลุยทะเลทราย', winter: 'ลุยแดนอาร์กติก', volcano: 'ลุยภูเขาไฟ'}, wayName = i => ls.get('lang') !== 'th' ? levelName(i) : WAY_TH[i === 2 ? MAP : i === 1 ? 'track' : isSea() ? 'dive' : 'walk'] || levelName(i);
const wayEm = i => i === 2 && WILD[MAP] ? CE.MAPS[MAP].em : LEVELS[i].emoji;   /* cs-m7o: the third way shows its own map */
const levelName = i => i === 0 && isSea() ? 'Guided Dive' : i === 2 && WILD[MAP] || LEVELS[i].name, WILD = {river: 'Wild River', coral: 'Wild Ocean', desert: 'Wild Desert', winter: 'Wild Arctic', volcano: 'Wild Volcano'};   /* the map goes in the Archive Theme column → no server change */
/* 🪸 cs-m6o: the ocean's three ways differ in what the dive watch tells (the animals are the same), so the points differ less: MAPS.coral.mult */
const isSea = () => MAP === 'coral', SEA_BLURB = ['Your watch shows every animal near you and points the way', 'Your watch points only when an animal calls · points ×1.25', 'Your watch is only a map: find them with your own eyes · points ×1.5'],
  SUN_BLURB = {desert: 'The sun goes down as you walk, night animals wake up · points ×2.5'};   /* 🌅 cs-m7l: a map whose sun moves (clock) */
const MODE_GROUPS = [{k: 'safari', icon: '🧭', en: 'Expeditions', th: 'ออกสำรวจ', c: '#2E9E5B'}];
const MODES = [{k: 'safari', g: 'safari', icon: '🧭', name: 'Photo safari', type: 'A photo safari', sub: 'Find them, snap them, fill the field book'}];
window.MODE_TYPE = {safari: 'A photo safari'};
const PART_OF = mode => null;
function partReady(mode){ return true; }
function partPrefetch(mode){}
function partNeed(mode, go){ return go(); }
/* 📖 the Creatursue Book = the save (pitch §8): per player on this device (server book in B2) */
const bookKey = name => 'sp_creatursue_book:' + (name || '');
function loadBook(name){ try{ const b = JSON.parse(localStorage.getItem(bookKey(name)) || 'null'); if(b && b.v === 1 && b.pages) return b; }catch(e){} return CE.newBook(); }
function saveBook(name, b){ b.at = Date.now(); try{ localStorage.setItem(bookKey(name), JSON.stringify(b)); }catch(e){} bookToServer(name, b); }
/* ☁️ cs-r3b: the book also lives on the server (Code.gs saveGameFile — 'creatursue' slot 1, newer `at` wins) so it follows the kid to any device; photos stay on this device */
let BOOK_T = 0;
function bookToServer(name, b){ if(DEMO || !name || !(window.google && google.script && google.script.run)) return; clearTimeout(BOOK_T);
  BOOK_T = setTimeout(() => { try{ google.script.run.withSuccessHandler(() => {}).withFailureHandler(() => {}).saveGameFile(name, GAME_ID, 1, JSON.stringify({meta: {pages: Object.keys(b.pages).filter(k => b.pages[k].done).length}, data: b, at: b.at})); }catch(e){} }, 1500); }
function bookFromServer(name){ if(DEMO || !name || !(window.google && google.script && google.script.run)) return;
  try{ google.script.run.withSuccessHandler(f => { const sv = f && f.data; if(!sv || sv.v !== 1 || !sv.pages) return; const mine = loadBook(name);
      if((sv.at || 0) > (mine.at || 0) && S.player === name){ try{ localStorage.setItem(bookKey(name), JSON.stringify(sv)); }catch(e){} if(!G) renderSetup(); } }).withFailureHandler(() => {}).loadGameFile(name, GAME_ID, 1); }catch(e){} }
const photoKey = name => 'sp_creatursue_photos:' + (name || '');
function loadPhotos(name){ try{ return JSON.parse(localStorage.getItem(photoKey(name)) || '{}') || {}; }catch(e){ return {}; } }
function savePhoto(name, id, pic, stars){ if(!pic) return; const ph = loadPhotos(name), was = ph['_' + id] || 0; if(ph[id] && stars < was) return; ph[id] = pic; ph['_' + id] = stars;
  try{ localStorage.setItem(photoKey(name), JSON.stringify(ph)); }catch(e){} }
const BOOK_IDS = map => [...new Set(window.CreatursueCast && CreatursueCast.make ? Object.keys(CreatursueCast.SRC).concat((window.CreatursueSeaLife || {}).IDS || []) : [])]   /* 🪸 the ocean's own animals too: only those that really live in the map get a page, a backpack row and a place in the count */
 .filter(id => ((window.CreatursueFacts || {})[map || MAP] || {})[id]);
const CHAPTERS = () => Object.keys(CE.MAPS).filter(k => (k === MAP || !CE.MAPS[k].soon) && BOOK_IDS(k).length).map(k => [k, BOOK_IDS(k)]);   /* 📑 one chapter per open map */
let BOOK = null;
if(UISound.world) UISound.world(['paper', 'food'], ['open', 'shut', 'eat']);
function openBook(id, done, direct){ if(BOOK) return; if(UI.callout && UI.callout.clear) UI.callout.clear(); if(UISound.did) UISound.did('open', 'paper', {size: 0.5, or: 'pop'}); else UISound.play('pop'); const name = S.player, book = (G && G.book) || loadBook(name);
  BOOK = CreatursueBook.open({book, chapters: CHAPTERS(), map: MAP, lang: ls.get('lang') || 'en', page: id, direct, photos: loadPhotos(name), onLang: l => ls.set('lang', l),
    onDone: () => { saveBook(name, book); UISound.play('success'); }, onClose: () => { BOOK = null; if(!G) renderSetup(); if(done) done(); }}); return BOOK; }

/* ================= ④ SETUP PAGE — 🧾 the explorer's checklist: map → level → ▶ start the safari ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const LANDS = window.CreatursueLands || {}, LINK_MAP = (location.search.match(/[?&]map=([a-z]+)/) || [])[1];   /* 🗺️ cs-lands: a map that is still "Soon" opens by hand only, with ?map=<type> */
let LINK_CODE = (location.search.match(/[?&]link=([\w]+)/) || [])[1] || '';   /* 👥 cs-tog1: a friend's camp from the waiting rooms or the picture code */
let MAP = LINK_MAP === 'river' ? 'river' : LINK_MAP && Object.prototype.hasOwnProperty.call(LANDS, LINK_MAP) && CE.MAPS[LINK_MAP] ? LINK_MAP : 'rainforest';   /* 🏞️ cs-m4a: picked on the setup page (kept per player); ?map=river opens the river directly */
const PLACES = [{k: 'rainforest', sub: 'Tigers, gibbons, hornbills · ride the jeep'}, {k: 'river', sub: 'Otters, crocodiles, fish · paddle the boat'}, {k: 'coral', sub: 'Turtles, seahorses, an octopus · dive in!'},
  {k: 'winter', sub: 'Polar bears, narwhals · by dog sled'},
  {k: 'volcano', sub: 'Gorillas, okapis, glowing caves · scooter ride'},
  {k: 'desert', sub: 'Oryx, fennec, sand cat · ride the camel'}];
const PICK = {mode: 'safari', size: 's', lvl: 0, time: 'day', auto: false};   /* auto = 🦎 Tokay picks the time (cs-r21); PICK.time always holds a real one */
const TIME_W = {day: '☀️ Day', dusk: '🌅 Dusk', night: '🌙 Night'};
const CT = window.CreatursueTimes, timesFor = i => { const t = CT.offered(MAP, i), own = (LANDS[MAP] || {}).times; return own && !isSea() ? own.filter(x => t.includes(x)) : t; };
/* 🦎 cs-r21 (Aowu 2026-12-26 06:48): the time of day this child has the fewest animals of · the last two trips of each map are remembered */
const loadTime = () => { const t = ls.get('time'); PICK.auto = t === 'best'; PICK.time = t && !PICK.auto ? t : 'day'; }, keepTime = () => ls.set('time', PICK.auto ? 'best' : PICK.time);
const lastTimes = () => (ls.get('last_' + MAP) || '').split(',').filter(Boolean), noteTime = () => ls.set('last_' + MAP, [PICK.time].concat(lastTimes()).slice(0, 2).join(','));
const bestTime = () => CT.best({book: loadBook(S.player), map: MAP, ids: BOOK_IDS(), level: PICK.lvl, size: PICK.size, last: lastTimes()});
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
const canPlay = i => i >= 0 && i < LEVELS.length;   /* cs-r6: every way to explore is open from the start */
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
  PICK.size = MAP_SIZES.some(m => m.k === ls.get('size') && !m.soon) ? ls.get('size') : 's';
  if(!/[?&]map=/.test(location.search)) MAP = PLACES.some(p => p.k === MODE_LINK) ? MODE_LINK : PLACES.some(p => p.k === ls.get('map')) ? ls.get('map') : 'rainforest';
  PICK.lvl = Number(ls.get('way')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; loadTime(); bookFromServer(name);
  $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(/[?&]map=coral/.test(location.search)){ MAP = 'coral'; if(/[?&]size=M/.test(location.search)) PICK.size = 'm'; const w = location.search.match(/[?&]way=(\d)/); if(w && canPlay(Number(w[1]))) PICK.lvl = Number(w[1]); return startSetup(); }   /* straight into the ocean by hand (tests, look tests): &size=M &way=0-2 &seed=N */
  const link = TOGETHER() && window.CSRoom ? LINK_CODE : ''; if(MODE_LINK && !link) startSetup(); else if(link) visitFriend(link === 'pad' ? '' : link); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {logo: {place: 'free', x: 0.77, y: 0.17, size: 0.42, max: 640}, game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, acts: [GAME_ID + '.catch', GAME_ID + '.leap', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: () => { Cover.hide(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
/* 📸 cs-alb1: the album card = how many animals of this map are snapped + the five newest pictures (the child's own photo; on another device, where the photo is not, the painting; an empty place waits with a 📷) */
const ALBUM_W = {en: {t: 'Photo Album', n: (a, b) => a + ' of ' + b + ' animals snapped', none: b => b + ' animals are waiting for your first photo', full: n => n + (n === 1 ? ' page finished' : ' pages finished'), go: 'Open ▶'},
  th: {t: 'อัลบั้มภาพ', n: (a, b) => 'ถ่ายแล้ว ' + a + ' จาก ' + b + ' ตัว', none: b => 'สัตว์ ' + b + ' ตัวกำลังรอภาพแรกของหนู', full: n => 'เสร็จแล้ว ' + n + ' หน้า', go: 'เปิด ▶'}};
const ALBUM_N = 5;
let ALBUM_KEY = '';
function albumCard(){
  const el = $('album-card'), lang = ls.get('lang') === 'th' ? 'th' : 'en', w = ALBUM_W[lang], b = loadBook(S.player), ph = loadPhotos(S.player), ids = BOOK_IDS(), st = id => CE.pageState(b, id);
  const met = ids.filter(id => ph[id] || st(id).g > 0 || st(id).done), full = met.filter(id => st(id).done).length, mine = Object.keys(ph).filter(id => met.includes(id)).reverse();
  const show = mine.concat(met.filter(id => !ph[id])).slice(0, ALBUM_N), key = [S.player, MAP, lang, ids.length, met.length, full, show.map(id => id + (ph['_' + id] || 0) + (ph[id] || '').length)].join('|');
  if(key === ALBUM_KEY) return; ALBUM_KEY = key;
  el.innerHTML = '<span class="al-t"><b>📸 ' + w.t + ' · ' + UI.esc(CE.nameOf(MAP, lang)) + '</b><span>' + (met.length ? w.n(met.length, ids.length) + (full ? ' · ✅ ' + w.full(full) : '') : w.none(ids.length)) + '</span>'
    + '<span class="al-bar"><i style="width:' + (met.length ? Math.max(3, Math.round(met.length / Math.max(1, ids.length) * 100)) : 0) + '%"></i></span></span><span class="al-ph"></span><span class="al-go">' + w.go + '</span>';
  const strip = el.querySelector('.al-ph');
  for(let i = 0; i < ALBUM_N; i++){ const id = show[i], p = document.createElement('span'), f = document.createElement('span'); p.className = 'al-p' + (id ? '' : ' no'); p.style.setProperty('--r', [-3, 2, -1.5, 3, -2][i] + 'deg'); f.textContent = id ? CE.ALL[id].em : '📷'; p.appendChild(f); strip.appendChild(p);
    if(!id) continue; const put = u => { if(!u || !f.isConnected) return; const im = new Image(); im.alt = ''; im.onload = () => { if(f.isConnected){ f.textContent = ''; f.appendChild(im); } }; im.src = u; };
    if(ph[id]) put(ph[id]); else if(window.PicPool && PicPool.url) Promise.resolve(PicPool.url('creatursue:' + id)).then(put, () => {}); }
}
function renderSetup(){
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: true})), {onPick: () => false});
  albumCard();
  if(window.CreatursueJourney) CreatursueJourney.ready(MAP);   /* 🧭 cs-trv1: its pictures come while the child still reads */
  const pb = $('place-list'); pb.innerHTML = '';
  PLACES.forEach(p => { const M = CE.MAPS[p.k], b = document.createElement('button'), n = BOOK_IDS(p.k).length; b.className = 'pick card place'; b.dataset.k = p.k; b.setAttribute('data-sound', 'pop');
    b.innerHTML = '<div class="big">' + M.em + '</div><div class="nm">' + M.name + '</div><div class="sub">' + n + ' animals</div><div class="sub">' + p.sub + '</div>'; b.onclick = () => { MAP = p.k; ls.set('map', p.k); loadTime(); renderSetup(); }; pb.appendChild(b); });
  const mb = $('map-list'); mb.innerHTML = '';
  MAP_SIZES.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map' + (m.soon ? ' locked' : ''); b.dataset.k = m.k; b.setAttribute('data-sound', m.soon ? 'none' : 'pop');
    b.innerHTML = '<div class="big">' + m.icon + '</div><div class="nm">' + m.name + '</div><div class="sub">' + m.sub + '</div>';
    b.onclick = () => { if(m.soon){ UISound.play('error'); UI.toast('Bigger maps come with the next expedition 🚙'); return; } PICK.size = m.k; ls.set('size', m.k); renderSetup(); }; mb.appendChild(b); });
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const done = (pr.tokens || []).includes(BADGES[i]), b = document.createElement('button');
    b.className = 'pick card lvl'; b.dataset.i = i; b.setAttribute('data-sound', 'pop');
    b.innerHTML = (done ? '<span class="badge">🏅</span>' : '') +
      '<div class="big">' + wayEm(i) + '</div><div class="nm">' + levelName(i) + '</div><div class="goal">' + L.hints + ' · 📷 as many as you like</div><div class="sub">' + (isSea() ? SEA_BLURB[i] : i === 2 && SUN_BLURB[MAP] || L.blurb) + '</div>';
    b.onclick = () => { PICK.lvl = i; ls.set('way', i); renderSetup(); };
    b.querySelector('.nm').textContent = wayName(i); lb.appendChild(b); });
  withBox(); $('opt-list').innerHTML = '';
  /* ⏳ cs-r3b: time of day — only this way's own times */
  const times = timesFor(PICK.lvl); if(!times.includes(PICK.time)) PICK.time = times[0];
  const tip = times.length > 1 ? bestTime() : null, w = CT.words(MAP, ls.get('lang')); if(PICK.auto && tip) PICK.time = tip.time;
  if(tip){ const b = document.createElement('button'); b.className = 'opt auto'; b.setAttribute('data-sound', 'pop'); b.innerHTML = '🦎 ' + UI.esc(w.pick) + ': ' + UI.esc(w[tip.time]) + '<small>' + UI.esc(CT.why(tip, ls.get('lang'))) + '</small>';
    b.onclick = () => { PICK.auto = true; PICK.time = tip.time; keepTime(); markPicks(); }; $('opt-list').appendChild(b); }
  times.forEach(t => { const b = document.createElement('button'); b.className = 'opt time'; b.dataset.t = t; b.setAttribute('data-sound', 'pop'); b.textContent = w[t];
    b.onclick = () => { PICK.auto = false; PICK.time = t; keepTime(); markPicks(); }; $('opt-list').appendChild(b); });
  { const n = CT.note(MAP, ls.get('lang')); if(n){ const d = document.createElement('div'); d.className = 'opt-note'; d.textContent = n; $('opt-list').appendChild(d); } }   /* 🏜️ cs-r21b: the sun moves on this map */
  filmChip(); markPicks();
}
/* 👥 cs-tog1 · 🌏 cs-tog2 (Aowu 2027-01-01 13:37): every land walk is open from the start, nothing to choose · or I go to a friend's walk (same home) */
const WITH_W = {en: {all: '🌏 Wild places belong to everyone. While you walk, your friends can come in and walk with you.', visit: '👋 Visit a friend', visitS: 'See who is out walking', sea: '🤿 In Coral Ocean everybody dives alone for now'}, th: {all: '🌏 ธรรมชาติเป็นของทุกคน ตอนเราเดินเล่น เพื่อนเข้ามาเดินด้วยกันได้เสมอ', visit: '👋 ไปหาเพื่อน', visitS: 'ดูว่าตอนนี้ใครเดินเล่นอยู่', sea: '🤿 ตอนนี้ที่ทะเลต้องดำน้ำคนเดียวก่อนนะ'}};
const TOGETHER = () => !!(window.CSRoom && window.Link && Link.host && (TOG_ON || /[?&]together=1/.test(location.search))), TOG_ON = false;   /* 🧪 waits for Aowu's try on two devices: then TOG_ON = true */
function withBox(){ const box = $('players-box'), w = WITH_W[ls.get('lang') === 'th' ? 'th' : 'en'], show = TOGETHER(); $('players-sec').classList.toggle('hidden', !show); document.querySelectorAll('#scr-menu .section-head').forEach(e => { if(/Options$/.test(e.textContent)) e.textContent = '⚙️ ' + (show ? 5 : 4) + '. Options'; }); box.innerHTML = ''; if(!show) return;
  { const d = document.createElement('div'); d.className = 'opt-note'; d.textContent = isSea() ? w.sea : w.all; box.appendChild(d); }
  const b = document.createElement('button'); b.className = 'opt with'; b.dataset.w = 'visit'; b.setAttribute('data-sound', 'pop'); b.innerHTML = w.visit + '<small>' + w.visitS + '</small>'; b.onclick = () => visitFriend(); box.appendChild(b); }
/* one world per page visit: with the ocean already built, the page opens again and the number comes along */
function visitFriend(code){ if(PLAY_SEA){ const u = WEBAPP_URL + '?page=' + GAME_ID + sessionQuery() + '&link=' + (code || 'pad') + (TOG_ON ? '' : '&together=1'); if(UI.go) UI.go(u, GAME_ID); else window.top.location.href = u; return; } CSRoom.visit(code); }
if(window.CSRoom) CSRoom.wire({root: $('stage'), name: () => S.player, avatar: n => myAvatar(n), draw: (c, p) => { if(p && p.name) drawPreviewCanvas(c, myAvatar(p.name), {name: p.name, t: 1}); }, get url(){ return WEBAPP_URL + '?page=' + GAME_ID + (TOG_ON ? '' : '&together=1'); }, lang: () => ls.get('lang') || 'en', P: () => PLAY && !PLAY.dive ? PLAY : null, walking: () => !!(G && !G.over && PLAY && !PLAY.dive && PLAY.walker && PLAY.walker()), sea: () => isSea(), nameOf: k => CE.nameOf(k, ls.get('lang') || 'en'),
  /* the host's trip on this device · another hour of the same forest */
  start: net => { if(G && !G.over) finishGame(true, true); stopMood(); dropBag(); if(PLAY) PLAY.stop(); G = null; hideResult(); if(Cover) Cover.hide(); if(BOOK && BOOK.close) BOOK.close(); MAP = net.map; PICK.size = net.size; PICK.time = net.time; return startGame(net.level, net); },
  hour: net => newHour(net.time, net),
  doTime: k => { const on = PLAY && PLAY.camp && PLAY.camp.on; return on && on.phase === 'fire' ? on.time(k, true) : newHour(k); }, doMap: k => travelTo(k), home: () => { if(G && !G.over){ finishGame(true); backToMenu(); } }});
function newHour(k, net){ const g0 = G, P = PLAY; if(!g0 || !P) return Promise.resolve(); return P.hour(k, net).then(go => { if(!go || G !== g0) return; if(P.camp){ P.camp.drop(); P.camp = null; } go(); PICK.auto = false; PICK.time = k; noteTime(); if(g0.pz.bag) g0.pz.bag = false; packBag(P, g0.L, g0.lvl, g0.book); hud(); g0.paused = Object.values(g0.pz).some(Boolean); P.pause(g0.paused); }); }
function markPicks(){
  document.querySelectorAll('#place-list .place').forEach(b => gfPick(b, b.dataset.k === MAP));
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.size));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  document.querySelectorAll('#opt-list .time').forEach(b => gfPick(b, !(PICK.auto && $('opt-list').querySelector('.auto')) && b.dataset.t === PICK.time));
  document.querySelectorAll('#opt-list .auto').forEach(b => gfPick(b, PICK.auto));
  const L = levelFor(PICK.lvl, PICK.size);
  $('btn-start').textContent = (isSea() ? '🤿 Start the dive · ' : ({desert: '🐪', winter: '🛷', volcano: '🛴'}[MAP] || '🚙') + ' Start the safari · ') + L.emoji + ' ' + L.name + ' · ' + L.em2 + ' ' + L.size.toUpperCase();
}
/* 🪸 cs-m6o: one 3D world per page visit (a phone cannot hold two). Going from the land to the ocean or back after a trip = this page opens again, straight in the picked place (&mode=<map>) */
function startSetup(){
  if(PLAY_SEA != null && PLAY_SEA !== isSea()){ ls.set('map', MAP); ls.set('size', PICK.size); ls.set('way', PICK.lvl); keepTime();
    const u = WEBAPP_URL + '?page=' + GAME_ID + '&mode=' + MAP + sessionQuery() + (TOGETHER() && !TOG_ON ? '&together=1' : ''); if(UI.go) UI.go(u, GAME_ID, 'Travelling to ' + CE.MAPS[MAP].name); else window.top.location.href = u; return; }
  startGame(PICK.lvl);
}

/* 🪪 cs-r3a: the one-time body pick dressed as the explorer's ID card (CH.basePick words + css) */
const BODY_W = {en: {t: '🪪 EXPLORER ID CARD', s: 'Which explorer is you?', ch: 'Look again — change if you like.', me: 'Stamp: this is me', keep: 'Keep my card', a: 'Explorer A', b: 'Explorer B'},
  th: {t: '🪪 บัตรนักสำรวจ', s: 'นักสำรวจคนไหนคือหนู?', ch: 'ดูอีกที เปลี่ยนได้นะ', me: 'ประทับ: นี่แหละหนู', keep: 'ใช้บัตรเดิม', a: 'นักสำรวจ ก', b: 'นักสำรวจ ข'}};
const BODY_CSS = '#b3-card{align-items:safe center;padding:calc(env(safe-area-inset-top,0px) + 62px) 12px calc(var(--home-b, 0px) + 62px)}@media (max-height:520px){#b3-card{padding:calc(env(safe-area-inset-top,0px) + 8px) 12px calc(var(--home-b, 0px) + 12px)}.b3-p{width:auto;padding:8px 16px 11px}.b3-t{font-size:14px}.b3-s{font-size:20px;margin:0 0 6px}.b3-o{width:190px;padding:5px 6px 7px}.b3-o img{aspect-ratio:auto;height:calc(100vh - 205px);height:calc(100dvh - 205px);min-height:110px}}.b3-p{background:#F6ECD2;border:3px double #8A5A2B;transform:rotate(-.6deg);background-image:repeating-linear-gradient(transparent 0 27px,rgba(120,150,190,.18) 27px 28px)}.b3-t{font-weight:900;letter-spacing:2px;color:#2E6B3A}.b3-o{border-style:solid}.b3-o b{background:#2E6B3A}';

/* ================= ⑤ PLAY SCREEN — the shared bar + the 3D safari (CreatursuePlay) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, shading: true /* 🎚️ 3d-q1 ⚙️ Shading: High · Mid · Low */, onFit: () => {}});
const cv = $('cv');
let PLAY = null, PLAY_P = null, PLAY_SEA = null;   /* PLAY_SEA: which world this page visit holds (null = none yet) */
function playReady(go){
  if(PLAY) return go(PLAY);
  if(!PLAY_P){ PLAY_SEA = isSea(); PLAY_P = (PLAY_SEA ? CreatursueDive : CreatursuePlay).boot({canvas: cv, root: $('stage'), player: S.player}).then(P => { PLAY = P; if(P.dive) window.CS_DIVE = P; return P; }); }
  PLAY_P.then(go, () => { PLAY_P = null; G = null; UI.toast('📡 The 3D world did not load — check the internet, then tap Start again', 'err'); showScreen('menu'); });
}
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(PLAY) PLAY.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
function startGame(lvl, net){ let built; const ready = new Promise(r => { built = r; });   /* 👥 net = the trip of a friend's camp (CreatursueLink) */
  hideResult(); if(Cover) Cover.hide();
  const L = levelFor(lvl, PICK.size), book = loadBook(S.player);
  G = {lvl, L, book, pz: {}, paused: false, over: false, photos: 0, stars: 0, actions: 0, pages: 0, t0: performance.now(), sum: null};
  const g0 = G, sea = isSea(), trip = sea ? 'dive' : 'safari', mySeed = Number((location.search.match(/[?&]seed=(\d+)/) || [])[1]) || 0;
  BAR.level(L.emoji + ' ' + L.name + ' · ' + L.em2 + ' ' + L.size.toUpperCase(), ''); BAR.score(0); hud();
  showScreen('play'); BAR.fit(); if(window.CreatursueJourney) CreatursueJourney.to(MAP);   /* 🧭 cs-trv1 */
  playReady(P => { if(G !== g0) return;
    window.CS_PLAY = P;   /* tests */
    const av = myAvatar(), pick = P.CH && P.CH.basePick ? P.CH.basePick(av, {name: S.player, lang: ls.get('lang') || 'en', words: BODY_W[ls.get('lang') === 'th' ? 'th' : 'en'], css: BODY_CSS}) : Promise.resolve();
    pick.catch(() => {}).then(() => { if(G !== g0) return; noteTime();
    const film = !net && filmOn() && P.film ? CreatursueWelcome.ready(P, {map: MAP, lang: ls.get('lang') || 'en', root: $('stage'), on: () => { CreatursueWelcome.seen(MAP, ls.set); FILM_AGAIN = false; }}) : Promise.resolve(null);   /* 🎬 cs-wel1 */
    P.prep({net: net || null, free: !!net, welcome: !net && filmOn() ? CreatursueWelcome.starOf(MAP) : null, type: MAP, level: lvl, size: sea ? L.size.toUpperCase() : L.size, seed: net ? net.seed : mySeed || (Date.now() >>> 0) ^ 0x5eed, book, avatar: av, player: S.player, time: PICK.time, hints: CE.LEVELS[lvl].hints, lesson: !book.float, arrive: net ? null : (location.search.match(/[?&]arrive=([a-z]+)/) || [])[1] || true, on: {   /* 🎬 cs-arr1: a random scene at the start (tests: ?arrive=nap, none = off) */
      stamp(){ book.float = Date.now(); saveBook(S.player, book); },   /* 🪸 the float lesson comes once per player */
      photo: r => { if(G !== g0) return; G.photos++; G.stars += r.stars; if(BAG && CE.ALL[r.id]) BAG.snap(r.id); if(r.action) G.actions++; const full = r.full && r.tick !== false; if(full) G.pages++; saveBook(S.player, book); if(CE.ALL[r.id]) savePhoto(S.player, r.id, r.pic, r.stars); const land = () => { if(G !== g0) return; hud(); if(full || !UISound.did) UISound.play(full ? 'success' : 'pop'); else UISound.did('put', 'paper', {size: 0.3, or: 'pop'}); }; if(r.later) r.later(land); else land();   /* 🔊 snd-7: the shutter first, this when the photo lands */
        const words = () => { if(G !== g0) return;
        if(full) say('📖 Page full! +100 · 🎯 Field test waiting in the book', 'big'); else if(r.up) say('⭐'.repeat(r.trip) + ' ' + ['', 'A good ' + trip + '! Keep going…', 'A great ' + trip + '! Keep going…', 'A master ' + trip + '! Snap on as long as you like'][r.trip], 'big'); else if(r.moving) say('🎬 Caught it on the move!', 'good'); else if(r.action) say('🎬 Action shot!', 'good'); }; if(r.later) r.later(words, 1); else words(); },   /* 🎇 vfx-12: first the picture, then the words */
      miss: () => { hud(); }, say: (t, rank) => { if(G === g0) say(t, rank || 'small'); },
      end: sum => { if(G !== g0) return; G.over = true; G.sum = sum; finishGame(); }}}).then(walk => film.then(F => { if(G !== g0) return; if(window.CSRoom) CSRoom.arm(P); P.trip(walk); return F && F.play(); })).then(() => { if(G !== g0) return built(); packBag(P, L, lvl, book); built(); if(!net && !sea && TOGETHER()) CSRoom.open(true);
    G.mood = startMood();
    if(sea) setTimeout(() => { if(G === g0) say('Walk into the water, or find your boat 🚤', 'small'); }, 900);
    else UI.banner && UI.banner(L.guided ? LANDS[MAP] && LANDS[MAP].words && LANDS[MAP].words.start || '📷 Lift the camera — ' + (MAP === 'river' ? 'a stork' : 'the elephant') + ' is waiting by the trail!' : 'Snap as many as you like, then go back to camp ◀', {icon: GAME_ICON});
    }); }); });
  return ready;
}
/* 🎬 cs-wel1: Tokay's welcome comes by itself the first time a child opens a map; the start screen can play it again */
let FILM_AGAIN = false;
const filmOn = () => !!window.CreatursueWelcome && CreatursueWelcome.has(MAP) && (FILM_AGAIN || CreatursueWelcome.due(MAP, ls.get));
function filmChip(){ if(!window.CreatursueWelcome || !CreatursueWelcome.has(MAP)) return; const on = filmOn(), th = ls.get('lang') === 'th', b = document.createElement('button'); b.className = 'opt film'; b.id = 'film-chip'; b.setAttribute('data-sound', 'pop'); b.setAttribute('aria-pressed', on);
  b.textContent = th ? (on ? '🎬 ตุ๊กแกจะมาต้อนรับก่อนออกเดิน' : '🎬 ดูตุ๊กแกต้อนรับอีกครั้ง') : on ? "🎬 Starts with Tokay's welcome" : "🎬 Watch Tokay's welcome again"; b.onclick = () => { if(on && !FILM_AGAIN) ls.set('welcome_' + MAP, 1); else FILM_AGAIN = !FILM_AGAIN; renderSetup(); }; $('opt-list').appendChild(b); gfPick(b, on); }
/* 🎒 cs-bag1: the backpack on the walk (CreatursueBag): the walk waits while it is open */
let BAG = null;
function dropBag(){ if(BAG) BAG.destroy(); BAG = null; if(PLAY && PLAY.camp){ PLAY.camp.drop(); PLAY.camp = null; } }
function packBag(P, L, lvl, book){ dropBag(); lightFire(P, L, lvl, book); if(!window.CreatursueBag) return; const g0 = G, up = () => { const s = P.state(); return s && !s.done && !s.lens && !s.lift && !(P.dive && s.look > 0.02); };   /* 🪸 cs-m6d: the ocean too (P.dive, no L) */
  BAG = CreatursueBag.make({root: $('stage'), map: MAP, ids: BOOK_IDS(), book, lang: ls.get('lang') || 'en', onLang: l => ls.set('lang', l), can: () => G === g0 && !G.over && !G.paused && !BOOK && up(),
    live: () => { const s = P.state(); return s ? P.dive ? {out: s.out.filter(c => !c.zz).map(c => c.id), zz: s.out.filter(c => c.zz).map(c => c.id), time: s.time, size: 'm', level: 0} : {out: s.out.filter(c => c.state !== 'gone').map(c => c.id), time: s.time, size: L.size, level: lvl} : null; },
    onOpen: () => setPaused(true, 'bag'), onClose: () => setPaused(false, 'bag'), openPage: (id, back) => openBook(id, () => back(ls.get('lang') || 'en'), true)}); }
/* 🏕️ cs-camp1 (Aowu 2026-12-26 08:17 to 08:19): sit at the camp fire with Tokay, choose the time of day, or travel to another map */
function lightFire(P, L, lvl, book){ if(!window.CreatursueCamp || !P.hour || !P.world().sitting) return; const g0 = G, lang = () => ls.get('lang') || 'en', shut = Object.keys(CreatursueCamp.ON).filter(k => !PLACES.some(p => p.k === k)).map(k => ({k, soon: true}));
  const pickNow = () => CT.best({book, map: MAP, ids: BOOK_IDS(), level: 1, size: PICK.size, last: lastTimes()});
  P.camp = CreatursueCamp.make({P, map: MAP, lang, root: $('stage'), times: isSea() || (LANDS[MAP] || {}).times ? timesFor(1) : null, friends: TOGETHER() && !isSea() ? () => CSRoom.open() : null, agree: window.CSRoom ? Object.assign((k, v) => CSRoom.agree(k, v), {on: () => CSRoom.on}) : null, places: PLACES.map(p => ({k: p.k})).concat(shut), best: pickNow, why: t => CT.why(t, lang()), can: () => G === g0 && !G.over && !G.paused && !BOOK,
    found: k => { const ids = BOOK_IDS(k); return [ids.filter(id => CE.pageState(book, id).g > 0).length, ids.length]; }, onTime: t => { PICK.auto = false; PICK.time = t; noteTime(); }, after: () => hud(), onTravel: k => travelTo(k)}); }
/* 🗺️ the photos and the score of this walk are saved first, then the next map opens like from the start screen */
function travelTo(k){ if(!G || !PLACES.some(p => p.k === k)) return; if(!G.over) finishGame(true, true); stopMood(); dropBag(); if(PLAY) PLAY.stop(); G = null; hideResult(); MAP = k; ls.set('map', k); loadTime(); renderSetup(); startSetup(); }
function say(text, rank){ if(BOOK || document.querySelector('.csb')) return;   /* cs-w9: no caption over the open book or a field test */ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); else if(UI.toast) UI.toast(text); }catch(e){} }
function scoreNow(){ return G ? CE.score({map: MAP, size: G.L.size, level: G.lvl, photos: G.photos, stars: G.stars, pages: G.pages}) : 0; }
function hud(){ if(!G) return; BAR.score(scoreNow()); const n = CE.tripStars(G.photos); BAR.count('photos', '📷', G.photos + (n ? ' ' + '⭐'.repeat(n) : ''), 'Photos of this trip (⭐ at 3, 6 and 10)'); }
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }

/* ================= ⑦ END + SAVE — the shared 🏁 card, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: isSea() ? '🐚' : '🏕️', title: isSea() ? 'Back to the beach?' : 'Back to base camp?', body: G.photos ? 'You have ' + G.photos + (G.photos === 1 ? ' photo' : ' photos') + '. Read your field notes ' + (isSea() ? 'on the beach?' : 'at camp?') : LANDS[MAP] && LANDS[MAP].words && LANDS[MAP].words.leave || 'No photos yet. The ' + (isSea() ? 'ocean' : 'forest') + ' will wait for you.', okText: isSea() ? 'Back to the beach' : 'Back to camp', cancelText: isSea() ? 'Keep diving' : 'Keep exploring'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(!ok) return; if(G.photos && PLAY && PLAY.finish()) return;   /* → on.end → the field notes card */ finishGame(true); backToMenu(); });
}
function backToMenu(){ if(window.CSRoom && CSRoom.on) CSRoom.leave(); stopMood(); dropBag(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(PLAY) PLAY.stop(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(quiet, stay){
  if(!G || G.done) return; G.done = true; if(!stay && window.CSRoom && CSRoom.on) CSRoom.leave(); dropBag(); const thisGame = G, L = G.L, st = PLAY && PLAY.state(), sum = G.sum || {cleared: false, tripStars: 0, photos: G.photos, stars: G.stars, actions: G.actions, t: st ? st.t : 0, seen: {}};
  const cleared = !!sum.cleared, secs = Math.max(1, Math.round(sum.t || (performance.now() - G.t0) / 1000)), score = scoreNow();
  const stars = sum.tripStars | 0;   /* ⭐ 3 · ⭐⭐ 6 · ⭐⭐⭐ 10 photos */
  const firstClear = cleared && !((S.progress[S.player] || {}).tokens || []).includes(BADGES[G.lvl]);
  stopMood(); saveBook(S.player, G.book);
  if(G.photos > 0) saveWin(G.lvl, {timeSec: secs, stars, score, theme: L.theme, cleared, stats: {photos: G.photos, actionShots: G.actions, photoStars: G.stars, games: 1}});
  if(quiet) return;
  const trip = isSea() ? 'dive' : 'safari', hasNext = cleared && G.lvl < LEVELS.length - 1, more = CE.GOALS.find(g => g > G.photos), seen = Object.keys(sum.seen || {}).map(id => CE.ALL[id].em + ' ×' + sum.seen[id]).join('  ');
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: true, icon: '📖',
      title: [isSea() ? 'Back on the beach!' : 'Back at camp!', 'Field notes: a good ' + trip + '!', 'Field notes: a great ' + trip + '!', 'Field notes: a master ' + trip + '!'][stars], sub: 'Tokay glued ' + G.photos + (G.photos === 1 ? ' photo' : ' photos') + ' into the book' + (more ? ' · ' + more + ' photos = ' + '⭐'.repeat(stars + 1) : ''), stars,
      steps: GAME_STEPS, misses: 0, first: firstClear,
      score, stats: [['📷', G.photos + ' photos'], ['⭐', G.stars + ' stars'], ['🎬', G.actions + ' action']].concat(G.pages ? [['📖', G.pages + (G.pages === 1 ? ' full page' : ' full pages')]] : [], [['🐾', seen || '—']]),
      save: 'Saving your field notes…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('way', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: hasNext ? 'Try ' + wayEm(G.lvl + 1) + ' ' + levelName(G.lvl + 1) + ' ▶' : '', extra: [{text: '📖 Field book', id: 'cs-r-book', fn: () => { hideResult(); openBook(null, () => { if(G === thisGame) $('result').classList.remove('hidden'); }); }}]});
  }, PLAY && PLAY.fx && !quiet ? 1900 : 200);   /* 🎇 vfx-12: the photos come home first */
}
const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ if(DEMO) return; const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveWin(lvlIdx, extra, tries){
  tries = tries || 0; const name = S.player;
  if(DEMO){ const p = progressOf(name); if(extra.cleared) p.unlocked = Math.max(p.unlocked || 0, lvlIdx + 1); try{ localStorage.setItem('sp_starter_prog:' + name, JSON.stringify(p)); }catch(e){} return; }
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

/* ================= ⑧ BOOT — one server call, then the cover ================= */
function boot(){
  UI.loading(GAME_ID);
  try{ google.script.url.getLocation(l => { const c = l && l.parameter && l.parameter.link; if(c) LINK_CODE = c; }); }catch(e){}
  google.script.run.withSuccessHandler(d => {
      UI.loaded();
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {};
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: pauseGame});
      flushPending();
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(DEMO ? 'hopper' : GAME_ID, CURRENT_PLAYER);   // the demo borrows Hopper's boot call (players + avatars); a real game asks for its own
}
boot();
