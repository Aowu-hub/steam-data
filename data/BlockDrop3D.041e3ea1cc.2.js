
const GAME_ID = 'block-drop3d', GAME_NAME = 'Block Drop 3D', GAME_ICON = '🧱', GAME_VERSION = '1.0';
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = ['🏗️', 'Waking up Dipper the crane', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['You drive Dipper the crane. Lower each piece into the pit and fill a whole layer with no holes.',
  'Move the piece with the arrows. Tip, Spin and Roll turn it, or drag the piece with your finger to spin it any way you like.', 'The light blue frame shows where it will land. The blue Layer drawing shows that layer from above.',
  'Drag beside the pit to look around. View turns a quarter. Drop lets go!', 'Big hit: leave one gap 4 layers deep, then stand the long piece up in it. From Intermediate on, one corner is a chimney: leave it open.'];
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[3]) || null;
const DURATION_MIN = Number(SP_TV[4]) || null;
const $ = id => document.getElementById(id);
const E3 = window.BlockDrop3DEngine;
const S = {players: [], settings: {}, avatars: {}, progress: {}, player: '', age: ''};
const PICK = {lvl: 1, job: 'volcano'};
const KEYS = UI.keys.make({game: GAME_ID, player: CURRENT_PLAYER, cls: 'kk-cab', list: BlockDrop3DView.KEYS});   /* ⌨️ ui-key2: every player's own keys */
let VIEW = null, VIEW_P = null, G = null, lockHandle = null;

/* 🔓 levels open like the 2D Block Drop (age start + cleared), Extreme + Hardcore only after the one before */
const AGE_START = {'4-5': 0, '6-7': 1, '8-9': 2, '10+': 3};
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: []}; }
function canPlay(i){ const p = progressOf(S.player); if(i >= 4) return p.unlocked >= i; return i <= Math.max(p.unlocked, AGE_START[S.age] || 0); }
function myAvatar(name){ const a = S.avatars[name || S.player]; return a || (window.defaultAvatar ? defaultAvatar(name || S.player || GAME_ID) : {}); }
function showScreen(name){ ['player', 'cab', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name)); $('back-btn').classList.toggle('hidden', name === 'play'); window.scrollTo(0, 0); }
function renderPlayers(){ const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop'); const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    try { drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); } catch(e){} b.onclick = () => choosePlayer(p.Name); box.appendChild(b); }); }
function choosePlayer(name){ UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true})); S.player = name; const p = S.players.find(x => x.Name === name); S.age = p ? p.Age : ''; KEYS.player(name); $('keys-btn').classList.toggle('hidden', !UI.keys.has());
  if(!canPlay(PICK.lvl)) PICK.lvl = [5, 4, 3, 2, 1, 0].find(canPlay) || 0; $('who-name').textContent = name; try { drawPreviewCanvas($('me-cv'), myAvatar(), {name, t: 1}); } catch(e){} renderCab(); showScreen('cab'); }
function changePlayer(){ renderPlayers(); showScreen('player'); }
/* 📻 the three calls of the night (ready = playable) · stars are kept per place: 'moon:2', the volcano keeps its old plain number */
const starId = (job, lvl) => job === 'volcano' ? lvl : job + ':' + lvl;
const CALLS = {
  volcano: {icon: '🌋', name: 'Volcano', sub: 'Farmer Rua', ready: true, say: '<b>Farmer Rua:</b> "My orange trees stand under the smoke. Can your crane close the old volcano tonight?"', title: 'The volcano sleeps', win: '<b>Farmer Rua:</b> "The smoke is gone! Here, the first orange is for you."', lose: 'The lava is a little calmer already.',
    fact: 'Story: a crane can\'t really close a volcano. True: lava that cools turns into hard, dark rock called basalt.'},
  moon: {icon: '🌙', name: 'Moon base', sub: 'Commander Nim', ready: true, say: '<b>Commander Nim:</b> "Six builders are up here and there are no beds yet! Every full layer you make is one more floor."', title: 'Good night, Moon base', win: '<b>Commander Nim:</b> "Six builders, six beds, and a garden on the roof. Lights out, everyone."', lose: 'Each floor you made is already warm inside.',
    fact: 'True: the Moon pulls about six times less than Earth. A box that weighs 6 kg on your kitchen scale would show only 1 kg there.'},
  ice: {icon: '🧊', name: 'Ice mine', sub: 'Little Pim', ready: true, say: '<b>Little Pim:</b> "Our pump froze and Grandpa has no water for his tea. Can you send us some ice to melt?"', title: 'The first cup of tea', win: '<b>Little Pim:</b> "The tank is full! Grandpa says the first cup is yours. Look, the sun is coming up."', lose: 'The water you sent already lights a few windows.',
    fact: 'True: ice melts above 0 °C and water freezes below 0 °C. It is the same water both times. Ice takes a bit more room, so it floats.'}};
/* 🌅 one night = the three calls of one punch card */
const nightLeft = lvl => { const st = starsOf(); return Object.keys(CALLS).filter(j => !st[starId(j, lvl)]); };
function driveHome(lvl){ const st = starsOf(), L = E3.LEVELS[lvl]; let face = ''; try { face = $('me-cv').toDataURL(); } catch(e){} backToCab(); try { UISound.play('success'); } catch(e){}
  BlockDrop3DHome.show(document.body, {face, card: L.emoji + ' ' + L.name, stars: Object.keys(CALLS).reduce((a, j) => a + (st[starId(j, lvl)] || 0), 0)}); }
function nextCall(job){ PICK.job = job; takeCall(); }
const blurb = L => '<span>' + L.w + '×' + L.w + ' · ' + L.goal + ' layers</span>' + (L.fall ? '' : ' <span>no hurry</span>');
function starsKey(){ return 'sp_blockdrop3d_stars_' + S.player; }
function starsOf(){ try { return JSON.parse(localStorage.getItem(starsKey()) || '{}'); } catch(e){ return {}; } }
function renderCab(){ const box = $('calls'); box.innerHTML = '';
  Object.keys(CALLS).forEach(id => { const c = CALLS[id], b = document.createElement('button'); b.className = 'bc-call' + (id === PICK.job ? ' on' : '') + (c.ready ? '' : ' lock'); b.setAttribute('data-sound', c.ready ? 'pop' : 'none'); b.innerHTML = '<i></i>' + c.icon + ' ' + c.name + '<small>' + c.sub + '</small>';
    b.onclick = () => { if(!c.ready){ UI.toast(c.icon + ' This call comes in later in the night. Soon!'); return; } PICK.job = id; renderCab(); }; box.appendChild(b); });
  $('say').innerHTML = CALLS[PICK.job].say; $('win').dataset.job = PICK.job; if(!nightLeft(PICK.lvl).length) $('say').innerHTML = ('<span><b>Mr. Plumb:</b> "All three calls done!"</span><button class="bc-home" data-sound="pop" onclick="driveHome(PICK.lvl)">🌅 Drive home</button>'); const rack = $('cards'), st = starsOf(); rack.innerHTML = '';
  E3.LEVELS.forEach((L, i) => { const open = canPlay(i), got = st[starId(PICK.job, i)], done = !!got, night = Object.keys(CALLS).map(j => '<i class="' + (st[starId(j, i)] ? 'on' : '') + '">' + CALLS[j].icon + '</i>').join(''), b = document.createElement('button'); b.className = 'bc-card' + (i === PICK.lvl ? ' on' : '') + (open ? '' : ' lock'); b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<em>' + (open ? L.emoji : '🔒') + '</em>' + L.name + '<small>' + blurb(L) + '</small>' + (done ? '<span class="pun">' + '★'.repeat(got) + '☆'.repeat(3 - got) + '</span>' : '') + (open ? '<span class="nite">' + night + '</span>' : '');
    b.onclick = () => { if(!open){ UI.toast('🔒 Finish ' + E3.LEVELS[Math.max(0, i - 1)].name + ' first to get this card', 'err'); return; } PICK.lvl = i; renderCab(); }; rack.appendChild(b); }); }
/* 🏗️ the 3D side wakes up once, on the first call */
const WARM = {};
function viewReady(go){ if(VIEW) return go(VIEW);
  if(!VIEW_P) VIEW_P = ThreeKit.boot({canvas: $('cv'), root: $('scr-play'), store: 'blockdrop3d', kind: ['🏗️', 'Waking up Dipper the crane', 'bob'], kindKey: 'blockdrop3d', player: S.player, page: 'BlockDrop3D', meter: false, haze: false}).then(async K => {
    K.preset('softcel', 'high'); K.shade('toy', {unit: 2.2, haze: false}); if(K.haze) K.haze(0, false);
    const V = BlockDrop3DView.make(K, {canvas: $('cv'), host: $('scr-play'), PR: ThreeProps.make(K), CH: ThreeChibi.make(K), avatar: myAvatar(), player: S.player, keys: KEYS, on: {menu: pauseCard, over: r => { if(G && !G.over){ G.over = true; result(r); } }}});
    V.start({lvl: PICK.lvl, job: PICK.job, seed: 7}); V.pause(); await K.SURF.load().catch(() => 0); try { K.SURF.show(1); } catch(e){} try { K.warm([V.cam]); } catch(e){ console.warn('warm', e); }
    WARM[PICK.job] = 1; K.loop(dt => { if(G && !document.hidden) V.frame(dt); }); VIEW = V; return V; });
  VIEW_P.then(go, e => { console.error(e); VIEW_P = null; UI.toast('📡 The crane did not wake up. Check the internet, then try again', 'err'); backToCab(); }); }
function takeCall(){ if(!canPlay(PICK.lvl)){ UI.toast('Pick a card that is open 🔓', 'err'); return; } hideCard(); flushPending(); G = {lvl: PICK.lvl, job: PICK.job, L: E3.LEVELS[PICK.lvl], over: false, t0: Date.now()}; const g0 = G; showScreen('play');
  viewReady(V => { if(G !== g0) return; V.wear(myAvatar(), S.player); const cold = !WARM[g0.job]; WARM[g0.job] = 1; V.start({lvl: g0.lvl, job: g0.job, seed: Date.now() % 2147483000 + 1}); if(cold) try { V.K.warm([V.cam]); } catch(e){} try { dispatchEvent(new Event('resize')); } catch(e){} if(document.hidden) pauseCard(); }); }
const card = h => { $('tick').innerHTML = h; $('over').classList.remove('hidden'); }, hideCard = () => $('over').classList.add('hidden');
function pauseCard(){ if(!VIEW || !G || G.over || VIEW.ending || !$('over').classList.contains('hidden')) return; VIEW.pause();
  const ky = UI.keys.has(); card('<h2>Paused</h2><p>' + VIEW.g.layers + ' of ' + G.L.goal + ' layers done · ' + G.L.emoji + ' ' + G.L.name + '</p><div class="bc-btns' + (ky ? ' four' : '') + '"><button class="main" data-sound="pop" onclick="goOn()">Keep going</button>' + (ky ? '<button data-sound="tap" onclick="KEYS.open()">My keys</button>' : '') + '<button data-sound="pop" onclick="takeCall()">Start again</button><button data-sound="pop" onclick="backToCab()">Back to the cab</button></div>'); }
const goOn = () => { hideCard(); VIEW.pause(false); };
/* P or Esc on the pause card = go on */
addEventListener('keydown', e => { if(!/^(KeyP|Escape)$/.test(e.code) || e.repeat || !VIEW || !G || G.over || VIEW.ending || $('over').classList.contains('hidden') || document.querySelector('.ui-modal,.kk-veil')) return; e.preventDefault(); e.stopImmediatePropagation(); goOn(); });
document.addEventListener('visibilitychange', () => { if(document.hidden) pauseCard(); });
function result(r){ VIEW.pause(); const L = G.L, c = CALLS[G.job], win = r.why === 'goal', secs = Math.max(1, Math.round(r.time));
  if(win){ const st = starsOf(), id = starId(G.job, G.lvl); st[id] = Math.max(st[id] || 0, r.stars); try { localStorage.setItem(starsKey(), JSON.stringify(st)); } catch(e){} }
  const left = win ? nightLeft(G.lvl) : [], next = win && G.lvl < 5, btn = (f, t, m) => '<button' + (m ? ' class="main"' : '') + ' data-sound="pop" onclick="' + f + '">' + t + '</button>';
  card('<div class="bc-pun">' + [0, 1, 2].map(i => '<s class="' + (i < r.stars ? 'on' : '') + '">★</s>').join('') + '</div><h2>' + (win ? c.title : 'The pit is full') + '</h2><p>' + (win ? c.win : 'You did ' + r.layers + ' of ' + r.goal + ' layers. ' + (r.layers ? c.lose : 'Turn a piece before you drop it, and fill the holes low down first.')) + '</p><div class="bc-rows"><div>' + r.score + '<small>score</small></div><div>' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + '<small>time</small></div><div>' + r.layers + '<small>layers</small></div></div>'
    + (win ? '<div class="bc-true">' + c.fact + '</div><div class="save-note" id="save-note">Punching your card…</div>' : '') + '<div class="bc-btns">' + (!win ? btn('takeCall()', 'Try again', 1) : left.length ? btn("nextCall('" + left[0] + "')", 'Next call: <i class="bc-ic">' + CALLS[left[0]].icon + '</i> ' + CALLS[left[0]].name, 1) : btn('driveHome(' + G.lvl + ')', '🌅 Drive home with Dipper', 1))
    + (next ? btn('nextLevel()', 'Next card: ' + E3.LEVELS[G.lvl + 1].emoji + ' ' + E3.LEVELS[G.lvl + 1].name) : win ? btn('takeCall()', 'Play again') : '') + btn('backToCab()', 'Back to the cab') + '</div>');
  if(win) saveJob(G.lvl, {stars: r.stars, score: r.score, theme: c.icon + ' ' + c.name, timeSec: secs}); }
function nextLevel(){ if(!canPlay(PICK.lvl + 1)){ UI.toast('Finish this card to get the next one 🔒', 'err'); return; } PICK.lvl++; takeCall(); }
/* 🎟️ the punch cards: saveLevelResult('block-drop3d') — the server merges (progress never goes back); a night's work that can't reach the sheet waits here and goes with the next one */
const PENDING_KEY = 'sp_blockdrop3d_pending';
function readPending(){ try { return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); } catch(e){ return []; } }
function writePending(l){ try { localStorage.setItem(PENDING_KEY, JSON.stringify(l.slice(-20))); } catch(e){} }
function flushPending(){ const l = readPending(); if(!l.length) return; writePending([]);
  l.forEach(w => google.script.run.withSuccessHandler(res => { const p = S.progress[w.name]; if(p) p.unlocked = Math.max(p.unlocked || 0, res.unlocked); })
    .withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveJob(lvl, extra, tries){
  const name = S.player, p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: []}); p.unlocked = Math.max(p.unlocked || 0, lvl + 1);
  const note = t => { const e = $('save-note'); if(e) e.innerHTML = t; };
  google.script.run.withSuccessHandler(res => { if(S.progress[name]){ S.progress[name].unlocked = Math.max(S.progress[name].unlocked, res.unlocked); S.progress[name].tokens = res.tokens || S.progress[name].tokens; }
      flushPending(); const parts = [];
      if(res.newBadge) parts.push('🏅 New badge: ' + UI.esc(res.newBadge)); if(res.newHighScore && !res.firstTime) parts.push('🏆 New high score!'); if(res.personalBest && !res.firstTime) parts.push('🎉 New best time!');
      note(parts.length ? parts.join(' · ') : '✅ Punched and saved'); })
    .withFailureHandler(() => { if(!tries){ setTimeout(() => saveJob(lvl, extra, 1), 1200); return; }
      writePending(readPending().concat([{name, lvl, extra}])); note('⚠️ Could not save yet — it goes with your next job.'); })
    .saveLevelResult(GAME_ID, name, lvl, extra); }
function backToCab(){ if(VIEW) VIEW.pause(); G = null; hideCard(); renderCab(); showScreen('cab'); }
function sessionQuery(){ let q = ''; if(S.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(S.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goBack(){ UI.back(WEBAPP_URL + '?page=blockdrop' + sessionQuery(), 'rooms'); }
/* ▶ boot: one server call (getLevelGameData('block-drop3d'): players + 3D progress + avatars) */
function boot(){ UI.loading(GAME_ID);
  google.script.run.withSuccessHandler(d => { UI.loaded(); S.players = d.players || []; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.progress = d.progress || {}; try { UISound.applySettings(S.settings); } catch(e){}
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      try { lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: () => VIEW && VIEW.pause()}); } catch(e){}
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); } })
    .withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID); }
boot();
