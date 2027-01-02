
const GAME_ID = 'pinball3d', GAME_NAME = 'Pinball 3D', GAME_ICON = '🎯', GAME_VERSION = '1.0';
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = ['🦕', 'Waking the valley', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Grandma Pell’s machines each hold a sleeping world. Keep her ball alive and every shot wakes a bit more of it.',
  '🪙 A ball waits in the lane on the right: hold the right side (or Space), then let go — the longer you hold, the harder it shoots.',
  'Tap the LEFT half of the screen for the left flipper, the RIGHT half for the right one (💻 ← → or Z / M).',
  '📖 Every coin is a different night: the machine deals 4 of 8 chapters. Shoot the glowing 🌋 volcano cave, then tap LEFT or RIGHT to pick a chapter card. Each chapter lights its own shots in its own colour.',
  '🪟 Each chapter you finish cracks the window. 3 cracks: hit the 💎 geode to SHATTER it → 🌕 Hatching Moon: hit all 6 rainbow colours and a baby dino joins your album.',
  '🤖 Rust City: shoot the 🍂 compost bin for a chapter. A ball the bin keeps goes up the 🏗️ crane: tap a flipper to drop it on a turbine or a barricade. 2 balls at the 🚏 tram stop + the 🌱 seed ramp = 🚋 RUSH HOUR. Shatter the 🪟 dome for 🌿 Green Hour and a helper bot.',
  '🐋 Deep Song: shoot the 🐙 octopus cave for a chapter. 3 hugs lift her arm off the 💰 grotto. The 🫧 bubbles carry your pearl up to a 🐚 clam; 2 pearls in the clams + the bubbles = 🎉 POD PARTY. Watch the 🌊 tide arrows: the current pushes your pearl. SHATTER the 🪟 window for the 🎶 Song Hour and a sea baby.',
  '🐋 Deep Song’s tower: the 💰 grotto’s whirlpool spins you up to the 🐚 Shell Reef. 3 🪸 sea fans start the 🌀 whirlpool there, or roll up the 🐢 turtle steps: both reach the whale’s back. 3 ⭐ starfish = she blows you up into the ⛲ lagoon (or surf the 🌊 wave ramp). Tap as your pearl swims past the 🐬 dolphin, 5 times for the BIG jump, then tap at each ⭕ hoop on the way down.',
  '🪺 2 balls in the nest + the 🌿 vine ramp = 🦕 STAMPEDE (3 balls). 🔗 Two big shots in 4 s = a combo. 👵 Grandma Pell’s white arrows = her story path (3 shots in a row). 🎯 Plunge into the blinking egg lane = skill shot.',
  '🛟 Ball Saver: on 🌱 Basic every ball gets one, on 🐣 Junior the whole game gets one (a ball lost in its first 8 seconds comes back). Reach the 🏁 goal to open the next coin.'];
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[3]) || null;
const DURATION_MIN = Number(SP_TV[4]) || null;
const $ = id => document.getElementById(id);
const PE = window.Pinball3DEngine;
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
const PICK = {lvl: 0, map: (/[?&]map=(\w+)/.exec(location.search) || [])[1] || 'valley'};
/* 🤖 c3-pb6b: every machine brings its own rules, chapters, shots, twists and album (PE.TABLES[id]) · Lost Valley keeps its old save keys */
const T = () => PE.TABLES[PICK.map] || PE.TABLES.valley;
const MK = k => PICK.map === 'valley' ? k : k + '_' + PICK.map;
/* 📖 c3-pb3a: each player's last deal (never the same 4 twice) + 📚 "Worlds I woke" album (baby dinos) */
const LS = (k, v) => { const key = 'sp_pinball3d_' + k + ':' + (S.player || '?'); try { if(v === undefined) return JSON.parse(localStorage.getItem(key) || 'null'); localStorage.setItem(key, JSON.stringify(v)); } catch(e){ return null; } };
const MACHINES = [{k: 'valley', icon: '🦕', name: 'Lost Valley', sub: 'The Hatching Moon', ready: true}, {k: 'rust', icon: '🤖', name: 'Rust City', sub: 'The City That Woke Up', ready: true}, {k: 'deep', icon: '🐋', name: 'Deep Song', sub: 'The Lost Calf', ready: true}];
const COIN = ['#C87A4A', '#D8B04E', '#C9D1D9', '#E8C03A', '#E25A3E', '#2A2A2A'];   /* 🌱 copper · 🐣 brass · 🚦 silver · ⚡ gold · 🌋 fire · 💀 black */
/* 🔓 coins open like the 2D Pinball: from the age, or by reaching the goal on the one before (🌋 needs ⚡ · 💀 needs 🌋) */
const AGE_START = {'4-5': 0, '6-7': 1, '8-9': 2, '10+': 3};
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: []}; }
function canPlay(i){ const p = progressOf(S.player); if(i >= 4) return p.unlocked >= i; return i <= Math.max(p.unlocked, AGE_START[S.age] || 0); }
let G = null, lockHandle = null;

function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){ ['player', 'room', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name)); $('back-btn').classList.toggle('hidden', name === 'play'); window.scrollTo(0, 0); }
function renderPlayers(){
  const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function choosePlayer(name){ UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true})); S.player = name; KEYS.player(name); KEYS2.player(name); $('who-keys').classList.toggle('hidden', !UI.keys.has()); const p = S.players.find(x => x.Name === name); S.age = p ? p.Age : '';
  if(!canPlay(PICK.lvl)) PICK.lvl = [5, 4, 3, 2, 1, 0].find(canPlay) || 0; $('who-name').textContent = name; renderRoom(); showScreen('room'); }
function changePlayer(){ renderPlayers(); showScreen('player'); }

/* ================= 🎪 the Back Room ================= */
function renderRoom(){
  const ms = $('machines'); ms.innerHTML = '';
  MACHINES.forEach(m => { const b = document.createElement('button'); b.className = 'mach' + (m.ready ? '' : ' soon') + (m.k === PICK.map ? ' on' : ''); b.setAttribute('data-sound', m.ready ? 'pop' : 'none');
    b.innerHTML = '<div class="win">' + m.icon + '</div><div class="nm">' + m.name + '</div><div class="sb">' + m.sub + '</div>';
    b.onclick = () => { if(!m.ready){ UISound.play('error'); UI.toast('Grandma Pell is still building this one 🔧'); return; } PICK.map = m.k; renderRoom(); }; ms.appendChild(b); });
  const cs = $('coins'); cs.innerHTML = '';
  PE.LEVELS.forEach((L, i) => { const open = canPlay(i), RL = T().RULES[i], b = document.createElement('button'), done = progressOf(S.player).unlocked > i;
    b.className = 'coin' + (open ? '' : ' lock') + (i === PICK.lvl ? ' on' : ''); b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = (open ? (done ? '<span class="lk">✅</span>' : '') : '<span class="lk">🔒</span>') + '<div class="e" style="background:' + COIN[i] + '">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="sb">' + '⚪'.repeat(RL.lives) + (RL.saves ? ' 🛟' : '') + (RL.mult > 1 ? ' ×' + RL.mult : '') + '<br>🏁 ' + RL.goal.toLocaleString() + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i >= 4 ? 'Reach the goal on ' + PE.LEVELS[i - 1].emoji + ' ' + PE.LEVELS[i - 1].name + ' first 🔒' : 'Reach the goal on ' + PE.LEVELS[Math.max(0, i - 1)].emoji + ' ' + PE.LEVELS[Math.max(0, i - 1)].name + ' to open this coin 🔒'); return; }
      PICK.lvl = i; renderRoom(); }; cs.appendChild(b); });
  const L = PE.LEVELS[PICK.lvl]; $('btn-go').textContent = '🪙 Wake a world · ' + L.emoji + ' ' + L.name;
  const al = LS(MK('album')) || [], has = new Set(al), HT = T().HATCH;
  $('alb-strip').innerHTML = '<div class="sl">' + HT.map(h => '<i class="' + (has.has(h[1]) ? '' : 'no') + '">' + (has.has(h[1]) ? h[0] : (T().EGG || '🥚')) + '</i>').join('') + '</div><b>' + HT.filter(h => has.has(h[1])).length + '/' + HT.length + ' ▶</b>';
}
/* 📚 c3-pb3b: Grandma Pell's hatch notebook — every baby the Hatching Moon woke (localStorage per player), tap a sticker = its STEAM card */
/* 🐣 c3-pb5d: album pictures drawn from the real 3D babies (VIEW.babyPics, kept for this visit) — emoji until the 3D machine has loaded */
let BPICS = {}; const babyPic = d => BPICS[d[1]] ? '<img alt="" src="' + BPICS[d[1]] + '">' : d[0];
function babyPicsFor(names, done){ if(!VIEW || !VIEW.babyPics) return; const need = T().HATCH.filter(h => names.includes(h[1]) && !BPICS[h[1]] && h[3]).map(h => [h[1], h[3]]); if(!need.length) return;
  VIEW.babyPics(need).then(o => { if(!Object.keys(o).length) return; Object.assign(BPICS, o); if(done) done(); }).catch(() => {}); }
function showAlbum(sel){ const TB = T(), HT = TB.HATCH, al = LS(MK('album')) || [], cnt = {}; al.forEach(n => { cnt[n] = (cnt[n] || 0) + 1; }); const got = HT.filter(h => cnt[h[1]]).length;
  const pick = sel == null ? HT.findIndex(h => cnt[h[1]]) : sel, h = HT[pick];
  $('alb').innerHTML = '<h2>📚 Worlds I woke</h2><div class="sub">' + TB.name + ' · ' + UI.esc(S.player || '') + ' · ' + got + ' of ' + HT.length + ' ' + (TB.ALBUM_OF || 'babies') + '</div>'
    + '<div class="alb-grid">' + HT.map((d, i) => { const n = cnt[d[1]] || 0; return '<button class="alb-c' + (n ? '' : ' no') + (i === pick ? ' on' : '') + '" style="--r:' + ((i * 37 % 7) - 3) * 0.5 + 'deg" data-sound="tap" onclick="showAlbum(' + i + ')"><div class="mw' + (n && BPICS[d[1]] ? ' pic' : '') + '">' + (n ? babyPic(d) : '?') + '</div><div class="nm">' + (n ? UI.esc(d[1]) : '???') + '</div><div class="n">' + (n ? '×' + n : '&nbsp;') + '</div></button>'; }).join('') + '</div>'
    + '<div class="alb-read">' + (h && cnt[h[1]] ? '<big>' + babyPic(h) + '</big><div><b>' + UI.esc(h[1]) + '</b><br>🔬 ' + UI.esc(h[2]) + '</div>' : '<big>' + (TB.EGG || '🥚') + '</big><div>' + (pick >= 0 && h ? 'Not ' + (TB.ALBUM_VERB || 'hatched') + ' yet. ' : '') + (TB.ALBUM_HOW || 'Crack the window 3 times, shatter the 💎 geode, then hit all 6 colours of the 🌕 Hatching Moon: a baby hatches into this book.') + '</div>') + '</div>'
    + '<div class="btns"><button class="main" data-sound="tap" onclick="hideAlbum()">✔ Close the book</button></div>';
  $('album').classList.remove('hidden'); babyPicsFor(Object.keys(cnt), () => { if(!$('album').classList.contains('hidden')) showAlbum(pick); }); }
function hideAlbum(){ $('album').classList.add('hidden'); }

/* ================= 🎮 a game ================= */
/* ⌨️ ui-key3: the keys of this player. Two lists: one player, and the table for two (both share the keyboard there). The help shows the keys the player really has */
const KEYS = UI.keys.make({game: GAME_ID, player: CURRENT_PLAYER, cls: 'kk-pell', onChange: () => keyHelp(), list: [
  {id: 'L', name: 'Left flipper', group: 'Flippers', keys: ['ArrowLeft', 'KeyZ'], also: ['ShiftLeft']}, {id: 'R', name: 'Right flipper', group: 'Flippers', keys: ['ArrowRight', 'KeyM'], also: ['ShiftRight', 'Slash']},
  {id: 'P', name: 'Hold, let go to shoot', group: 'The ball', keys: ['Space', 'ArrowDown'], also: ['Enter']}, {id: 'touch', name: 'Click the left or right side', group: 'The ball', keys: ['Mouse0'], fixed: 1}]});
const KEYS2 = UI.keys.make({game: 'pinball3d-duo', player: CURRENT_PLAYER, cls: 'kk-pell', onChange: () => keyHelp(), list: [
  {id: 'L', name: 'Left flipper', group: 'Player 1', keys: ['KeyA']}, {id: 'R', name: 'Right flipper', group: 'Player 1', keys: ['KeyD']}, {id: 'L2', name: 'Left flipper', group: 'Player 2', keys: ['ArrowLeft']}, {id: 'R2', name: 'Right flipper', group: 'Player 2', keys: ['ArrowRight']},
  {id: 'touch', name: 'Click a side to flip it', group: 'With the mouse', keys: ['Mouse0'], fixed: 1}]});
function myKeys(h){ const two = !!(G && G.duo) || !$('duo-wrap').classList.contains('hidden'); (two ? KEYS2 : KEYS).open(Object.assign({}, h, {tabs: [{name: 'One player', keys: KEYS}, {name: 'Two Shores, two players', keys: KEYS2}]})); }
const HELP0 = (UI.GAME_HELP[GAME_ID] || []).slice(); function keyHelp(){ const a = id => [KEYS.label(id), KEYS.label(id, 1)].filter(Boolean).join(' or '), H = HELP0.map(t => t.replace('(or Space)', '(or ' + KEYS.label('P') + ')').replace('(💻 ← → or Z / M)', '(💻 left: ' + a('L') + ' · right: ' + a('R') + ')'));
  if(window.duoKeyHelp) duoKeyHelp(H); else UI.GAME_HELP[GAME_ID] = H; }
const BAR = UI.gameBar($('gbar'), {keys: {open: h => myKeys(h)}, game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leaveGame(), playing: () => !!(G && !G.over), pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => fitMargins()});
let VIEW = null, VIEW_P = null;
function viewReady(go, kind){
  if(VIEW) return go(VIEW);
  if(!VIEW_P) VIEW_P = Pinball3DView.boot({canvas: $('cv'), root: $('stage'), player: S.player, kind}).then(V => { VIEW = V; return V; });
  VIEW_P.then(go, () => { VIEW_P = null; UI.toast('📡 The 3D machine did not load — check the internet, then tap Wake a world again', 'err'); showScreen('room'); });
}
/* HUD space the camera keeps clear (NDC margins: top, right, bottom, left) — measured from the real overlays */
function fitMargins(){ if(!VIEW) return; const st = $('stage').getBoundingClientRect(); if(!st.height) return;
  const side = $('pb-ch').getBoundingClientRect(), land = matchMedia('(orientation:landscape) and (max-height:560px)').matches;
  const top = land ? 0.04 : Math.min(0.3, (side.bottom - st.top + 6) / st.height * 2), lr = land ? Math.min(0.3, (side.right - st.left + 8) / st.width * 2) : 0.03;
  VIEW.margins({port: [top, 0.03, 0.03, 0.03], land: [0.04, lr, 0.03, lr]}); }
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(G.duo){ duoPause(G.paused); return; } if(VIEW) VIEW.pause(G.paused); }
function wake(){
  hideTicket();
  if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a coin that is open 🔓'); return; }
  const L = PE.LEVELS[PICK.lvl], TB = T(), R = TB.rules(PICK.lvl, {last: LS(MK('last')) || null}); LS(MK('last'), R.deck); R.TB = TB;
  G = {R, pz: {}, paused: false, over: false, t0: Date.now(), drainT: 0};
  const g0 = G; hears(TB.id);
  BAR.level(L.emoji + ' ' + L.name + ' · ' + (TB.MACHINE || '🦕'), R.RL.hardcore ? 'hc' : ''); hud(); showScreen('play'); BAR.fit();
  viewReady(V => { if(G !== g0) return; window.PB3_GAME = G;
    V.play({lvl: PICK.lvl, map: TB.id, avatar: myAvatar(), crane: () => G === g0 && G.R.craneAt ? G.R.craneAt(V.world().time) : null, on: {
      events: (ev, W) => { if(G !== g0 || G.over) return; onEvents(ev, W); },
      frame: W => { if(G !== g0 || G.over) return; onFrame(W); },
      lane: on => { if(G === g0) laneChip(on); },
      launch: W => { if(G === g0){ said(G.R.launched(W.time)); UISound.sfx('pin.flipper', {v: 0.7, rate: 0.8, or: 'whoosh'}); } }}});
    fitMargins(); laneChip(V.inLane()); pushLit(); fxReady(TB.id);
    const TW = TB.TWISTS[R.twist]; tag(TW.e + ' ' + TW.say + (R.RL.hardcore ? ' · 💀 one ball, ×3' : '') + (innerWidth > innerHeight && innerHeight <= 560 ? '' : ' — hold the right side, then let go to launch!'), 6500)   /* sideways phone: the plunger sign says it */;
  });
}
/* 📖 the parts that move every frame: clocks, card auto-pick, visitors · the lamps the table shows */
let litAt = 0, needAt = 0;
function deckLamps(){ const R = G.R; return R.deck.map(id => ({col: SHOT_COL()[R.TB.CHAPTERS[id].shots[0]], on: !!R.done[id], now: R.mode && R.mode.id === id})); }
const SHOT_COL = () => Object.fromEntries(Object.entries(G.R.TB.SHOTS).map(([k, v]) => [k, v.col]));
function pushLit(){ if(!VIEW || !G) return; const l = G.R.lit(); l.fog = G.R.twist === (G.R.TB.FOG || 'fog'); l.deck = deckLamps(); if(G.R.dishLit) l.dishNow = G.R.dishLit; /* 📡 the beam's glow must be frame-exact */ VIEW.lit(l); }
/* 🥚 c3-pb3b: a ball locked in the nest is not "in play" (the camera, the bot and a drain skip it) · the Stampede tops the table up to 3 balls once the locked eggs are let go */
let TOPUP = false; const isLocked = b => !!(b.held && b.hold === Infinity);
function freeBalls(){ const W = VIEW && VIEW.world(); return W ? W.balls.filter(b => !b.out && !isLocked(b)).length : 0; }
function onFrame(W){ const R = G.R, out = R.tick(W.time).concat(R.sync(W)); if(out.length){ said(out); hud(); }
  if(TOPUP && VIEW){ TOPUP = false; VIEW.addBalls(Math.max(0, 3 - freeBalls())); }
  const now = performance.now(); if(now - litAt > 150){ litAt = now; pushLit(); }
  const NE = R.TB.NEED || {};
  if(VIEW && R.TB.id === 'valley') VIEW.raptor(R.mode && R.mode.id === 'race' ? R.need().raptor : null);
  if(now - needAt > 250){ needAt = now; const n = R.need(), md = R.mode;
    if(VIEW && R.TB.id === 'valley') VIEW.museum({rex: !!(md && md.id === 'rex') || R.stampede, skel: R.done.fossil ? 3 : md && md.id === 'fossil' ? Math.min(3, md.got) : 0, phx: md && md.id === 'phoenix' ? (md.got >= 2 ? 'adult' : 'chick') : R.done.phoenix ? 'adult' : null}); $('pb-need').textContent = R.dish && R.dishHud ? R.dishHud() : R.dish ? '📡 ' + '▮'.repeat(R.dish.bars) + '▯'.repeat(5 - R.dish.bars) + ' tap in the beam!' : !n ? (R.moon ? NE.moon + ' ' + R.moon.hit.length + '/6 colours' : R.crane ? '🏗️ Tap a flipper to drop!' : R.shatterLit ? NE.shatter : R.startLit() ? NE.start : R.stampede ? NE.multi : '')
      : n.e + ' ' + (n.id === 'erupt' ? '🌋 ' + n.val.toLocaleString() : n.id === 'phoenix' ? n.got + '/' + n.need + ' · 🪶 ' + n.heat + '/' + n.heatNeed : n.id === 'race' && n.left ? n.got + '/' + n.need + ' · 🦎 lap ' + Math.min(n.need, Math.floor(n.raptor) + 1) : n.got + '/' + n.need) + (n.left ? ' · ⏳ ' + Math.ceil(n.left) + 's' : ''); } }
/* 🔊 snd-7: hears(map) = the packs of a machine · touch(ev) = what the ball knocks on gives the sound (one a frame) · ride(k) = up a tube, down a hole · note(n) = progress climbs the scale. KN = the ball just knocked: no extra pop on top */
let KN = false; const SCALE = [1, 1.122, 1.26, 1.498, 1.682, 2], note = n => UISound.did('score', {v: 0.7, delay: KN ? 0.1 : 0, rate: SCALE[Math.max(0, Math.min(5, (n || 1) - 1))], or: 'pop'}), softPop = () => KN || UISound.play('pop');
function hears(map){ UISound.need(['pin', 'beast', 'toon']); UISound.world(['paper'], ['slide', 'score', 'star', 'win', 'aww', 'up']);
  if(map === 'deep') UISound.world(['water', 'glass', 'soft', 'stone', 'metal'], ['hit', 'put', 'splash', 'pop', 'break']);
  else if(map === 'rust') UISound.world(['metal', 'glass', 'wood', 'soft', 'air'], ['hit', 'put', 'land', 'turn', 'open', 'throw', 'break']);
  else UISound.world(['stone', 'glass', 'soft', 'metal', 'wood', 'fire', 'air'], ['hit', 'put', 'land', 'turn', 'shoot', 'throw', 'break']); }
function touch(ev){ const map = G.R.TB.id; KN = ev.some(e => { const t = e.t, i = String(e.id || ''), size = Math.min(0.74, 0.25 + (e.sp || 0) / 300);
    if(t === 'bump') return UISound.sfx('pin.bumper', {v: 0.6, or: 'bump'});
    if(t === 'sling' || t === 'kick') return UISound.sfx('pin.bumper', {v: 0.4, rate: 1.3, or: 'bump'});
    if(t === 'eject') return UISound.sfx('pin.flipper', {v: 0.35, rate: 0.8});
    if(t === 'spin') return map !== 'deep' && UISound.did('turn', 'metal', {size: 0.3, often: true});
    if(t === 'trig') return /^echo\d$/.test(i) ? note(+i[4]) : /^(egg|sun)\d$/.test(i) && UISound.did('hit', 'metal', {size: 0.1, often: true});
    if(t === 'sink'){ if(/Out$/.test(i)) return false; if(map === 'deep') return /^(cave|grotto)$/.test(i) ? UISound.did('splash', 'water', {size: 0.6}) : UISound.did('pop', 'water');
      return map === 'rust' && i !== 'compost' ? UISound.did('land', 'metal', {size: 0.3}) : /^(cave|roostpipe|geyser)$/.test(i) ? UISound.did('land', 'stone') : UISound.did('land', 'soft'); }
    if(t !== 'hit' && t !== 'target' && t !== 'count') return false;
    if(/^(geode|gem|dome|solar|window)/.test(i)) return UISound.did('hit', 'glass', {size});
    if(/^(tram\d?$|bolt|plant|vault|crane|buoy)/.test(i)) return UISound.did('hit', 'metal', {size});
    if(/^barr/.test(i)) return UISound.did('hit', 'wood', {size});
    if(i === 'songshell') return note(e.n);
    if(i === 'octo' || i === 'arm') return UISound.sfx('squeak', {v: 0.4, rate: 0.8});
    if(i === 'school') return UISound.did('splash', 'water', {size: 0.2});
    if(/^(rex|raptor$|turtle|cat|cone|orca\d|knot|fan|star)/.test(i)) return UISound.did('hit', 'soft', {size: i === 'rex' ? 0.9 : Math.min(0.5, size)});
    return UISound.did('hit', 'stone', {size}); }); }
function ride(k){
  if(k === 'ledge' || k === 'roost') return UISound.did('shoot', 'fire', {size: 0.6, or: 'whoosh'}), true;
  if(k === 'crown') return UISound.did('turn', 'wood', {size: 0.7, delay: 0.25, or: 'whoosh'}), true;
  if(k === 'reefUp' || k === 'whaleUp') return UISound.did('pop', 'water', {size: 0.9, or: 'whoosh'}), true;
  if(/^(waveUp|poolUp)$/.test(k)) return UISound.did('splash', 'water', {size: 0.8, or: 'whoosh'}), true;
  if(/^(reefFall|whaleFall|waveFall|down)$/.test(k)) return UISound.did('splash', 'water', {size: 0.2, or: 'whoosh'}), true;
  if(/^(tubeUp|gearUp|dishUp|sigUp|rbFall|gwFall|zip)$/.test(k)) return UISound.did('throw', 'air', {size: 0.9, or: 'whoosh'}), true;
  return false; }
/* what the rules said → tag · sound · Avatar beats · window · cards */
function said(out){ if(!out || !G) return; const R = G.R;
  for(const o of out){ const k = o.kind;
    if(k === 'offer'){ showCards(o.cards); VIEW && VIEW.act('pick'); UISound.did('slide', 'paper', {or: 'pop'}); tag(o.say, 4000); }
    else if(k === 'start'){ hideCards(); tag(o.say, 5000); UISound.play('success'); if(o.id === 'rex') UISound.sfx('roar.dino', {v: 0.6, delay: 0.2}); VIEW && VIEW.act('start_' + o.id); }
    else if(k === 'chapter'){ tag(o.say, 4200); setTimeout(() => G && tag('🔬 ' + o.fact, 5200), 4300); UISound.did('hit', 'glass', {size: 0.7, delay: KN ? 0.12 : 0}); UISound.did('good', {delay: 0.3, or: 'success'}); if(VIEW){ VIEW.crack(o.n); VIEW.act(o.n === 3 ? 'clear' : 'crack'); } }
    else if(k === 'shatter'){ tag(o.say, 5200); setTimeout(() => G && tag(R.TB.SHATTER_FACT || '🔬 A crystal splits white moonlight into all its colours: that is a rainbow!', 5000), 5300); UISound.did('break', 'glass', {size: 0.9}); UISound.did('star', {delay: 0.6, or: 'success'}); if(VIEW){ VIEW.shatter(); VIEW.moon(true); VIEW.act('shatter'); } }
    else if(k === 'hatch'){ tag(o.say, 6000); UISound.did('star', {or: 'success'}); if(R.TB.id === 'rust') UISound.did('up', {delay: 1.1}); else UISound.sfx('baby.chirp', {v: 0.6, delay: 1.1}); const al = LS(MK('album')) || []; al.push(o.dino[1]); LS(MK('album'), al.slice(-200)); if(VIEW){ VIEW.moon(false); VIEW.crack(0); VIEW.act('hatch'); VIEW.baby(o.dino); } setTimeout(() => G && tag('🔬 ' + o.dino[2], 5200), 6100); }
    else if(k === 'visitor'){ tag(o.say, 4500); UISound.play('pop'); VIEW && VIEW.visitor(o.id, o.shot); }
    else if(k === 'visitorEnd'){ VIEW && VIEW.visitor(null); }
    else if(k === 'visitorHit'){ tag(o.say, 3500); UISound.play('success'); if(VIEW){ VIEW.visitor(null); VIEW.act('clear'); } }
    else if(k === 'bonk'){ tag(o.say, 2600); if(!KN) UISound.play('bump'); VIEW && VIEW.act('hit'); }
    else if(k === 'lock'){ tag(o.say, 3800); UISound.play('success'); VIEW && VIEW.act('hit'); setTimeout(() => { if(G && !G.over && VIEW && !freeBalls()) VIEW.serve(); }, 700); }
    else if(k === 'stampedeEnd'){ tag(o.say, 2500); VIEW && VIEW.stage('stampede', false); }
    else if(k === 'moonEnd'){ tag(o.say, 3500); if(VIEW){ VIEW.moon(false); VIEW.crack(R.cracks); } }
    else if(k === 'multiball'){ tag(o.say, 4500); UISound.play('success'); TOPUP = true; if(R.TB.id === 'valley') UISound.sfx('roar.dino', {v: 0.6, delay: 0.2}); else if(R.TB.id === 'deep') UISound.did('splash', 'water', {size: 0.9, delay: 0.2}); if(VIEW){ VIEW.act('stampede'); VIEW.stage('stampede', true); } }
    else if(k === 'fail'){ tag(o.say, 4000); UISound.play('error'); VIEW && VIEW.act('fail'); }
    /* 👑 c3-pb4a Nest Crown: the basket ride · sky eggs · cooled eggs · the griffin's nest → 🏔️ the Peak (the Skysail glide comes in c3-pb4b) */
    else if(k === 'crown'){ tag(o.say, 4000); ride(k); VIEW && VIEW.act('start_tree'); }
    else if(k === 'sky'){ tag(o.say, 2600); if(o.n === 3) UISound.play('success'); else note(o.n); VIEW && VIEW.act('hit'); }
    else if(k === 'cool'){ tag(o.say, 3000); UISound.play('error'); }
    else if(k === 'peak'){ tag(o.say, 2400); UISound.play('success'); startPeak(); }
    else if(k === 'peakEnd'){ tag(o.say, 4200); UISound.play(o.home ? 'success' : 'pop'); }
    else if(k === 'crownOpen'){ }
    /* 🤖 c3-pb6b Rust City: the crane holds your ball (tap a flipper = drop) · drops that land · turbines filling · 5 barricades down */
    else if(k === 'crane'){ tag(o.say, 4000); UISound.did('turn', 'metal', {size: 0.7, delay: 0.3, or: 'whoosh'}); VIEW && VIEW.act('crane'); }
    else if(k === 'craneDrop'){ UISound.did('open', 'metal', {or: 'whoosh'}); }
    else if(k === 'craneHit' || k === 'barrSet'){ tag(o.say, 3000); UISound.play('success'); VIEW && VIEW.act('hit'); }
    else if(k === 'power'){ softPop(); }
    /* 📡 c3-pb6c3 the dish: signal pulses · the seed drone + zip-line · seeds bloom */
    else if(k === 'signal'){ tag(o.say, 1600); note(o.n); if(o.full && VIEW) VIEW.act('hit'); }
    else if(k === 'fizz'){ tag('📡 Wait for the glowing beam…', 1100); }
    else if(k === 'drone'){ tag(o.say, 4600); UISound.did('up', {or: 'success'}); VIEW && VIEW.act('clear'); setTimeout(() => G && UISound.did('throw', 'air', {or: 'whoosh'}), 1100); setTimeout(() => G && tag('🔬 A big dish gathers faint radio waves and bounces them all to one point in its middle.', 4200), 4700); }
    else if(k === 'dishUp' || k === 'sigUp'){ tag(o.say, 3400); ride(k); VIEW && VIEW.act('hit'); }
    else if(k === 'bloom'){ tag(o.say, 2600); UISound.play('success'); VIEW && VIEW.act('hit'); }
    /* 🗼 c3-pb6e Deep Song's tower: up to the reef · onto the whale · into the spout lagoon · the dolphin's jumps, hoops and big leap · the bubble that saves a fall */
    else if(k === 'reefUp' || k === 'whaleUp' || k === 'stepsUp' || k === 'waveUp' || k === 'poolUp'){ tag(o.say, 3600); ride(k) || softPop(); VIEW && VIEW.act('hit'); }
    else if(k === 'reefFall' || k === 'whaleFall' || k === 'waveFall' || k === 'down'){ tag(o.say, 2600); ride(k); }
    else if(k === 'poolIn'){ tag(o.say, 4200); }
    else if(k === 'poolMiss'){ tag(o.say, 1200); }
    else if(k === 'jump'){ tag(o.say, 1600); UISound.did('splash', 'water', {size: 0.2, or: 'pop'}); if(o.full && VIEW) VIEW.act('hit'); }
    else if(k === 'hoop'){ tag(o.say, 1200); UISound.play('success'); }
    else if(k === 'leap'){ tag(o.say, 4200); UISound.did('splash', 'water', {size: o.big ? 0.9 : 0.5}); UISound.did('good', {delay: 0.25, or: 'success'}); if(VIEW) VIEW.act(o.big ? 'clear' : 'hit'); if(o.big) setTimeout(() => G && tag('🔬 Dolphins leap to look around, to play, and because gliding through air is easier than pushing water.', 4600), 5800); }
    else if(k === 'songCrack'){ tag(o.say, 4200); UISound.did('hit', 'glass', {size: 0.7}); UISound.did('good', {delay: 0.3, or: 'success'}); if(VIEW){ VIEW.crack(o.n); VIEW.act('crack'); } }
    /* 🌋 c3-pb5a Ash Ledge: the steam pipe ride · fire gems · back down the drain pipe */
    else if(k === 'ledge'){ tag(o.say, 4000); ride(k); VIEW && VIEW.act('ledge'); }
    else if(k === 'gem'){ tag(o.say, 2400); note(o.n); VIEW && VIEW.act('hit'); }
    else if(k === 'gems'){ tag(o.say, 4200); UISound.play('success'); VIEW && VIEW.act('gems'); }
    else if(k === 'ledgeOpen' || k === 'ledgeOut'){ }
    /* 🔥 c3-pb5b Phoenix Roost: the roost pipe ride · feather passes fill the steam · the armed geyser = the Peak (the 'peak' line above starts the glide from the geyser) */
    else if(k === 'roost'){ tag(o.say, 4000); ride(k); VIEW && VIEW.act('roost'); }
    else if(k === 'armed'){ tag(o.say, 3600); UISound.did('shoot', 'fire', {size: 0.8, delay: 0.1, or: 'success'}); VIEW && VIEW.act('armed'); }
    else if(k === 'press'){ tag('🪶 Steam ' + o.n + ' / ' + o.need, 1400); softPop(); }
    else if(k === 'roostOpen'){ if(o.say) tag(o.say, 3600); }
    else if(k === 'step' || k === 'pathStep' || k === 'moonHit'){ if(o.say) tag(o.say, 2500); note(o.got || o.n); VIEW && VIEW.act('hit'); }
    else if(o.say) { tag(o.say, 3000); if(k !== 'hint' && !ride(k)){ if(k === 'jackpot') UISound.did('star', {delay: 0.1, or: 'success'}); else if(k === 'combo' || k === 'skill') UISound.play('success'); else softPop(); } } }
  pushLit();
}
/* 🏔️ c3-pb4b the Peak: the griffin's nest + 3 warm sky eggs → 🦅 Skysail glides 20 s over your own table (the table waits); ◀ ▶ steer · both = dive · catch the volcano's eggs → the 4 glowing nests */
function startPeak(){ if(!VIEW || !G) return; const g0 = G, R = G.R, pk = PE.peakGame(R.lvl, {seed: Date.now() % 99991, moon: !!R.moon}); window.PB3_PEAK = pk;
  TOUCH.clear(); KB.L = KB.R = false; flipKeys(); laneChip(false);
  if(!VIEW.peak(pk, {
    events: ev => { if(G !== g0) return; for(const e of ev){
      if(e.k === 'catch'){ UISound.did('put', 'soft', {size: 0.2, or: 'pop'}); tag('🥚 Caught! Fly it to a glowing 🪺 nest', 2200); }
      else if(e.k === 'home'){ UISound.play('success'); tag('🪺 Egg home +' + e.pts.toLocaleString('en'), 2000); }
      else if(e.k === 'keeper'){ UISound.did('star', {or: 'success'}); tag('🏔️ All 4 nests: Sky Keeper! +' + e.pts.toLocaleString('en'), 3200); } } },
    frame: pk => { if(G !== g0) return; const S = pk.S; $('pb-need').textContent = '🦅 🥚 ' + S.carry + '/2 · 🪺 ' + S.home + ' · ⏳ ' + Math.max(0, Math.ceil(PE.PEAK_T - S.t)) + (S.lift ? ' · 🔥 warm air' : ''); },
    end: pk => { if(G !== g0) return; said(G.R.peakDone(pk, 0)); hud(); VIEW && VIEW.act('clear'); }})) return;
  setTimeout(() => G === g0 && VIEW && VIEW.flying() === 'glide' && tag('🦅 Skysail! Hold ◀ or ▶ to steer · both = dive · catch the volcano’s eggs, drop them in the 🪺 nests', 5200), 1900);
  setTimeout(() => G === g0 && VIEW && VIEW.flying() === 'glide' && tag('🔬 Warm air rises: big wings ride it up without flapping. Fly through the 🔥 rings!', 4800), 9000); }
function showCards(cards){ const b = $('pb-cards'); b.innerHTML = cards.map((c, i) => '<div class="pb-card"><b>' + c.e + '</b><div class="nm">' + UI.esc(c.name) + '</div><div class="pl">' + UI.esc(c.play) + '</div><div class="sd">' + (cards.length > 1 ? (i ? 'tap right ▶' : '◀ tap left') : 'tap') + '</div></div>').join(''); b.classList.remove('hidden'); }
function hideCards(){ $('pb-cards').classList.add('hidden'); }
function hud(){ const R = G.R; BAR.score(FX ? FX.shown(R.score) : R.score); BAR.count('balls', '⚪', String(Math.max(0, R.left)) + (R.saves ? ' 🛟' : ''), 'Balls'); BAR.count('goal', '🏁', R.RL.goal.toLocaleString(), 'Goal');
  $('pb-ch').innerHTML = R.deck.map(id => '<i class="' + (R.done[id] ? 'done' : R.mode && R.mode.id === id ? 'now' : '') + '" title="' + R.TB.CHAPTERS[id].name + '">' + R.TB.CHAPTERS[id].e + '</i>').join('');
  $('pb-win').textContent = '🪟 ' + '▮'.repeat(Math.min(3, R.cracks)) + '▯'.repeat(3 - Math.min(3, R.cracks)); }
let tagT = 0; function tag(s, ms){ const e = $('pb-tag'); e.textContent = s; e.classList.remove('off'); clearTimeout(tagT); tagT = setTimeout(() => e.classList.add('off'), ms || 5200); }
function laneChip(on){ $('pb-plunge').classList.toggle('hidden', !on); }
/* ✨ c3-pb8b hit effects + story score pops (Pinball3DFx over the stage): each hit's points fly from where it happened into the score chip; the chip counts up as they land */
let FX = null;
function fxReady(map){ if(!window.Pinball3DFx || !VIEW) return null;
  if(!FX) FX = Pinball3DFx.mount($('stage'), {screen: (p, side) => { const q = G && G.duo ? DUO.V && DUO.V.screen(p, side) : VIEW && VIEW.screen(p); if(!q) return null; const st = $('stage').getBoundingClientRect(); return [q[0] + st.left, q[1] + st.top, q[2], q[3]]; },
    target: q => { const c = G && G.duo ? document.querySelector('#seat' + (q && (q.side || String(q.id || '')[0]) === 'B' ? 1 : 0) + ' .sc2') : document.querySelector('#gbar .gb-score'); if(!c) return null; const r = c.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; },
    onLand: () => { if(G && !G.duo) BAR.score(FX.shown(G.R.score)); }});
  FX.clear(); FX.theme(map); return FX; }
function fxEvents(ev, out, gained, W){ if(!FX) return; let given = 0;
  out.forEach(o => { if(o.kind !== 'pts') return; const e = ev.find(x => x.t === o.t && x.id === o.id && x.p && !x.fxUsed); if(e) e.fxUsed = 1; given += o.pts; FX.hit(e || {t: o.t, id: o.id, p: null}, o.pts); });
  ev.forEach(e => { if(!e.fxUsed && e.p && (e.t === 'bump' || e.t === 'sling' || e.t === 'hit' || e.t === 'target')) FX.hit(e, 0); });
  const rest = gained - given; if(rest > 0){ const b = W.balls.find(x => !x.out); FX.bonus(rest, b ? b.p : null); } }
function onEvents(ev, W){
  const R = G.R, s0 = R.score, out = R.feed(ev, W.time); fxEvents(ev, out, R.score - s0, W);
  touch(ev); said(out.filter(o => o.kind !== 'pts')); KN = false;
  if(ev.some(e => e.t === 'drain')) drained(W);
  if(out.length) hud();
}
function drained(W){
  W.balls = W.balls.filter(b => !b.out); const n = W.balls.filter(b => !isLocked(b)).length; said(G.R.ballsNow(Math.max(1, n)));
  const r = G.R.drain(W.time, n); hud(); const R0 = G.R.TB.id; if(r === 'multi' || r !== 'saved' && r !== 'next'){ if(R0 === 'deep') UISound.did('splash', 'water', {size: 0.2}); else UISound.did('put', 'metal', {size: 0.2}); } if(r === 'multi') return; hideCards(); VIEW.stage('stampede', false); TOPUP = false; if(r !== 'saved') VIEW.act('drain');
  if(r === 'saved'){ tag('🛟 Grandma Pell caught it! Here it comes again', 3000); if(R0 === 'deep') UISound.did('pop', 'water', {or: 'pop'}); else UISound.did('land', 'soft', {size: 0.3, or: 'pop'}); setTimeout(() => { if(G && !G.over) VIEW.serve(); }, 800); return; }
  if(r === 'next'){ tag('⚪ Ball ' + G.R.ball + ' — ' + G.R.left + ' left', 3000); UISound.did('aww', {v: 0.5, or: 'error'}); setTimeout(() => { if(G && !G.over) VIEW.serve(); }, 1000); return; }
  G.over = true; setTimeout(ticket, 900);
}
function leaveGame(){
  if(!G || G.over){ backToRoom(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '🎪', title: 'Back to the Back Room?', body: 'This game ends here (no score saved).', okText: 'Back to the room', cancelText: 'Keep playing'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok) backToRoom(); });
}
function backToRoom(){ duoOff(); if(VIEW) VIEW.stop(); G = null; hideTicket(); renderRoom(); showScreen('room'); }
$('pb-follow').onclick = e => { e.stopPropagation(); if(!VIEW) return; const on = VIEW.follow(!VIEW.state().follow); $('pb-follow').classList.toggle('on', on); };

/* ================= 👆 touch + keys: left / right half = flipper · right side while a ball waits = 🪙 plunger ================= */
const TOUCH = new Map();
function flipKeys(){ const v = [...TOUCH.values()]; const L = v.includes('L') || KB.L, R = v.includes('R') || KB.R; if(G && !G.over && !G.paused && !(VIEW && VIEW.flying && VIEW.flying())) [['l', L], ['r', R]].forEach(([k, on], n) => { if(on && !$('pad-' + k).classList.contains('down')) UISound.sfx('pin.flipper', {v: 0.4, pan: n ? 0.3 : -0.3}); }); if(VIEW) VIEW.keys({L, R}); $('pad-l').classList.toggle('down', L); $('pad-r').classList.toggle('down', R); }
const KB = {L: false, R: false};
$('stage').addEventListener('pointerdown', e => { if(e.pointerType === 'mouse' && e.button) return; if(G && G.duo){ duoTouch(e); return; } if(!G || G.over || G.paused || !VIEW || e.target.closest('.pb-chip')) return; e.preventDefault();
  const r = $('stage').getBoundingClientRect(), right = e.clientX > r.left + r.width / 2;
  const fly = VIEW.flying && VIEW.flying();
  if(!fly && G.R.crane){ said(G.R.craneDrop(VIEW.world())); return; }
  if(!fly && G.R.offer){ said(G.R.pick(right ? 1 : 0)); return; }
  if(!fly && G.R.dish){ said(G.R.dishTap(VIEW.world())); hud(); }   /* 📡 c3-pb6c3: a ball circles in the dish: the tap is a signal pulse (the flippers still flip) */
  if(!fly) G.R.laneChange(right ? 1 : -1);
  if(right && VIEW.inLane() && VIEW.pullStart()){ TOUCH.set(e.pointerId, 'P'); pullBar(); return; }
  TOUCH.set(e.pointerId, right ? 'R' : 'L'); flipKeys(); }, {passive: false});
const endTouch = e => { if(G && G.duo){ DUO.T.delete(e.pointerId); duoKeys(); return; } const k = TOUCH.get(e.pointerId); if(k == null) return; TOUCH.delete(e.pointerId); if(k === 'P' && VIEW) VIEW.pullEnd(); flipKeys(); };
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => $('stage').addEventListener(t, endTouch));
function pullBar(){ if(!VIEW || ![...TOUCH.values()].includes('P') && !KB.P) { $('pb-pull').style.width = '0'; return; } $('pb-pull').style.width = Math.round(VIEW.pullLevel() * 100) + '%'; requestAnimationFrame(pullBar); }
/* ⌨️ ui-key3: KEYS = one player, KEYS2 = two on one keyboard. Each list sleeps while the other one plays */
KEYS2.bind({el: $('stage'), live: () => !!G && !!G.duo && !G.paused && !G.over, on: (k, down) => duoKey(k, down)});
KEYS.bind({el: $('stage'), live: () => !!G && !G.duo && !G.over && !G.paused, on: (k, down, e) => { if(k === 'touch') return;
  if(!down){ if(k === 'P'){ if(KB.P && e){ /* no e = the page lost the keyboard: the ball stays pulled, the next press shoots it */ KB.P = false; if(VIEW) VIEW.pullEnd(); } } else { KB[k] = false; flipKeys(); } return; }
  if(k === 'P'){ if(VIEW && VIEW.pullStart()){ KB.P = true; pullBar(); } return; }
  const rk = k === 'R', fly = VIEW && VIEW.flying && VIEW.flying();
  if(!fly && G.R.crane){ said(G.R.craneDrop(VIEW.world())); return; }
  if(!fly && G.R.offer){ said(G.R.pick(rk ? 1 : 0)); return; }
  if(!fly && G.R.dish){ said(G.R.dishTap(VIEW.world())); hud(); }
  if(!fly) G.R.laneChange(rk ? 1 : -1);
  KB[k] = true; flipKeys(); }});
addEventListener('blur', () => { DUO.T.clear(); DUO.K = {}; duoKeys(); TOUCH.clear(); KB.L = KB.R = false; flipKeys(); });
addEventListener('resize', () => setTimeout(() => { fitMargins(); duoLayout(); }, 60));

/* ================= 🎟️ the machine prints a ticket ================= */
function ticket(){
  const R = G.R, L = PE.LEVELS[PICK.lvl], st = R.stars(), cleared = R.cleared(), secs = Math.max(1, Math.round((Date.now() - G.t0) / 1000)), next = cleared && PICK.lvl < 5;
  BAR.score(R.score);
  const TB = R.TB, TW = TB.TWISTS[R.twist], al = LS(MK('album')) || [];
  $('tk').innerHTML = '<h2>' + (cleared ? (TB.WIN || '🎉 The valley woke up!') : (TB.LOSE || '🌙 The valley sleeps again')) + '</h2><div class="sub">' + TB.name + ' · ' + L.emoji + ' ' + L.name + ' · ' + UI.esc(S.player) + '<br><span class="pb-night">' + TW.e + ' ' + TW.name + (R.night > 1 ? ' · 🌙 night ' + R.night : '') + '</span></div>'
    + '<div class="big">' + R.score.toLocaleString() + '</div><div class="stars">' + (cleared ? '⭐'.repeat(st) + '☆'.repeat(3 - st) : '☆☆☆') + '</div>'
    + '<div class="sub">🏁 Goal ' + R.RL.goal.toLocaleString() + (cleared ? ' ✅' : ' · ' + (R.RL.goal - R.score).toLocaleString() + ' to go') + '</div><div class="perf"></div>'
    + '<div class="stats"><span>📖 ' + R.first.map(id => TB.CHAPTERS[id].e).join('') + ' ' + R.stats.chapters + ' done</span><span>🪟 ' + (R.stats.moons ? '💥 ' + R.stats.moons : Math.min(3, R.cracks) + '/3') + '</span>'
    + (R.album.length ? '<span>🥚 ' + R.album.join(', ') + '</span>' : '') + (R.stats.stampedes ? '<span>🦕 ' + R.stats.stampedes + '</span>' : '') + (R.stats.crowns ? '<span>👑 ' + R.stats.crowns + (R.stats.peaks ? ' · 🏔️ ' + R.stats.peaks + (R.stats.skyHome ? ' · 🪺 ' + R.stats.skyHome : '') : '') + '</span>' : '') + (R.stats.combos ? '<span>🔗 ' + R.stats.combos + '</span>' : '') + (R.stats.paths ? '<span>🗺️ ' + R.stats.paths + '</span>' : '') + (R.stats.skills ? '<span>🎯 ' + R.stats.skills + '</span>' : '')
    + '<span>🌿 ramps ' + R.stats.ramps + '</span>' + (R.stats.decks ? '<span>🌳 ' + R.stats.decks + '</span>' : '')
    + (R.stats.fossils ? '<span>🦴 ' + R.stats.fossils + '</span>' : '') + (R.stats.dones ? '<span>🎯 ×3 ' + R.stats.dones + '</span>' : '') + (R.stats.saves ? '<span>🛟 ' + R.stats.saves + '</span>' : '') + (R.RL.mult > 1 ? '<span>💀 ×' + R.RL.mult + '</span>' : '') + '</div>'
    + (al.length ? '<div class="note">📚 Worlds I woke: ' + al.length + ' ' + (TB.ALBUM_ONE || 'baby dino') + (al.length > 1 ? 's' : '') + ' · ' + new Set(al).size + ' of ' + TB.HATCH.length + ' kinds</div>' : '')
    + '<div class="note" id="save-note">📒 Saving to your score book…</div>'
    + '<div class="btns">' + (next ? '<button class="main" data-sound="pop" onclick="nextLevel()">Next coin ▶</button>' : '') + '<button class="' + (next ? '' : 'main') + '" data-sound="pop" onclick="wake()">🪙 Play again</button><button data-sound="tap" onclick="backToRoom()">🎪 Back Room</button>' + (al.length ? '<button data-sound="pop" onclick="showAlbum()">📚 Album</button>' : '') + '</div>';
  $('ticket').classList.remove('hidden'); if(cleared) UISound.did('win', {or: 'success'}); else UISound.did('lose', {or: 'pop'});
  saveGame(PICK.lvl, {score: R.score, stars: cleared ? st : 0, cleared, theme: TB.id, timeSec: secs, stats: {topScore: R.score, chapters: R.stats.chapters, cracks: R.stats.cracks, moons: R.stats.moons, hatched: R.album.length, stampedes: R.stats.stampedes, combos: R.stats.combos, ramps: R.stats.ramps, decks: R.stats.decks, fossils: R.stats.fossils, crowns: R.stats.crowns, peaks: R.stats.peaks, skyHome: R.stats.skyHome || 0}});
}
function hideTicket(){ $('ticket').classList.add('hidden'); }
function nextLevel(){ if(!canPlay(PICK.lvl + 1)){ UI.toast('Reach the goal to open the next coin 🔒', 'err'); return; } PICK.lvl++; wake(); }
/* 📒 the score book: saveLevelResult('pinball3d') — the server merges (progress never goes back); a game that can't reach the sheet waits here and goes with the next one (2D Pinball queue) */
const PENDING_KEY = 'sp_pinball3d_pending';
function readPending(){ try { return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); } catch(e){ return []; } }
function writePending(l){ try { localStorage.setItem(PENDING_KEY, JSON.stringify(l.slice(-20))); } catch(e){} }
function flushPending(){ const l = readPending(); if(!l.length) return; writePending([]);
  l.forEach(w => google.script.run.withSuccessHandler(res => { const p = S.progress[w.name]; if(p && !w.game) p.unlocked = Math.max(p.unlocked || 0, res.unlocked); })
    .withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(w.game || GAME_ID, w.name, w.lvl, w.extra)); }
function saveGame(lvl, extra, tries){
  const name = S.player, p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked || 0, lvl + 1);
  const note = t => { const e = $('save-note'); if(e) e.innerHTML = t; };
  google.script.run.withSuccessHandler(res => { if(S.progress[name]){ S.progress[name].unlocked = Math.max(S.progress[name].unlocked, res.unlocked); S.progress[name].tokens = res.tokens || S.progress[name].tokens; }
      flushPending(); const parts = [];
      if(res.newBadge) parts.push('🏅 New badge: ' + UI.esc(res.newBadge)); if(res.newHighScore && !res.firstTime) parts.push('🏆 New high score!');
      note(parts.length ? parts.join(' · ') : '✅ Saved in your score book'); })
    .withFailureHandler(err => { if(!tries){ setTimeout(() => saveGame(lvl, extra, 1), 1200); return; }
      writePending(readPending().concat([{name, lvl, extra}])); note('⚠️ Could not save yet — it goes with your next game.'); })
    .saveLevelResult(GAME_ID, name, lvl, extra);
}
function sessionQuery(){ let q = ''; if(S.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(S.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goBack(){ UI.back(WEBAPP_URL + '?page=pinball' + sessionQuery(), 'rooms'); }

/* ================= ▶ boot: one server call (getLevelGameData('pinball3d'): players + 3D progress + avatars) ================= */
/* 🤖 c3-pb6b: ?map=rust opens the Back Room on Rust City (the app link carries it through google.script.url) */
try { if(window.google && google.script && google.script.url && google.script.url.getLocation) google.script.url.getLocation(l => { const m = ((l && l.parameter) || {}).map; if(m && PE.TABLES[m] && MACHINES.some(x => x.k === m && x.ready) && !G){ PICK.map = m; if(S.player) renderRoom(); } }); } catch(e){}
function boot(){
  UI.loading(GAME_ID);
  google.script.run.withSuccessHandler(d => {
      UI.loaded();
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {}; flushPending();
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: () => setPaused(true, 'lock')});
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
