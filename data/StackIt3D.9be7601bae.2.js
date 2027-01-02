
const GAME_ID = 'stacking-sim3d', GAME_NAME = 'Stack It 3D', GAME_ICON = '📦', GAME_VERSION = '1.0';
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Grandpa Bo is opening the workshop', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['The workshop is flooding! Stack the things lying around into steps up to the way out (look for Grandpa Bo’s gold arrow).',
  'Tap a block to lift it: its name shows (Crate = a cube). Drag it where you want it; the gold ring shows where it will land.', '⟲ ⟳ turn it · ⤵ tip it over · ✓ put it down (or tap the floor). Drag the empty room to look around, 📷 jumps to the next corner.',
  'A step up can be knee high; a gap can be one jump. When your steps reach the way out, a gold line glows and your Avatar climbs out by itself.', 'Things under the water are lost, so grab the good ones early!'];
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[3]) || null;
const DURATION_MIN = Number(SP_TV[4]) || null;
const $ = id => document.getElementById(id);
const SE = window.StackIt3DEngine;
const S = {players: [], settings: {}, avatars: {}, progress: {}, player: '', age: ''};
const PICK = {lvl: 1, room: 'workshop'};
/* ⌨️ ui-key2: one list (StackIt3DView.KEYS) for keys and mouse buttons, each player can change it. While the page is open in play the danger waits */
const KEYS = UI.keys.make({game: GAME_ID, player: CURRENT_PLAYER, cls: 'kk-bo', list: StackIt3DView.KEYS});
function openKeys(){ const on = !!(VIEW && G && !G.over); KEYS.open({hold: () => { if(on) VIEW.pause(true); }, go: () => { if(on && G && !G.over) VIEW.pause(false); }}); }
['btn-keys', 'play-keys'].forEach(id => document.getElementById(id).classList.toggle('hidden', !UI.keys.has()));
let VIEW = null, VIEW_P = null, G = null, lockHandle = null;

/* 🔓 levels open like the 2D Stack It (age start + cleared), Extreme + Hardcore only after the one before (c3-st2) */
const AGE_START = {'4-5': 0, '6-7': 1, '8-9': 2, '10+': 3};
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: []}; }
function canPlay(i){ const p = progressOf(S.player); if(i >= 4) return p.unlocked >= i; return i <= Math.max(p.unlocked, AGE_START[S.age] || 0); }
function myAvatar(name){ const a = S.avatars[name || S.player]; return a || (window.defaultAvatar ? defaultAvatar(name || S.player || GAME_ID) : {}); }
function showScreen(name){ ['player', 'book', 'builds', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name)); $('back-btn').classList.toggle('hidden', name === 'play'); window.scrollTo(0, 0); }
function renderPlayers(){ const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop'); const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    try { drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); } catch(e){} b.onclick = () => choosePlayer(p.Name); box.appendChild(b); }); }
function choosePlayer(name){ UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true})); S.player = name; KEYS.player(name); const p = S.players.find(x => x.Name === name); S.age = p ? p.Age : '';
  if(!canPlay(PICK.lvl)) PICK.lvl = [5, 4, 3, 2, 1, 0].find(canPlay) || 0; $('who-name').textContent = name; renderBook(); showScreen('book'); boSays('scr-book'); }
/* 🗣️ c3-vo1: what Grandpa Bo says in his book is heard once a visit, when the page opens */
function boSays(id){ const e = document.querySelector('#' + id + ' .bo div'); if(e) HostVoice.bo.talk(e.textContent.replace(/^[^:]*:\s*/, ''), true); }
function changePlayer(){ renderPlayers(); showScreen('player'); }
/* ✏️ pencil sketches of the three rooms (🛁 the workshop = now, "start here" · 🌋 cave + 🏜️ pyramid = Grandpa Bo's tales from long ago, c3-st3: all three open) */
const SKETCH = {
  workshop: '<svg viewBox="0 0 120 50"><g fill="none" stroke="#5A5A66" stroke-width="1.6" stroke-linecap="round"><path d="M10 46 L10 8 L110 8"/><rect x="74" y="12" width="20" height="13"/><path d="M84 12v13M74 18h20"/><path d="M16 46v-12h30v12M18 34v-4h26"/><rect x="92" y="28" width="14" height="18"/><path d="M60 46h8v-8h8v-8"/></g><path d="M10 40 Q60 36 110 40 L110 46 L10 46Z" fill="#7FC4E0" opacity=".6"/></svg>',
  cave: '<svg viewBox="0 0 120 50"><g fill="none" stroke="#5A5A66" stroke-width="1.6" stroke-linecap="round"><path d="M8 46 Q14 8 60 6 Q106 8 112 46"/><path d="M40 16 l4 10 4-10M70 14 l3 8 3-8"/></g><path d="M8 42 Q60 36 112 42 L112 46 L8 46Z" fill="#F0A64E" opacity=".7"/></svg>',
  pyramid: '<svg viewBox="0 0 120 50"><g fill="none" stroke="#5A5A66" stroke-width="1.6" stroke-linecap="round"><path d="M10 46 L60 6 L110 46"/><path d="M48 46v-10h24v10"/><path d="M58 10l4 0"/></g><path d="M22 46 Q60 30 98 46Z" fill="#E8C27A" opacity=".75"/></svg>'};
function renderBook(){ const rb = $('rooms'); rb.innerHTML = '';
  Object.keys(SE.ROOMS).forEach(id => { const r = SE.ROOMS[id], b = document.createElement('button'); b.className = 'room' + (r.ready ? '' : ' lock') + (PICK.room === id ? ' on' : ''); b.setAttribute('data-sound', r.ready ? 'pop' : 'none');
    const SUB = {water: '💧 rising water · start here', lava: '🔥 creeping lava · a tale', sand: '⏳ pouring sand · a tale'};
    b.innerHTML = SKETCH[id] + '<div class="nm">' + r.icon + ' ' + UI.esc(r.name.replace('The ', '')) + '</div><div class="sb">' + (r.ready ? SUB[r.danger] || '' : 'Grandpa’s tale, soon') + '</div>';
    b.onclick = () => { if(!r.ready){ UI.toast(r.icon + ' Grandpa Bo will tell this one soon!'); return; } PICK.room = id; renderBook(); }; rb.appendChild(b); });
  const pins = $('pins'); pins.innerHTML = '';
  SE.LEVELS.forEach((L, i) => { const open = canPlay(i), done = progressOf(S.player).unlocked > i, b = document.createElement('button'); b.className = 'pin' + (i === PICK.lvl ? ' on' : '') + (open ? '' : ' lock'); b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = (open ? L.emoji : '🔒') + ' ' + L.name + '<small>' + UI.esc(L.blurb) + '</small><span class="st">' + (done ? '📒 escaped' : '') + '</span>';
    b.onclick = () => { if(!open){ UI.toast('🔒 Escape ' + SE.LEVELS[Math.max(0, i - 1)].name + ' first and Grandpa Bo opens this page', 'err'); return; } PICK.lvl = i; renderBook(); }; pins.appendChild(b); });
  $('builds-n').textContent = '🏅 ' + StackIt3DBook.count(S.player) + ' / ' + SE.DESIGNS.length; }
/* 📚 c3-st5 Builds I made: a stamp + photo for every design you escaped with */
function openBuilds(){ StackIt3DBook.page($('builds'), S.player, 'en'); showScreen('builds'); boSays('scr-builds'); }
function viewReady(go){ if(VIEW) return go(VIEW);
  if(!VIEW_P) VIEW_P = StackIt3DView.boot({canvas: $('cv'), root: $('stage'), player: S.player, keys: KEYS}).then(V => { VIEW = V; return V; });
  VIEW_P.then(go, e => { console.error(e); VIEW_P = null; UI.toast('📡 The 3D workshop did not load — check the internet, then try again', 'err'); showScreen('book'); }); }
function goDown(seed){ if(!canPlay(PICK.lvl)){ UI.toast('Pick a level that is open 🔓', 'err'); return; } hideStamp(); HostVoice.bo.hush(); flushPending(); const plan = SE.plan(PICK.lvl, {seed: seed || ((Date.now() >>> 0) ^ 0x57ac), room: PICK.room}); G = {plan, over: false}; const g0 = G;
  showScreen('play');
  /* ⭐ c3-st5 Grandpa Bo's challenge card (some rooms): take it or just escape, while the workshop loads */
  const card = SE.challengeFor(plan), took = window.ST_TAKE != null ? Promise.resolve(window.ST_TAKE) : StackIt3DBook.offer(card, 'en');
  Promise.all([took, new Promise(r => viewReady(r))]).then(([take, V]) => { if(G !== g0) return; window.ST_VIEW = V; G.card = take ? card : null;
    V.play({plan, avatar: myAvatar(), player: S.player, lang: 'en', card: G.card, on: {win: sum => { if(G === g0){ G.over = true; stamp(true, sum); } }, fail: sum => { if(G === g0){ G.over = true; stamp(false, sum); } }}}); }); }
function stamp(won, sum){ const L = G.plan.L, c = $('stamp-card');
  const OUT = {workshop: 'Out of the workshop!', cave: 'Out of the Lava Cave!', pyramid: 'Out of the Sand Pyramid!'}[G.plan.roomId] || 'Out!', D = G.plan.D;
  c.innerHTML = won ? '<h2>📒 ' + OUT + '</h2><div class="sub">Grandpa Bo stamps his Escape Book</div><div class="seal"><big>' + '⭐'.repeat(sum.stars) + '</big>ESCAPED<br>' + L.emoji + ' ' + L.name + '</div>'
      + '<div class="rows"><div>⏱ ' + Math.floor(sum.secs / 60) + ':' + String(sum.secs % 60).padStart(2, '0') + '</div><div>🧱 ' + sum.used + ' moved</div><div>' + D.icon + ' ' + sum.water + ' m</div><div>🏆 ' + sum.score + '</div></div>'
      + StackIt3DBook.stampHtml(sum, StackIt3DBook.record(S.player, sum, G.plan.roomId, PICK.lvl).fresh, 'en')
      : sum.hardcore ? '<h2>💀 One try!</h2><div class="sub">' + (sum.why === 'fell' ? 'A block fell. Hardcore ends on the first mistake.' : 'The ' + D.word[0] + ' got you. Hardcore has no rope.') + '</div>'
      : '<h2>🪢 Grandpa Bo’s rope!</h2><div class="sub">The ' + D.word[0] + ' got too high. He pulled you up. Try a new way!</div><div class="rows"><div>⏱ ' + sum.secs + ' s</div><div>🧱 ' + sum.used + ' moved</div></div>';
  const next = won && PICK.lvl < 5;   /* saveEscape opens the next page right away (the server merges later) */
  c.innerHTML += '<div class="save-note" id="save-note">' + (won ? '📒 Stamping your book…' : '') + '</div><div class="btn-row">' + (next ? '<button class="ok" data-sound="pop" onclick="nextLevel()">Next level ▶</button>' : '')
    + '<button class="' + (next ? '' : 'ok') + '" data-sound="pop" onclick="goDown()">' + (won ? '🔁 New room' : '🔁 Try again') + '</button><button data-sound="pop" onclick="backToBook()">📒 The book</button>' + (won && (sum.designs || []).length ? '<button data-sound="pop" onclick="hideStamp(); backToBook(); openBuilds()">📚 My builds</button>' : '') + '</div>';
  $('stamp').classList.remove('hidden');
  if(won) saveEscape(PICK.lvl, {stars: sum.stars, score: sum.score, theme: G.plan.room.name + ' · ' + sum.used + ' moved', timeSec: Math.max(1, sum.secs)}); }
/* 🧪 c3-st7 Free Build (pitch §7): the room you picked, no danger, every block waits in the 🧰 toy box, 🚪 moves the way out (the build stays), 📸 a photo for the family; no scores (stamps still count) */
function goFree(keep, exitI, again){ hideStamp(); HostVoice.bo.hush(); const room = SE.ROOMS[PICK.room] ? PICK.room : 'workshop', plan = SE.plan(0, {free: true, room, exit: exitI || 0, keep, seed: (Date.now() >>> 0) ^ 0xF4EE}); G = {plan, over: false, free: true}; const g0 = G;
  showScreen('play');
  viewReady(V => { if(G !== g0) return; window.ST_VIEW = V;
    V.play({plan, avatar: myAvatar(), player: S.player, lang: 'en', again: !!again, on: {
      win: sum => { if(G === g0){ G.over = true; freeStamp(sum); } },
      exit: lay => { if(G !== g0) return; const n = plan.room.exits.length, i = (plan.exitIndex + 1) % n; UI.toast('🚪 The way out moves to ' + plan.room.exits[i].name); goFree(lay, i); },
      photo: url => StackIt3DBook.photo(url, {player: S.player, room: plan.roomId, lang: 'en', title: plan.room.name.replace('The ', '') + ' · Free Build'})}}); }); }
function freeStamp(sum){ const c = $('stamp-card'), plan = G.plan, fresh = StackIt3DBook.record(S.player, sum, plan.roomId, -1).fresh;
  c.innerHTML = '<h2>🧪 Up and out!</h2><div class="sub">You climbed your own build out of ' + UI.esc(plan.exit.name) + '</div>' + (sum.photo ? '<img class="sb-free-ph" alt="My build" src="' + sum.photo + '">' : '')
    + StackIt3DBook.stampHtml(Object.assign({}, sum, {card: null}), fresh, 'en')
    + '<div class="btn-row"><button class="ok" data-sound="pop" onclick="freeAgain(0)">🔁 Climb again</button><button data-sound="pop" onclick="freeAgain(1)">🚪 Another way out</button>'
    + '<button data-sound="pop" onclick="freePhoto()">📸 Photo</button><button data-sound="pop" onclick="backToBook()">📒 The book</button></div>';
  $('stamp').classList.remove('hidden'); }
function freeAgain(move){ const lay = VIEW ? VIEW.layout() : null, n = G.plan.room.exits.length; goFree(lay, (G.plan.exitIndex + (move ? 1 : 0)) % n, !move); }
function freePhoto(){ const url = VIEW && VIEW.snap(960, 720); if(url) StackIt3DBook.photo(url, {player: S.player, room: G.plan.roomId, lang: 'en', title: G.plan.room.name.replace('The ', '') + ' · Free Build'}); }
function nextLevel(){ if(!canPlay(PICK.lvl + 1)){ UI.toast('Escape this level to open the next one 🔒', 'err'); return; } PICK.lvl++; goDown(); }
/* 📒 the score book: saveLevelResult('stacking-sim3d') — the server merges (progress never goes back); an escape that can't reach the sheet waits here and goes with the next one (Maze 3D queue) */
const PENDING_KEY = 'sp_stackit3d_pending';
function readPending(){ try { return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); } catch(e){ return []; } }
function writePending(l){ try { localStorage.setItem(PENDING_KEY, JSON.stringify(l.slice(-20))); } catch(e){} }
function flushPending(){ const l = readPending(); if(!l.length) return; writePending([]);
  l.forEach(w => google.script.run.withSuccessHandler(res => { const p = S.progress[w.name]; if(p) p.unlocked = Math.max(p.unlocked || 0, res.unlocked); })
    .withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveEscape(lvl, extra, tries){
  const name = S.player, p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: []}); p.unlocked = Math.max(p.unlocked || 0, lvl + 1);
  const note = t => { const e = $('save-note'); if(e) e.innerHTML = t; };
  google.script.run.withSuccessHandler(res => { if(S.progress[name]){ S.progress[name].unlocked = Math.max(S.progress[name].unlocked, res.unlocked); S.progress[name].tokens = res.tokens || S.progress[name].tokens; }
      flushPending(); const parts = [];
      if(res.newBadge) parts.push('🏅 New badge: ' + UI.esc(res.newBadge)); if(res.newHighScore && !res.firstTime) parts.push('🏆 New high score!'); if(res.personalBest && !res.firstTime) parts.push('🎉 New best time!');
      note(parts.length ? parts.join(' · ') : '✅ Stamped in your Escape Book'); })
    .withFailureHandler(() => { if(!tries){ setTimeout(() => saveEscape(lvl, extra, 1), 1200); return; }
      writePending(readPending().concat([{name, lvl, extra}])); note('⚠️ Could not save yet — it goes with your next escape.'); })
    .saveLevelResult(GAME_ID, name, lvl, extra); }
function hideStamp(){ $('stamp').classList.add('hidden'); }
function leave(){ if(!G || G.over){ backToBook(); return; } if(VIEW) VIEW.pause(true); HostVoice.bo.hush();
  UI.confirm({icon: '📒', title: 'Back to the Escape Book?', body: G.free ? 'Your Free Build is not kept. Take a 📸 photo first?' : 'This escape ends here.', okText: 'Back to the book', cancelText: 'Keep building'}).then(ok => { if(VIEW) VIEW.pause(false); if(ok) backToBook(); }); }
function backToBook(){ HostVoice.bo.hush(); if(VIEW) VIEW.stop(); G = null; hideStamp(); renderBook(); showScreen('book'); }
function sessionQuery(){ let q = ''; if(S.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(S.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goBack(){ if(!$('scr-builds').classList.contains('hidden')){ showScreen('book'); return; } UI.back(WEBAPP_URL + '?page=stacking' + sessionQuery(), 'rooms'); }
/* ▶ boot: one server call (getLevelGameData('stacking-sim3d'): players + 3D progress + avatars) */
function boot(){ UI.loading(GAME_ID);
  google.script.run.withSuccessHandler(d => { UI.loaded(); S.players = d.players || []; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.progress = d.progress || {}; try { UISound.applySettings(S.settings); } catch(e){}
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      try { lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: () => VIEW && VIEW.pause(true)}); } catch(e){}
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); } })
    .withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID); }
boot();
