
const GAME_ID = 'iotaspark', GAME_NAME = 'Iotaspark Arena', GAME_ICON = '💛', GAME_VERSION = '0.5';
const GAME_GOAL = 'Three against three: crack the towers and make the rivals’ core dark!';
const GAME_STEPS = ['explore', 'plan ahead', 'adapt'];
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Winding the coils', 'a-bounce'];
const HELP = ['Choose a pet, walk in, and go with your Spoonlings. Crack both towers, then the gate opens and you can make the core dark.',
  'Hold Attack for hits 1, 2, 3. N pulls and S pushes. Near a pole, N or S swings or slings you.',
  'When a Spark falls into the hole, pull it out with your team. Three charges make an ultimate.',
  'At levels 5, 10 and 15 a star shines: go to your start place or your tower and choose a card.',
  'Nobody gets hurt: a tired pet sleeps for a moment and its spark flies home.'];
if(window.UI && UI.GAME_HELP) UI.GAME_HELP[GAME_ID] = HELP;
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[3]) || null;
const DURATION_MIN = Number(SP_TV[4]) || null;
const HOUSE = {players: [], settings: {}, avatars: {}, player: ''}, $ = id => document.getElementById(id);
function myAvatar(name){ const a = HOUSE.avatars[name || HOUSE.player]; return a ? fixAv(a) : defaultAvatar(name || HOUSE.player || GAME_ID); }
function sessionQuery(){ return (HOUSE.player ? '&player=' + encodeURIComponent(HOUSE.player) : '') + (SESSION_START ? '&sessionStart=' + SESSION_START + '&durationMin=' + (DURATION_MIN || '') : ''); }
function goBoat(){ UI.back(WEBAPP_URL + '?page=iotaspark' + sessionQuery(), 'game'); }
function renderPlayers(){ const box = $('player-list'); box.innerHTML = ''; if(!HOUSE.players.length){ box.innerHTML = '<p>No players yet. Add one on the Dashboard first.</p>'; return; }
  HOUSE.players.forEach(p => { const b = document.createElement('button'); b.className = 'pk'; b.setAttribute('data-sound', 'pop'); const c = document.createElement('canvas'); c.width = 168; c.height = 200; b.appendChild(c); b.insertAdjacentHTML('beforeend', '<div>' + UI.esc(p.Name) + '</div>'); drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); }); }
function changePlayer(){ renderPlayers(); $('scr-player').classList.remove('hidden'); $('back-btn').classList.remove('hidden'); $('ar').classList.add('hidden'); document.body.classList.remove('ar-on'); }

/* ⌨️ the keys. Each one rings the bell with the same name on the screen (IotaArenaPlay KEY) */
const KEYS = UI.keys.make({game: 'iotaarena', player: CURRENT_PLAYER || '', cls: 'kk-bell', onChange: () => { if(window.KEYS_ON) KEYS_ON(); }, list: [
  {id: 'up', name: 'Walk up', group: 'Walk', keys: ['KeyW', 'ArrowUp'], hold: 1}, {id: 'left', name: 'Walk left', group: 'Walk', keys: ['KeyA', 'ArrowLeft'], hold: 1}, {id: 'down', name: 'Walk down', group: 'Walk', keys: ['KeyS', 'ArrowDown'], hold: 1}, {id: 'right', name: 'Walk right', group: 'Walk', keys: ['KeyD', 'ArrowRight'], hold: 1},
  {id: 'hit', name: 'Attack (hold)', group: 'The bells', keys: ['Space', 'KeyF'], hold: 1}, {id: 'n', name: 'N pull', group: 'The bells', keys: ['KeyQ', 'Digit1']}, {id: 's', name: 'S push', group: 'The bells', keys: ['KeyE', 'Digit2']}, {id: 'b3', name: 'Third bell', group: 'The bells', keys: ['KeyR', 'Digit3']}, {id: 'b4', name: 'Fourth bell', group: 'The bells', keys: ['KeyT', 'Digit4']}, {id: 'ult', name: 'Ultimate', group: 'The bells', keys: ['KeyG', 'Digit5']},
  {id: 'morph', name: 'Morph cards', group: 'The match', keys: ['KeyM']}, {id: 'pause', name: 'A short stop', group: 'The match', keys: ['Escape'], fixed: 1}]});

window.ARENA = (() => { let K = null, P = null, was = '', ready = null;
  const fit = () => { const h = $('gbar').offsetHeight || 54, u = $('iap'); if(u){ u.style.setProperty('--bh', h + 'px'); } };
  const mode = m => { document.body.classList.toggle('ar-play', m === 'play'); };
  async function start(name){ $('ar').classList.remove('hidden'); document.body.classList.add('ar-on'); $('scr-player').classList.add('hidden'); $('back-btn').classList.add('hidden');
    if(!UI._arBar){ UI._arBar = UI.gameBar($('gbar'), {keys: KEYS, game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, playing: () => !!(P && P.X.mode === 'play' && !P.M.done), pause: {pause(){ if(P && P.live()){ was = 1; P.pause(true); } }, resume(){ if(was && P){ was = 0; P.pause(false); } }}, fallback: () => WEBAPP_URL + '?page=iotaspark' + sessionQuery(), onFit: fit}); }
    const cv = $('ar-c'); K = await ThreeKit.boot({canvas: cv, root: $('ar'), store: 'iotaarena', kind: [GAME_ICON, 'Winding the coils', 'bob'], player: name || '', page: 'IotaArenaPage', meter: false, props: []}); IotaSpark.look(K); K.scene.background = new K.T.Color('#8f8a58');
    P = await IotaArenaPlay.make(K, {store: 'sp_iotaarena:' + (name || ''), root: $('ar'), canvas: cv, mode, keys: {show: () => UI.keys.has(), label: id => KEYS.label(id), open: () => KEYS.open()}}); window.KEYS_ON = () => P.signs();
    KEYS.bind({live: P.live, on: (id, down) => P.key(id, down)}); fit(); P.home(); K.loop(dt => { if(!window.__stop) P.tick(Math.min(.05, dt)); }); API.on = true; }
  const API = {start: n => ready || (ready = start(n).catch(e => { ready = null; throw e; })), stop(){ if(P && P.live()) P.pause(true); }, get K(){ return K; }, get P(){ return P; }, on: false}; return API; })();

function choosePlayer(name){ UI.rememberTheme(name, UI.applyTheme(UI.themeFor(HOUSE.settings, name), {kitOnly: true})); HOUSE.player = name; KEYS.player(name); ARENA.start(name).catch(e => { console.error(e); UI.toast('The crater could not load. Check the connection and try again', 'err'); changePlayer(); }); }
function boot(){ UI.loading(GAME_ID); const go = f => { UI.loaded(); f(); };
  google.script.run.withSuccessHandler(d => { ['players', 'settings', 'avatars'].forEach(k => { if(d[k]) HOUSE[k] = d[k]; }); UISound.applySettings(HOUSE.settings); const lockOn = !(HOUSE.settings.ScreenTimeLockEnabled === 'FALSE' || HOUSE.settings.ScreenTimeLockEnabled === false);
      UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: () => ARENA.stop()});
      go(() => { if(CURRENT_PLAYER && HOUSE.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else changePlayer(); }); })
    .withFailureHandler(() => go(() => { UI.toast('Could not load players. Check the connection', 'err'); changePlayer(); })).getLevelGameData(GAME_ID, CURRENT_PLAYER); }
boot();
