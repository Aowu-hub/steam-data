
/* ================= ① CONFIG ================= */
const GAME_ID = 'nogshot';             // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Nogshot';
const GAME_ICON = '⛳';
const GAME_VERSION = '0.1';           // nog-r1: ⛳ one par-3 hole in 3D · 🌱 🐣 🔦 · solo + 🤖 Robo-Caddie
const GAME_GOAL = 'Swing, roll and sink it in the cup!';
const GAME_STEPS = ['adapt', 'plan', 'polish'];
const MOOD_FAMILY = 'sport';          // 🎵 sunny sport mood until the 🎵 lane gives Nogshot its own recipe
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Nogshot ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Get the ball in the cup in as few strokes as you can!',
  '🎯 Drag the target on the grass → 👇 pull back to swing (more pull = further) → let go when the needle is in the middle. On the green: a small pull = a gentle putt.',
  'Par = the strokes a good golfer needs. Under par = 🐦 Birdie! Wind pushes the ball — watch the flag.'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
const ENG = window.NogshotEngine;   // ③ ENGINE = NogshotEngine.html (pure rules, node-tested: Test Harness/nogshot/nogshot.js)
let G = null, lockHandle = null, FIELD = null, LINEUP = null;
['t-icon'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_ICON; });
/* ⛳ nog-r1d-2 story look: Noggy · red flags · tee pegs come from window.NogshotArt (NogshotField.html — the same drawings as the play HUD); the title = the code-drawn logo (🏷️ GameLogos 'wide') */
const ART = () => window.NogshotArt || {NOGFACE: '<span class="nf">🪵</span>', FLAG1: n => '⛳', PEG: () => '🏌️', PENNANT: ''};
function storyLook(){ const A = ART(); document.querySelectorAll('.ng-nf').forEach(e => { if(!e.dataset.on){ e.outerHTML = A.NOGFACE; } });
  document.querySelectorAll('.ng-screen .section-head[data-n]').forEach(h => { if(!h.querySelector('svg')) h.insertAdjacentHTML('afterbegin', A.FLAG1(Number(h.dataset.n))); });
  if(window.GameLogos && GameLogos.need && !storyLook.logo){ storyLook.logo = 1; GameLogos.need(GAME_ID, ok => { if(!ok) return; document.querySelectorAll('.ng-title').forEach(t => { const box = t.querySelector('.ng-mark'); if(!box || box.firstChild) return;
    let c = null; try{ c = GameLogos.pic(GAME_ID, 'wide', null, Math.min(400, innerWidth * 0.86)); }catch(e){} if(!c) return; const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); k.setAttribute('role', 'img'); k.setAttribute('aria-label', GAME_NAME); box.appendChild(k); t.classList.add('has-logo'); }); }); } }
const NOG_SAY = {setup: n => 'Hi ' + n + '! Welcome to my meadow — pick your hole, then TEE OFF!', 'Hole in one!': 'WOW! Off my tee and straight in the cup!', 'Albatross!': 'An albatross?! That never happens in my meadow!',
  'Eagle!': 'An eagle! Two under par!', 'Birdie!': 'A birdie in my meadow — one under par!', 'Par': 'Par — just like a pro golfer!', 'Bogey': 'One over par. So close — again?',
  picked: 'I carried it to the cup for you — next time it is yours!', more: 'Every swing counts. Let\'s tee up again!'}; ['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + MODES ================= */
// 6 levels — r1 plays 🌱 🐣 🔦 (⚡ 🌋 💀 = 🔜 later rounds)
const LEVELS = ENG.LEVELS.map((k, i) => ({k, name: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'][i], emoji: ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'][i], goal: ENG.GOAL[k],
  live: ENG.live(k), guided: k === 'basic', hardcore: k === 'hardcore', mult: ENG.LV[k].mult,
  blurb: {basic: 'No wind · target placed for you · big cup', beginner: 'Light wind · pick your club', intermediate: 'Wind 1–4 m/s · half an arc · real cup',
    hard: '🔜 Gusts and slopes', extreme: '🔜 Tiny greens', hardcore: '🔜 No help at all · points ×3'}[k]}));
// 🗺️ the hole: r1 = one par 3 (a new hole each play) · 3 / 9 holes = 🔜 r2
const HOLES = [{k: '1', n: 1, icon: '⛳', name: '1 hole', sub: 'par 3 · new every time', live: true}, {k: '3', n: 3, icon: '⛳⛳⛳', name: '3 holes', sub: '🔜 next round', live: false}, {k: '9', n: 9, icon: '🏆', name: '9 holes', sub: '🔜 later', live: false}];
const MODE_GROUPS = [{k: 'golf', icon: '⛳', en: 'Golf', th: 'กอล์ฟ', c: '#3F9B4F'}, {k: 'more', icon: '🎪', en: 'More ways', th: 'แบบอื่น', c: '#7B5FE0'}];
const MODES = [{k: 'hole', g: 'golf', icon: '⛳', name: 'One hole', sub: 'Tee off → green → cup', live: true},
  {k: 'range', g: 'golf', icon: '🎯', name: 'Range', sub: '🔜 Hit at the targets'}, {k: 'daily', g: 'golf', icon: '🌟', name: 'Daily hole', sub: '🔜 Same hole for everyone today'},
  {k: 'disc', g: 'more', icon: '🥏', name: 'Disc golf', sub: '🔜 Throw a disc to the basket'}, {k: 'soccer', g: 'more', icon: '⚽', name: 'Soccer golf', sub: '🔜 Kick it into the cup'}].map(m => Object.assign(m, {soon: !m.live}));
window.MODE_TYPE = {hole: 'A golf game'};
const PART_OF = mode => null;   // 🌱 born split: 🥏 / ⚽ / 🎯 range are born as parts later
const HANDS = [{k: 'right', icon: '✋', name: 'Right-handed'}, {k: 'left', icon: '🤚', name: 'Left-handed'}];
const BOT = {name: 'Robo-Caddie', em: '🤖', look: null, seed: 11};

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'hole', holes: '1', lvl: 0, bot: 0, hand: 'right'};
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
  if(FIELD) FIELD.sleep(name !== 'play');
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
function canPlay(i){ const u = progressOf(S.player).unlocked || 0; return LEVELS[i].live && i <= u; }
function renderPlayers(){
  storyLook(); const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function choosePlayer(name){
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : '';
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.bot = ls.get('bot') === '1' ? 1 : 0; PICK.hand = ls.get('hand') === 'left' ? 'left' : 'right';
  LINEUP = null; $('who-name').textContent = name; $('m-goal').textContent = NOG_SAY.setup(name); renderSetup(); showScreen('menu');
  if(MODE_LINK === 'hole') startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, acts: [GAME_ID + '.swing', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: lineup => { LINEUP = (lineup || []).filter(s => s && s.name); Cover.hide(); renderSetup(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
const human = () => (LINEUP && LINEUP[0] && LINEUP[0].name) || S.player || 'You';
function renderSetup(){
  storyLook();
  // 🎮 1. modes
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: k => { const m = MODES.find(x => x.k === k);
    if(!m || m.soon){ UISound.play('error'); UI.toast('🔜 ' + (m ? m.icon + ' ' + m.name : 'This one') + ' is coming soon — ⛳ One hole is open now!'); return 'stop'; } PICK.mode = k; renderSetup(); return false; }});
  // 🗺️ 2. holes
  const mb = $('map-list'); mb.innerHTML = '';
  HOLES.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map' + (m.live ? '' : ' locked'); b.dataset.k = m.k; b.setAttribute('data-sound', m.live ? 'pop' : 'none');
    const fl = m.n === 9 ? m.icon : Array.from({length: m.n}, (_, j) => ART().FLAG1(j + 1)).join('');   /* ⛳ r1d-2: the hole's red flags */
    b.innerHTML = '<div class="big">' + fl + '</div><div class="nm">' + m.name + '</div><div class="sub">' + m.sub + '</div>';
    b.onclick = () => { if(!m.live){ UISound.play('error'); UI.toast('🔜 ' + m.name + ' come in the next round — play ⛳ 1 hole now!'); return; } PICK.holes = m.k; markPicks(); }; mb.appendChild(b); });
  // 🎚️ 3. levels
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">' + (L.live ? '🔒' : '🔜') + '</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">🎯 ' + L.goal + '</div><div class="sub">' + L.blurb + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(!L.live ? '🔜 ' + L.name + ' comes in a later round' : 'Get ⭐⭐ on the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  // 👥 4. players: you + optional 🤖 Robo-Caddie (turn-taking: the ball furthest from the cup plays first)
  const pb = $('players-box'); pb.innerHTML = '';
  const me = document.createElement('span'); me.className = 'sp-btn sp-secondary chip'; me.textContent = '🧒 ' + human(); pb.appendChild(me);
  [[0, '🚫 Just me'], [1, '➕ 🤖 Robo-Caddie']].forEach(([n, t]) => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip bot-pick'; b.dataset.k = n; b.setAttribute('data-sound', 'pop'); b.textContent = t;
    b.onclick = () => { PICK.bot = n; ls.set('bot', n); markPicks(); }; pb.appendChild(b); });
  // ⚙️ 5. options: ✋ right / 🤚 left-handed (lefty = the golfer stands on the other side of the ball)
  const ob = $('opt-list'); ob.innerHTML = '';
  HANDS.forEach(h => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip hand-pick'; b.dataset.k = h.k; b.setAttribute('data-sound', 'pop'); b.textContent = h.icon + ' ' + h.name;
    b.onclick = () => { PICK.hand = h.k; ls.set('hand', h.k); markPicks(); }; ob.appendChild(b); });
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.holes));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  document.querySelectorAll('#players-box .bot-pick').forEach(b => gfPick(b, Number(b.dataset.k) === PICK.bot));
  document.querySelectorAll('#opt-list .hand-pick').forEach(b => gfPick(b, b.dataset.k === PICK.hand));
  const L = LEVELS[PICK.lvl], M = MODES.find(m => m.k === PICK.mode);
  $('btn-start').innerHTML = '<b>TEE OFF!</b><small>' + UI.esc(M.icon + ' ' + M.name + ' · ' + L.emoji + ' ' + L.name + (PICK.bot ? ' · 🤖' : '')) + '</small>';   /* ⛳ r1d-2: the SWING!-style start */
}
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } startGame(PICK.lvl); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the ⛳ 3D hole (NogshotField.html) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => { if(FIELD) FIELD.fit(); }});
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(FIELD) FIELD.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
function needField(go){
  if(FIELD) return go(FIELD);
  UI.loading(GAME_ID);
  NogshotField.mount($('ng-mount'), {player: S.player, look: myAvatar()}).then(F => { UI.loaded(); if(!F){ UI.toast('📡 The 3D hole did not load — check the internet, then tap ▶ Start again', 'err'); showScreen('menu'); return; }
    FIELD = F; go(F); });
}

/* ================= ⑥ BEATS — one shot is 5 beats on the 3D rig (NogshotField POSE): ready (address + aim) · anticipation (backswing = the pull) ·
   contact (club meets ball = the score moment, hit-stop on ⭐) · follow-through (finish pose) · settle (walk on / cheer / sad). The 2D acts = AvatarActs 🎭 BLOCK nogshot. */

/* ================= the hole ================= */
let SEED = 0;
function startGame(lvl){
  hideResult(); if(Cover) Cover.hide();
  const L = LEVELS[lvl], my = (G && G.run || 0) + 1, name = human();
  SEED = (Date.now() % 100000) + my * 37; const hole = ENG.makeHole(SEED, L.k, 3);
  const players = [{name, em: '🧒', bot: false, look: myAvatar(name), hand: PICK.hand}].concat(PICK.bot ? [{name: BOT.name, em: BOT.em, bot: true, look: BOT.look, seed: BOT.seed + my, hand: 'right'}] : []);
  G = {run: my, lvl, L, hole, players, pz: {}, paused: false, over: false, t0: performance.now(), mood: null};
  BAR.level(L.emoji + ' ' + L.name + ' · ⛳ Par ' + hole.par, L.hardcore ? 'hc' : ''); BAR.score(0); BAR.count('stroke', '🏌️', '0', 'Strokes'); standings();
  showScreen('play'); BAR.fit();
  needField(F => { if(!G || G.run !== my) return; F.fit(); G.mood = startMood(); calloutSetup();
    UI.banner && UI.banner(L.guided ? '👆 Tap to lock the target, then pull back to swing!' : '⛳ Par ' + hole.par + ' · ' + hole.len + ' m — get it in the cup!', {icon: GAME_ICON});
    F.hole({hole, players, level: L.k, on: (type, d) => onField(type, d, my)}).then(ps => { if(!G || G.run !== my || !ps) return; G.over = true; G.result = ps; setTimeout(() => finishGame(), 300); }); });
}
function onField(type, d, my){ if(!G || G.run !== my) return;
  if(type === 'shot' || type === 'out' || type === 'stop' || type === 'in'){ const me = d.p && !d.p.bot ? d.p : null; if(me) BAR.count('stroke', '🏌️', String(me.strokes), 'Strokes'); standings(); }
  if(type === 'shot' && !d.p.bot){ if(d.s.inCup && d.p.strokes === 1) say('🎯 Hole in one!', 'big'); }
  if(type === 'in' && !d.p.bot){ const st = ENG.sticker(d.strokes, G.hole.par); BAR.score(ENG.score(d.strokes, G.hole.par, G.L.k)); if(d.strokes <= G.hole.par && G.mood && G.mood.lift) G.mood.lift(); }
}
function standings(){ const ps = FIELD && FIELD.players.length ? FIELD.players : (G ? G.players.map(p => Object.assign({strokes: 0}, p)) : []);
  try { BAR.players(ps.map((p, i) => ({k: 'p' + i, name: p.name + (p.done ? ' ✅' : ''), av: p.em, score: String(p.strokes || 0), on: FIELD && FIELD.now === p, bot: !!p.bot}))); } catch(e){} }
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); }catch(e){} }
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
function calloutSetup(){ try{ if(!(UI.callout && UI.callout.setup)) return; const box = () => $('stage').getBoundingClientRect();
  UI.callout.setup({keep: () => { const r = box(); return [{l: r.left + r.width * 0.3, t: r.top + r.height * 0.25, r: r.left + r.width * 0.7, b: r.top + r.height * 0.85}]; },
    inside: (x, y) => { const r = box(); return x > r.left && x < r.right && y > r.top && y < r.bottom; },
    at: () => { const r = box(); return {x: r.left + r.width * 0.5, y: r.top + r.height * 0.2}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE — the shared 🏁 card + ⛳ scorecard, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: 'Leave the hole?', body: 'This hole will not be saved.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ if(FIELD) FIELD.idle(); backToMenu(); } });
}
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(FIELD) FIELD.idle(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(){
  if(!G || G.done) return; G.done = true; const thisGame = G, L = G.L, H = G.hole, ps = G.result || [];
  const meP = ps.find(p => !p.bot) || ps[0], secs = Math.max(1, Math.round((performance.now() - G.t0) / 1000));
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  if(!meP){ backToMenu(); return; }
  const n = meP.strokes, st = ENG.stars(n, H.par, meP.done), pts = ENG.score(n, H.par, L.k), cleared = st >= 2, stk = ENG.sticker(n, H.par);
  thisGame.my = {n, st, pts, cleared, stk}; thisGame.firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl;
  saveWin(meP.name, G.lvl, {timeSec: secs, stars: st, score: pts, theme: '⛳ Par ' + H.par + ' · ' + H.len + ' m', cleared, stats: ENG.feats({strokes: n, par: H.par, longPutt: meP.longPutt, perfects: meP.perfects})});
  const nextL = G.lvl + 1, hasNext = cleared && LEVELS[nextL] && LEVELS[nextL].live, bot = ps.find(p => p.bot);
  const A = ART(), pegs = k => '<span class="sc-pegs" aria-hidden="true">' + Array.from({length: Math.min(k, 10)}, (_, j) => A.PEG(true, j === Math.min(k, 10) - 1)).join('') + (k > 10 ? '<small>+' + (k - 10) + '</small>' : '') + '</span>';
  /* ⛳ r1d-2: Noggy's scorecard — ink strip (red "1" flag · HOLE 1 · MEADOW · par + length) · one tee peg per stroke (the last one carries the ball) · the NOGSHOT wordmark sticker */
  const card = '<div class="sc-wrap"><span class="sc-stick ng-word">NOGSHOT</span><div class="sc-head">' + A.FLAG1(1) + '<b>HOLE 1</b> · 🌳 MEADOW<i>PAR ' + H.par + ' · ' + H.len + ' m</i></div>' +
    '<table class="sc-card"><tr><th>Hole</th><th>Par</th>' + ps.map(p => '<th>' + p.em + ' ' + UI.esc(p.name) + '</th>').join('') + '</tr><tr><td><b>1</b></td><td><b>' + H.par + '</b></td>' +
    ps.map(p => '<td class="' + (p.bot ? 'bot' : 'me') + '"><b>' + p.strokes + '</b> ' + ENG.sticker(p.strokes, H.par).em + pegs(p.strokes) + '</td>').join('') + '</tr></table></div>' +
    '<div class="ng-res-nog">' + A.NOGFACE + '<span><b>Noggy:</b> ' + UI.esc(meP.picked ? NOG_SAY.picked : NOG_SAY[stk.name] || NOG_SAY.more) + '</span></div>';
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: cleared, icon: stk.em,
      title: meP.picked ? 'Noggy helped you finish!' : stk.name, sub: n + ' stroke' + (n === 1 ? '' : 's') + ' on a par ' + H.par + ' · ' + H.len + ' m' + (bot ? (bot.strokes > n ? ' · you beat 🤖!' : bot.strokes === n ? ' · tied with 🤖' : ' · 🤖 won this one') : ''), stars: st,
      steps: GAME_STEPS, misses: 0, first: thisGame.firstClear, score: pts,
      stats: [['🏌️', n + ' strokes'], ['⛳', 'par ' + H.par], ['⭐', meP.perfects + ' pure'], ['📏', H.len + ' m']].concat(meP.longPutt >= 1 ? [['🕳️', 'putt ' + meP.longPutt.toFixed(1) + ' m']] : []),
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(nextL)){ PICK.lvl = nextL; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: 'Next level ▶', againText: '⛳ New hole'});
    const rc = $('result-card'); if(rc && !rc.querySelector('.sc-card')){ const h = rc.querySelector('.gf-r-top') || rc.querySelector('h2,h3'); (h || rc.firstChild).insertAdjacentHTML('afterend', card); }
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
