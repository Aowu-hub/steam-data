
/* ================= ① CONFIG — 🧩 the ONE block a new game edits first (new_game.py fills it) ================= */
const GAME_ID = 'glowkeep';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Glowkeep TD';
const GAME_ICON = '🏮';
const GAME_VERSION = '0.3';           // shown on the cover footer — bump with each round of your game
const GAME_GOAL = 'Build the road, keep the lantern glowing!';   // one line kids read (cover story + setup)
const GAME_STEPS = ['rules', 'plan', 'adapt'];   // 🌟 b6b: the 2–4 of the 11 Steps of Creation this game trains (Game Pitch "Steps" · Motto.STEPS keys) — null = by its Gameroom group
const MOOD_FAMILY = 'climb';          // 🎵 UiKit mood family until the 🎵 lane gives your game its own recipe (think · detective · climb · arena · story · board · sport)
const DEMO = GAME_ID === 'starter';   // the starter itself never writes to the Sheet (no Games-tab row); a real game saves with saveLevelResult
// 🧩 loader + ❓ card: registered at runtime until the ✨ UiKit lane moves them into UiKit (rule "A new game while UiKit is another lane's")
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Lighting the lanterns', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Build towers on the grass to make the Grumblers walk the longest road, then warm them before they reach the keep.',
  'Tap a grass square to build: 🌿 hedges are walls, 🥐 🧶 🪁 warm, hold and push. The footprints show the new road. Tap a tower to upgrade it or take it back. Ring the 🔔 to start the night.',
  'Grumblers walk only up, down, left and right — towers touching at the corners make a wall too. 💡 Old Moss knows the longest road.'];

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

/* ================= ② LEVELS + CHAPTERS + MODES — from GlowkeepEngine (6 levels = tougher Grumblers only · chapters = new grounds) ================= */
const GE = window.GlowkeepEngine;
const LEVELS = GE.LEVELS.map((L, i) => ({k: L.k, name: L.name, emoji: L.em, guided: i === 0, hardcore: i === 5,
  blurb: ['Lots of flames · Old Moss shows his whole plan', 'Old Moss shows his plan', 'Old Moss shows the next square', 'Armoured Grumblers', 'Mixed clans early · only his best road', 'Fewest flames · no hints'][i]}));
const CH_OPEN = 10;   // gk-r5: Part 1 (chapters 1–6) · gk-r7: Part 2 (chapters 7–10, towers 11–18)
const CHAPTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => Object.assign({n}, GE.CHAPTERS[n]));
const MODE_GROUPS = [{k: 'story', icon: '📖', en: 'Story', th: 'เนื้อเรื่อง', c: '#B8923A'}];
const MODES = [{k: 'story', g: 'story', icon: '🏮', name: 'The Bell Road', type: 'Tower defense', sub: 'Build the road, then warm every Grumbler before the bell'}];
window.MODE_TYPE = {story: 'Tower defense'};
const PART_OF = mode => null;   // 🌱 born split (b6a): a big new mode → a part file (Test Harness/parts/README.md)
function partReady(mode){ const f = PART_OF(mode); return !f || (typeof GameParts !== 'undefined' && GameParts.has(f)); }
function partPrefetch(mode){ const f = PART_OF(mode); if(f && typeof GameParts !== 'undefined' && !GameParts.has(f)) GameParts.need(f); }

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};   // the setup's top button goes back to the 🎬 cover
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'story', ch: 1, lvl: 0};
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
}
function progressOf(name){
  if(DEMO){ let p = null; try{ p = JSON.parse(localStorage.getItem('sp_starter_prog:' + name) || 'null'); }catch(e){} return p || {unlocked: 0, best: []}; }
  return S.progress[name] || {unlocked: 0, tokens: [], best: []};
}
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
  KEYS.player(name); $('who-keys').classList.toggle('hidden', !UI.keys.has());
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : '';
  PICK.mode = 'story'; PICK.ch = Math.min(chOpen(), Number(ls.get('ch')) || 1);
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0;
  $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(MODE_LINK) startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});   // first time: the cover's 📖 glows
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
// 🎬 the cover (GameFrame): who's here + champions + how to play; ▶ Play opens the setup page
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {logo: {place: 'left', max: 640}, game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, acts: [GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: () => { Cover.hide(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
/* 🗺️ a chapter opens when the one before it is won (any level) · gk-r2: 1–2 */
const chKey = () => 'sp_' + GAME_ID + '_ch:' + (S.player || '');
function chWon(){ try{ return Number(localStorage.getItem(chKey())) || 0; }catch(e){ return 0; } }
function chOpen(){ return Math.min(CH_OPEN, chWon() + 1); }
/* 💾 a chapter is 30 nights: every dusk is saved on this device, "Keep the lantern lit" goes on from there */
const runKey = () => 'sp_' + GAME_ID + '_run:' + (S.player || '');
function runRead(){ try{ const r = JSON.parse(localStorage.getItem(runKey()) || 'null'); return r && r.v === 1 && r.wave > 0 ? r : null; }catch(e){ return null; } }
function runWrite(r){ try{ if(r) localStorage.setItem(runKey(), JSON.stringify(r)); else localStorage.removeItem(runKey()); }catch(e){} }
function goOn(){ const r = runRead(); if(!r) return renderSetup(); PICK.ch = r.ch; PICK.lvl = r.lvl || 0; startGame(PICK.lvl, r); }
function renderCont(){ const r = runRead(), b = $('btn-cont'); b.classList.toggle('hidden', !r); if(r) b.innerHTML = '<i>🏮</i><span><b>Keep the lantern lit</b><br>Chapter ' + r.ch + ' · ' + LEVELS[r.lvl || 0].emoji + ' ' + LEVELS[r.lvl || 0].name + ' · night ' + (r.wave + 1) + ' of ' + GE.WAVES + ' · 🔥 ' + r.flames + '</span><i>▶</i>'; }
function renderSetup(){
  renderCont();
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: k => { PICK.mode = k; ls.set('mode', k); renderSetup(); return false; }});
  // 🗺️ 2. chapter (the map grows each chapter)
  $('map-head').textContent = '🗺️ 2. Chapter';
  const mb = $('map-list'); mb.innerHTML = '';
  CHAPTERS.forEach(C => { if(C.n === 1 || C.n === 7){ const h = document.createElement('div'); h.className = 'sub'; h.style.cssText = 'grid-column:1/-1;flex-basis:100%;font-weight:800;text-align:left;padding:2px 6px'; h.textContent = C.n === 1 ? '📖 Part 1 · The Bell Road' : '📖 Part 2 · The Hollow Lantern'; mb.appendChild(h); }
    const open = C.n <= chOpen(), soon = C.n > CH_OPEN, b = document.createElement('button'); b.className = 'pick card map' + (open ? '' : ' locked'); b.dataset.k = C.n; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + C.n + '</span>' + (open ? (chWon() >= C.n ? '<span class="badge">🏅</span>' : '') : '<span class="badge">' + (soon ? '⏳' : '🔒') + '</span>') +
      '<div class="big">' + (C.route || '🗺️').split(' ')[0] + '</div><div class="nm">' + UI.esc(C.title) + '</div><div class="sub">' + C.w + '×' + C.h + ' · ' + UI.esc(C.clan) + (soon ? ' · soon' : '') + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(soon ? 'Chapter ' + C.n + ' is still being built ⏳' : 'Win chapter ' + (C.n - 1) + ' to open it 🔓'); return; } PICK.ch = C.n; ls.set('ch', C.n); markPicks(); };
    mb.appendChild(b); });
  // 🎚️ 3. levels (tougher Grumblers only — the road rules never change)
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button'), T = GE.LEVELS[i];
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="sub">' + L.blurb + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open 💀 Hardcore!' : 'Clear the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  $('players-sec').classList.add('hidden'); $('opt-list').innerHTML = '<div class="sub" style="padding:4px 8px;font-weight:700;color:var(--ink-soft)">💡 Old Moss helps by level · ⏩ speeds up a night · 💾 every night is saved</div>';
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, Number(b.dataset.k) === PICK.ch));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  const L = LEVELS[PICK.lvl]; $('btn-start').textContent = '▶ Start · 🗺️ Chapter ' + PICK.ch + ' · ' + L.emoji + ' ' + L.name;
}
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } if(PICK.ch > chOpen()) PICK.ch = chOpen();
  const r = runRead(); if(!r) return startGame(PICK.lvl);
  UI.confirm({icon: '🏮', title: 'Start a new keep?', body: 'Your saved keep (chapter ' + r.ch + ', night ' + (r.wave + 1) + ') will be gone.', okText: 'Start new', cancelText: 'Go back'}).then(ok => { if(ok){ runWrite(null); startGame(PICK.lvl); } }); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the 3D board (GlowkeepPlay) ================= */
/* ⌨️ ui-key4: the keys of this player; the help and the signs on the board follow them */
const KEYS = GKKeys.make(CURRENT_PLAYER), HELP0 = UI.GAME_HELP[GAME_ID].slice(); KEYS.changed = () => { UI.GAME_HELP[GAME_ID] = KEYS.help(HELP0); if(PLAY && PLAY.signs) PLAY.signs(); };
const BAR = UI.gameBar($('gbar'), {keys: KEYS, game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => {}});
const cv = $('cv');
let PLAY = null, PLAY_P = null;
function playReady(go){
  if(PLAY) return go(PLAY);
  if(!PLAY_P) PLAY_P = GlowkeepPlay.boot({canvas: cv, root: $('stage'), player: S.player, avatar: S.avatars[S.player] || null}).then(P => { PLAY = P; KEYS.play({P, root: $('stage'), live: () => !!(G && !G.over && !G.paused), pause: () => { const b = $('gbar').querySelector('.gb-pz'); if(b) b.click(); }}); return P; });
  PLAY_P.then(go, () => { PLAY_P = null; UI.toast('📡 The 3D board did not load — check the internet, then tap Start again', 'err'); showScreen('menu'); });
}
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(PLAY) PLAY.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }

/* ================= ⑥ THE GAME — a chapter = GE.WAVES (30) nights; the towers' acts score on CONTACT (GlowkeepEngine 'land') ================= */
function startGame(lvl, resume){
  hideResult(); if(Cover) Cover.hide();
  const L = LEVELS[lvl], ch = PICK.ch, C = CHAPTERS[ch - 1];
  G = {lvl, L, ch, pz: {}, paused: false, over: false, t0: performance.now() - (resume ? (resume.secs || 0) * 1000 : 0), sum: null, st: null};
  const g0 = G;
  BAR.level(L.emoji + ' ' + L.name + ' · Ch ' + ch, L.hardcore ? 'hc' : ''); BAR.score(0);
  showScreen('play'); BAR.fit();
  playReady(P => { if(G !== g0) return;
    P.chapter({ch, level: lvl, seed: (Date.now() >>> 0) ^ 0x5eed, resume, on: {
      save: r => { if(G === g0 && !G.over && r && r.wave > 0) runWrite(Object.assign(r, {lvl, secs: Math.round((performance.now() - G.t0) / 1000)})); },
      hud: st => { if(G !== g0) return; G.st = st; hud(); },
      say: (t, rank) => { if(G === g0) say(t, rank); },
      end: sum => { if(G !== g0) return; G.over = true; G.sum = sum; setTimeout(() => finishGame(), 300); }}});
    if(resume && !P.resumed){ runWrite(null); UI.toast('🗺️ This map has changed, so the keep starts fresh'); }
    G.mood = startMood();
/* gk-r3: the 🏰 opening tells the chapter + the job (GlowkeepPlay P.intro) */
  });
}
function scoreNow(){ const st = G && G.st; if(!st) return 0; /* 🔥 the flames bonus counts only once the chapter is won */ const fl = (G.sum && G.sum.result === 'win') || st.result === 'win' ? st.flames * 20 : 0; return Math.round(((st.stats.warmed || 0) * 10 + fl + (st.stats.bestRoad || 0) * 2) * (LEVELS[G.lvl].hardcore ? 3 : 1)); }
function hud(){ if(!G || !G.st) return; const st = G.st; BAR.score(scoreNow());
  BAR.count('wave', '🌙', st.wave + '/' + st.waves, 'Night'); BAR.count('wax', '🕯️', String(st.wax), 'Wax to build with'); BAR.lives(st.flames, st.flames <= Math.max(1, st.flamesMax / 5));
  if(G.mood && G.mood.tension) G.mood.tension(st.wave / st.waves); }
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); else if(UI.toast) UI.toast(text); }catch(e){} }
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }

/* ================= ⑦ END + SAVE — the shared 🏁 card, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '🏮', title: 'Leave the Bell Road?', body: runRead() ? 'Your keep is saved at the start of night ' + (runRead().wave + 1) + '. Come back any time.' : 'The Grumblers will wait for another night.', okText: 'Leave', cancelText: 'Keep the lantern lit'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ if(!runRead()) finishGame(true); backToMenu(); } });
}
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(PLAY) PLAY.stop(); if(KEYS.stop) KEYS.stop(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(quiet){
  if(!G || G.done) return; G.done = true; runWrite(null); const thisGame = G, L = G.L, st = G.st || {stats: {}, flames: 0, flamesMax: 1, wave: 0}, sum = G.sum || {result: 'left', stars: 0, stats: st.stats, road: 0, moss: 0, roadStars: {stars: 0}};
  const cleared = sum.result === 'win', secs = Math.max(1, Math.round((performance.now() - G.t0) / 1000)), score = scoreNow(), stars = cleared ? sum.stars || 1 : 0;
  const firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl, C = CHAPTERS[G.ch - 1];
  if(cleared && chWon() < G.ch){ try{ localStorage.setItem(chKey(), String(G.ch)); }catch(e){} }
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  if(st.wave > 0) saveWin(G.lvl, {timeSec: secs, stars, score, theme: 'Ch ' + G.ch + ' · ' + C.title, cleared, stats: {warmed: sum.stats.warmed || 0, flamesLost: sum.stats.flamesLost || 0, road: sum.road || 0, nights: st.wave, games: 1}});
  if(quiet) return;
  const hasNext = cleared && G.lvl < LEVELS.length - 1, rs = sum.roadStars || {stars: 0};
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: cleared, icon: cleared ? '🏮' : '🌫️',
      title: cleared ? 'The lantern still glows!' : 'The Grumblers took the last flame', sub: cleared ? 'Ch ' + G.ch + ' · ' + C.title + ' — ' + (sum.stats.warmed || 0) + ' Grumblers warmed into friends' : 'Night ' + st.wave + ' of ' + GE.WAVES + ' — build a longer road and try again!',
      stars: cleared ? stars : null, steps: GAME_STEPS, misses: sum.stats.flamesLost || 0, first: firstClear, score,
      stats: [['💗', (sum.stats.warmed || 0) + ' warmed'], ['🔥', st.flames + '/' + st.flamesMax + ' flames'], ['🛣️', 'road ' + (sum.road || 0) + (sum.moss ? ' / Moss ' + sum.moss : '') + ' ' + '⭐'.repeat(rs.stars) + (rs.student ? ' 🏅' : '')], ['⏱', secs + ' s']],
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: G.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next level ▶'});
  }, 200);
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
