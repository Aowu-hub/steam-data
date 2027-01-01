
window.SP_PAGE = SP_TV[0];   // page name for the 💬 Tell us button
const WEBAPP_URL = SP_TV[1];
const AGE_OPTIONS = ['4-5','6-7','8-9','10+'];
// Paint in the last look used on this device straight away (no flash).
UI.applyTheme(UI.cachedTheme(''));

const NAV_KIND = {home:'home', gameroom:'rooms', achievements:'trophy', setup:'admin', room:'room', collection:'collection', station:'station'};   // 📺 st-1: + station
try{ if(UI.KINDS && !UI.KINDS.station) UI.KINDS.station = ['📺', 'Opening the TV Game Station', 'bob']; }catch(e){}   // 📺 st-1: the loader kind (LinkKit adds the same on pages that load it)
// My Room: opens the Family Room page straight inside the picked player's own room.
function goMyRoom(){
  if(!selectedPlayer){ UI.toast('👆 Pick a player first — then open their room', 'info'); return; }
  UI.go(WEBAPP_URL + '?page=room&game=my&player=' + encodeURIComponent(selectedPlayer), 'myroom');
}
// 🧍 fh-2b: your own room with the dressing room open
function goAvatar(){
  if(!selectedPlayer){ UI.toast('👆 Pick a player first, then change their avatar', 'info'); return; }
  UI.go(WEBAPP_URL + '?page=room&game=avatar&player=' + encodeURIComponent(selectedPlayer), 'room');
}
function paintAvatarBtn(){ const n = selectedPlayer || lastHere() || (allPlayers[0] || {}).Name, t = document.getElementById('avatar-btn-name'); if(t) t.textContent = selectedPlayer ? 'Change ' + selectedPlayer + "'s avatar" : 'Change my avatar'; if(n) DashTop.body(document.getElementById('avatar-btn-pic'), n); }
function goNav(page){
  UI.go(WEBAPP_URL + '?page=' + page + (selectedPlayer ? '&player=' + encodeURIComponent(selectedPlayer) : ''), NAV_KIND[page] || 'nav');
}

let allPlayers = [];
let selectedPlayer = null;
let selectedAge = null;
let CACHED_SETTINGS = null; // reused by letsPlay() so it can navigate synchronously

/* ---------- LOOKS ---------- */
function themeMeta(key){ return UI.THEMES.find(t => t.key === key) || UI.THEMES[0]; }
// The Dashboard shows the selected player's look, or the family default.
function currentLook(){ return UI.themeFor(CACHED_SETTINGS, selectedPlayer); }
function showLook(){
  const key = UI.applyTheme(currentLook());
  UI.rememberTheme(selectedPlayer || '', key);
  if(selectedPlayer) UI.rememberTheme('', key); // next visit paints in the last player's look
  const m = themeMeta(key);
  document.getElementById('look-ico').textContent = m.icon;
  document.getElementById('look-name').textContent = selectedPlayer ? m.name : 'Pick a player first';
}
let lookChoice = null;
function openLook(){
  if(!selectedPlayer){ UISound.play('error'); UI.toast('Tap a player first, then pick their look'); return; }
  lookChoice = currentLook();
  UI.THEMES.forEach(t => UI.loadThemeFonts(t.key)); // so every preview shows its own letters
  document.getElementById('look-title').textContent = 'Pick ' + selectedPlayer + "'s look";
  renderLookGrid();
  document.getElementById('look-sheet').classList.remove('hidden');
}
function renderLookGrid(){
  const box = document.getElementById('look-grid'); box.innerHTML = '';
  UI.THEMES.forEach(t => {
    const b = document.createElement('button');
    b.className = 'look-tile' + (lookChoice === t.key ? ' on' : '');
    b.setAttribute('data-theme', t.key);
    b.setAttribute('data-sound', 'pop');
    b.innerHTML =
      '<div class="pv"><div class="pv-card"><b>Aa</b><span class="pv-btn">Play ▶</span></div>' +
      '<div class="pv-dots"><i style="background:var(--terracotta)"></i><i style="background:var(--mustard)"></i><i style="background:var(--sage)"></i><i style="background:var(--dusty-blue)"></i></div></div>' +
      '<div class="look-meta"><span class="ic">' + t.icon + '</span><span><b>' + t.name + '</b><small>' + t.tag + '</small></span></div>';
    if(window.Isle && Isle.preview){ const pv = b.querySelector('.pv'); pv.classList.add('isle-pv'); pv.style.background = Isle.preview(t.key); }   // 🏝️ is-2: the tile shows the island you move to
    b.onclick = () => { lookChoice = t.key; UI.applyTheme(t.key); renderLookGrid(); };
    box.appendChild(b);
  });
}
function closeLook(revert){
  document.getElementById('look-sheet').classList.add('hidden');
  if(revert) showLook();
}
function saveLook(btn){
  const key = lookChoice, who = selectedPlayer;
  withPin(who, 'Only ' + who + ' can change ' + who + "'s look.").then(pin => { if(!pin) return;
  UI.call('savePlayerTheme', [who, key, pin], {btn: btn, kind: 'look', text: 'Saving look'}).then(() => {
    CACHED_SETTINGS = Object.assign({}, CACHED_SETTINGS, {['Theme_' + who]: key});
    closeLook(false); showLook(); renderPlayers();
    UISound.play('success');
    UI.toast(who + "'s look: " + themeMeta(key).name + ' ' + themeMeta(key).icon);
  }).catch(e => pinFailed(who, e)); });
}
addEventListener('isle-look', () => { if(allPlayers.length) renderPlayers(); });   // 🏝️ is-2: another look = another island = the houses in its colours
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !document.getElementById('look-sheet').classList.contains('hidden')) closeLook(true); });

/* ---------- PLAYER PIN for look + title (stays unlocked for the day on this device) ---------- */
function hasPin(name){ return !!(CACHED_SETTINGS['PlayerPIN_' + name] || CACHED_SETTINGS['PlayerPIC_' + name]); }
function withPin(name, why){ return UI.playerPin({name, hasPin: hasPin(name), why}).then(pin => { if(pin && !hasPin(name)) CACHED_SETTINGS = Object.assign({}, CACHED_SETTINGS, {['PlayerPIN_' + name]: 'set'}); return pin; }); }
function pinFailed(name, e){ if(/PIN/.test(String(e && e.message))) UI.forgetDayPin(name); }

/* ---------- TITLES (earned in the games, one shown under each name) ---------- */
let TITLES = {players: {}, meta: []}, titleChoice = '';
function titleOf(name){ const p = TITLES.players[name]; if(!p || !p.chosen) return null; return TITLES.meta.find(t => t.id === p.chosen) || null; }
function showTitle(){
  const t = selectedPlayer ? titleOf(selectedPlayer) : null, n = selectedPlayer && TITLES.players[selectedPlayer] ? TITLES.players[selectedPlayer].unlocked.length : 0;
  document.getElementById('title-ico').textContent = t ? t.icon : '🏷️';
  document.getElementById('title-name').textContent = !selectedPlayer ? 'Pick a player first' : t ? t.name : n + ' unlocked';
}
function openTitles(){
  if(!selectedPlayer){ UISound.play('error'); UI.toast('Tap a player first, then pick their title'); return; }
  const p = TITLES.players[selectedPlayer] || {chosen: '', unlocked: ['newcomer']};
  titleChoice = p.chosen || '';
  document.getElementById('title-title').textContent = 'Pick ' + selectedPlayer + "'s title (" + p.unlocked.length + ' of ' + TITLES.meta.length + ' earned)';
  renderTitleGrid();
  document.getElementById('title-sheet').classList.remove('hidden');
}
function renderTitleGrid(){
  const p = TITLES.players[selectedPlayer] || {unlocked: ['newcomer']}, box = document.getElementById('title-grid'); box.innerHTML = '';
  const none = document.createElement('button'); none.className = 'title-tile' + (titleChoice === '' ? ' on' : ''); none.setAttribute('data-sound', 'pop');
  none.innerHTML = '<span class="ic">🚫</span><span><b>No title</b><small>Show just my name</small></span>'; none.onclick = () => { titleChoice = ''; renderTitleGrid(); }; box.appendChild(none);
  const order = TITLES.meta.slice().sort((a, b) => (p.unlocked.indexOf(b.id) !== -1) - (p.unlocked.indexOf(a.id) !== -1));
  order.forEach(t => {
    const open = p.unlocked.indexOf(t.id) !== -1, b = document.createElement('button');
    b.className = 'title-tile' + (open ? '' : ' locked') + (titleChoice === t.id ? ' on' : ''); b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="ic">' + t.icon + '</span><span><b>' + UI.esc(t.name) + '</b><small>' + (open ? 'Earned ✓' : UI.esc(t.hint)) + '</small></span>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast('🔒 ' + t.hint); return; } titleChoice = t.id; renderTitleGrid(); };
    box.appendChild(b);
  });
}
function closeTitles(){ document.getElementById('title-sheet').classList.add('hidden'); }
function saveTitle(btn){
  const who = selectedPlayer, id = titleChoice;
  withPin(who, 'Only ' + who + ' can change ' + who + "'s title.").then(pin => { if(!pin) return;
  UI.call('savePlayerTitle', [who, id, pin], {btn: btn, kind: 'save', text: 'Saving title'}).then(() => {
    (TITLES.players[who] = TITLES.players[who] || {unlocked: []}).chosen = id;
    closeTitles(); showTitle(); renderPlayers(); UISound.play('success');
    const t = titleOf(who); UI.toast(t ? who + ' is now ' + t.icon + ' ' + t.name + '!' : who + ' shows no title');
  }).catch(e => pinFailed(who, e)); });
}
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !document.getElementById('title-sheet').classList.contains('hidden')) closeTitles(); });

function onSettings(settings){
  CACHED_SETTINGS = settings || {};
  UISound.applySettings(CACHED_SETTINGS);
  showLook();
}

// Who's playing: each player's own avatar (head + shoulders) inside the coloured circle.
function avatarOf(name){ let a = null; try { a = JSON.parse(CACHED_SETTINGS['Avatar_' + name] || 'null'); } catch(e){} return a ? fixAv(a) : defaultAvatar(name); }
// Who's playing tiles: the WHOLE avatar (pets, rides and held things fit thanks to drawPreviewCanvas).
function paintBody(cv, name){
  if(!cv) return;
  try { drawPreviewCanvas(cv, avatarOf(name), {name: '', t: 1.2, pose: {eyes: 'happy'}}); }
  catch(e){ paintFace(cv, name); }
}
// as-2 🎭 the 👋 tiles come alive: every few seconds one player does an act (their own 🎭 signature act or a shared idle / happy one)
let TILE_ACT_T = 0, TILE_ACT_RAF = 0;
function startTileActs(){
  clearTimeout(TILE_ACT_T); cancelAnimationFrame(TILE_ACT_RAF);
  if(!window.Acting || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const next = () => { TILE_ACT_T = setTimeout(playTileAct, 3800 + Math.random() * 2600); };
  const playTileAct = () => {
    const tiles = Array.from(document.querySelectorAll(document.querySelector('.hs-hall') ? '.hs-kid' : '.hs-up:not([data-still]),.hs-door')).filter(t => t.offsetParent);
    if(document.hidden || !tiles.length){ next(); return; }
    const tile = tiles[Math.floor(Math.random() * tiles.length)], cv = tile.querySelector('canvas'), name = tile.dataset.name;
    const av = avatarOf(name), k = Math.random() < 0.45 ? Acting.sig(av) : Acting.pick(Math.random() < 0.5 ? 'happy' : 'idle', {who: name}), who = {name: '', av, dir: 1};
    let f; try { f = Acting.fit(who, [k], cv.width, cv.height, {ride: 'keep', pad: 6}); } catch(e){ next(); return; }
    const g = cv.getContext('2d'), t0 = performance.now();
    const step = now => { const t = (now - t0) / 1000; if(!cv.isConnected){ next(); return; }
      if(t > 2.6){ paintBody(cv, name); next(); return; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); try { Acting.draw(g, who, f.x, f.y, f.k, k, {t, ride: 'keep'}); } catch(e){ paintBody(cv, name); next(); return; }
      TILE_ACT_RAF = requestAnimationFrame(step); };
    TILE_ACT_RAF = requestAnimationFrame(step);
  };
  next();
}
function paintFace(cv, name){
  if(!cv) return; const g = cv.getContext('2d'), w = cv.width, k = w / 62;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w);
  try { drawAvatar(g, {name: '', av: avatarOf(name), dir: 1, walkT: 0}, w / 2, w + 38 * k, k, {t: 1, still: true, noShadow: true, pose: {eyes: 'happy'}}); } catch(e){ g.fillStyle = '#fff'; g.font = '700 ' + (w * 0.45) + "px SPThai,'Fredoka',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((name || '?').charAt(0).toUpperCase(), w / 2, w / 2); }
}

/* ---------- 🚀 WELCOME SHOW (ws-1): WelcomeShow.html runs the show, the page only reports real loading steps ---------- */
function startWelcomeScreen(){ try { WelcomeShow.start(); } catch(e){ const w = document.getElementById('welcome-loading'); if(w) w.classList.add('hidden'); } }
function markWelcomeLoaded(){ try { WelcomeShow.ready(); } catch(e){ const w = document.getElementById('welcome-loading'); if(w) w.classList.add('hidden'); } }
function welcomeStep(k){ try { WelcomeShow.step(k); } catch(e){} }
(function playBarHeight(){   // 📏 ws-5: distance from the screen bottom to the top of the Let's Play bar → --play-h
  const set = () => { const c = document.querySelector('.play-cta'); if(!c) return; const r = c.getBoundingClientRect(); if(r.height) document.documentElement.style.setProperty('--play-h', Math.round(innerHeight - r.top) + 'px'); };
  addEventListener('resize', set); addEventListener('load', set); document.addEventListener('DOMContentLoaded', set);
  try { new ResizeObserver(set).observe(document.documentElement); } catch(e){}
  // the label ("▶ Let's Play, Aowu!") shrinks only when it doesn't fit (long names, wide look fonts on phones)
  let fitting = false;
  const fit = () => { const btn = document.getElementById('play-btn'); if(!btn || fitting) return; fitting = true;
    btn.style.fontSize = ''; let fs = parseFloat(getComputedStyle(btn).fontSize), n = 0;
    while(btn.scrollWidth > btn.clientWidth + 1 && fs > 12 && n++ < 30){ fs -= 1; btn.style.fontSize = fs + 'px'; }
    fitting = false; set(); };
  const watch = () => { const btn = document.getElementById('play-btn'); if(!btn) return;
    new MutationObserver(fit).observe(btn, {childList: true, characterData: true, subtree: true});
    new MutationObserver(() => setTimeout(fit, 60)).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
    addEventListener('resize', fit); if(document.fonts && document.fonts.ready) document.fonts.ready.then(fit); fit(); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
/* ---------- 🎮 ap-1 APP LOGO in the header (UiKit UI.appLogo + GameLogos 'app'; placement: Claude outputs/logos/app/app-logo-placement.png) ---------- */
(function(){
  let last = '';
  function place(force){
    if(!UI.appLogo || !UI.appLogo.has()) return;
    const head = document.querySelector('.dash-head'), brand = head && head.querySelector('.brand'), btns = head && head.querySelector('.head-btns'), host = document.getElementById('app-logo'), lg = document.getElementById('brand-logo');
    if(!brand || !host || !lg) return;
    const W = innerWidth, H = innerHeight, avail = head.clientWidth - (btns ? btns.offsetWidth : 0) - 16;
    const want = H <= 560 ? 170 : (Math.min(W, H) >= 700 ? 280 : 200), px = Math.floor(Math.min(want, avail));
    const sig = px >= 150 ? 'w' + px : 'b' + (lg.offsetWidth || 44); if(sig === last && !force) return; last = sig;
    if(px >= 150){   // 🏠 wide logo in place of 🧪 + the words
      if(lg.dataset.apKind){ delete lg.dataset.apKind; lg.style.width = lg.style.height = ''; lg.textContent = '🧪'; }
      brand.classList.remove('has-appb'); brand.classList.add('has-app'); UI.appLogo.mount(host, 'wide', px);
    } else {         // too narrow: the round badge in the 🧪 tile, text title kept
      brand.classList.remove('has-app'); brand.classList.add('has-appb'); delete host.dataset.apKind; host.innerHTML = '';
      lg.style.width = lg.style.height = ''; UI.appLogo.mount(lg, 'badge', lg.offsetWidth || 44);
    }
  }
  window.placeAppLogo = place;
  let rq = 0; const later = () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => place()); };
  addEventListener('resize', later); addEventListener('load', later);
  try { new ResizeObserver(later).observe(document.querySelector('.dash-head .head-btns')); } catch(e){}
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => place()); else place();
})();
window.miniShowAvatar = () => (selectedPlayer ? avatarOf(selectedPlayer) : null);   // ⚡ ws-3 mini show: your avatar runs to the Gameroom
/* ---------- 🌟 b6c ⭐ STEP OF THE DAY chip (Motto kit) — one step a day for the whole family; TH for a Thai player; tap = 🪜 ladder ---------- */
let MOTTO_SIG = '';
function paintMottoChip(){
  const c = document.getElementById('motto-chip'); if(!c) return;
  if(!window.Motto){ c.classList.add('hidden'); return; }
  const k = Motto.today(), st = Motto.step(k), ph = Motto.phase(st.phase), lg = selectedPlayer ? Motto.lang(selectedPlayer) : 'en', th = lg === 'th';
  const sig = k + '|' + lg; c.classList.remove('hidden');
  if(sig !== MOTTO_SIG){ MOTTO_SIG = sig;
    c.style.setProperty('--mc-col', ph.col); c.style.setProperty('--mc-ink', ph.ink); c.classList.toggle('th', th); c.dataset.step = k; c.dataset.lang = lg;
    c.setAttribute('aria-label', (th ? 'ขั้นของวันนี้: ' + st.th : 'Step of the day: ' + st.en) + ' — ' + (th ? st.lineTh : st.line) + ' (tap: the 11 Steps of Creation)');
    c.title = th ? 'ขั้นของวันนี้ — แตะเพื่อดู 11 ขั้นของการสร้างสรรค์' : 'Step of the day — tap for the 11 Steps of Creation';
    c.innerHTML = '<span class="mc-star" aria-hidden="true">⭐</span><span class="mc-i" aria-hidden="true">' + st.icon + '</span><b class="mc-n">' + UI.esc(th ? st.th : st.en) + '</b>' +
      '<span class="mc-l">— ' + UI.esc(th ? st.lineTh : st.line) + '</span>'; }
  fitMottoChip();
}
function fitMottoChip(){   // drop pieces until the .sub line fits on ONE line (no extra height, no "…" on the step name)
  const c = document.getElementById('motto-chip'), sub = c && c.parentNode; if(!sub || c.classList.contains('hidden')) return;
  sub.classList.remove('fit1', 'fit2', 'fit3'); if(!sub.clientWidth) return;
  sub.classList.remove('fit4', 'fit5', 'fit6');
  for(const f of ['fit1', 'fit2', 'fit3', 'fit4', 'fit5', 'fit6']){ if(sub.scrollWidth <= sub.clientWidth + 1) break; sub.classList.add(f); }   // 🎪 b5b: 6 steps
}
function openMottoLadder(){
  if(!window.Motto) return; const me = selectedPlayer || 'Guest';
  Motto.sheet({me, sel: Motto.today(), who: selectedPlayer ? {name: selectedPlayer, av: avatarOf(selectedPlayer)} : null,
    onClose: () => { MOTTO_SIG = ''; paintMottoChip(); }});   // the ladder's EN ⇄ ไทย is saved per player → the chip follows
}
(function(){
  let rq = 0; const later = () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(fitMottoChip); };
  addEventListener('resize', later);
  try { new ResizeObserver(later).observe(document.querySelector('.dash-head')); } catch(e){}
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintMottoChip); else paintMottoChip();
  setInterval(() => { if(window.Motto && MOTTO_SIG.split('|')[0] !== Motto.today()) paintMottoChip(); }, 60000);   // past midnight → tomorrow's step
})();

/* ---------- 🎪 b5b FAMILY EVENTS (EventUi kit): 🎪 chip beside ⭐ · event sheet · pinned 📣 cards — everything from the boot payload d.events ---------- */
let EVENTS = null;
function eventLang(){ return selectedPlayer && window.Motto ? Motto.lang(selectedPlayer) : 'en'; }
function paintEventChip(){
  const c = document.getElementById('ev-chip'); if(!c) return;
  if(!window.Events || !Events.ui){ c.classList.add('hidden'); return; }
  try { Events.ui.chip(c, EVENTS, eventLang()); } catch(e){ c.classList.add('hidden'); }
  fitMottoChip();
}
function eventCards(){ try { return window.Events && Events.ui ? Events.ui.newsCards(EVENTS, eventLang()) : []; } catch(e){ return []; } }
function openEventSheet(part){   // part 'cup' = 🏆 the Weekend Cup sheet (b5d)
  if(!window.Events || !Events.ui || !EVENTS) return;
  (part === 'cup' && Events.cup ? Events.cup : Events.ui).sheet({ev: EVENTS, me: selectedPlayer || 'Guest', players: allPlayers.map(p => p.Name), avatarOf,
    go: (route, id) => route === 'gameroom' ? goNav('gameroom') : UI.go(WEBAPP_URL + '?page=' + route + (selectedPlayer ? '&player=' + encodeURIComponent(selectedPlayer) : ''), id),
    onClose: () => { MOTTO_SIG = ''; paintMottoChip(); paintEventChip(); if(LAST_NEWS) renderNews(LAST_NEWS); }});   // EN ⇄ ไทย is per player → chip + cards follow
}

/* ---------- BOOT: one server call + instant paint from the last visit ---------- */
const DASH_CACHE_KEY = 'sp_dash_v2';
let MAIL = {};   // 📬 unopened gifts per player (from the news) → badge on the player tile
function readDashCache(){ try{ return JSON.parse(localStorage.getItem(DASH_CACHE_KEY) || 'null'); }catch(e){ return null; } }
function writeDashCache(d){ try{ localStorage.setItem(DASH_CACHE_KEY, JSON.stringify(d)); }catch(e){} }
function applyDashboard(d){
  liveParts(d);   // 🔁 db-1
  showRev(d && d.rev);   // 🏷️ gr-23
  updateNotice(d && d.rev);   // 🎈 gr-32 Island Post
  if(!d) return;
  TITLES = d.titles || {players: {}, meta: []};
  onSettings(d.settings);
  MAIL = {}; (d.news || []).forEach(n => { if(n.kind === 'mail') MAIL[n.player] = n.count; });
  SEEN = d.seen || {};
  MODES = d.modes || null;   // ✨ modes-2
  LAST_NEWS = d.news || [];
  EVENTS = d.events || null;   // 🎪 b5b
  onPlayers(d.players || []);
  welcomeStep('players'); try { WelcomeShow.cast(allPlayers, avatarOf, CACHED_SETTINGS); } catch(e){}   // 🚀 ws-1: family parade (last player first)
  HOUSE_PTS = d.houses || {}; if(allPlayers.length) renderPlayers();
  renderPodium(d.leaderboard || []); setTimeout(savePics, 2500);
  renderMazeRecord(d.mazeRecords || []);
  renderRecent(d.recent || []);
  renderNews(d.news || []);
  welcomeStep('news');
  renderEyes(d.eyes);
  renderWisDaily(d.wisDaily);
  GD_DAILY = d.gridDaily || null; renderGridDaily();   // 🎴 gr-30
  renderGlobeDaily(d.geDaily);   // 🌋 ge-r14
  welcomeStep('looks');
}
// 👀🧠 Eyes Brain Riot: today's family number (same 8 digits for everyone, one try) + 🏅 brain level = longest number remembered
function renderEyes(e){
  const box = document.getElementById('ebr-daily'); if(!box) return; if(!e || !e.daily){ box.classList.add('hidden'); return; } box.classList.remove('hidden');
  const b = e.daily.board || [], br = e.brain || {}, names = allPlayers.map(p => p.Name).filter(n => br[n] > 0).sort((a, c) => br[c] - br[a]);
  box.innerHTML = '<div class="eh"><b>👀🧠 Today\'s family number</b><button class="sp-btn sp-go sp-sm" style="--game-a:#FF4F9A;--game-b:#7B4DFF" data-sound="pop" onclick="playEyesDaily()">🎯 Play</button></div>' +
    '<div class="eb">' + (b.length ? b.slice(0, 4).map((r, i) => '<span>' + (['🥇', '🥈', '🥉'][i] || '🎖️') + ' ' + UI.esc(r.name) + ' ' + Number(r.score).toLocaleString() + '</span>').join('') : '<span>Nobody yet today — be first!</span>') + '</div>' +
    (names.length ? '<div class="eb brain">' + names.slice(0, 6).map(n => '<span>🏅 ' + UI.esc(n) + ' · Brain level ' + br[n] + '</span>').join('') + '</div>' : '');
}
// 🃏 WisDeck 📅 daily deck: 5 questions, the same for the whole family today (one try each)
function renderWisDaily(w){
  const box = document.getElementById('wd-daily'); if(!box) return; if(!w || !w.date){ box.classList.add('hidden'); return; } box.classList.remove('hidden');
  const b = w.board || [];
  box.innerHTML = '<div class="eh"><b>🃏📅 Today\'s WisDeck daily deck</b><button class="sp-btn sp-go sp-sm" style="--game-a:#FF4F9A;--game-b:#7B4DFF" data-sound="pop" onclick="playWisDaily()">📅 Play</button></div>' +
    '<div class="eb">' + (b.length ? b.slice(0, 4).map((r, i) => '<span>' + (['🥇', '🥈', '🥉'][i] || '🎖️') + ' ' + UI.esc(r.name) + ' ' + Number(r.score).toLocaleString() + ' · ' + r.right + '/5</span>').join('') : '<span>Nobody yet today — 5 questions, be first!</span>') + '</div>';
}
// 🌋 ge-r14 Globearth 🌟 Daily place: one mystery place a day for the family (globearthDaily_: n flags used, 0 = not found)
function renderGlobeDaily(g){
  const box = document.getElementById('ge-daily'); if(!box) return; if(!g || !g.today){ box.classList.add('hidden'); return; } box.classList.remove('hidden');
  const f = g.fam || [], runs = g.runs || {};
  box.innerHTML = '<div class="eh"><b>🌋🌟 Zirky felt a rumble!</b><button class="sp-btn sp-go sp-sm" style="--game-a:#C8642D;--game-b:#2F7FB8" data-sound="pop" onclick="playGlobeDaily()">🚩 Find it</button></div>' +
    '<div class="eb">' + (f.length ? f.slice(0, 4).map(r => '<span>' + (r.n ? '🚩 ' + UI.esc(r.name) + ' · ' + Number(r.n) + (r.n === 1 ? ' flag' : ' flags') : '🌍 ' + UI.esc(r.name) + ' · looked everywhere') + (runs[r.name] > 1 ? ' · 🔥 ' + Number(runs[r.name]) + ' days' : '') + '</span>').join('') : '<span>Nobody has found it today. Be the first!</span>') + '</div>';
}
function playGlobeDaily(){
  if(!selectedPlayer){ UISound.play('error'); UI.toast('👆 Pick a player first'); return; }
  const p = allPlayers.find(x => x.Name === selectedPlayer);
  UI.go(WEBAPP_URL + '?page=globearth&mode=daily&player=' + encodeURIComponent(selectedPlayer) + '&sessionStart=' + Date.now() + '&durationMin=' + screenTimeMinutesForAge(p ? p.Age : ''), 'globearth');
}
// 🎴 gr-30 📡 Gridrone Daily signal: Pip's telegram slip (GridroneDaily.mount) for the picked player + 🍾 Family Post lines (gridroneMail(me).dash)
let GD_DAILY = null, GD_POST = {};
function renderGridDaily(){
  const box = document.getElementById('gd-daily'), d = GD_DAILY; if(!box) return;
  if(!d || !d.today || typeof GridroneDaily === 'undefined'){ box.classList.add('hidden'); return; } box.classList.remove('hidden');
  const me = selectedPlayer || '', post = me && GD_POST[me];
  box.innerHTML = '<div class="gd-slip"></div>' + (post && post.length ? '<div class="gd-post">' + post.slice(0, 3).map(l => '<span>' + UI.esc(l) + '</span>').join('') + '</div>' : '');
  GridroneDaily.mount(box.firstChild, {day: d.today, me, fam: d.fam || [], runs: d.runs || {}, days: (d.days || {})[me] || [], players: allPlayers.map(p => p.Name), tier: GridroneDaily.tierOf(me, (allPlayers.find(p => p.Name === me) || {}).Age), small: true, book: !!me, btn: me ? '' : '🛸 Pick a player, then fly', onFly: playGridDaily});
  if(me && !(me in GD_POST) && typeof google !== 'undefined' && google.script){ GD_POST[me] = null;
    google.script.run.withSuccessHandler(r => { GD_POST[me] = (r && r.ok && r.dash) || []; if(selectedPlayer === me && GD_POST[me].length) renderGridDaily(); }).withFailureHandler(() => { GD_POST[me] = []; }).gridroneMail(me); }
}
function playGridDaily(){
  if(!selectedPlayer){ UISound.play('error'); UI.toast('👆 Pick a player first'); return; }
  const p = allPlayers.find(x => x.Name === selectedPlayer);
  UI.go(WEBAPP_URL + '?page=gridrone&mode=signal&player=' + encodeURIComponent(selectedPlayer) + '&sessionStart=' + Date.now() + '&durationMin=' + screenTimeMinutesForAge(p ? p.Age : ''), 'gridrone');
}
function playWisDaily(){
  if(!selectedPlayer){ UISound.play('error'); UI.toast('👆 Pick a player first'); return; }
  const p = allPlayers.find(x => x.Name === selectedPlayer);
  UI.go(WEBAPP_URL + '?page=wisdeck&game=daily&player=' + encodeURIComponent(selectedPlayer) + '&sessionStart=' + Date.now() + '&durationMin=' + screenTimeMinutesForAge(p ? p.Age : ''), 'wisdeck');
}
function playEyesDaily(){
  if(!selectedPlayer){ UISound.play('error'); UI.toast('👆 Pick a player first'); return; }
  const p = allPlayers.find(x => x.Name === selectedPlayer);
  UI.go(WEBAPP_URL + '?page=eyesbrain&game=daily&player=' + encodeURIComponent(selectedPlayer) + '&sessionStart=' + Date.now() + '&durationMin=' + screenTimeMinutesForAge(p ? p.Age : ''), 'eyes-brain');
}
// 👋 Dashboard guide: what is what and how it all works (first visit on this device, then the ❓ Guide button).
function dashGuide(){
  return [
    {icon: '🧪', title: 'Welcome to STEAM Playground!', body: 'A place to play games that train **Science, Tech, Engineering, Art and Math** — and to build your own avatar, room and family world. Swipe or tap Next for a quick tour.'},
    {icon: '👋', title: "Who's playing?", lines: [['👆', 'Tap your **house** to go in, then tap yourself. Players who are online stand above their roof.'], ['➕', '**New player**: type a name and pick an age — games are matched to the age.'], ['🎨', '**My look** changes the colours of every page; **My title** shows a title you earned.'], ['🔑', 'Your avatar and room can have a PIN so nobody else changes them.']]},
    {icon: '🕹️', title: 'Gameroom', lines: [['🎮', 'Big adventures with 6 levels each, plus mini games for little ones.'], ['👥', 'Some games are for 2 or 3–4 players on one screen.'], ['❓', 'Every game card has a ❓ that shows how to play.']]},
    {icon: '🏡', title: 'Family Room', lines: [['🚶', 'Walk around a big world with the whole family — tap the floor to walk.'], ['💃', 'Tap someone to make them wave or dance; there is a concert stage too.'], ['🌍', 'Pick different worlds from the 🌍 Rooms menu.']]},
    {icon: '🛋️', title: 'My Room', lines: [['🎨', '**Decorate**: move, turn and place your furniture.'], ['🔨', '**Furniture craft**: design new things, paint pictures, show them in your 🏛️ showroom.'], ['📬', 'The red **mailbox** on the wall keeps gifts from your family — tap it to open them.'], ['💝', 'Visit someone\'s room to send them a gift.']]},
    {icon: '📖', title: 'Collection + wardrobe', lines: [['👕', 'Clothes, costumes, pets, wings, laser swords and ride-ons — all unlocked by playing.'], ['📖', 'The Collection shows every item and how to get it.'], ['🐾', 'Adventure miles (from every level you clear) unlock ride-on animals.']]},
    {icon: '🎁', title: 'Every day', lines: [['🎁', '**Daily treasures**: finish today\'s 3 goals for a surprise.'], ['📣', '**What\'s new**: new games, records, close races, mail and 🎂 birthdays.'], ['🏆', '**Achievements**: badges, records and the family leaderboard.']]},
    {icon: '👑', title: 'For grown-ups', lines: [['⏱', 'Screen time per age is set in **Admin** (the grown-up PIN opens it).'], ['🔑', 'Admin can reset a player\'s PIN, hide players and add birthdays.'], ['💬', '**Tell us!** (bottom corner) sends a bug report or an idea.']]}
  ];
}
function openDashGuide(){ UI.guide(dashGuide()); }
/* 🏷️ gr-23 VERSION STAMP (Aowu 2026-12-04): online = "(rev.<commit> · <deploy date + time, Bangkok>)" from Rev.gs (tools/deploy.mjs);
   the 📲 offline app = its build stamp; tests / no stamp = nothing. Painted from the cached Dashboard data at once. */
function updWhen(at, sep){   // "2026-12-18 22:57" → "18 Dec, 22:57" (Bangkok time, as the deploy wrote it)
  const m = /^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/.exec(String(at || '')); if(!m) return String(at || '');
  return (+m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1] + (m[4] ? (sep == null ? ', ' : sep) + m[4] : '');
}
function showRev(r){
  const off = window.SP_BUILD && SP_BUILD.ver;
  // 🎈 gr-32b (Aowu 2026-12-18 23:34): players read WHICH version and WHEN it came — "v26.12.18 · updated 18 Dec, 22:57" (the commit stays in the tooltip)
  const t = w => r && r.rev ? (r.ver ? r.ver + ' · ' : '') + (r.at ? w + updWhen(r.at, w ? ', ' : ' ') : 'rev.' + r.rev) : off ? '(📲 offline ' + off + ')' : '';
  document.querySelectorAll('[data-rev]').forEach(el => { const tx = t(el.classList.contains('rev-line') ? '' : 'updated '); el.textContent = tx; el.title = tx ? 'Version of the app · เวอร์ชันของแอป' + (r && r.rev ? ' (rev.' + r.rev + ')' : '') : ''; });
}
/* 🎈 gr-32 ISLAND POST (Aowu 2026-12-18 13:55 "Build it as shown"): r = getDashboardData.rev = {rev, at, news: {list: [{icon, game, route, lines: [{icon, line}]}], fixes}}.
   Once per update per device (sp_upd_seen = the last 12 revs it saw): a brand-new device just remembers the rev (no postcard; a device that had the Dashboard before gr-32 does get the first one); an update with no
   kid lines (only fixes) stays quiet. Marked seen the moment it is decided, so it never shows twice. 🎈 version line = open it again. */
const UPD_OLD = (() => { try{ return !!localStorage.getItem('sp_dash_v2'); }catch(e){ return false; } })();   // read at load: this device had opened the Dashboard before
const UPD_KEY = 'sp_upd_seen', WN_TINT = ['#CFF2D9', '#E8DCFF', '#FFE3B3', '#CDE9FF', '#FFD9E4', '#FFF1B8'];
let UPD = null, updTimer = 0;
function updateNotice(r){
  if(!r || !r.rev) return;
  const has = !!(r.news && Array.isArray(r.news.list) && r.news.list.length);
  UPD = has ? r : null;
  document.querySelectorAll('[data-rev]').forEach(el => {
    el.classList.toggle('has-upd', has);
    if(has){ el.title = '🎈 What this update brought · ดูของใหม่'; el.onclick = e => { e.preventDefault(); e.stopPropagation(); openUpdate(); }; } else el.onclick = null;
  });
  let seen = []; try{ seen = JSON.parse(localStorage.getItem(UPD_KEY) || '[]'); }catch(e){}
  if(!Array.isArray(seen)) seen = [];
  if(seen.indexOf(r.rev) >= 0) return;   // a list, so an old cached rev never shows again either
  try{ localStorage.setItem(UPD_KEY, JSON.stringify(seen.concat(r.rev).slice(-12))); }catch(e){}
  if((!seen.length && !UPD_OLD) || !has) return;   // brand-new device: remember only
  clearTimeout(updTimer);
  WelcomeShow.whenDone().then(() => { updTimer = setTimeout(openUpdate, 700); });
}
function updDay(at){
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(at || '')); if(!m) return '';
  return ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+m[2] - 1] + ' ' + (+m[3]);
}
function openUpdate(){
  const r = UPD; if(!r || document.querySelector('.wn-dim')) return;
  const n = r.news, fixes = +n.fixes || 0;
  const bal = '<svg class="wn-bal" viewBox="0 0 64 86" aria-hidden="true"><path d="M32 3C16 3 6 15 6 29c0 14 13 24 22 31h8c9-7 22-17 22-31C58 15 48 3 32 3z" fill="#FF6FA8"/><path d="M32 3c-7 0-12 12-12 26 0 14 6 24 8 31h8c2-7 8-17 8-31C44 15 39 3 32 3z" fill="#FFC23D"/><path d="M32 3c-2 0-3 12-3 26 0 14 1 24 1 31h4c0-7 1-17 1-31C35 15 34 3 32 3z" fill="#46D3A6"/><path d="M14 18c3-7 9-11 16-12" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/><path d="M28 60l-3 12M36 60l3 12" stroke="#7a5a3a" stroke-width="1.6"/><rect x="23" y="71" width="18" height="12" rx="3" fill="#B9773E"/><path d="M23 75h18" stroke="#8B5424" stroke-width="1.5"/></svg>';
  const rows = n.list.map((g, i) => '<button class="wn-row' + (g.route ? '' : ' nogo') + '" data-sound="nav" data-i="' + i + '"><span class="wn-ico" style="--c:' + WN_TINT[i % WN_TINT.length] + '">' + UI.esc(g.icon || '🎈') + '</span><span class="wn-txt"><b>' + UI.esc(g.game) + '</b>'
    + (g.lines || []).map(l => '<span>' + (l.icon ? UI.esc(l.icon) + ' ' : '') + UI.esc(l.line) + '</span>').join('') + '</span>' + (g.route ? '<span class="wn-go">Play ›</span>' : '') + '</button>').join('');
  const d = document.createElement('div'); d.className = 'wn-dim';
  d.innerHTML = '<div class="wn" role="dialog" aria-modal="true" aria-label="New on the island">' + bal + '<div class="wn-card"><div class="wn-in">'
    + '<div class="wn-top"><div><span class="wn-rib">🎈 ISLAND POST</span><div class="wn-h">New on the island!</div><p class="wn-sub">The builders\' balloon dropped off an update.</p>'
    + '<span class="wn-ver">' + (r.ver ? '🏷️ ' + UI.esc(r.ver) + ' · ' : '') + '🕘 ' + UI.esc(updWhen(r.at)) + '</span></div>'
    + '<div class="wn-stamp" aria-hidden="true"><div>🏝️<small>' + UI.esc(updDay(r.at)) + '</small></div></div></div>'
    + '<div class="wn-list">' + rows + '</div>'
    + '<div class="wn-foot">' + (fixes ? '<span class="wn-fix">🔧 + ' + fixes + ' little fix' + (fixes > 1 ? 'es' : '') + ' and polish</span>' : '') + '<button class="wn-ok" data-sound="pop">👍 Got it!</button></div>'
    + '</div></div></div>';
  const close = () => { if(d.classList.contains('out')) return; d.classList.add('out'); document.removeEventListener('keydown', esc); setTimeout(() => d.remove(), 230); };
  const esc = e => { if(e.key === 'Escape') close(); };
  d.addEventListener('click', e => {
    if(e.target === d || e.target.closest('.wn-ok')) return close();
    const b = e.target.closest('.wn-row'); if(!b) return;
    const g = n.list[+b.dataset.i]; if(!g || !g.route) return;
    close(); if(g.route === 'gameroom') return goNav('gameroom');
    if(!selectedPlayer){ waitFor(g.route, String(g.route).split('&')[0]); renderPlayers(); document.getElementById('player-grid').scrollIntoView({block: 'center', behavior: 'smooth'}); return; }   // 🎈 pin-2: who will play?
    UI.go(WEBAPP_URL + '?page=' + g.route + '&player=' + encodeURIComponent(selectedPlayer), String(g.route).split('&')[0]);
  });
  document.addEventListener('keydown', esc);
  document.body.appendChild(d);
}
function loadDashboard(){
  const cached = readDashCache();
  WelcomeShow.whenDone().then(() => setTimeout(() => UI.guideOnce('dashboard', dashGuide()), 500));
  WelcomeShow.whenDone().then(() => { try{ if(UI.homeMusic) UI.homeMusic(); }catch(e){} });   // ☕ an-5: cozy lofi after the show   // 🚀 ws-1: never on top of the show
  if(cached){ applyDashboard(cached); markWelcomeLoaded(); }
  welcomeStep('ask');
  google.script.run
    .withSuccessHandler(d => { if(d && d.v != null) LIVE_V = d.v; writeDashCache(d); applyDashboard(d); markWelcomeLoaded(); FRESH = true; if(!document.querySelector('.sl-fly')) wantHouse(); })
    .withFailureHandler(() => {
      if(!cached){ onSettings({}); onPlayers([]); renderPodium([]); renderRecent([]); try { WelcomeShow.cast([]); } catch(e){} }
      markWelcomeLoaded();
      UI.toast('Could not reach the playground data — showing what we have', 'err');
    })
    .getDashboardData();
}
/* ---------- 🔁 db-1 LIVE (Aowu 2026-12-31 13:47 "auto update score and who is online"): FamilyHere says hello once a minute; its stamp changes when anybody saved a result → one quiet call, and only the parts that are different are drawn again.
   Never while the page is hidden, in the balloon scene, with a window open or while somebody types: then it waits for the next hello. ---------- */
let LIVE_V = null, LIVE_BUSY = false; const LIVE = {};
const LIVE_KEYS = ['players', 'settings', 'titles', 'houses', 'leaderboard', 'mazeRecords', 'recent', 'news', 'events', 'eyes', 'wisDaily', 'gridDaily', 'geDaily'];
function liveParts(d){ const ch = {}; if(d) LIVE_KEYS.forEach(k => { const s = JSON.stringify(d[k] === undefined ? null : d[k]); if(LIVE[k] !== s){ LIVE[k] = s; ch[k] = 1; } }); return ch; }
function liveQuiet(){ return FRESH && !LOGGING && !document.hidden && !document.querySelector('.sl-fly,.sl-menu') && ![...document.querySelectorAll('[aria-modal="true"]')].some(e => e.getClientRects().length) && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || ''); }
function liveLook(){
  const v = FamilyHere.version(); if(v == null) return; if(LIVE_V == null){ LIVE_V = v; return; }
  if(v === LIVE_V || LIVE_BUSY || !liveQuiet()) return; LIVE_BUSY = true;
  const off = () => { LIVE_BUSY = false; }, load = () => google.script.run.withSuccessHandler(d => { LIVE_BUSY = false; if(!d || !liveQuiet()) return; LIVE_V = v; writeDashCache(d); applyLive(d); }).withFailureHandler(off).getDashboardData();
  setTimeout(() => { if(window.OfflineApp) OfflineApp.sync().then(load, off); else load(); }, 2500);   // the save that woke us may still be writing its last row; the 📲 offline app fetches the family's news first
}
function applyLive(d){
  const ch = liveParts(d); if(ch.settings) onSettings(d.settings); if(ch.titles) TITLES = d.titles || TITLES; if(ch.houses) HOUSE_PTS = d.houses || {};
  if(ch.news){ MAIL = {}; (d.news || []).forEach(n => { if(n.kind === 'mail') MAIL[n.player] = n.count; }); LAST_NEWS = d.news || []; }
  SEEN = d.seen || SEEN; MODES = d.modes || MODES; if(ch.events) EVENTS = d.events || null;
  if(ch.players){ const old = allPlayers.map(p => p.Name); onPlayers(d.players || []); allPlayers = allPlayers.map((p, i) => ({p, k: old.indexOf(p.Name) < 0 ? 999 + i : old.indexOf(p.Name)})).sort((a, b) => a.k - b.k).map(x => x.p); }   // nobody jumps to another place while you look
  if(ch.players || ch.settings || ch.houses || ch.titles || ch.news) renderPlayers();
  if(ch.leaderboard || ch.settings) renderPodium(d.leaderboard || []);
  if(ch.mazeRecords) renderMazeRecord(d.mazeRecords || []); if(ch.recent) renderRecent(d.recent || []); if(ch.news || ch.events) renderNews(LAST_NEWS);
  if(ch.eyes) renderEyes(d.eyes); if(ch.wisDaily) renderWisDaily(d.wisDaily); if(ch.gridDaily){ GD_DAILY = d.gridDaily || null; renderGridDaily(); } if(ch.geDaily) renderGlobeDaily(d.geDaily);
}
function refreshDashboard(){
  google.script.run.withSuccessHandler(d => { writeDashCache(d); applyDashboard(d); }).getDashboardData();
}

/* ---------- PLAYERS ---------- */
// 👋 Most recent player first: server `seen` (Gameroom opened / last score) or a pick on this device, whichever is newer.
// Sorted only when data arrives, so tiles never jump while you tap them.
let SEEN = {};
function seenAt(name){ let t = Number(SEEN[name]) || 0; try { t = Math.max(t, Number(localStorage.getItem('sp_seen:' + name) || 0)); } catch(e){} return t; }
function onPlayers(players){
  allPlayers = players.filter(p => p.Active === true || p.Active === 'TRUE' || p.Active === '' || p.Active === undefined);
  allPlayers = allPlayers.map((p, i) => ({p, i, t: seenAt(p.Name)})).sort((a, b) => (b.t - a.t) || (a.i - b.i)).map(x => x.p);
  if(selectedPlayer && !allPlayers.some(p => p.Name === selectedPlayer)) selectedPlayer = null;
  if(newDay()) return; const me = !selectedPlayer && UI.me.get(); if(me && hasPin(me) && allPlayers.some(p => p.Name === me)){ pickPlayer(me); return; }   // 🎈 pin-2: still logged in today
  renderPlayers(); updatePlayCta();
}
// 🏠 fh-1: picked in a house, above a roof or in the open door
function pickPlayer(name){ selectedPlayer = name; savePics(); try { localStorage.setItem('sp_seen:' + name, String(Date.now())); } catch(e){} showLook(); showTitle(); renderPlayers(); updatePlayCta(); renderGridDaily(); FamilyHere.beat(); }
let HOUSE_PTS = {};   // 🏠 fh-2: {name: {p, s, g, m}} from the server (HousesServer.gs)
/* ---------- 🎈 pin-2 LOG IN: tap an avatar → "Is this you?" → numbers or pictures → the balloon flies up to the cloud (PinDoor + SkyLogin) ---------- */
let LOGGING = false;
function tapPlayer(name, isNew){
  if(name === selectedPlayer || LOGGING) return Promise.resolve(name === selectedPlayer); LOGGING = true;
  return loginAs(name, isNew).catch(() => false).then(ok => { LOGGING = false; if(ok) flyIn(name); return ok; });
}
async function loginAs(name, isNew){
  if(UI.dayPin(name) && hasPin(name)) return true;   // this device knows them today
  const P = allPlayers.find(p => p.Name === name) || {}, t = titleOf(name), h = HOUSE_PTS[name], house = CACHED_SETTINGS['House_' + name] || '';
  if(!isNew && !(await PinDoor.who({name, house, sub: [t ? t.icon + ' ' + t.name : '', P.Age ? P.Age + ' years old' : ''].filter(Boolean).join(' · '), facts: h && h.p ? [['🏆', 'House points ' + Number(h.p).toLocaleString('en-US')], ['⭐', h.s + ' stars']] : [], paint: c => paintBody(c, name)}))) return false;
  const pin = await PinDoor.login({name, house}); if(!pin) return false;   // the trick half: we are on the Dashboard already
  UI.rememberDayPin(name, pin); CACHED_SETTINGS = Object.assign({}, CACHED_SETTINGS, {['PlayerPIN_' + name]: 'set'}); return true;
}
function flyIn(name){ UI.me.set(name); pickPlayer(name); SkyLogin.fly(() => { const game = nextGame(); playNext(); if(!game){ wantHouse(); wantPet(); } }); }
function logOut(forget){ const name = selectedPlayer; if(!name) return; UI.me.out(name, forget); PetBubble.out(name); SkyLogin.home(() => { selectedPlayer = null; showLook(); showTitle(); renderPlayers(); updatePlayCta(); renderGridDaily(); }); }
function myCodes(){ const name = selectedPlayer, keep = c => { if(c) UI.rememberDayPin(name, c); };   // always asks: a brother or sister may hold this tablet now
  PinDoor.login({name, house: CACHED_SETTINGS['House_' + name] || '', why: 'Only ' + name + ' can change these.'}).then(code => { if(!code) return; keep(code); return PinDoor.keys({name, code, changed: keep}).then(keep); }); }
// a Dashboard left open overnight: a new day starts with nobody logged in
function newDay(){ if(!selectedPlayer || LOGGING || !UI.me.old()) return false; UI.me.out(selectedPlayer, false); selectedPlayer = null; showLook(); showTitle(); renderPlayers(); updatePlayCta(); renderGridDaily(); return true; }
document.addEventListener('visibilitychange', () => { if(!document.hidden) newDay(); });
// a game was tapped in the Gameroom with nobody logged in: it waits here, and opens after the balloon has landed
function waitFor(q, kind, text){ try { sessionStorage.setItem('sp_next', JSON.stringify({q, kind, text, at: Date.now()})); } catch(e){} }
function nextGame(){ try { const n = JSON.parse(sessionStorage.getItem('sp_next') || 'null'); return n && Date.now() - n.at < 600000 && /^[\w-]+(&[\w=%.,:-]*)*$/.test(n.q) ? n : null; } catch(e){ return null; } }
function playNext(){ const n = nextGame(), p = allPlayers.find(x => x.Name === selectedPlayer); if(!n || !p) return; try { sessionStorage.removeItem('sp_next'); } catch(e){}
  UI.go(WEBAPP_URL + '?page=' + n.q + '&player=' + encodeURIComponent(p.Name) + '&sessionStart=' + Date.now() + '&durationMin=' + screenTimeMinutesForAge(p.Age), n.kind || 'game', n.text || 'Opening the game'); }
// 🏠 fh-1: the four friends ask, the player chooses; saved with their own PIN. Moving later = a grown-up in Admin.
function askHouse(name){ HouseQuiz.open({name, body: paintBody, act: (cv, k, t) => { const who = {name: '', av: avatarOf(name), dir: 1}, f = Acting.fit(who, [k], cv.width, cv.height, {ride: 'keep', pad: 6}), g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); Acting.draw(g, who, f.x, f.y, f.k, k, {t, ride: 'keep'}); },
  save: (key, btn) => withPin(name, 'Only ' + name + ' can choose ' + name + "'s house.").then(pin => pin ? UI.call('saveHouse', [name, key, pin], {btn, kind: 'save', text: 'Moving in'}).then(r => { CACHED_SETTINGS = Object.assign({}, CACHED_SETTINGS, {['House_' + name]: r.house}); renderPlayers(); return r.house; }).catch(e => { pinFailed(name, e); return ''; }) : '')}); }
// 🏠 fh-4 (Aowu 2026-12-29 "check why player didnt have the house trigger?"): logged in and no house yet → the four questions open by themselves, once a day for each player ("Later" waits for tomorrow; the button on the cloud is always there).
// Only after the server's own answer (the copy on this device may not know the house yet), and never on top of another window.
let FRESH = false, houseTimer = 0;
function wantHouse(){
  clearTimeout(houseTimer); const name = selectedPlayer, key = 'sp_house_ask:' + name; let left = 120;
  const look = () => {
    if(!name || selectedPlayer !== name || CACHED_SETTINGS['House_' + name] || nextGame() || !allPlayers.some(p => p.Name === name)) return;
    try { if(localStorage.getItem(key) === new Date().toDateString()) return; } catch(e){}
    const busy = !FRESH || LOGGING || document.hidden || document.querySelector('.sl-fly') || [...document.querySelectorAll('[aria-modal="true"]')].some(e => e.getClientRects().length) || !document.getElementById('add-form').classList.contains('hidden');
    if(busy){ if(left-- > 0) houseTimer = setTimeout(look, 700); return; }
    try { localStorage.setItem(key, new Date().toDateString()); } catch(e){}
    askHouse(name);
  };
  WelcomeShow.whenDone().then(() => { clearTimeout(houseTimer); houseTimer = setTimeout(look, 1500); });   // the news card and the guide come first
}
// 🪴 nur-r6: logged in and the own pet wants something → "Mochi is hungry." Visit | Later. Once for each login, never on top of another window
function wantPet(){ const name = selectedPlayer; let left = 60; const look = () => { if(!name || selectedPlayer !== name || nextGame() || PetBubble.known && !PetBubble.tag(name)) return; if(!PetBubble.known || !document.getElementById('add-form').classList.contains('hidden') || document.querySelector('.sl-menu') || !CACHED_SETTINGS['House_' + name] || LOGGING || document.hidden || document.querySelector('.sl-fly') || [...document.querySelectorAll('[aria-modal="true"]')].some(e => e.getClientRects().length)){ if(left-- > 0) setTimeout(look, 900); return; }
  PetBubble.card(name, () => { const p = allPlayers.find(x => x.Name === name) || {}; UI.go(WEBAPP_URL + '?page=nurterrace&player=' + encodeURIComponent(name) + '&sessionStart=' + Date.now() + '&durationMin=' + screenTimeMinutesForAge(p.Age), 'game', 'Opening the garden gate'); }); };
  PetBubble.load(petLook, true); WelcomeShow.whenDone().then(() => setTimeout(look, 1800)); }
function petLook(){ if(allPlayers.length) renderPlayers(); }   // the bubbles came from the server
function lastHere(){ let best = '', t = 0; allPlayers.forEach(p => { let v = 0; try { v = Number(localStorage.getItem('sp_seen:' + p.Name) || 0); } catch(e){} if(v > t){ t = v; best = p.Name; } }); return best; }
// online = seen by the server in the last minutes (FamilyHere) + whoever is picked right now on this device
function onlineNow(){ const on = FamilyHere.list().map(x => x.name); return on.concat(selectedPlayer && on.indexOf(selectedPlayer) < 0 ? [selectedPlayer] : []).filter(n => allPlayers.some(p => p.Name === n)); }
let ONLINE_SIG = '';
const SKY_CLOCK = DashTop.clock(document.createElement('div')); SKY_CLOCK.classList.add('dk', 'sky'); DashTop.clock(document.getElementById('dash-clock'));   // 🕒 db-1: computer = in the header, phone = in the sky beside the cloud
FamilyHere.on(liveLook);   // 🔁 db-1
FamilyHere.on(() => { if(allPlayers.length && onlineNow().sort().join('|') !== ONLINE_SIG) renderPlayers(); });   // only when somebody came or left
function renderPlayers(){
  ONLINE_SIG = onlineNow().sort().join('|');
  const grid = document.getElementById('player-grid');
  document.getElementById('player-count').textContent = allPlayers.length ? allPlayers.length + ' player' + (allPlayers.length === 1 ? '' : 's') : '';
  Houses.street(grid, {players: allPlayers.map(p => p.Name), online: onlineNow(), sel: selectedPlayer, last: lastHere(), saved: n => CACHED_SETTINGS['House_' + n] || '', body: paintBody, stand: DashTop.body, face: paintFace, av: avatarOf, pick: tapPlayer, sky: selectedPlayer, ask: askHouse,
    points: n => HOUSE_PTS[n] || null, info: n => { const p = allPlayers.find(x => x.Name === n) || {}, t = titleOf(n); return {title: t ? t.icon + ' ' + t.name : '', sub: p.Age ? p.Age + ' yrs' : '', mail: MAIL[n]}; }});
  const sky = selectedPlayer || '', hs = sky && CACHED_SETTINGS['House_' + sky] || '', nx = !sky && nextGame();
  SkyLogin.street(grid, {name: sky, house: hs, av: sky ? avatarOf(sky) : null, living: allPlayers.filter(p => hs && CACHED_SETTINGS['House_' + p.Name] === hs).length, ask: nx ? 'Who will play?' : '', change: () => logOut(false), out: () => logOut(true), keys: myCodes, find: sky && !hs ? () => askHouse(sky) : null});   // 🎈 pin-2
  grid.querySelector('.sl-row').appendChild(SKY_CLOCK); DashTop.houses(Houses.scores());   // db-1
  startTileActs();   // as-2 🎭
  PetBubble.load(petLook);   // 🪴 nur-r6
  paintAvatarBtn();
  try { paintMottoChip(); } catch(e){}   // 🌟 b6c: the picked player's language
  try { paintEventChip(); } catch(e){}   // 🎪 b5b
}
function showAddForm(){
  document.getElementById('add-form').classList.remove('hidden');
  document.getElementById('add-error').textContent = '';
  selectedAge = null;
  const ageRow = document.getElementById('age-row'); ageRow.innerHTML = '';
  AGE_OPTIONS.forEach(a => {
    const chip = document.createElement('button');
    chip.className = 'age-chip t-chip'; chip.textContent = a + ' yrs'; chip.setAttribute('data-sound', 'pop');
    chip.onclick = () => { selectedAge = a; Array.from(ageRow.children).forEach(c => c.classList.remove('active')); chip.classList.add('active'); };
    ageRow.appendChild(chip);
  });
  setTimeout(() => { document.getElementById('add-form').scrollIntoView({block: 'center'}); document.getElementById('new-name').focus({preventScroll: true}); }, 50);   // the whole form, button too
}
function hideAddForm(){
  document.getElementById('add-form').classList.add('hidden');
  document.getElementById('new-name').value = '';
}
function submitNewPlayer(btn){
  const name = document.getElementById('new-name').value.trim();
  const errBox = document.getElementById('add-error');
  errBox.textContent = '';
  if(!name){ errBox.textContent = 'Type a name first.'; UISound.play('error'); return; }
  if(!selectedAge){ errBox.textContent = 'Pick an age group.'; UISound.play('error'); return; }
  if(allPlayers.some(p => p.Name.toLowerCase() === name.toLowerCase())){ errBox.textContent = 'That name is already playing here.'; UISound.play('error'); return; }
  UI.call('createProfile', [name, selectedAge], {btn: btn, kind: 'add', text: 'Adding ' + name, quiet: true})
    .then(() => {
      allPlayers.push({Name: name, Age: selectedAge, Active: true});
      hideAddForm(); selectedPlayer = null; renderPlayers(); tapPlayer(name, true);   // 🎈 pin-2: a new player makes their first code
      UISound.play('success');
      UI.toast(name + ' joined the playground!');
      refreshDashboard();
    })
    .catch(err => { UISound.play('error'); errBox.textContent = (err && err.message) ? err.message : 'Could not add that player.'; });
}

/* ---------- TODAY'S TREASURES: 3 items a day, each with a goal; done → claim one evolution step ---------- */
let dailyFor = null, DAILY = null;
const TR_HINT = '<div class="tr-hint"><div class="boxes"><span>🎁</span><span>🎁</span><span>🎁</span></div><b>👆 Pick a player above</b><span>to open today\'s 3 treasures and see the goal for each one</span></div>';
function loadDaily(force){
  if(!selectedPlayer){ dailyFor = null; DAILY = null; document.getElementById('tr-list').innerHTML = TR_HINT; return; }   // no player yet: say how to open them
  if(dailyFor === selectedPlayer && !force) return;
  dailyFor = selectedPlayer; const who = selectedPlayer, box = document.getElementById('tr-list');
  const close = UI.section(box, 'treasure');
  google.script.run.withSuccessHandler(d => { close(); if(who !== selectedPlayer) return; DAILY = d; renderDaily(); })
    .withFailureHandler(() => { close(); dailyFor = null; box.innerHTML = '<div class="recent-empty">Could not load today\'s treasures</div>'; }).getDailyData(who);
}
// 🏭 Artifactory maker strip (af-4): the 3 newest things this player made + bag + 🛠️ Craft
let makerFor = null;
function loadMaker(){
  const box = document.getElementById('maker-strip'); if(!box) return;
  if(!selectedPlayer){ makerFor = null; box.classList.add('hidden'); return; }
  if(makerFor === selectedPlayer) return; makerFor = selectedPlayer; const who = selectedPlayer;
  google.script.run.withSuccessHandler(d => { if(who !== selectedPlayer || !d) return; renderMaker(d); }).withFailureHandler(() => { makerFor = null; }).getArtStrip(who);
}
function renderMaker(d){
  const box = document.getElementById('maker-strip'); box.classList.remove('hidden');
  if(d.skins) try{ localStorage.setItem('sp_artskins', JSON.stringify({v: 1, at: Date.now(), list: d.skins})); }catch(e){}   // 🎮 the family's crafted things → the game skin pickers on this device
  const last = d.last || [];
  box.innerHTML = (last.length ? last.map(() => '<canvas width="104" height="104"></canvas>').join('') : '<canvas width="104" height="104"></canvas>') +
    '<span class="mk-tx"><b>Artifactory</b><small>Craft things to wear and use' + (last.length ? ' · ' + d.made + ' made' : '') + (d.dailyReady ? ' · 📦 a delivery is waiting!' : '') + '</small><small class="th" lang="th">ประดิษฐ์ของไว้ใส่และใช้เอง</small></span>' +
    '<button data-sound="pop" onclick="goArtifactory()">🛠️ Craft</button>';
  box.querySelectorAll('canvas').forEach((c, i) => { const g = c.getContext('2d'), a = last[i]; g.clearRect(0, 0, 104, 104); if(a && window.artDraw) artDraw(g, a.look, 52, 96, 80, 1); else if(window.emo) emo(g, '🏭', 52, 52, 56); });
}
/* 🏝️ is-1: everyone's picture for the Gameroom + Achievements (this device only) */
function savePics(){ try { (allPlayers || []).forEach(p => { const c = document.createElement('canvas'); c.width = 140; c.height = 176; paintBody(c, p.Name); localStorage.setItem('sp_me_pic:' + p.Name, c.toDataURL('image/png')); }); } catch(e){} }
function goArtifactory(){ UI.go(WEBAPP_URL + '?page=artifactory' + (selectedPlayer ? '&player=' + encodeURIComponent(selectedPlayer) : ''), 'craft', 'Opening Artifactory'); }
function renderDaily(){
  const box = document.getElementById('tr-list'); if(!DAILY) return;
  box.innerHTML = DAILY.picks.map(p => {
    const btn = p.full ? '<button class="claim done" data-sound="none">⭐ Complete</button>' : p.claimed ? '<button class="claim done" data-sound="none">✅ Claimed</button>' : p.done ? '<button class="claim go" data-sound="none" data-slot="' + p.slot + '">🎁 Claim!</button>' : '<button class="claim todo" data-sound="none">⏳ To do</button>';
    return '<div class="tr"><canvas width="168" height="196" data-slot="' + p.slot + '"></canvas><b>' + p.icon + ' ' + UI.esc(p.name) + '</b><span class="st">' + (p.full ? 'all ' + p.steps + ' steps' : (p.have ? 'evolve to step ' : 'step ') + (p.have + 1) + ': ' + UI.esc(p.nextStep)) + '</span><span class="goal">' + p.goalIcon + ' ' + UI.esc(p.goal) + '</span>' + btn + '</div>';
  }).join('');
  box.querySelectorAll('canvas').forEach(c => { const p = DAILY.picks.find(x => x.slot === Number(c.dataset.slot)); paintTreasure(c, p); });
  box.querySelectorAll('.claim.go').forEach(b => b.onclick = () => {
    UI.call('claimDaily', [DAILY.player, Number(b.dataset.slot)], {btn: b, kind: 'claim'}).then(r => {
      UISound.play('success'); UI.toast('🎁 ' + r.icon + ' ' + r.name + ' — step ' + r.have + ': ' + r.step + '!');
      DAILY.picks = r.picks; renderDaily();
    }).catch(() => {});
  });
}
// The treasure on the player's own avatar (the next step they'd get).
function paintTreasure(c, p){
  const v = Math.min(p.have, p.steps - 1);
  if(drawThingPreview(c, {slot: p.slotType}, v)) return;
  const base = DAILY.avatar ? fixAv(DAILY.avatar) : defaultAvatar(DAILY.player); base.eq = {};
  if(['skin', 'hair', 'outfitColor'].includes(p.slotType)){ base[p.slotType] = AV_BASE[p.slotType] + v; if(p.slotType === 'hair') base.acc = 0; }
  else base.eq[p.slotType] = {id: p.line, v, o: {}};
  drawPreviewCanvas(c, base, {name: DAILY.player, t: 1.2, owned: {[p.line]: v + 1}});
}
function updatePlayCta(){
  refreshModeNews();   // ✨ modes-2
  loadDaily();
  loadMaker();   // 🏭 af-4
  const btn = document.getElementById('play-btn'), hint = document.getElementById('play-hint');
  btn.disabled = !selectedPlayer;
  const mn = document.getElementById('myroom-name'); if(mn) mn.textContent = selectedPlayer ? selectedPlayer + "'s Room" : 'My Room';
  btn.textContent = selectedPlayer ? '▶ Let\'s Play, ' + selectedPlayer + '!' : '▶ Let\'s Play!';
  hint.textContent = selectedPlayer ? 'Tap ' + themeMeta(currentLook()).icon + ' My look to change ' + selectedPlayer + "'s style" : 'Pick a player to start';
}
// Screen-time minutes come from CACHED_SETTINGS (already loaded) so the
// redirect happens synchronously inside the tap — iOS Home Screen apps drop
// a navigation that happens after an async server call.
function screenTimeMinutesForAge(age){
  const key = {'4-5':'ScreenTime_4-5', '6-7':'ScreenTime_6-7', '8-9':'ScreenTime_8-9', '10+':'ScreenTime_10+'}[age];
  const minutes = Number(key && CACHED_SETTINGS ? CACHED_SETTINGS[key] : null);
  return (minutes && minutes > 0) ? minutes : 20;
}
function letsPlay(){
  if(!selectedPlayer) return;
  const player = allPlayers.find(p => p.Name === selectedPlayer);
  startPlaySession(screenTimeMinutesForAge(player ? player.Age : ''));
}
function startPlaySession(durationMin){
  UI.go(WEBAPP_URL + '?page=gameroom' + '&player=' + encodeURIComponent(selectedPlayer)
    + '&sessionStart=' + Date.now() + '&durationMin=' + durationMin, 'play', 'Starting ' + selectedPlayer + "'s game");
}

/* ---------- PODIUM, RECORD, RECENT ---------- */
function renderPodium(leaderboard){ DashTop.players(leaderboard); }   // 🏆 db-1: places 1 to 5 beside Top House (DashTop.html)
const LEVEL_NAMES = ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', '💀 Hardcore'];
function fmtSec(s){ s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function renderMazeRecord(rec){
  const box = document.getElementById('maze-rec');
  let i = rec.length - 1; while(i >= 0 && !rec[i]) i--;
  if(i < 0){ box.classList.add('hidden'); return; }
  box.innerHTML = '<span>🧭 Maze record · ' + LEVEL_NAMES[i] + ': <b>' + UI.esc(rec[i].name) + '</b> ⏱ ' + fmtSec(rec[i].timeSec) + '</span>';
  box.classList.remove('hidden');
}
// "Today 16:45" / "Yesterday" / "Oct 27" from the sheet's yyyy-MM-dd HH:mm text.
function whenText(d){
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(String(d || ''));
  if(!m) return '';
  const day = new Date(+m[1], +m[2] - 1, +m[3]), today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((today - day) / 86400000), hm = m[4] ? m[4] + ':' + m[5] : '';
  if(diff === 0) return 'Today ' + hm;
  if(diff === 1) return 'Yesterday';
  return day.toLocaleDateString(undefined, {month: 'short', day: 'numeric'});
}
let lastRecentKey = '';
/* ---------- 📣 WHAT'S NEW: new games, Extreme / Hardcore records, games to try ---------- */
let newsShown = false;
function newsKey(n){ return n.kind + ':' + (n.id || '') + ':' + (n.level == null ? '' : n.level) + ':' + (n.at || '') + ':' + (n.player || '') + ':' + [n.step, n.count, n.days, n.leader, n.chaser, n.players && n.players.join('+')].filter(v => v != null).join(','); }
// as-2 🎭 one card when acts were added to the shared kit in the last 7 days (any chat's 🎭 block with a date)
function actCards(){
  if(!window.Acting || !Acting.shared) return [];
  const week = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), L = Acting.shared({since: week}); if(!L.length) return [];
  const names = L.slice(0, 4).map(o => (Acting.SIG.names || {})[o.k] || o.k.replace(/^[a-z0-9]+\./, '').replace(/-/g, ' '));
  return [{kind: 'acts', id: 'collection', at: L[0].added, count: L.length, names, icon: '🎭', route: 'collection'}];
}
function newsTag(k){ if(k === 'event') return '🎪 FAMILY EVENT';   /* 🎪 b5b */ if(k === 'trophy') return '🏆 FAMILY CUP'; /* trophy: '🏆 FAMILY CUP' bo-10b */ if(k === 'acts') return '🎭 NEW ACTS'; if(k === 'comic') return '🏅 COMIC OF THE DAY'; return {mode: '🎯 TRY A MODE', modenew: '🆕 NEW MODE', new: '🆕 NEW', record: '🏆 RECORD', try: '💡 TRY IT', milestone: '🏁 MILESTONE', close: '⚔️ CLOSE CALL', jam: '🚦 JAM', mail: '📬 MAIL', birthday: '🎂 BIRTHDAY'}[k] || '📣'; }
function newsRes(n, v){ return n.byScore ? Number(v).toLocaleString() + ' pts' : '⏱ ' + fmtSec(v || 0); }
function newsBody(n){
  if(n.kind === 'event') return n.html;   // 🎪 b5b (EventUi builds it, escaped)
  if(n.kind === 'comic') return '<b>' + UI.esc(n.player) + '\'s comic #' + n.issue + ': ' + UI.esc(n.title || 'Untitled') + (n.votes ? ' — ' + n.votes + ' 👍' : '') + '</b><small>📚 Comic of the day · tap to read it in the Comic Book' + (n.votes ? '' : ' and give it your 👍') + '</small>';   // ck-1b 🏅
  if(n.kind === 'acts') return '<b>' + n.count + ' new avatar act' + (n.count > 1 ? 's' : '') + ' to try!</b><small>' + UI.esc(n.names.join(' · ')) + (n.count > n.names.length ? ' …' : '') + ' — see them in 📖 Collection → 🎭 Acts shelf, pick one as your 🎭 signature act in 🎒 Wardrobe</small>';   // as-2 🎭
  const lv = n.level === 5 ? '💀 Hardcore' : '🌋 Extreme', res = n.byScore ? Number(n.score).toLocaleString() + ' pts' : n.timeSec ? '⏱ ' + fmtSec(n.timeSec) : '⭐'.repeat(n.stars || 0);
  const prev = n.prev ? (n.byScore ? Number(n.prev.score).toLocaleString() + ' pts' : '⏱ ' + fmtSec(n.prev.timeSec || 0)) : '';
  const lvName = LEVEL_NAMES[n.level] || '';
  if(n.kind === 'mode') return '<b>' + (n.player ? UI.esc(n.player) + ', try ' : 'Try ') + UI.esc(n.mode.name) + '!</b><small>' + UI.esc(n.mode.gname) + ' · ' + UI.esc(n.mode.pitch) + ' — tap to play!</small>';   // ✨ modes-2
  if(n.kind === 'modenew') return '<b>New in ' + UI.esc(n.mode.gname) + ': ' + UI.esc(n.mode.name) + '</b><small>' + UI.esc(n.mode.pitch) + ' — tap to try it!</small>';
  if(n.kind === 'new') return '<b>New game: ' + UI.esc(n.name) + '</b><small>' + UI.esc(n.tag || 'Come and try it!') + ' — tap to play!</small>';
  if(n.kind === 'record') return '<b>' + UI.esc(n.player) + ' set a ' + lv + ' record!</b><small>' + UI.esc(n.name) + ' · ' + res + (n.prev && n.prev.name ? ' — beat ' + UI.esc(n.prev.name === n.player ? 'their own' : n.prev.name + "'s") + ' ' + prev : ' — the first one!') + ' · ' + UI.esc(whenText(n.at)) + '</small>';
  if(n.kind === 'milestone') return (n.done ? '<b>' + UI.esc(n.player) + ' crossed the finish line!</b><small>' + UI.esc(n.name) + ' · all 6 levels, 💀 Hardcore cleared 🏁</small>'
      : '<b>' + UI.esc(n.player) + ' is almost at the finish!</b><small>' + UI.esc(n.name) + ' · ' + UI.esc(LEVEL_NAMES[n.step - 1] || '') + ' — ' + (6 - n.step) + ' level' + (6 - n.step > 1 ? 's' : '') + ' to go</small>');
  if(n.kind === 'close') return '<b>' + UI.esc(n.chaser) + ' is only ' + (n.byScore ? Number(n.behind).toLocaleString() + ' pts behind' : fmtSec(n.behind) + ' slower than') + ' ' + UI.esc(n.leader) + '!</b><small>' + UI.esc(n.name) + ' · ' + UI.esc(lvName) + ' record (' + newsRes(n, n.lead) + ') — so close!</small>';
  if(n.kind === 'jam') return '<b>Jam at the top of ' + UI.esc(n.name) + '!</b><small>' + UI.esc(n.players.join(', ')) + ' are all neck and neck on ' + UI.esc(lvName) + ' — who breaks away?</small>';
  if(n.kind === 'trophy') return '<b>' + UI.esc(n.team || (n.player + "'s team")) + ' won the Family cup!</b><small>⚽ BlasOff · ' + UI.esc(n.player) + ' lifts the 🏆' + (n.by && n.by !== n.player ? ' (played by ' + UI.esc(n.by) + ')' : '') + '</small>';   /* 👑 bo-10b */
  if(n.kind === 'mail') return '<b>' + UI.esc(n.player) + ' has ' + n.count + ' gift' + (n.count > 1 ? 's' : '') + ' waiting!</b><small>Tap to open the mailbox in ' + UI.esc(n.player) + "'s room 💝</small>";
  if(n.kind === 'birthday') return n.days === 0 ? '<b>Happy birthday, ' + UI.esc(n.player) + '! 🎉</b><small>Send a gift to their room today 🎁</small>'
      : '<b>' + UI.esc(n.player) + "'s birthday is in " + n.days + ' day' + (n.days > 1 ? 's' : '') + '!</b><small>Get a gift ready 🎁</small>';
  return '<b>Nobody has tried ' + UI.esc(n.name) + ' yet</b><small>Be the first — every record is still open! 🏁</small>';
}
function newsIcon(n){ return {mail: '📬', birthday: '🎂', close: '⚔️', jam: '🚦'}[n.kind] || n.icon || '🎮'; }
/* ---------- ✨ MODE SPOTLIGHT (modes-2): 🎯 Try a mode — 2 cards a day for modes the picked player (or the family) hasn't tried; 🆕 a new mode for 7 days ---------- */
let MODES = null, MODE_SIG = '';
function dayIndex(t){ const d = t ? new Date(t + 'T00:00:00') : new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function modeCards(news){
  if(!MODES || !Array.isArray(MODES.list) || !MODES.list.length) return [];
  const list = MODES.list, tried = MODES.tried || {}, names = Object.keys(tried), today = dayIndex(), out = [];
  const gameNew = r => (news || []).some(n => n.kind === 'new' && String(n.route || '').split('&')[0] === r);   // the game itself is still 🆕 → no extra card
  list.filter(m => m.added && today - dayIndex(m.added) >= 0 && today - dayIndex(m.added) < (MODES.newDays || 7) && !gameNew(m.route))
    .sort((a, b) => String(b.added).localeCompare(String(a.added))).slice(0, 2)
    .forEach(m => out.push({kind: 'modenew', id: m.game, route: m.link, icon: m.icon, mode: m, at: m.added + '|' + m.key}));
  const who = selectedPlayer && Array.isArray(tried[selectedPlayer]) ? selectedPlayer : '';
  const triedBy = m => names.filter(n => (tried[n] || []).indexOf(m.key) >= 0).length;
  let pool = list.filter(m => !out.some(o => o.mode.key === m.key));
  if(who) pool = pool.filter(m => tried[who].indexOf(m.key) < 0);
  else { pool = pool.map((m, i) => ({m, i, c: triedBy(m)})).filter(o => !names.length || o.c < names.length).sort((a, b) => (a.c - b.c) || (a.i - b.i)).slice(0, 16).map(o => o.m); }
  if(pool.length){
    const start = (today * 2) % pool.length, pick = pool.length > 1 ? [pool[start], pool[(start + 1) % pool.length]] : [pool[0]];
    pick.forEach(m => out.push({kind: 'mode', id: m.game, route: m.link, icon: m.icon, mode: m, player: who, at: today + '|' + m.key}));
  }
  return out;
}
function refreshModeNews(){
  if(!MODES || !LAST_NEWS) return;
  const sig = modeCards(LAST_NEWS).map(n => n.kind + n.mode.key + n.player).join(',');
  if(MODE_SIG && sig !== MODE_SIG) renderNews(LAST_NEWS);
  MODE_SIG = sig;
}
/* 📣🆕 ui-wn1 (Aowu 2026-12-19): two lanes — 📣 Playground buzz (what players did) · 🆕 New to play (new games, modes, acts, try it) */
const NEWS_FRESH = {new: 1, modenew: 1, acts: 1, try: 1, mode: 1};
const NEWS_LANES = [
  {k: 'play', sec: 'news-play', box: 'news-list', nav: 'news-nav', sub: 'news-sub', list: [], n: 0, start: 0, slots: 1, timer: 0, pauseUntil: 0, every: 5000},
  {k: 'fresh', sec: 'news-fresh', box: 'news-list2', nav: 'news-nav2', sub: 'news-sub2', list: [], n: 0, start: 0, slots: 1, timer: 0, pauseUntil: 0, every: 6000}];
const NEWS_ROT = NEWS_LANES[0];
function renderNews(list){
  const panel = document.getElementById('news-panel');
  const order = {event: -1, birthday: 0, trophy: 0.5, mail: 1, record: 2, milestone: 3, close: 4, jam: 5, new: 6, modenew: 6.5, acts: 6.8, comic: 2.5, try: 7, mode: 7.5};   // ck-1b 🏅 Comic of the day
  list = list.concat(modeCards(list)).concat(actCards()).concat(eventCards());   // 🎪 b5b: pinned family event cards (day + week)   // as-2 🎭 new shared acts (7 days)   // ✨ modes-2: 🎯 Try a mode (2 a day) + 🆕 new modes
  list = list.filter(n => order[n.kind] != null).sort((a, b) => (order[a.kind] - order[b.kind]) || ((a.days || 0) - (b.days || 0)));
  const today = list.filter(n => n.kind === 'birthday' && n.days === 0);
  renderBirthday(today);
  list = list.filter(n => today.indexOf(n) < 0);   // today's birthday is the big banner, not a card
  if(!list.length && !today.length){ panel.classList.add('hidden'); NEWS_LANES.forEach(L => { if(L.timer) clearInterval(L.timer); L.timer = 0; L.list = []; }); stopNewsAnim(); return; }
  let seen = []; try{ seen = JSON.parse(localStorage.getItem('sp_news_seen') || '[]'); }catch(e){}
  const unseen = list.concat(today).filter(n => seen.indexOf(newsKey(n)) < 0);
  NEWS_LANES[0].list = list.filter(n => !NEWS_FRESH[n.kind]); NEWS_LANES[1].list = list.filter(n => NEWS_FRESH[n.kind]);
  let shown = 0;
  NEWS_LANES.forEach(L => {
    const sec = document.getElementById(L.sec), box = document.getElementById(L.box), ln = L.list;
    const on = ln.length > 0 || (L.k === 'play' && today.length > 0);
    sec.classList.toggle('hidden', !on); if(on) shown++;
    box.innerHTML = ln.map(n => '<button class="news ' + n.kind + (n.done ? ' done' : '') + (unseen.indexOf(n) >= 0 ? ' unseen' : '') + '" data-sound="nav"><span class="tag">' + newsTag(n.kind) + '</span><span class="ni">' + UI.esc(newsIcon(n)) + '</span><span class="nt">' + newsBody(n) + '</span>' + (n.kind === 'milestone' ? '<canvas class="track" aria-hidden="true"></canvas>' : '') + (n.kind === 'comic' ? '<canvas class="comicthumb" aria-hidden="true"></canvas>' : '') + (n.kind === 'trophy' ? '<canvas class="trophycv" aria-hidden="true"></canvas>' : '') + '</button>').join('');
    box.querySelectorAll('.news').forEach((b, k) => b.onclick = () => newsOpen(ln[k]));
    box.querySelectorAll('.news').forEach((b, k) => { const n = ln[k], cv = b.querySelector('canvas.comicthumb'); if(!cv || !window.Comic || !Comic.render || !n.page) return;   // ck-1b 🏅 a small picture of the comic
      try { Comic.render(cv, Comic.cover(Comic.expand(n.page, avatarOf)), {w: 68, h: 52, t: 0.5, still: true}); } catch(e){} });
    try { if(window.Events && Events.ui) Events.ui.paintNews(box, ln); } catch(e){}   // 🎪 b5b
    const un = ln.filter(n => unseen.indexOf(n) >= 0).length + (L.k === 'play' ? today.filter(n => unseen.indexOf(n) >= 0).length : 0);
    document.getElementById(L.sub).textContent = un ? un + ' new for you' : '';
    newsRotate(L, ln.length);
  });
  panel.classList.toggle('solo', shown < 2);
  if(!panel.dataset.tab) panel.dataset.tab = 'play';   // 📱 phone: one lane at a time (CSS), the chip in the head swaps
  const unOf = L => L.list.filter(n => unseen.indexOf(n) >= 0).length;
  [['nw-sw1', NEWS_LANES[1], '🆕 New to play'], ['nw-sw2', NEWS_LANES[0], '📣 Buzz']].forEach(([id, L, t]) => { const c = document.getElementById(id); if(!c) return;
    c.textContent = t + ' · ' + L.list.length; c.classList.toggle('dot', unOf(L) > 0);
    c.onclick = () => { panel.dataset.tab = L.k; newsPause(L); newsShow(L, L.start, true); }; });
  panel.classList.remove('hidden');
  MODE_SIG = list.filter(n => n.kind === 'mode' || n.kind === 'modenew').map(n => n.kind + n.mode.key + n.player).join(',');
  startNewsAnim(list);
  if(unseen.length && !newsShown){ newsShown = true; setTimeout(() => UI.toast('📣 ' + unseen.length + ' new thing' + (unseen.length > 1 ? 's' : '') + ' on the board — ' + (today.length ? 'it\'s a birthday! 🎂' : unseen.find(n => n.kind === 'record') ? 'a new record!' : unseen.find(n => n.kind === 'new') ? 'a new game!' : 'take a look!')), 900); }
  // mark them as seen a few seconds after they were on screen (the dot shows until the next visit)
  setTimeout(() => { try{ const all = Array.from(new Set(seen.concat(list.concat(today).map(newsKey)))).slice(-80); localStorage.setItem('sp_news_seen', JSON.stringify(all)); }catch(e){} }, 4000);
}
function newsOpen(n){
  if(!n) return;
  if(n.kind === 'event'){ openEventSheet(n.part); return; }   // 🎪 b5b
  if(n.kind === 'mail'){ if(n.player !== selectedPlayer){ waitFor('room&game=my', 'myroom', 'Opening your room'); tapPlayer(n.player).then(ok => { if(!ok) try { sessionStorage.removeItem('sp_next'); } catch(e){} }); return; } UI.go(WEBAPP_URL + '?page=room&game=my&player=' + encodeURIComponent(n.player), 'myroom'); return; }
  if(n.kind === 'birthday'){ UI.toast('🎂 ' + n.player + (n.days ? "'s birthday is on " + bdayText(n.date) : ' — happy birthday!') + ' 🎈'); return; }
  if(n.kind === 'comic'){ UI.go(WEBAPP_URL + '?page=collection&game=' + encodeURIComponent('comic:' + n.id) + (selectedPlayer ? '&player=' + encodeURIComponent(selectedPlayer) : ''), 'collection'); return; }   // ck-1b 🏅 opens the reader
  if(n.route) UI.go(WEBAPP_URL + '?page=' + n.route + (selectedPlayer ? '&player=' + encodeURIComponent(selectedPlayer) : ''), n.id);
}
/* 🔄 rotation per lane: show `slots` cards (by the lane's width), move on every 5–6 s; pause while a finger / mouse is on it */
function newsSlots(L){ const w = document.getElementById(L.box).clientWidth || innerWidth; return Math.max(1, Math.min(L.n, w >= 780 ? 3 : w >= 430 ? 2 : 1)); }
function newsShow(L, start, anim){
  const cards = Array.from(document.querySelectorAll('#' + L.box + ' .news')), nav = document.getElementById(L.nav); if(!cards.length){ nav.classList.add('hidden'); nav.innerHTML = ''; return; }
  L.slots = newsSlots(L); L.start = ((start % L.n) + L.n) % L.n;
  cards.forEach((c, i) => { const pos = (i - L.start + L.n) % L.n, on = pos < L.slots; c.style.order = pos; c.classList.toggle('off', !on); c.classList.remove('in'); if(on && anim){ void c.offsetWidth; c.classList.add('in'); } });
  const pages = Math.ceil(L.n / L.slots), cur = Math.floor(L.start / L.slots) % pages;
  if(pages < 2){ nav.classList.add('hidden'); nav.innerHTML = ''; return; }
  nav.classList.remove('hidden');
  nav.innerHTML = '<button class="nn-arrow" data-sound="nav" aria-label="previous news">‹</button>' + (pages > 7 ? '<span class="nn-count">' + (cur + 1) + ' / ' + pages + '</span>' : Array.from({length: pages}, (_, p) => '<button class="nn-dot' + (p === cur ? ' on' : '') + '" data-p="' + p + '" aria-label="news page ' + (p + 1) + '"></button>').join('')) + '<button class="nn-arrow" data-sound="nav" aria-label="next news">›</button>';
  const arrows = nav.querySelectorAll('.nn-arrow');
  arrows[0].onclick = () => { newsPause(L); newsStep(L, -1); }; arrows[1].onclick = () => { newsPause(L); newsStep(L, 1); };
  nav.querySelectorAll('.nn-dot').forEach(d => d.onclick = () => { newsPause(L); newsShow(L, Number(d.dataset.p) * L.slots, true); });
}
function newsStep(L, dir){ const pages = Math.ceil(L.n / L.slots), cur = Math.floor(L.start / L.slots); newsShow(L, (((cur + dir) % pages) + pages) % pages * L.slots, true); }
function newsGoTo(i, L){ L = L || NEWS_ROT; newsShow(L, Math.floor(i / L.slots) * L.slots, false); newsPause(L); }
function newsPause(L, ms){ L.pauseUntil = Date.now() + (ms || 9000); }
function newsRotate(L, n){
  L.n = n; if(L.timer) clearInterval(L.timer); L.timer = 0;
  newsShow(L, 0, false); if(!n) return;
  L.timer = setInterval(() => { if(document.hidden || Date.now() < L.pauseUntil || L.n <= L.slots) return; newsStep(L, 1); }, L.every);
}
NEWS_LANES.forEach(function newsGestures(L){
  const box = document.getElementById(L.box); if(!box) return; let x0 = null, y0 = 0;
  box.addEventListener('pointerenter', e => { if(e.pointerType === 'mouse') newsPause(L, 60000); });
  box.addEventListener('pointerleave', e => { if(e.pointerType === 'mouse') newsPause(L, 2500); });
  box.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; newsPause(L); });
  box.addEventListener('pointerup', e => { if(x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3){ box.dataset.swiped = '1'; setTimeout(() => { delete box.dataset.swiped; }, 50); newsStep(L, dx < 0 ? 1 : -1); } });
  box.addEventListener('click', e => { if(box.dataset.swiped){ e.stopPropagation(); e.preventDefault(); } }, true);
});
(function(){ let rt = 0; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => NEWS_LANES.forEach(L => { if(L.n && newsSlots(L) !== L.slots) newsShow(L, L.start, false); }), 150); }); })();
function bdayText(mmdd){ const m = /^(\d{2})-(\d{2})$/.exec(mmdd || ''); return m ? new Date(2000, +m[1] - 1, +m[2]).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : ''; }
// 🎂 Birthday banner on the day: the birthday player's avatar cheers between balloons.
function renderBirthday(list){
  const el = document.getElementById('bday-banner');
  if(!list.length){ el.classList.add('hidden'); el.innerHTML = ''; return; }
  el.innerHTML = '<span class="bb-l">🎈</span><canvas class="bb-av" width="128" height="128" aria-hidden="true"></canvas><div class="bb-t"><b>Happy birthday, ' + UI.esc(list.map(n => n.player).join(' & ')) + '!</b><small>🎂 The whole playground says hooray! 🎉</small></div><span class="bb-r">🎁</span>';
  el.dataset.player = list[0].player;
  el.classList.remove('hidden');
}
// 🏁 Milestone tracks: one long line, 6 level dots, the avatar walks to where the player is, 🏁 at the end.
let NEWS_ANIM = 0;
function stopNewsAnim(){ if(NEWS_ANIM) cancelAnimationFrame(NEWS_ANIM); NEWS_ANIM = 0; }
function startNewsAnim(list){
  stopNewsAnim();
  const laneCards = () => [].concat(...NEWS_LANES.map(L => Array.from(document.querySelectorAll('#' + L.box + ' .news')).map((b, k) => ({b, n: L.list[k]}))));   // ui-wn1
  const tracks = laneCards().map(o => ({cv: o.b.querySelector('canvas.track'), n: o.n})).filter(o => o.cv && o.n);
  const bb = document.querySelector('#bday-banner:not(.hidden) canvas.bb-av'), bname = bb ? document.getElementById('bday-banner').dataset.player : '';
  const cups = laneCards().map(o => ({cv: o.b.querySelector('canvas.trophycv'), n: o.n})).filter(o => o.cv && o.n);   /* 👑 bo-10b */
  if(!tracks.length && !bb && !cups.length) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
  const cheer = GESTURES.find(g => g.k === 'cheer'), wave = GESTURES.find(g => g.k === 'wave'), epic = (typeof EPIC_DANCES !== 'undefined' && EPIC_DANCES.length) ? EPIC_DANCES : [cheer];
  const frame = now => {
    const t = reduce ? 9 : Math.max(0, now - t0) / 1000;
    tracks.forEach(o => drawTrack(o.cv, o.n, t, cheer, wave));
    cups.forEach(o => drawTrophy(o.cv, o.n, t, cheer));
    if(bb){ const g = bb.getContext('2d'), w = bb.width, k = w / 78, mv = epic[Math.floor(t / 2.6) % epic.length];
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w);
      try { drawAvatar(g, {name: '', av: avatarOf(bname), dir: 1, walkT: 0, gest: {g: mv, t: t % 2.6}}, w / 2, w - 4 * k, k, {t: t, noShadow: true}); } catch(e){} }
    if(!reduce && !document.hidden) NEWS_ANIM = requestAnimationFrame(frame); else NEWS_ANIM = 0;
  };
  NEWS_ANIM = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && !NEWS_ANIM && document.querySelector('#news-list canvas.track, #news-list canvas.trophycv, #bday-banner:not(.hidden) canvas')) startNewsAnim(LAST_NEWS); });
let LAST_NEWS = [];
/* 👑 bo-10b: the 🏆 FAMILY CUP card — the winning captain cheers under a bobbing cup */
function drawTrophy(cv, n, t, cheer){
  const dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth || 64, ch = cv.clientHeight || 64;
  if(cv.width !== Math.round(cw * dpr)){ cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
  const top = Math.round(ch * 0.3), av = avatarOf(n.player);
  try { const P = avatarPlace(av, '', cw, ch - top, cw / 2, ch - top - 2, null, cheer ? [cheer] : null); g.save(); g.translate(0, top);
    drawAvatar(g, {name: '', av: av, dir: 1, walkT: 0, gest: cheer ? {g: cheer, t: t % (cheer.d || 1.6)} : null}, P.x, P.y, P.k, {t: t, noShadow: true}); g.restore(); } catch(e){}
  const bob = Math.sin(t * 3.2) * 2, sz = Math.round(top * 0.95);
  try { if(typeof emo === 'function') emo(g, '🏆', cw / 2, top / 2 + 1 + bob, sz); else { g.font = sz + 'px SPThai,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🏆', cw / 2, top / 2 + bob); } } catch(e){}
}
function drawTrack(cv, n, t, cheer, wave){
  const dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth || 220, ch = cv.clientHeight || 56;
  if(cv.width !== Math.round(cw * dpr)){ cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
  const y = ch - 10, x0 = 12, x1 = cw - 24, dot = i => x0 + (x1 - x0) * i / 5;
  g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(120,90,70,0.22)'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  const goal = n.done ? x1 + 4 : dot(n.step - 1), walk = Math.min(1, t / 1.6), ease = 1 - Math.pow(1 - walk, 2), ax = x0 + (goal - x0) * ease;
  const grad = g.createLinearGradient(x0, 0, x1, 0); grad.addColorStop(0, '#2EC4B6'); grad.addColorStop(1, n.done ? '#FF4D8D' : '#FF9F1C');
  g.strokeStyle = grad; g.beginPath(); g.moveTo(x0, y); g.lineTo(Math.max(x0, ax), y); g.stroke();
  for(let i = 0; i < 6; i++){ const on = i < n.step && dot(i) <= ax + 1; g.beginPath(); g.arc(dot(i), y, i === 5 ? 6 : 4.5, 0, Math.PI * 2); g.fillStyle = on ? (i === 5 ? '#B3122B' : '#2EC4B6') : '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = on ? '#fff' : 'rgba(120,90,70,0.35)'; g.stroke(); }
  emo(g, '🏁', x1 + 13, y + 4 - 18 * 0.38, 18);   // cached emoji picture (typing emoji every frame lags)
  const arrived = walk >= 1, gest = arrived ? (n.done ? {g: cheer, t: (t - 1.6) % 2} : ((t - 1.6) % 5 < 2 ? {g: wave, t: (t - 1.6) % 5} : null)) : null;
  try { drawAvatar(g, {name: '', av: avatarOf(n.player), dir: 1, walkT: arrived ? 0 : t * 1.4, gest: gest}, ax, y - 3, 0.52, {t: t, noShadow: true}); } catch(e){ g.fillText('🙂', ax, y - 4); }
  if(n.done && arrived){ g.font = '13px SPThai,sans-serif'; ['🎉', '✨', '⭐'].forEach((c, i) => { const a = (t * 2 + i * 2.1) % 6.28; emo(g, c, x1 - 30 + i * 22, 12 + Math.sin(a) * 3 - 13 * 0.38, 13, 0.5 + 0.5 * Math.sin(a)); }); g.globalAlpha = 1; }
}
function renderRecent(list){
  const box = document.getElementById('recent-list');
  const key = JSON.stringify(list.map(r => r.date + r.name + r.level));
  const fresh = lastRecentKey && key !== lastRecentKey;
  lastRecentKey = key;
  if(!list.length){ box.innerHTML = '<div class="recent-empty">No clears yet — finish a level to show up here! 🚩</div>'; return; }
  box.innerHTML = list.slice(0, 5).map((r, i) =>
    '<div class="recent-row' + (fresh && i === 0 ? ' fresh' : '') + '"><span class="ri">' + UI.esc(r.icon || '🎮') + '</span>' +
    '<span class="rt"><b>' + UI.esc(r.name) + ' cleared ' + UI.esc(r.gameName || r.game) + '</b>' +
    '<small>' + UI.esc(r.levelName || LEVEL_NAMES[r.level] || '') + (r.timeSec ? ' · ⏱ ' + fmtSec(r.timeSec) : '') + ' · ' + UI.esc(whenText(r.date)) + '</small></span>' +
    '<span class="rs">' + '⭐'.repeat(r.stars || 0) + '<i>' + '⭐'.repeat(3 - (r.stars || 0)) + '</i></span></div>').join('');
}

startWelcomeScreen();
loadDashboard();
