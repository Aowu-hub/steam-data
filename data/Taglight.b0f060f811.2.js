
/* ================= ① CONFIG ================= */
const GAME_ID = 'taglight';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Taglight';
const GAME_ICON = '💡';
const GAME_VERSION = '0.1';           // tg-r0: 🧺 Toy Yard · you vs 🤖 · first to 5 tags or 3 min · 🌱 🐣
const GAME_GOAL = 'Tag them with light, then glow back home!';
const GAME_STEPS = ['adapt', 'plan', 'improvise'];
const MOOD_FAMILY = 'action';         // 🎵 action mood until the 🎵 lane gives Taglight its own recipe
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Lighting the toy yard', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Tag the 🤖 with light 5 times before it tags you — then glow back home!',
  '🕹️ Move with the left side · 🏹 hold to pull, let go to shoot (the crosshair is your aim — look up / down at high or low friends) · 🌈 keep holding + pull DOWN = arc shot over walls · 💡 tap for the next tip · ⬆️ jump onto the ABC blocks · 🦶 kick your glowing jar. 💻 W A S D · Space (hold + R = arc) · Q · E · right-drag to look.',
  '🪠 suction + 🎨 paintball fly straight and stop at walls · ❄️ snowballs arc OVER low walls. 🛢️ Stand still at the ✨ Glow Jar to fill it with your colour, then kick it or pop it next to the 🤖 = 💥 splash tag!'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
const ENG = window.TaglightEngine;   // ③ ENGINE = TaglightEngine.html (pure rules, node-tested: Test Harness/taglight/taglight-engine.js)
let G = null, lockHandle = null, FIELD = null, LINEUP = null;
['t-icon'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_ICON; }); ['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + MODES ================= */
// 6 levels — tg-r0 plays 🌱 🐣 (🔦 ⚡ 🌋 💀 = 🔜 later rounds)
const LEVELS = ENG.LEVELS.map((k, i) => ({k, name: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'][i], emoji: ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'][i], goal: ENG.GOAL[k],
  live: ENG.live(k), hardcore: k === 'hardcore', mult: ENG.LV[k].mult,
  blurb: {basic: '2 hits to dim you · big auto-aim · ❄️ aims itself', beginner: '1 hit dims you · smaller auto-aim · ❄️ needs the right pull', intermediate: '🔜 2v2 crews',
    hard: '🔜 Tricks + Tracklight', extreme: '🔜 Sea + sky maps', hardcore: '🔜 No help at all · points ×3'}[k]}));
// 🗺️ maps: tg-r0 = 🧺 Toy Yard (S, 1v1) · 🛤️ Three Lanes (M) · 🏊 Pocket = 🔜 tg-r1
const MAPS = [{k: 'yard', icon: '🧺', name: 'Toy Yard', sub: '1v1 · a backyard at bedtime', live: true}, {k: 'lanes', icon: '🛤️', name: 'Three Lanes', sub: '🔜 2v2 · next round', live: false}, {k: 'pocket', icon: '🏊', name: 'Pocket', sub: '🔜 quick 30-s rounds', live: false}];
const MODE_GROUPS = [{k: 'tag', icon: '💡', en: 'Tag', th: 'แท็ก', c: '#2EC4FF'}, {k: 'more', icon: '🎪', en: 'More ways', th: 'แบบอื่น', c: '#7B5FE0'}];
const MODES = [{k: 'match', g: 'tag', icon: '⚔️', name: 'Tag Match', sub: 'First to 5 tags · 3 min', live: true},
  {k: 'crews', g: 'tag', icon: '👥', name: 'Crew Match', sub: '🔜 2v2 with a 🤖 friend'}, {k: 'rumble', g: 'more', icon: '👑', name: 'Royal Rumble', sub: '🔜 everyone for themselves'},
  {k: 'hide', g: 'more', icon: '🙈', name: 'Hide & Seek', sub: '🔜 one seeker with a lamp'}].map(m => Object.assign(m, {soon: !m.live}));
window.MODE_TYPE = {match: 'A tag game'};
const PART_OF = mode => null;   // 🌱 born split: TaglightMaps · TaglightSea · TaglightRides · TaglightTricks are born as parts later
const RIDES = [{k: 'foot', icon: '🏃', name: 'On foot', live: true}, {k: 'horse', icon: '🐎', name: 'Horse', live: false}];
const BOT = {name: 'Dimbot', em: '🤖'};

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'match', map: 'yard', lvl: 0, ride: 'foot', cross: 'ring', look: 'fast'};
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
  if(FIELD) FIELD.sleep(name !== 'play');
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
function canPlay(i){ const u = progressOf(S.player).unlocked || 0; return LEVELS[i].live && i <= u; }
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
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.cross = ls.get('cross') || 'ring'; PICK.look = ls.get('look') || 'fast';
  LINEUP = null; $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(MODE_LINK === 'match') startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, acts: [GAME_ID + '.throw', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: lineup => { LINEUP = (lineup || []).filter(s => s && s.name); Cover.hide(); renderSetup(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
const human = () => (LINEUP && LINEUP[0] && LINEUP[0].name) || S.player || 'You';
function chips(box, list, on, pick, soonTxt){ box.innerHTML = ''; list.forEach(x => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip'; b.dataset.k = x.k; b.setAttribute('data-sound', x.live === false ? 'none' : 'pop');
  b.textContent = x.icon + ' ' + x.name + (x.live === false ? ' 🔜' : ''); b.onclick = () => { if(x.live === false){ UISound.play('error'); UI.toast(soonTxt(x)); return; } pick(x.k); }; box.appendChild(b); }); }
function renderSetup(){
  // 🎮 1. modes
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: k => { const m = MODES.find(x => x.k === k);
    if(!m || m.soon){ UISound.play('error'); UI.toast('🔜 ' + (m ? m.icon + ' ' + m.name : 'This one') + ' is coming soon — ⚔️ Tag Match is open now!'); return 'stop'; } PICK.mode = k; renderSetup(); return false; }});
  // 🗺️ 2. maps
  const mb = $('map-list'); mb.innerHTML = '';
  MAPS.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map' + (m.live ? '' : ' locked'); b.dataset.k = m.k; b.setAttribute('data-sound', m.live ? 'pop' : 'none');
    b.innerHTML = '<div class="big">' + m.icon + '</div><div class="nm">' + m.name + '</div><div class="sub">' + m.sub + '</div>';
    b.onclick = () => { if(!m.live){ UISound.play('error'); UI.toast('🔜 ' + m.name + ' comes in the next round — play 🧺 Toy Yard now!'); return; } PICK.map = m.k; markPicks(); }; mb.appendChild(b); });
  // 🎚️ 3. levels
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">' + (L.live ? '🔒' : '🔜') + '</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">🎯 ' + L.goal + '</div><div class="sub">' + L.blurb + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(!L.live ? '🔜 ' + L.name + ' comes in a later round' : 'Get ⭐⭐ on the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  // 👥 4. players: you (🔵 cyan crew) vs 🤖 Dimbot (🩷 pink crew)
  const pb = $('players-box'); pb.innerHTML = '';
  [['🔵 🧒 ' + human(), 'me'], ['🩷 🤖 ' + BOT.name, 'bot']].forEach(([t, k]) => { const s = document.createElement('span'); s.className = 'sp-btn sp-secondary chip ' + k; s.textContent = t; pb.appendChild(s); });
  // ⚙️ 5. options: 🏃 on foot (🐎 horse = 🔜 when the 🧊 3DKit horse body lands)
  chips($('opt-list'), RIDES, PICK.ride, k => { PICK.ride = k; markPicks(); }, x => '🔜 ' + x.icon + ' ' + x.name + ' rides in when the 3D horse is ready — 🏃 on foot for now!');
  // 🎯 crosshair skin (tg-r0c, Aowu: "crosshair changeable + skins") — remembered per player
  chips($('cross-list'), TaglightArena.CROSSHAIRS, PICK.cross, k => { PICK.cross = k; ls.set('cross', k); if(FIELD) FIELD.crosshair(k); markPicks(); }, () => '');
  // 🎥 look speed (tg-r0d, Aowu: "camera movement very slow") — remembered per player
  chips($('look-list'), TaglightArena.LOOK_SPEEDS, PICK.look, k => { PICK.look = k; ls.set('look', k); if(FIELD){ FIELD.lookSpeed(k); ls.set('lookv', JSON.stringify(FIELD.lookV)); } markPicks(); }, () => '');
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.map));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  document.querySelectorAll('#opt-list .chip').forEach(b => gfPick(b, b.dataset.k === PICK.ride));
  document.querySelectorAll('#cross-list .chip').forEach(b => gfPick(b, b.dataset.k === PICK.cross));
  document.querySelectorAll('#look-list .chip').forEach(b => gfPick(b, b.dataset.k === PICK.look));
  const L = LEVELS[PICK.lvl], M = MODES.find(m => m.k === PICK.mode);
  $('btn-start').textContent = '▶ Start · ' + M.icon + ' ' + M.name + ' · ' + L.emoji + ' ' + L.name;
}
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } startGame(PICK.lvl); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the 🧺 3D Toy Yard (TaglightArena.html) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => { if(FIELD) FIELD.fit(); }});
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(FIELD) FIELD.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
/* 🛤️ tg-r1a look test: &map=lanes opens the NEW Three Lanes map (hidden — the setup has no map row until the 2v2 build) */
let MAP_ID = null;
function mapParam(cb){ if(MAP_ID) return cb(MAP_ID); let done = false; const fin = v => { if(done) return; done = true; MAP_ID = v === 'lanes' ? 'lanes' : 'yard'; cb(MAP_ID); };
  try { const q = new URLSearchParams(location.search).get('map'); if(q) return fin(q); } catch(e){}
  try { if(window.google && google.script && google.script.url && google.script.url.getLocation){ google.script.url.getLocation(l => fin(((l && l.parameter) || {}).map)); setTimeout(() => fin(null), 800); return; } } catch(e){}
  fin(null); }
function needField(go){
  if(FIELD) return go(FIELD);
  UI.loading(GAME_ID);
  mapParam(map => TaglightArena.mount($('tg-mount'), {player: S.player, look: myAvatar(), map}).then(F => { UI.loaded(); if(!F){ UI.toast('📡 The 3D yard did not load — check the internet, then tap ▶ Start again', 'err'); showScreen('menu'); return; }
    FIELD = F; go(F); }));
}

/* ================= ⑥ BEATS — in 3D every action is beats on the ThreeChibi rig (TaglightArena): 🏹 throw = ready · draw back · release (contact = the tip leaves the hand) ·
   follow-through · settle · 💡 tagged = flash in the rival colour (contact) → dim grey + sad face → walk home · ✨ relight = 1 s on the blanket → glow on + 🛡️ 2 s.
   The 2D acts (cover · card · result) = AvatarActs 🎭 BLOCK taglight (throw · tagged · relight · cheer). */

/* ================= the match ================= */
let SEED = 0;
function startGame(lvl){
  hideResult(); if(Cover) Cover.hide();
  const L = LEVELS[lvl], my = (G && G.run || 0) + 1, name = human();
  SEED = (Date.now() % 100000) + my * 37;
  G = {run: my, lvl, L, pz: {}, paused: false, over: false, t0: performance.now(), mood: null, tags: {c: 0, p: 0}};
  BAR.level(L.emoji + ' ' + L.name + ' · 🧺 Toy Yard', L.hardcore ? 'hc' : ''); BAR.score(0); BAR.count('tags', '💡', '0', 'Tags'); standings();
  showScreen('play'); BAR.fit();
  needField(F => { if(!G || G.run !== my) return; F.fit(); F.crosshair(PICK.cross); F.lookSpeed(PICK.look); try { F.setLook(JSON.parse(ls.get('lookv') || 'null')); } catch(e){} F.onLook = v => ls.set('lookv', JSON.stringify(v));   /* 🎥 tg-r0e in-game camera box, remembered */ G.mood = startMood(); calloutSetup();
    F.match({seed: SEED, level: L.k, me: {name, look: myAvatar(name)}, bot: BOT, on: (type, d) => onField(type, d, my)}).then(r => { if(!G || G.run !== my || !r) return; G.over = true; G.result = r; setTimeout(() => finishGame(), 200); }); });
}
function onField(type, d, my){ if(!G || G.run !== my) return;
  if(type === 'tag'){ G.tags[d.by]++; BAR.count('tags', '💡', String(G.tags.c), 'Tags'); BAR.score(G.tags.c * 100); standings();
    if(d.by === 'c' && d.how === '🛢️') say('💥 Splash tag!', 'big'); if(G.mood && G.mood.lift && d.by === 'c') G.mood.lift(); }
  if(type === 'rush' && G.mood && G.mood.tension) try { G.mood.tension(); } catch(e){}
}
function standings(){ try { BAR.players([{k: 'c', name: human(), av: '🔵', score: String(G ? G.tags.c : 0), on: true, bot: false}, {k: 'p', name: BOT.name, av: '🩷', score: String(G ? G.tags.p : 0), on: false, bot: true}]); } catch(e){} }
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); }catch(e){} }
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
function calloutSetup(){ try{ if(!(UI.callout && UI.callout.setup)) return; const box = () => $('stage').getBoundingClientRect();
  UI.callout.setup({keep: () => { const r = box(); return [{l: r.left + r.width * 0.25, t: r.top + r.height * 0.2, r: r.left + r.width * 0.75, b: r.top + r.height * 0.9}]; },
    inside: (x, y) => { const r = box(); return x > r.left && x < r.right && y > r.top && y < r.bottom; },
    at: () => { const r = box(); return {x: r.left + r.width * 0.5, y: r.top + r.height * 0.16}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE — the shared 🏁 card, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: 'Leave the match?', body: 'This match will not be saved.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ if(FIELD) FIELD.idle(); backToMenu(); } });
}
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(FIELD) FIELD.idle(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
const TIPN = {'🪠': 'Suction', '🎨': 'Paintball', '❄️': 'Snowball', '🛢️': 'Jar splash'};
function finishGame(){
  if(!G || G.done) return; G.done = true; const thisGame = G, L = G.L, r = G.result;
  const secs = Math.max(1, Math.round((performance.now() - G.t0) / 1000));
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  const st = r.stars, pts = r.score, cleared = st >= 2, win = r.win;
  thisGame.firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl;
  saveWin(human(), G.lvl, {timeSec: r.secs || secs, stars: st, score: pts, theme: '🧺 Toy Yard · ' + r.tags.c + '–' + r.tags.p, cleared, stats: r.feats});
  const nextL = G.lvl + 1, hasNext = cleared && LEVELS[nextL] && LEVELS[nextL].live;
  const card = '<table class="sc-card"><tr><th></th><th>💡 Tags</th><th>😵 Dimmed</th></tr><tr><td>🔵 ' + UI.esc(human()) + '</td><td>' + r.tags.c + '</td><td>' + r.dimmed.c + '</td></tr>' +
    '<tr><td>🩷 🤖 ' + BOT.name + '</td><td>' + r.tags.p + '</td><td>' + r.dimmed.p + '</td></tr></table>';
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win, icon: win ? '🏆' : r.winner === 'd' ? '🤝' : '🌙',
      title: win ? 'The jar is full — you win!' : r.winner === 'd' ? 'A draw — the yard glows both colours!' : 'Dimbot wins this one', sub: r.tags.c + ' – ' + r.tags.p + ' · ' + Math.floor(r.secs / 60) + ':' + String(r.secs % 60).padStart(2, '0') + (r.best ? ' · best tip ' + r.best + ' ' + TIPN[r.best] : ''), stars: st,
      steps: GAME_STEPS, misses: 0, first: thisGame.firstClear, score: pts,
      stats: [['💡', r.tags.c + ' tags'], ['😵', r.dimmed.c + ' dimmed'], ['🎯', r.best ? r.best + ' best' : 'no tags'], ['⏱️', r.secs + ' s']].concat(r.byTip['🛢️'] ? [['💥', r.byTip['🛢️'] + ' splash']] : []),
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(nextL)){ PICK.lvl = nextL; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: 'Next level ▶', againText: '⚔️ Play again'});
    const rc = $('result-card'); if(rc && !rc.querySelector('.sc-card')){ const h = rc.querySelector('h2,h3'); (h || rc.firstChild).insertAdjacentHTML('afterend', card); }
  }, 200);
}

const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveWin(name, lvlIdx, extra, tries){
  tries = tries || 0; const mine = name === S.player;
  const p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: [], best: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best; S.progress[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending();
      if(!mine) return; const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = saveText(res); }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(name, lvlIdx, extra, tries + 1), 1200); return; }
      writePending(readPending().concat([{name, lvl: lvlIdx, extra}]));
      if(!mine) return; const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = '⚠️ Could not save yet — it will be sent again next time.'; }; if(!$('save-note')) setTimeout(put, 1500); else put();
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
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
