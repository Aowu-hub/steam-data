
const GAME_ID = 'maze3d', GAME_NAME = 'Maze 3D', GAME_ICON = '🧭', GAME_VERSION = '0.1';
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Keeper Tam is opening the maze', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Walk Keeper Tam’s maze from the inside: find the 🚩 flag gate, grab the ⭐ stars on the way.',
  'Push the stick (or WASD) to walk, push it all the way to run. Drag the right side to look around.', 'Lost? Walk under a 🗼 survey tower and tap Climb — from the top you see the whole maze and your path.'];
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[3]) || null;
const DURATION_MIN = Number(SP_TV[4]) || null;
const $ = id => document.getElementById(id);
const ME = window.Maze3DEngine;
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: ''};
const PICK = {lvl: 1, theme: 'jungle', size: 'auto'};
const LOOK_TEST = [1];   /* c3-mz1: 🐣 Junior only (the other pins open in c3-mz2) */
let G = null, lockHandle = null;

function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){ ['player', 'desk', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name)); $('back-btn').classList.toggle('hidden', name === 'play'); window.scrollTo(0, 0); }
function renderPlayers(){
  const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function choosePlayer(name){ UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true})); S.player = name; $('who-name').textContent = name; renderDesk(); showScreen('desk'); }
function changePlayer(){ renderPlayers(); showScreen('player'); }

/* ================= 🧾 the survey desk ================= */
function renderDesk(){
  const pins = $('pins'); pins.innerHTML = '';
  ME.LEVELS.forEach((L, i) => { const open = LOOK_TEST.includes(i), b = document.createElement('button'), Lx = ME.levelFor(i, PICK.size);
    b.className = 'pin' + (open ? '' : ' soon') + (i === PICK.lvl ? ' on' : ''); b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<div class="e">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="sb">' + (open ? Lx.size + '×' + Lx.size + ' · 🗼' + Lx.towers : '🛠️ soon') + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast('Keeper Tam is still growing this part of the maze 🌱'); return; } PICK.lvl = i; renderDesk(); };
    pins.appendChild(b); });
  const inks = $('inks'); inks.innerHTML = '';
  Object.keys(ME.THEMES3D).forEach(k => { const T = ME.THEMES3D[k], b = document.createElement('button');
    b.className = 'ink' + (T.ready ? '' : ' soon') + (k === PICK.theme ? ' on' : ''); b.textContent = T.icon + ' ' + T.name + (T.ready ? '' : ' · soon');
    b.onclick = () => { if(!T.ready){ UISound.play('error'); UI.toast('This ink comes next round ✒️'); return; } PICK.theme = k; renderDesk(); }; inks.appendChild(b); });
  const L = ME.LEVELS[PICK.lvl]; $('btn-go').textContent = '🧭 Step inside · ' + L.emoji + ' ' + L.name;
}

/* ================= 🎮 the walk ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leaveWalk(), playing: () => !!(G && !G.over), pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => {}});
let VIEW = null, VIEW_P = null;
function viewReady(go){
  if(VIEW) return go(VIEW);
  if(!VIEW_P) VIEW_P = Maze3DView.boot({canvas: $('cv'), root: $('stage'), player: S.player}).then(V => { VIEW = V; return V; });
  VIEW_P.then(go, () => { VIEW_P = null; UI.toast('📡 The 3D maze did not load — check the internet, then tap Step inside again', 'err'); showScreen('desk'); });
}
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(VIEW) VIEW.pause(G.paused); }
function stepInside(seed){
  hideStamp();
  const lv = ME.build(PICK.lvl, {seed: seed || ((Date.now() >>> 0) ^ 0x3d3d), size: PICK.size, theme: PICK.theme}), L = lv.L;
  G = {lv, pz: {}, paused: false, over: false, stars: 0};
  const g0 = G;
  BAR.level(L.emoji + ' ' + L.name + ' · ' + ME.THEMES3D[lv.theme].icon, L.hardcore ? 'hc' : ''); BAR.score(0); BAR.count('stars', '⭐', '0/' + lv.stars.length, 'Stars');
  showScreen('play'); BAR.fit();
  viewReady(V => { if(G !== g0) return; window.M3_VIEW = V;
    V.walk({lv, avatar: myAvatar(), on: {
      star: k => { if(G !== g0) return; G.stars = k; BAR.count('stars', '⭐', k + '/' + lv.stars.length, 'Stars'); UISound.play('success'); say(k === lv.stars.length ? '⭐ All the stars! Now find the 🚩 flag' : '⭐ A star! ' + k + ' of ' + lv.stars.length, 'good'); },
      tower: () => { if(G === g0) UISound.play('pop'); },
      say: t => { if(G === g0) say(t, 'small'); },
      goal: sum => { if(G !== g0) return; G.over = true; G.sum = sum; stamp(); }}});
    UI.banner && UI.banner('Find Keeper Tam’s 🚩 flag gate · 🗼 towers show the way', {icon: GAME_ICON});
  });
}
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); else UI.toast(text); }catch(e){} }
function leaveWalk(){
  if(!G || G.over){ backToDesk(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '🧭', title: 'Back to the survey desk?', body: 'This walk ends here.', okText: 'Back to the desk', cancelText: 'Keep walking'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok) backToDesk(); });
}
function backToDesk(){ if(VIEW) VIEW.stop(); G = null; hideStamp(); renderDesk(); showScreen('desk'); }

/* ================= 🏁 Keeper Tam stamps your map ================= */
function stamp(){
  const lv = G.lv, s = G.sum, r = ME.rating(lv, s.secs), score = ME.score(lv, {secs: s.secs, stars: s.stars}), mm = Math.floor(s.secs / 60) + ':' + String(s.secs % 60).padStart(2, '0');
  BAR.score(score);
  $('stamp-card').innerHTML = '<h2>🚩 You walked it!</h2><div class="sub">Keeper Tam drew your path onto her map</div>'
    + '<div class="stamp-map"><canvas width="600" height="600" id="stamp-cv"></canvas><div class="stamp"><small>KEEPER TAM</small><b>EXPLORER</b><i>' + '⭐'.repeat(r) + '</i></div></div>'
    + '<div class="stats"><span>⏱ ' + mm + '</span><span>⭐ ' + s.stars + '/' + s.of + '</span><span>🗼 ' + s.lookouts + ' lookout' + (s.lookouts === 1 ? '' : 's') + '</span><span>🏆 ' + score.toLocaleString() + '</span></div>'
    + '<div class="note">📒 A practice walk — the score book opens with the next round.</div>'
    + '<div class="btns"><button class="main" data-sound="pop" onclick="stepInside()">🔁 A new maze</button><button data-sound="tap" onclick="backToDesk()">🧾 Survey desk</button></div>';
  Maze3DView.drawMap($('stamp-cv'), lv, {all: true, trail: s.trail, stars: []});
  $('stamp').classList.remove('hidden'); UISound.play('success');
}
function hideStamp(){ $('stamp').classList.add('hidden'); }
function sessionQuery(){ let q = ''; if(S.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(S.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goBack(){ UI.back(WEBAPP_URL + '?page=maze' + sessionQuery(), 'rooms'); }

/* ================= ▶ boot: one server call (Maze's own: players + avatars), nothing saved in the look test ================= */
function boot(){
  UI.loading(GAME_ID);
  google.script.run.withSuccessHandler(d => {
      UI.loaded();
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {};
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: () => setPaused(true, 'lock')});
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getMazeData(CURRENT_PLAYER);
}
boot();
