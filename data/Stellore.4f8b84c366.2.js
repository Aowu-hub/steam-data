
/* ================= ① CONFIG — 🧩 the ONE block a new game edits first (new_game.py fills it) ================= */
const GAME_ID = 'stellore';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Stellore';
const GAME_ICON = '☄️';
const GAME_VERSION = '1.0';           // shown on the cover footer — bump with each round of your game
const GAME_GOAL = 'Fuse falling space rocks and guide the lost little stars home!';   // one line kids read (cover story + setup)
const GAME_STEPS = ['learn', 'plan', 'create'];   // 🌟 b6b: the 2–4 of the 11 Steps of Creation this game trains (Game Pitch "Steps" · Motto.STEPS keys) — null = by its Gameroom group
const MOOD_FAMILY = 'think';          // 🎵 UiKit mood family until the 🎵 lane gives your game its own recipe (think · detective · climb · arena · story · board · sport)
const DEMO = GAME_ID === 'starter';   // the starter itself never writes to the Sheet (no Games-tab row); a real game saves with saveLevelResult
// 🧩 loader + ❓ card: registered at runtime until the ✨ UiKit lane moves them into UiKit (rule "A new game while UiKit is another lane's")
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Looking for falling stars', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Little lost stars walk to the Power Core because its glow feels like home. Build a long road and fill their 💛 calm meter, so they fly home as shooting stars.',
  'Every night 5 space rocks fall. Place them all (each one is a wall), keep the best 2, then fuse: 3 rocks make a world, 3 worlds make a star, stars make a nebula, and a nebula grows into a galaxy. Then ring the 🔔.',
  'Three different rocks always make a world. 📖 shows every recipe: tap one to make it your goal and its rocks sparkle ✨. The closer to the middle, the more often everyone walks past.',
  'An Orb Keeper leaves you its orb, and its weather stays in the sky: Heat Wave, Star Rain, Stone Dust, Big Wind, Spark Storm or Bright Haze. Tap the weather sign to see what it does and which orb helps.',
  'A big boss you help home goes to Star School and teaches the next Astrolings a skill, like rolling or calling a sister. About half of them learn it: they wear a little cap and leave a little more stardust.',
  'Every Nebula you make gives you a night card, like Deep Freeze or Big Blast. Tap the card at night to use it, then it rests for a while. Auto skill plays your cards for you. When the Nebula grows into its Galaxy, the card gets stronger.'];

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

/* ================= ② LEVELS + MODES — from StelloreData (6 levels = only how much calm they need + how many charges the Core has) ================= */
const GE = window.StelloreEngine, GD = window.StelloreData;
const LEVELS = GD.LEVELS.map((L, i) => ({k: L.k, name: L.name, emoji: L.em, core: L.core, guided: i === 0, hardcore: i === 5,
  blurb: L.core + ' Core charge' + (L.core > 1 ? 's' : '') + ' · ' + ['very gentle', 'gentle, no flyers', 'flyers come', 'they need more calm', 'only a good plan wins', 'nobody may touch the Core'][i]}));
const MODE_GROUPS = [{k: 'classic', icon: '🏛️', en: 'Classic', th: 'คลาสสิก', c: '#3A2D8C'}, {k: 'story', icon: '📖', en: 'Story', th: 'เนื้อเรื่อง', c: '#8A4A3C'}];
const MODES = [{k: 'classic', g: 'classic', icon: '🌸', name: 'Classic 50', type: 'Tower defense', sub: '50 nights on the Star Flower, about 1 hour. Every night is saved.'},
  {k: 'tale', g: 'story', icon: '🔥', name: 'Follow Pip', type: 'Story', tale: 1, sub: 'A story on small round maps, 20 to 30 nights each.'}];
window.MODE_TYPE = {classic: 'Tower defense', tale: 'Story'};
const taleOf = () => (MODES.find(m => m.k === PICK.mode) || {}).tale ? (StelloreTales.TALES[PICK.tale] ? PICK.tale : 'crater') : '';   // 🗺️ st-r24: the chapter that is picked
const nightsOf = lvl => taleOf() ? StelloreTales.TALES[taleOf()].nights[lvl || 0] : 50;
const taleDone = () => { let o = null; try{ o = JSON.parse(ls.get('chapters') || 'null'); }catch(e){} return o && typeof o === 'object' ? o : {}; };   // {crater: {best level: stars}} on this device
const PART_OF = mode => null;   // 🌱 born split (b6a): a big new mode → a part file (Test Harness/parts/README.md)
function partReady(mode){ const f = PART_OF(mode); return !f || (typeof GameParts !== 'undefined' && GameParts.has(f)); }
function partPrefetch(mode){ const f = PART_OF(mode); if(f && typeof GameParts !== 'undefined' && !GameParts.has(f)) GameParts.need(f); }

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};   // the setup's top button goes back to the 🎬 cover
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'classic', lvl: 0};
/* 📓 the drawings of the bench: chalk lines + the rock samples (own SVG, no emoji) */
const LAB = (() => {
  const svg = (w, h, s, c) => '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"' + (c ? ' class="' + c + '"' : '') + '>' + s + '</svg>', ck = 'fill="none" stroke="#FFF1D6" stroke-linecap="round" stroke-linejoin="round"';
  const star5 = (cx, cy, R, r) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return (cx + Math.cos(a) * q).toFixed(1) + ',' + (cy + Math.sin(a) * q).toFixed(1); });
  const comet = svg(74, 74, '<path d="M66 8 38 38M70 20 45 43M54 5 33 31" ' + ck + ' stroke-width="2.6" stroke-dasharray="1 5 9 5"/><circle cx="29" cy="46" r="20" fill="#FFB23E" opacity=".2"/><path d="M14 46c0-9 7-15 15-15s15 6 15 15-6 15-15 15-15-6-15-15z" fill="#E07B2E" stroke="#FFF1D6" stroke-width="2.6"/><path d="M20 44l6-4 5 5-3 7-7-1zM35 38l4 3-2 5" fill="#FFD23E" stroke="#8A3C10" stroke-width="1.6" stroke-linejoin="round"/>');
  const lock = svg(22, 22, '<path d="M7 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#8E99CC" stroke-width="2.4"/><rect x="4" y="10" width="14" height="10" rx="2.5" fill="#8E99CC"/>', 'lock'), done = svg(22, 22, '<circle cx="11" cy="11" r="10" fill="#FFD23E"/><path d="M6 11.5l3.5 3.5L16 8" fill="none" stroke="#141833" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>', 'done');
  const scroll = svg(40, 40, '<path d="M9 7h20c5 0 5 7 0 7H9c-5 0-5-7 0-7z" fill="#FFD98A" stroke="#FFF1D6" stroke-width="2"/><path d="M8 13h22v18H8z" fill="#33408C" stroke="#FFF1D6" stroke-width="2"/><path d="M13 20h12M13 25h8" ' + ck + ' stroke-width="2.2"/><path d="M9 29h20c5 0 5 7 0 7H9c-5 0-5-7 0-7z" fill="#FFD98A" stroke="#FFF1D6" stroke-width="2"/>');
  const book = svg(40, 40, '<path d="M7 6h22a4 4 0 0 1 4 4v24H11a4 4 0 0 1-4-4z" fill="#7C3FA8" stroke="#FFF1D6" stroke-width="2.200" stroke-linejoin="round"/><path d="M7 30a4 4 0 0 1 4-4h22" ' + ck + ' stroke-width="2.200"/><polygon points="' + star5(21, 16, 7, 3).join(' ') + '" fill="#FFD23E"/>');
  return {scroll, book, comet, lock, done};
})();
/* Prisma's chalk note about the picked level (≤ 2 lines) */
const LEVEL_NOTE = ['Best for your first sky.', 'Still gentle, and nobody flies yet.', 'Now some of them fly. Watch the sky lane.', 'They need more calm. Fuse early.', 'Only a good plan wins here.', 'One touch and the light is gone.'];
$('m-logo').innerHTML = LAB.comet; $('lvl-prisma').innerHTML = StelloreStory.prisma(); $('ic-story').innerHTML = LAB.scroll; $('ic-book').innerHTML = LAB.book;
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
/* the player's avatar as a picture for the story scenes (drawn once, big enough for a full-screen page) */
function avPicture(name){ try{ const c = document.createElement('canvas'); c.width = 516; c.height = 600; drawPreviewCanvas(c, myAvatar(name), {name, t: 1}); return c.toDataURL('image/png'); }catch(e){ return ''; } }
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
  KEYS.player(name); $('btn-keys').classList.toggle('hidden', !UI.keys.has());
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : '';
  PICK.tale = ls.get('chap') || 'crater'; PICK.mode = MODES.some(m => m.k === ls.get('mode')) ? ls.get('mode') : 'classic';
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0;
  $('who-name').textContent = name; drawPreviewCanvas($('who-av'), myAvatar(name), {name, t: 1}); StelloreStory.setPlayer(name, avPicture(name)); renderSetup(); showScreen('menu');
  if(MODE_LINK) startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});   // first time: the cover's 📖 glows
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
// 🎬 the cover (GameFrame): who's here + champions + how to play; ▶ Play opens the setup page
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {logo: {place: 'left'}, game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, acts: [GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: () => { Cover.hide(); showScreen('menu'); StelloreStory.play('open', {last: 'Let’s help!'}); } }); Cover.who = S.player; }
  Cover.show();
}
/* 💾 50 nights are long: every step before the bell is saved on this device, "Go on" picks it up */
const runKey = () => 'sp_' + GAME_ID + '_run:' + (S.player || '') + (taleOf() ? ':' + taleOf() : '');   // every chapter keeps its own saved game
function runRead(){ try{ const r = JSON.parse(localStorage.getItem(runKey()) || 'null'); return r && r.v === 1 && (r.round > 1 || r.pieces.length) ? r : null; }catch(e){ return null; } }
function runWrite(r){ try{ if(r) localStorage.setItem(runKey(), JSON.stringify(r)); else localStorage.removeItem(runKey()); }catch(e){} }
function goOn(){ const r = runRead(); if(!r) return renderSetup(); PICK.lvl = r.level || 0; startGame(PICK.lvl, r); }
function renderCont(){ const r = runRead(), b = $('btn-cont'); b.classList.toggle('hidden', !r); if(r) b.innerHTML = '<span><b>' + (taleOf() ? 'Go on after Pip' : 'Go on with your sky') + '</b><br>' + LEVELS[r.level || 0].name + ' · night ' + r.round + ' of ' + nightsOf(r.level) + ' · ' + r.core + ' light' + (r.core > 1 ? 's' : '') + ' left</span><i>▶</i>'; }
/* ⭐ st-r11: the stars you won (best 1–3 of each level) light your own skills, kept on this device per player */
const starsWon = () => StelloreChart.total(progressOf(S.player).best), myPick = () => { let m = null; try{ m = JSON.parse(ls.get('mine') || 'null'); }catch(e){} return StelloreChart.fit(m, starsWon()); };
function openChart(){ StelloreChart.open({total: starsWon(), pick: myPick(), save: m => ls.set('mine', JSON.stringify(m)), onClose: renderSetup}); }
function renderChart(){ const left = starsWon() - StelloreChart.cost(myPick()); $('btn-chart').innerHTML = StelloreChart.icon() + 'Star chart' + (left > 0 ? '<span class="sl-new" title="Stars to use">' + left + '</span>' : ''); }
const SKY_OF = k => GD.FORMS[k] || (k === 'first' ? GD.FIRST : null), skiesWon = () => StelloreStory.made().filter(k => k.indexOf('skies.') === 0).map(k => k.slice(6)).filter(k => SKY_OF(k)), mySky = () => { const k = ls.get('sky') || ''; return skiesWon().indexOf(k) >= 0 ? k : ''; };
const myPetals = () => { try{ const L = JSON.parse(ls.get('petals') || 'null'); return StelloreEngine.isPerm(L) ? L : null; }catch(e){ return null; } };
function renderSetup(){
  StelloreArt.sky(); renderCont(); renderChart();
  // 🫙 the ways to play (one jar each)
  const mb = $('mode-box'); mb.innerHTML = '';
  MODES.forEach(m => { const b = document.createElement('button'); b.className = 'sl-jar' + (m.k === PICK.mode ? ' on' : ''); b.dataset.mode = m.k; b.setAttribute('data-sound', 'pop'); b.setAttribute('aria-pressed', m.k === PICK.mode);
    b.innerHTML = (m.tale ? StelloreTaleShow.map(StelloreTales.TALES[PICK.tale] ? PICK.tale : 'crater') : StelloreArt.map()) + '<span><b>' + m.name + '</b><small>' + m.sub + '</small></span>'; b.onclick = () => { PICK.mode = m.k; ls.set('mode', m.k); renderSetup(); }; mb.appendChild(b); });
  // 🌠 st-r20: the skies you won from a Cosmos: only how space looks round your board
  if(taleOf()) StelloreTaleShow.picker($('sky-box'), {id: taleOf(), done: Object.keys(taleDone()), pick: k => { PICK.tale = k; ls.set('chap', k); renderSetup(); }});
  else { const have = skiesWon(), box = $('sky-box'), now = mySky(); box.innerHTML = have.length ? '<small>Space around it</small>' + [''].concat(have).map(k => '<button data-sky="' + k + '" data-sound="pop" aria-pressed="' + (k === now) + '" style="--a:' + (k ? SKY_OF(k).c[0] : '#3A4BA8') + ';--b:' + (k ? SKY_OF(k).c[1] : '#B8A6FF') + '"><i></i>' + (k ? SKY_OF(k).sky : 'Night sky') + '</button>').join('') : ''; box.querySelectorAll('button').forEach(b => { b.onclick = () => { ls.set('sky', b.dataset.sky); renderSetup(); }; }); }
  // 🪨 levels (only how much calm the Astrolings need): one rock sample each
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.style.setProperty('--g', StelloreArt.glow(i)); b.innerHTML = StelloreArt.level(i) + (done ? LAB.done : open ? '' : LAB.lock) + '<span class="nm">' + L.name + '</span>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open Hardcore' : 'Win ' + LEVELS[i - 1].name + ' to open ' + L.name); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  StelloreStory.strip(StelloreStory.met(), $('friends'), (n, met) => { if(met) StelloreStory.play(StelloreStory.of(n), {always: true, last: 'Done'}); else UI.toast('Someone big comes on night ' + n); });
  $('friends').classList.toggle('hidden', !!taleOf()); markPicks();
}
function markPicks(){
  document.querySelectorAll('#level-list .lvl').forEach(b => { const on = Number(b.dataset.i) === PICK.lvl; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const L = LEVELS[PICK.lvl]; $('lvl-note').innerHTML = '<span><b>' + L.name + ':</b> ' + LEVEL_NOTE[PICK.lvl] + '<br>The Core has ' + L.core + ' light' + (L.core > 1 ? 's' : '') + (GD.LEVELS[PICK.lvl].guard ? ', max ' + GD.LEVELS[PICK.lvl].guard + ' lost a night' : '') + '.' + (taleOf() ? ' ' + (PICK.lvl < 3 ? '20 nights, and one more that you cannot lose.' : nightsOf(PICK.lvl) + ' nights.') : '') + (L.hardcore && StelloreChart.words(myPick()).length ? ' Star skills rest here.' : '') + '</span>';
  $('btn-start').innerHTML = '🔨 Start cracking<small>' + (taleOf() ? 'Chapter ' + StelloreTales.TALES[taleOf()].n : MODES.find(m => m.k === PICK.mode).name) + ' · ' + L.name + (!L.hardcore && StelloreChart.words(myPick()).length ? ' · ⭐ ' + StelloreChart.words(myPick()).length + ' star skill' + (StelloreChart.words(myPick()).length > 1 ? 's' : '') : '') + '</small>';
}
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; }
  const r = runRead(); if(!r) return startGame(PICK.lvl);
  UI.confirm({icon: '☄️', title: 'Start a new sky?', body: 'Your saved game (night ' + r.round + ') will be gone.', okText: 'Start new', cancelText: 'Go back'}).then(ok => { if(ok){ runWrite(null); startGame(PICK.lvl); } }); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the 3D board (StellorePlay) ================= */
/* ⌨️ ui-key4: the keys of this player; the help and the signs in the dock follow them */
const KEYS = SLKeys.make(CURRENT_PLAYER), HELP0 = UI.GAME_HELP[GAME_ID].slice(); KEYS.changed = () => { UI.GAME_HELP[GAME_ID] = KEYS.help(HELP0); if(PLAY && PLAY.signs) PLAY.signs(); };
const BAR = UI.gameBar($('gbar'), {keys: KEYS, game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => {}});
const cv = $('cv');
let PLAY = null, PLAY_P = null;
function playReady(go){
  if(PLAY) return go(PLAY);
  if(!PLAY_P) PLAY_P = StellorePlay.boot({canvas: cv, root: $('stage'), player: S.player, avatar: S.avatars[S.player] || null}).then(P => { PLAY = P; KEYS.play({P, root: $('stage'), live: () => !!(G && !G.over && !G.paused), pause: () => { const b = $('gbar').querySelector('.gb-pz'); if(b) b.click(); }}); return P; });
  PLAY_P.then(go, () => { PLAY_P = null; UI.toast('📡 The 3D board did not load — check the internet, then tap Start again', 'err'); showScreen('menu'); });
}
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(PLAY) PLAY.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }

/* ================= ⑥ THE GAME — Classic 50; light scores on CONTACT (StelloreEngine) ================= */
function startGame(lvl, resume){
  hideResult(); if(Cover) Cover.hide();
  const L = LEVELS[lvl]; G = {lvl, L, pz: {}, paused: false, over: false, sum: null, st: null, t0: performance.now() - (resume ? (resume.secs || 0) * 1000 : 0)}; const g0 = G;
  BAR.level(L.emoji + ' ' + L.name, L.hardcore ? 'hc' : ''); BAR.score(0); showScreen('play'); BAR.fit();
  playReady(P => { if(G !== g0) return;
    P.start({level: lvl, seed: window.SL_SEED || (Date.now() >>> 0) ^ 0x57e1, resume, mine: myPick(), sky: mySky(), petals: myPetals(), tale: taleOf(), auto: ls.get('auto') === '1', on: {auto: v => ls.set('auto', v ? 1 : 0),
      petals: L => ls.set('petals', JSON.stringify(L)),   /* 🗺️ st-r22: First Light changed this player's flower for every new game */
      save: r => { if(G === g0 && !G.over) runWrite(Object.assign(r, {secs: Math.round((performance.now() - G.t0) / 1000)})); },
      hud: st => { if(G !== g0) return; G.st = st; hud(); },
      say: (t, rank) => { if(G === g0) say(t, rank); },
      end: sum => { if(G !== g0) return; G.over = true; G.sum = sum; finishGame(); }}});
    G.mood = startMood();
  });
}
function nightsDone(){ const st = G && G.st; return st ? (st.result === 'win' ? st.rounds : st.round - 1) : 0; }
function scoreNow(){ const st = G && G.st; if(!st) return 0; return Math.round((nightsDone() * 100 + (st.stats.home || 0) * 2 + (st.stats.worlds || 0) * 20 + (st.stats.stars || 0) * 100 + (st.stats.nebulae || 0) * 300 + (st.stats.galaxies || 0) * 1000 + (st.result === 'win' ? st.core * 100 : 0)) * (LEVELS[G.lvl].hardcore ? 3 : 1)); }
function hud(){ if(!G || !G.st) return; const st = G.st; BAR.score(scoreNow());
  BAR.count('night', '🌙', st.round + '/' + st.rounds, 'Night'); BAR.count('dust', '✨', String(st.dust), 'Stardust: swap 15'); BAR.lives(st.core, st.core <= Math.max(1, st.coreMax / 5));
  if(G.mood && G.mood.tension) G.mood.tension(st.round / st.rounds); }
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); else if(UI.toast) UI.toast(text); }catch(e){} }
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }

/* ================= ⑦ END + SAVE — the shared 🏁 card, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '☄️', title: 'Leave your sky?', body: runRead() ? 'It is saved at the start of night ' + runRead().round + '. Come back any time.' : 'Nothing is built yet.', okText: 'Leave', cancelText: 'Stay'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok) backToMenu(); });
}
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(PLAY) PLAY.stop(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(quiet){
  if(!G || G.done) return; G.done = true; runWrite(null); const thisGame = G, L = G.L, st = G.sum || G.st || {stats: {}, core: 0, coreMax: 1, round: 1}, n = nightsDone(), s2 = st.stats || {};
  const cleared = st.result === 'win', secs = Math.max(1, Math.round((performance.now() - G.t0) / 1000)), score = scoreNow(), stars = cleared ? (st.core >= st.coreMax * 0.8 ? 3 : st.core >= st.coreMax * 0.4 ? 2 : 1) : 0, firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl;
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  const tale = taleOf(); if(tale && cleared){ const o = taleDone(), t = o[tale] = o[tale] || {}; t[G.lvl] = Math.max(t[G.lvl] || 0, stars); ls.set('chapters', JSON.stringify(o)); }   // 🗺️ a chapter never counts as a Classic win
  if(n > 0 && !tale) saveWin(G.lvl, {timeSec: secs, stars, score, theme: 'Classic 50' + (st.mine ? ' · ⭐ star skills' : ''), cleared, stats: {home: s2.home || 0, worlds: s2.worlds || 0, starsMade: s2.stars || 0, galaxies: s2.galaxies || 0, nights: n, games: 1}});
  if(quiet) return; const hasNext = cleared && G.lvl < LEVELS.length - 1 && (!tale || canPlay(G.lvl + 1));
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: cleared, icon: cleared ? '🌌' : '🌙',
      title: cleared ? (tale ? (StelloreTales.TALES[tale].n === 6 ? 'You found Nova!' : 'You found a trace of Nova!') : 'Every little star is home!') : 'The light is asleep', sub: cleared ? (tale ? 'Chapter ' + StelloreTales.TALES[tale].n + ', ' + StelloreTales.TALES[tale].name + ': ' : 'All 50 nights, ') + (s2.home || 0) + ' Astrolings flew home' : 'The little stars camp here tonight, and tomorrow we try again. You reached night ' + st.round + ' of ' + st.rounds + '. A longer road and one more star will help!',
      stars: cleared ? stars : null, steps: GAME_STEPS, misses: s2.touched || 0, first: firstClear && !tale, score,
      stats: [['🌠', (s2.home || 0) + ' went home'], ['🪐', (s2.worlds || 0) + ' worlds'], ['⭐', (s2.stars || 0) + ' stars'], ['🌌', (s2.nebulae || 0) + ' nebulae · ' + (s2.galaxies || 0) + ' galaxies']].concat(s2.guards ? [['🌌', s2.guards + ' Guardian' + (s2.guards > 1 ? 's' : '') + ' helped home']] : []).concat(s2.cosmos ? [['🌠', 'A Cosmos went home']] : []),
      save: tale ? 'Chapter ' + StelloreTales.TALES[tale].n + ' is saved on this device' : 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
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
