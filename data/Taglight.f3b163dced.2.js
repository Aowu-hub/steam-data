
/* ================= ① CONFIG ================= */
const GAME_ID = 'taglight';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Taglight';
const GAME_ICON = '💡';
const GAME_VERSION = '0.6';           // tg-r2a: 🏊 Pocket quick rounds + 🙈 Hide & Seek · tg-ui2: 🎨 Bedtime toy box setup (crayon tabs · mini maps · crew glow · 🎒 Backpack) + cover 🦉 Glowl / 🌙 Dimmer
           // tg-ui1: 🎨 story UI (Glow Jars · lamp clock · Glowl hints · tip flight lines · jar-pop result) · tg-r1b: 🎯 7 tips + 🌸 tip wheel · tg-r0: 🧺 Toy Yard · you vs 🤖 · first to 5 tags or 3 min · 🌱 🐣 · tg-r1a2: 👥 2v2 Crew Match + 🛤️ Three Lanes
const GAME_GOAL = 'Light the jar, then see the stars.';   /* 🎨 tg-ui2: the kid line from the story (pitch tg-ui1p §1) */
const GAME_STEPS = ['adapt', 'plan', 'improvise'];
const MOOD_FAMILY = 'action';         // 🎵 action mood until the 🎵 lane gives Taglight its own recipe
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Lighting the toy yard', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Tag the 🤖 with light 5 times before it tags you — then glow back home!',
  '🕹️ Move with the left side · 🏹 hold to pull, let go to shoot (the crosshair is your aim — look up / down at high or low friends) · 🌈 keep holding + pull DOWN = arc shot over walls · 💡 tap = the 🌸 row of 7 tips (tablets + computers: always open · keys 1–7) · ⬆️ jump onto the ABC blocks · 🦶 kick your glowing jar. 💻 W A S D · Space (hold + R = arc) · Q · E · right-drag to look.',
  '🥊 glove = right next to you (pushes back) · 🪠 suction + 🎨 paintball (far) fly straight and stop at walls · 🧽 foam darts are quick but the 🎏 wind bends them · ❄️ snowballs arc OVER low walls · 💧 water balloons splash round corners + groups · 🫧 bubbles float over cover close by. 🌱 The best tip glows. 🛢️ Stand still at the ✨ Glow Jar to fill it with your colour, then kick it or pop it next to the 🤖 = 💥 splash tag!'];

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
// 6 levels, all open since tg-r1d (each one unlocks the next)
const LEVELS = ENG.LEVELS.map((k, i) => ({k, name: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'][i], emoji: ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'][i], goal: ENG.GOAL[k],
  live: ENG.live(k), hardcore: k === 'hardcore', mult: ENG.LV[k].mult,
  blurb: {basic: '2 hits to dim you · big auto-aim · ❄️ aims itself', beginner: '1 hit dims you · smaller auto-aim · ❄️ needs the right pull', intermediate: 'the 🤖 step aside and hide after a shot · small auto-aim',
    hard: 'the 🤖 crew tells each other where you are', extreme: 'fast 🤖 · you aim almost alone', hardcore: 'the fastest 🤖 · tiny aim help · points ×3'}[k]}));
// 🗺️ maps: tg-r0 = 🧺 Toy Yard (S, 1v1) · 🛤️ Three Lanes (M) · 🏊 Pocket (XS, quick rounds) tg-r2a
const MAPS = [{k: 'yard', icon: '🧺', name: 'Toy Yard', sub: 'L · pools, forts + tunnels · any game', live: true}, {k: 'lanes', icon: '🛤️', name: 'Three Lanes', sub: 'L · pools, forts + tunnels · best for crews', live: true}, {k: 'pocket', icon: '🏊', name: 'Pocket', sub: 'XS · the paddling pool · quick 1v1 rounds', live: true},
  {k: 'safari', icon: '🌿', name: 'Safari', sub: 'XL · 60 m of forest · climb, swim, hide · 🏃 or 🐎', live: true}];
const MODE_GROUPS = [{k: 'tag', icon: '💡', en: 'Tag', th: 'แท็ก', c: '#2EC4FF'}, {k: 'more', icon: '🎪', en: 'More ways', th: 'แบบอื่น', c: '#7B5FE0'}];
const MODES = [{k: 'match', g: 'tag', icon: '⚔️', name: 'Tag Match', sub: 'First to 5 tags · 3 min', live: true},
  {k: 'quick', g: 'tag', icon: '🏊', name: 'Quick Rounds', sub: '1v1 in the pool · 3 hits a round · first to 3', live: true},
  {k: 'crews', g: 'tag', icon: '👥', name: 'Crew Match', sub: '2v2 · you + 🤖 buddy · first crew to 5', live: true}, {k: 'squad', g: 'tag', icon: '🎉', name: 'Big Crew Match', sub: '3v3 · you + 2 🤖 buddies · first crew to 8', live: true},
  {k: 'rumble', g: 'more', icon: '👑', name: 'Royal Rumble', sub: 'You vs 3 🤖 · everyone for themselves · first to 5', live: true},
  {k: 'hide', g: 'more', icon: '🙈', name: 'Hide & Seek', sub: 'One seeker with a lamp · freeze and free · you pick a side', live: true}].map(m => Object.assign(m, {soon: !m.live}));
window.MODE_TYPE = {match: 'A tag game', crews: 'A team tag game', squad: 'A big team tag game', rumble: 'A free-for-all tag game', quick: 'A quick 1v1 tag game', hide: 'A hide and seek game'};
const PART_OF = mode => null;   // 🌱 born split: TaglightMaps · TaglightSea · TaglightRides · TaglightTricks are born as parts later
const RIDES = [{k: 'foot', icon: '🏃', name: 'On foot', live: true}, {k: 'horse', icon: '🐎', name: 'On a pony', live: true}];
const BOT = {name: 'Dimbot', em: '🤖'};
/* 👥 tg-r1a2 (Aowu 2026-12-06 "go next" = tg-r1 plan §3 ⭐): team size = the way to play (⚔️ 1v1 · 👥 2v2) · picking one sets its best map (you can still change it) */
const TEAMS = [{k: 1, icon: '🧍', name: '1v1', live: true}, {k: 2, icon: '👥', name: '2v2', live: true}, {k: 3, icon: '🎉', name: '3v3', live: true}, {k: 4, icon: '👑', name: 'All vs all', live: true}, {k: 5, icon: '🙈', name: 'Hide & Seek', live: true}, {k: 6, icon: '🏊', name: 'Quick 1v1', live: true}];
/* 🙈 tg-r2a: which side are you on? */
const ROLES = [{k: 'hide', icon: '🙈', name: 'I hide', live: true}, {k: 'seek', icon: '🔦', name: 'I seek', live: true}];
const CREW = {c2: {name: 'Beambot', side: 'c'}, p2: {name: 'Duskbot', side: 'p'}, c3: {name: 'Sparkbot', side: 'c'}, p3: {name: 'Gloombot', side: 'p'}, c4: {name: 'Glimbot', side: 'c'}, c5: {name: 'Flickbot', side: 'c'}, p4: {name: 'Shadebot', side: 'p'}, p5: {name: 'Mistbot', side: 'p'}, q: {name: 'Emberbot', side: 'q'}, r: {name: 'Mossbot', side: 'r'}};
/* 👥 tg-r1d: who plays, in line-up order · the words of each way to play */
const DOT = {c: '🔵', p: '🩷', q: '🟠', r: '🟢'}, WHO = {1: ['c', 'p'], 2: ['c', 'c2', 'p', 'p2'], 3: ['c', 'c2', 'c3', 'p', 'p2', 'p3'], 4: ['c', 'p', 'q', 'r'], 6: ['c', 'p']}, whoIn = (n, role, lvl) => n === 5 ? TaglightHide.keys(role, lvl) : WHO[n], isCrew = n => n === 2 || n === 3, WAY = {1: '', 2: '👥 2v2', 3: '🎉 3v3', 4: '👑 All vs all', 5: '🙈 Hide & Seek', 6: '🏊 Quick Rounds'};
const kidOf = k => k !== 'c' && G && G.net ? G.net.kid(k) : null;   /* 📱 lk-tg1: a friend on their own phone has this runner */
const botName = k0 => { const f = kidOf(k0), k = G && G.net ? G.net.bot(k0) : k0; return f || (k === 'p' || !CREW[k] ? BOT.name : CREW[k].name); }, isMate = k => k[0] === 'c' && k.length > 1, rowName = k => DOT[k[0]] + ' ' + (k === 'c' ? UI.esc(human()) : (kidOf(k) ? '🧒 ' : '🤖 ') + (isMate(k) ? '⭐ ' : '') + UI.esc(botName(k)));
const MODE_TEAM = {match: 1, crews: 2, squad: 3, rumble: 4, hide: 5, quick: 6}, TEAM_MODE = {1: 'match', 2: 'crews', 3: 'squad', 4: 'rumble', 5: 'hide', 6: 'quick'}, BEST_MAP = {1: 'yard', 2: 'lanes', 3: 'lanes', 4: 'yard', 5: 'yard', 6: 'pocket'};
/* 🏊 the pool is only for quick rounds, quick rounds are only in the pool */
/* 🐎 tg-r2b: ponies need room, so they live in the 🌿 Safari · 🙈 Hide & Seek is on foot */
const rideNow = () => PICK.ride === 'horse' && PICK.map === 'safari' && PICK.team !== 5 ? 'horse' : 'foot';
const mapFits = (team, map) => (team === 6) === (map === 'pocket');
const MAP_NAME = k => { const m = MAPS.find(x => x.k === k) || MAPS[0]; return m.icon + ' ' + m.name; };

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {role: 'hide', mode: 'match', map: 'yard', team: 1, lvl: 0, ride: 'foot', cross: 'ring', look: 'fast', mark: 'tip'};
/* the saved way to play and the saved map must go together */
function fitMap(){ if(mapFits(PICK.team, PICK.map)) return; if(PICK.map === 'pocket') PICK.team = 6; else PICK.map = BEST_MAP[PICK.team]; PICK.mode = TEAM_MODE[PICK.team]; }
function setTeam(n){ PICK.team = n; PICK.mode = TEAM_MODE[n]; PICK.map = BEST_MAP[n]; ls.set('team', n); ls.set('map', PICK.map); }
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
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.cross = ls.get('cross') || 'ring'; PICK.look = ls.get('look') || 'fast'; PICK.mark = ls.get('mark') || 'tip'; PICK.ride = ls.get('ride') === 'horse' ? 'horse' : 'foot';
  PICK.team = TEAM_MODE[ls.get('team')] ? Number(ls.get('team')) : 1; PICK.mode = TEAM_MODE[PICK.team]; PICK.role = ls.get('role') === 'seek' ? 'seek' : 'hide'; PICK.map = MAPS.some(m => m.live && m.k === ls.get('map')) ? ls.get('map') : BEST_MAP[PICK.team]; if(MAP_URL) PICK.map = MAP_URL; fitMap();
  LINEUP = null; $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(MODE_LINK === 'match') startSetup(); else openCover(); ownDoor();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 4}, own: () => ownNeed(() => Link.cover(Cover, TGL.ROOM())), steps: GAME_STEPS, acts: [GAME_ID + '.throw', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: lineup => { LINEUP = (lineup || []).filter(s => s && s.name); Cover.hide(); renderSetup(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
/* 📱 lk-tg1 OWN PHONES (📡 Multiplayer chat): 2 to 4 kids in one yard, each on their own phone. The code lives in the parts Taglight_sync + Taglight_link (window.TGS, window.TGL), loaded the first time a room is used:
   📱 Own devices on the cover · the 📱 chip in 👥 Crews · a ?link=<room> QR. While such a game runs G.net = its hooks; without G.net nothing on this page changes. */
let NETX = null;   // the next startGame() is a room game
function ownNeed(go){
  const no = t => { UISound.play('error'); if(Cover) Cover.setMode('solo'); UI.toast(t); };
  if(!(window.Link && Link.cover) || typeof GameParts === 'undefined') return no('📡 Own phones need the internet');
  if(GameParts.has('Taglight_link') && GameParts.has('Taglight_sync')){ TGL.wire(); return go(); }
  UI.loading(GAME_ID, '📡 Getting the room ready…'); GameParts.need(['Taglight_sync', 'Taglight_link'], ok => { UI.loaded(); if(!ok) return no('📡 The room did not load. Check the internet, then tap 📱 Own devices again'); TGL.wire(); go(); });
}
function ownRoom(g){ openCover(); ownNeed(() => { if(g){ TGL.pick('g', g); ['map', 'lvl', 'ride'].forEach(k => TGL.pick(k, PICK[k])); } if(Cover.mode !== 'own') Cover.setMode('own'); Link.cover(Cover, TGL.ROOM()); }); }
let doorDone = false;
function ownDoor(){ if(doorDone || !window.Station) return; doorDone = true; Station.params().then(p => { const c = String(p.link || '').replace(/[^0-9]/g, '').slice(0, 4); if(c.length === 4){ openCover(); ownNeed(() => { if(Cover.mode !== 'own') Cover.setMode('own'); Link.cover(Cover, TGL.ROOM()); Link.cover.join(c); }); } }).catch(() => {}); }
/* 🎨 tg-ui2 🗺️ a top-down crayon drawing of the REAL map on its card (TaglightEngine piece list) — the kid learns the layout before playing (pitch tg-ui1p §3) */
function tgMiniMap(cv, k){ try {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, Y = window.TaglightEngine && TaglightEngine.Y;
  g.clearRect(0, 0, W, H); const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  rr(0, 0, W, H, 18); g.fillStyle = '#4F8F4A'; g.fill(); g.save(); g.clip();
  g.fillStyle = 'rgba(255,255,255,.07)'; for(let x = 0; x < W; x += 32) g.fillRect(x, 0, 16, H);
  if(k === 'pocket'){ const q = H - 14; rr((W - q) / 2, 7, q, q, 22); g.fillStyle = '#6FD0F1'; g.fill(); g.strokeStyle = '#FF7AC6'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; g.stroke(); }   /* 🏊 the pool */
  const M = Y && (window.TaglightBig && TaglightBig.has(k) ? TaglightBig.map(k) : k === 'yard' ? Y.toyYard() : k === 'lanes' ? Y.threeLanes() : k === 'pocket' ? Y.pocket() : k === 'safari' && window.TaglightSafari ? TaglightSafari.map() : null);
  if(!M){ /* 🏊 a map still in the fog: a pond sketch + a question mark */
    g.fillStyle = 'rgba(27,21,64,.35)'; g.fillRect(0, 0, W, H); g.fillStyle = '#5BC0EB'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.28, H * 0.26, 0, 0, 7); g.fill();
    g.fillStyle = '#FFF8E6'; g.font = '900 56px Fredoka,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', W / 2, H / 2 + 2); g.restore(); return; }
  const pad = 12, sc = Math.min((W - 2 * pad) / (2 * M.half + 1), (H - 2 * pad) / (2 * M.zHalf + 1)), X = x => W / 2 + x * sc, Z = z => H / 2 + z * sc;
  { M.pieces.filter(p => p.kind === 'water').forEach(p => { g.fillStyle = '#5BC0EB'; g.beginPath(); g.arc(X(p.x), Z(p.z), p.r * sc, 0, 7); g.fill(); }); }
  const col = {grass: '#2F6B3A', low: '#9C8FD6', crate: '#E0A85C', ledge: '#B48BE0', ramp: '#C9A8F0', wall: '#2A2260'};
  for(const kind of ['grass', 'ramp', 'ledge', 'low', 'crate', 'wall']) M.pieces.filter(p => p.kind === kind).forEach(p => {
    g.save(); g.translate(X(p.x), Z(p.z)); g.rotate(p.a || 0); g.fillStyle = col[kind]; const w = Math.max(2, p.w * sc), d = Math.max(2, p.d * sc);
    if(p.name === 'Outer'){ g.restore(); return; } g.fillRect(-w / 2, -d / 2, w, d); g.restore(); });
  M.pieces.filter(p => p.kind === 'pipe').forEach(p => { g.strokeStyle = '#7A7A8C'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(p.ax), Z(p.az)); g.lineTo(X(p.bx), Z(p.bz)); g.stroke(); });
  const dot = (x, y, r, c, glow) => { if(glow){ const rg = g.createRadialGradient(x, y, 0, x, y, r * 3); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r * 3, 0, 7); g.fill(); }
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#FFF8E6'; g.lineWidth = 1.5; g.stroke(); };
  M.pieces.filter(p => p.kind === 'refill').forEach(p => dot(X(p.x), Z(p.z), 3.5, '#FFD27A'));
  M.pieces.filter(p => p.kind === 'pad').forEach(p => dot(X(p.x), Z(p.z), 6, p.team === 'p' ? '#FF4FA3' : '#2EC4FF', true));   /* only crew things glow */
  M.pieces.filter(p => p.kind === 'barrel').forEach(p => { dot(X(p.x), Z(p.z), 7, '#FFFBEA', true); g.fillStyle = '#FFD27A'; g.fillRect(X(p.x) - 6, Z(p.z) - 10, 12, 3); });   /* ✨ the Glow Jar */
  g.restore(); rr(1.5, 1.5, W - 3, H - 3, 17); g.strokeStyle = '#C99560'; g.lineWidth = 3; g.setLineDash([7, 4]); g.stroke(); g.setLineDash([]);   /* 🪵 the picket fence */
} catch(e){} }
const human = () => (LINEUP && LINEUP[0] && LINEUP[0].name) || S.player || 'You';
function chips(box, list, on, pick, soonTxt){ box.innerHTML = ''; list.forEach(x => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip'; b.dataset.k = x.k; b.setAttribute('data-sound', x.live === false ? 'none' : 'pop');
  b.textContent = x.icon + ' ' + x.name + (x.live === false ? ' 🔜' : ''); b.onclick = () => { if(x.live === false){ UISound.play('error'); UI.toast(soonTxt(x)); return; } pick(x.k); }; box.appendChild(b); }); }
function renderSetup(){
  // 🎮 1. modes
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: k => { const m = MODES.find(x => x.k === k);
    if(!m || m.soon){ UISound.play('error'); UI.toast('🔜 ' + (m ? m.icon + ' ' + m.name : 'This one') + ' is coming soon — ⚔️ Tag Match is open now!'); return 'stop'; } if(k !== PICK.mode) setTeam(MODE_TEAM[k] || 1); renderSetup(); return false; }});
  // 🗺️ 2. maps
  const mb = $('map-list'); mb.innerHTML = '';
  MAPS.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map' + (m.live ? '' : ' locked'); b.dataset.k = m.k; b.setAttribute('data-sound', m.live ? 'pop' : 'none');
    b.innerHTML = '<canvas class="tg-mm" width="256" height="160" aria-hidden="true"></canvas><div class="big">' + m.icon + '</div><div class="nm">' + m.icon + ' ' + m.name + '</div><div class="sub">' + m.sub + '</div>';
    tgMiniMap(b.querySelector('canvas'), m.k);
    b.onclick = () => { if(!m.live){ UISound.play('error'); UI.toast('🔜 ' + m.name + ' comes in a later round — play 🧺 Toy Yard or 🛤️ Three Lanes now!'); return; } PICK.map = m.k; ls.set('map', m.k); if(!mapFits(PICK.team, m.k)){ PICK.team = m.k === 'pocket' ? 6 : 1; PICK.mode = TEAM_MODE[PICK.team]; ls.set('team', PICK.team); renderSetup(); return; } markPicks(); }; mb.appendChild(b); });
  // 🎚️ 3. levels
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">' + (L.live ? '🔒' : '🔜') + '</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">🎯 ' + L.goal + '</div><div class="sub">' + L.blurb + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(!L.live ? '🔜 ' + L.name + ' comes in a later round' : 'Get ⭐⭐ on the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  // 👥 4. players: team size row (1v1 · 2v2 · 3v3 · 👑 all vs all) + the line-up
  const pb = $('players-box'); pb.innerHTML = ''; const tr = document.createElement('div'); tr.className = 'opts'; tr.id = 'team-list'; tr.setAttribute('aria-label', 'Team size'); pb.appendChild(tr);
  chips(tr, TEAMS, PICK.team, k => { setTeam(k); renderSetup(); });
  if(PICK.team === 5){ const rl = document.createElement('div'); rl.className = 'opts'; rl.id = 'role-list'; rl.setAttribute('aria-label', 'Your side'); pb.appendChild(rl); chips(rl, ROLES, PICK.role, k => { PICK.role = k; ls.set('role', k); renderSetup(); }, () => ''); }
  { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip'; b.id = 'own-chip'; b.setAttribute('data-sound', 'pop'); b.textContent = '📱 With friends, each on their own phone'; b.onclick = () => ownRoom(PICK.mode); tr.after(b); }   /* 📱 lk-tg1 */
  const lu = document.createElement('div'); lu.className = 'opts'; lu.id = 'lineup'; pb.appendChild(lu);
  whoIn(PICK.team, PICK.role, LEVELS[PICK.lvl].k).map(k => k === 'c' ? ['🔵 🧒 ' + human(), 'me c'] : [DOT[k[0]] + ' 🤖 ' + (isMate(k) ? '⭐ ' : '') + botName(k), 'bot ' + k[0]])
    .forEach(([t, k]) => { const s = document.createElement('span'); s.className = 'sp-btn sp-secondary chip ' + k; s.textContent = t; lu.appendChild(s); });
  // ⚙️ 5. options: 🏃 on foot · 🐎 on a pony (tg-r2b, only in the 🌿 Safari)
  chips($('opt-list'), RIDES, rideNow(), k => { PICK.ride = k; if(k === 'horse'){ if(PICK.team === 5 || PICK.team === 6) setTeam(1); if(PICK.map !== 'safari'){ PICK.map = 'safari'; ls.set('map', 'safari'); UI.toast('🐎 Ponies need room to run, so off to the 🌿 Safari!'); } } ls.set('ride', k); renderSetup(); }, () => '');
  // 🎯 crosshair skin (tg-r0c, Aowu: "crosshair changeable + skins") — remembered per player
  chips($('cross-list'), TaglightArena.CROSSHAIRS, PICK.cross, k => { PICK.cross = k; ls.set('cross', k); if(FIELD) FIELD.crosshair(k); markPicks(); }, () => '');
  // 🖌️ tg-r1c: your own stamp — what your tips leave on the toys · remembered per player
  chips($('mark-list'), TaglightArena.MARKS, PICK.mark, k => { PICK.mark = k; ls.set('mark', k); if(FIELD) FIELD.mark(k); markPicks(); }, () => '');
  // 🎥 look speed (tg-r0d, Aowu: "camera movement very slow") — remembered per player
  chips($('look-list'), TaglightArena.LOOK_SPEEDS, PICK.look, k => { PICK.look = k; ls.set('look', k); if(FIELD){ FIELD.lookSpeed(k); ls.set('lookv', JSON.stringify(FIELD.lookV)); } markPicks(); }, () => '');
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.map));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  document.querySelectorAll('#opt-list .chip').forEach(b => gfPick(b, b.dataset.k === rideNow()));
  document.querySelectorAll('#team-list .chip').forEach(b => gfPick(b, Number(b.dataset.k) === PICK.team));
  document.querySelectorAll('#role-list .chip').forEach(b => gfPick(b, b.dataset.k === PICK.role));
  document.querySelectorAll('#cross-list .chip').forEach(b => gfPick(b, b.dataset.k === PICK.cross));
  document.querySelectorAll('#mark-list .chip').forEach(b => gfPick(b, b.dataset.k === PICK.mark));
  document.querySelectorAll('#look-list .chip').forEach(b => gfPick(b, b.dataset.k === PICK.look));
  const L = LEVELS[PICK.lvl], M = MODES.find(m => m.k === PICK.mode);
  $('btn-start').textContent = (PICK.team === 5 ? PICK.role === 'seek' ? '🔦 Light the lamp' : '🙈 Go and hide' : '✨ Light the jar') + ' · ' + M.icon + ' ' + M.name + ' · ' + MAP_NAME(PICK.map) + (rideNow() === 'horse' ? ' 🐎' : '') + ' · ' + L.emoji + ' ' + L.name;
  const nm = (L2, k) => { const x = (L2 || []).find(o => o.k === k); return x ? x.name : ''; }; $('tg-pk-x').textContent = nm(TaglightArena.CROSSHAIRS, PICK.cross); $('tg-pk-m').textContent = nm(TaglightArena.MARKS, PICK.mark); $('tg-pk-l').textContent = nm(TaglightArena.LOOK_SPEEDS, PICK.look);   /* 🎒 tg-ui2 */
}
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; }
  if(FIELD && TaglightArena.mapId && (TaglightArena.mapId !== PICK.map || TaglightArena.rideId !== rideNow())){ ls.set('map', PICK.map); ls.set('team', PICK.team);   /* 🗺️ tg-r1a2: one 3D map a page — open the page again on the new map */
    const u = WEBAPP_URL + '?page=' + GAME_ID + '&mode=match&map=' + PICK.map + sessionQuery(); if(UI.go) UI.go(u, GAME_ID, 'Opening ' + MAP_NAME(PICK.map)); else window.top.location.href = u; return; }
  startGame(PICK.lvl); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the 🧺 3D Toy Yard (TaglightArena.html) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => { if(FIELD) FIELD.fit(); }});
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(FIELD) FIELD.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); if(G.net && why !== 'net') G.net.pause(); }
/* 🛤️ tg-r1a: &map=lanes opens Three Lanes (tg-r1a2: the 🗺️ row picks it too; the link is how a map change reopens the page) */
let MAP_URL = null;
(function mapParam(){ const fin = v => { if(MAPS.some(m => m.k === v)){ MAP_URL = v; PICK.map = v; if(S.player) fitMap(); if(document.getElementById('map-list').children.length) markPicks(); } };
  try { const q = new URLSearchParams(location.search).get('map'); if(q) return fin(q); } catch(e){}
  try { if(window.google && google.script && google.script.url && google.script.url.getLocation) google.script.url.getLocation(l => fin(((l && l.parameter) || {}).map)); } catch(e){} })();
/* 🧍 tg-av1: the family body pick (3d-base1), dressed as a paper doll from the toy box */
const BODY_W = {t: '🧸 PAPER DOLLS', s: 'Which one is you?', ch: 'Look again. Change if you like.', me: 'This is me', keep: 'Keep mine', a: 'Doll A', b: 'Doll B'};
const BODY_CSS = '#b3-card{padding-top:calc(env(safe-area-inset-top) + 66px)}@media (max-height:520px){#b3-card{padding-top:calc(env(safe-area-inset-top) + 10px);padding-bottom:var(--safe-b, 18px)}}.b3-p{background:#FFF8E6;border:3px solid #6E4620;box-shadow:0 6px 0 #6E4620;background-image:radial-gradient(rgba(201,139,78,.16) 1.5px,transparent 2px);background-size:14px 14px}.b3-t{font-weight:900;letter-spacing:2px;color:#6E4620}.b3-o{background:#fff;border:3px dashed #12A8F0}.b3-o.cur{border:3px solid #FF3D9A}.b3-o b{background:#12A8F0}';
const bodyPick = (F, name, change) => F.CH.basePick ? F.CH.basePick(myAvatar(name), {name, change, words: BODY_W, css: BODY_CSS}).catch(() => {}) : Promise.resolve();
function changeBody(){ needField(F => bodyPick(F, human(), true)); }
function needField(go){
  if(FIELD && G && G.net && (TaglightArena.mapId !== PICK.map || TaglightArena.rideId !== rideNow())){ FIELD.close(); FIELD = null; }   /* 📱 lk-tg1: a room changes the yard without opening the page again */
  if(FIELD) return go(FIELD);
  UI.loading(GAME_ID);
  ((map, cb) => cb(map))(PICK.map, map => TaglightArena.mount($('tg-mount'), {player: S.player, look: myAvatar(), map, ride: rideNow()}).then(F => { UI.loaded(); if(!F){ UI.toast('📡 The 3D yard did not load — check the internet, then tap ▶ Start again', 'err'); if(G && G.net) return G.net.toRoom(true); showScreen('menu'); return; }
    FIELD = F; go(F); }));
}

/* ================= ⑥ BEATS — in 3D every action is beats on the ThreeChibi rig (TaglightArena): 🏹 throw = ready · draw back · release (contact = the tip leaves the hand) ·
   follow-through · settle · 💡 tagged = flash in the rival colour (contact) → dim grey + sad face → walk home · ✨ relight = 1 s on the blanket → glow on + 🛡️ 2 s.
   The 2D acts (cover · card · result) = AvatarActs 🎭 BLOCK taglight (throw · tagged · relight · cheer). */

/* ================= the match ================= */
let SEED = 0;
function startGame(lvl){ const NT = NETX; NETX = null;   /* 📱 lk-tg1 */
  hideResult(); if(Cover) Cover.hide();
  const L = LEVELS[lvl], my = (G && G.run || 0) + 1, name = human();
  SEED = (Date.now() % 100000) + my * 37;
  const mapNow = !NT && FIELD && TaglightArena.mapId || PICK.map;
  G = {net: NT, run: my, lvl, L, pz: {}, paused: false, over: false, t0: performance.now(), mood: null, tags: {c: 0, p: 0, q: 0, r: 0}, team: PICK.team, role: PICK.role, map: mapNow, ind: {}};
  BAR.level(L.emoji + ' ' + L.name + ' · ' + MAP_NAME(mapNow) + (WAY[PICK.team] ? ' · ' + WAY[PICK.team] : ''), L.hardcore ? 'hc' : ''); BAR.score(0); { const h = G.team === 5; BAR.count('tags', h ? G.role === 'seek' ? '🧊' : '💛' : '💡', '0', h ? G.role === 'seek' ? 'Found' : 'Freed' : 'Tags'); } standings();
  showScreen('play'); BAR.fit();
  needField(F => { if(!G || G.run !== my) return; F.fit(); F.crosshair(PICK.cross); F.mark(PICK.mark); F.lookSpeed(PICK.look); try { F.setLook(JSON.parse(ls.get('lookv') || 'null')); } catch(e){} F.onLook = v => ls.set('lookv', JSON.stringify(v));   /* 🎥 tg-r0e in-game camera box, remembered */ G.mood = startMood(); calloutSetup();
    (window.TG_AUTO ? Promise.resolve() : bodyPick(F, name)).then(() => { if(!G || G.run !== my) return;
    F.match({net: G.net, seed: SEED, level: L.k, team: G.team === 6 ? 1 : G.team, quick: G.team === 6, role: G.role, me: {name, look: myAvatar(name)}, bot: BOT, on: (type, d) => onField(type, d, my)}).then(r => { if(!G || G.run !== my || !r) return; G.over = true; G.result = r; setTimeout(() => finishGame(), 200); }); }); });
}
function onField(type, d, my){ if(!G || G.run !== my) return; try { onField0(type, d); } catch(e){ console.error('Taglight onField', e); } }
function onField0(type, d){
  if(G.net && (type === 'tag' || type === 'tick' && !(G.nt > performance.now()))){ G.nt = performance.now() + 1000; const st = FIELD.st; if(!st || !st.B) return; G.out = G.out || {}; st.K.forEach(k => { G.ind[k] = st.B[k].tags; G.out[k] = !!st.hs && st.B[k].dim; }); if(!st.hs){ Object.assign(G.tags, st.score); BAR.count('tags', '💡', String(G.tags.c), 'Tags'); BAR.score(G.tags.c * 100); } standings(); if(type === 'tick') return; if(G.mood && G.mood.lift && d.by === 'c') try { G.mood.lift(); } catch(e){} return; }   /* 📱 lk-tg1: the numbers come from the match itself (a word may get lost on the way) */
  if(type === 'tag'){ G.tags[d.by]++; if(d.who) G.ind[d.who] = (G.ind[d.who] || 0) + 1; BAR.count('tags', '💡', String(G.tags.c), 'Tags'); BAR.score(G.tags.c * 100); standings();
    if(G.mood && G.mood.lift && d.by === 'c') try { G.mood.lift(); } catch(e){} }
  /* 🙈 tg-r2a: found (you seek) · friends freed (you hide) */
  if(type === 'freeze'){ G.out = G.out || {}; G.out[d.who] = 1; if(G.role === 'seek' && d.by === 'c'){ G.found = (G.found || 0) + 1; BAR.count('tags', '🧊', String(G.found), 'Found'); BAR.score(G.found * 100); } standings(); }
  if(type === 'thaw'){ G.out = G.out || {}; G.out[d.who] = 0; if(G.role === 'hide' && d.by === 'c'){ G.freed = (G.freed || 0) + 1; BAR.count('tags', '💛', String(G.freed), 'Freed'); BAR.score(G.freed * 100); } standings(); }
  if(type === 'rush' && G.mood && G.mood.tension) try { G.mood.tension(); } catch(e){}
}
function standings(){ try { const hs = G && G.team === 5, all = G && G.net ? G.net.keys() : G ? whoIn(G.team, G.role, G.L.k) : WHO[1], list = all.length > 3 && innerWidth < 560 ? all.filter(k => hs ? k === 'c' : k[0] === 'c') : all;   /* 📱 a tall phone has room for your own side only (the jars show the others) */
  BAR.players(list.map(k => ({k, name: k === 'c' ? human() : (isMate(k) ? '⭐ ' : '') + botName(k), av: DOT[k[0]], score: hs ? k === (G.role === 'seek' ? 'c' : 'p') ? '🔦' : G.out && G.out[k] ? '🧊' : '🙈' : String((G && G.ind[k]) || 0), on: k === 'c', bot: k !== 'c' && !kidOf(k)}))); } catch(e){} }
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
  if(!G || G.over){ backToMenu(); return; } if(G.net) return G.net.leave();
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: 'Leave the match?', body: 'This match will not be saved.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ if(FIELD) FIELD.idle(); backToMenu(); } });
}
function backToMenu(){ if(G && G.net) return G.net.toRoom(); stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(FIELD) FIELD.idle(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
const TIPN = {'🥊': 'Glove', '🪠': 'Suction', '🧽': 'Foam dart', '🎨': 'Paintball', '❄️': 'Snowball', '💧': 'Water balloon', '🫧': 'Bubble', '🛢️': 'Jar splash'};   /* 🎯 tg-r1b: all 7 tips */
function finishGame(){
  if(!G || G.done) return; G.done = true; try { finishGame0(); } catch(e){ console.error('Taglight finish', e); try { UI.toast('🏁 Match over — ' + G.result.tags.c + ' – ' + G.result.tags.p); } catch(x){} backToMenu(); } }
/* 🎨 tg-ui1 🏁 the story ending (Tiny in the Toy Yard): the jar pops in the winner's colour, fireflies fly out, then the stars — 🦉 Glowl (bright) + 🌙 Dimmer (stars) both get what they want */
function jarScene(how, by, gl, dm){ const w = how === 'win' ? '#2EC4FF' : how === 'draw' ? '#B98CFF' : ({q: '#FF9A2E', r: '#7CDB3A'})[by] || '#FF4FA3'; let ff = '', sx = '';
  for(let i = 0; i < 14; i++){ const a = -Math.PI * (0.1 + 0.8 * i / 13), r = 60 + (i % 3) * 22; ff += '<i class="ff" style="--dx:' + Math.round(Math.cos(a) * r * 1.7) + 'px;--dy:' + Math.round(Math.sin(a) * r * 0.9) + 'px;animation-delay:' + (0.5 + i * 0.04).toFixed(2) + 's"></i>'; }
  for(let i = 0; i < 16; i++) sx += '<i class="sx" style="left:' + ((i * 37) % 96 + 2) + '%;top:' + ((i * 23) % 50 + 18) + '%;animation-delay:' + (1.4 + (i % 5) * 0.15).toFixed(2) + 's">✦</i>';
  const g = gl || {win: 'So bright! Nobody trips 💡', draw: 'Both colours glow!', lose: 'Next jar is yours!'}[how], d = dm || (how === 'win' ? 'Now the stars come out ✨' : 'Lights out… stars on! ✨');
  return '<div class="tg-scene" style="--w:' + w + '" aria-hidden="true">' + sx + '<div class="fe"></div><div class="gr"></div><div class="jar"></div>' + ff + '<div class="ln">Light the jar, then see the stars.</div>' +
    '<div class="who l"><b>🦉</b><span>Glowl: ' + g + '</span></div><div class="who r"><b>🌙</b><span>Dimmer: ' + d + '</span></div></div>'; }
/* 🙈 tg-r2a the Hide & Seek card: who is still free, who thawed whom */
function finishHide(thisGame, L, r, hasNext, nextL){ const seek = r.hide === 'seek', n = r.first;
  const card = '<table class="sc-card"><tr><th></th><th>' + (seek ? '' : '💛 Freed') + '</th><th>At the end</th></tr>' + r.crew.map(x => '<tr class="' + x.k[0] + '"><td>' + rowName(x.k) + '</td><td>' + (x.seeker ? '🔦' : seek ? '' : x.saves) + '</td><td>' + (x.seeker ? x.tags + ' found' : x.frozen ? '🧊 frozen' : '🙈 free') + '</td></tr>').join('') + '</table>';
  setTimeout(() => { if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: r.win, icon: r.win ? '🏆' : seek ? '🙈' : '🧊',
      title: seek ? r.win ? 'You found everyone!' : 'Some hid too well this time' : r.win ? r.dimmed.c ? 'Your team stayed hidden!' : 'Nobody found you!' : 'The lamp found everyone',
      sub: seek ? r.frozen + ' of ' + n + ' found' + (r.win ? ' · ' + r.left + ' s left' : '') : r.free + ' of ' + n + ' still free', stars: r.stars, steps: GAME_STEPS, misses: 0, first: thisGame.firstClear, score: r.score,
      stats: seek ? [['🧊', r.frozen + ' found'], ['⏱️', r.secs + ' s'], ['🎯', r.best ? r.best + ' best' : 'no tags']] : [['💛', r.saves + ' freed'], ['🧊', r.dimmed.c + '× frozen'], ['⏱️', r.secs + ' s']],
      save: thisGame.note, buddy: {name: S.player, av: myAvatar()}, levels: () => backToMenu(), levelsText: G.net ? G.net.roomText() : undefined, again: G.net ? G.net.again() : () => startGame(thisGame.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(nextL)){ PICK.lvl = nextL; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null, nextText: 'Next level ▶', againText: G.net ? G.net.againText() : seek ? '🔦 Seek again' : '🙈 Hide again'});
    const rc = $('result-card'); if(!rc) return; (rc.querySelector('h2,h3') || rc.firstChild).insertAdjacentHTML('afterend', card); rc.classList.add('tg-story');
    rc.insertAdjacentHTML('afterbegin', jarScene(r.win ? 'win' : 'lose', r.winner, seek ? r.win ? 'My lamp found them all!' : 'My lamp needs a rest…' : r.win ? 'Where did they all go?' : 'Peekaboo!', seek ? r.win ? 'Everyone out, stars on ✨' : 'The dark hid them well ✨' : r.win ? 'The dark kept you safe ✨' : 'Try a darker corner ✨')); }, 200); }
function finishGame0(){ const thisGame = G, L = G.L, r = G.result;
  const secs = Math.max(1, Math.round((performance.now() - G.t0) / 1000));
  try { stopMood(); } catch(e){} try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  const st = r.stars, pts = r.score, vs = !!G.net && G.net.friendly(), cleared = st >= 2 && !vs && (!G.net || canPlay(G.lvl)), win = r.win; thisGame.note = vs ? '🤝 A friendly game: nothing is saved' : 'Saving your score…';   /* 📱 lk-tg1: kids against kids is only for fun · a level that is still locked for a friend stays locked */
  thisGame.firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl;
  if(!vs) saveWin(human(), G.lvl, {timeSec: r.secs || secs, stars: st, score: pts, theme: MAP_NAME(G.map) + (WAY[r.team] ? ' · ' + WAY[r.team] : '') + ' · ' + r.tags.c + '–' + r.tags.p, cleared, stats: r.feats});
  const nextL = G.lvl + 1, hasNext = !G.net && cleared && LEVELS[nextL] && LEVELS[nextL].live;
  if(r.hide) return finishHide(thisGame, L, r, hasNext, nextL);
  const crew = isCrew(r.team), title = win ? (crew ? 'Your crew lit it up — you win!' : r.ffa ? 'Brightest in the yard — you win!' : 'The jar is full — you win!') : r.winner === 'd' ? (r.ffa ? 'A draw — two jars glow the same!' : 'A draw — the yard glows both colours!') : crew ? 'The pink crew wins this one' : botName(r.winner) + ' wins this one';
  const card = '<table class="sc-card"><tr><th></th><th>💡 Tags</th><th>😵 Dimmed</th></tr>' + r.crew.slice().sort((x, y) => (r.ffa ? y.tags - x.tags : 0) || (x.k < y.k ? -1 : 1))
    .map(x => '<tr class="' + x.k[0] + '"><td>' + rowName(x.k) + '</td><td>' + x.tags + '</td><td>' + x.dimmed + '</td></tr>').join('') + (crew ? '<tr><td>👥 Crews</td><td colspan="2" style="white-space:nowrap">🔵 ' + r.tags.c + ' – ' + r.tags.p + ' 🩷</td></tr>' : '') + '</table>' + (r.photo ? '<figure class="tg-photo"><img src="' + r.photo + '" alt="The yard from above with every mark"><figcaption>🖌️ ' + r.marks + ' marks left in the yard</figcaption></figure>' : '');
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win, icon: win ? '🏆' : r.winner === 'd' ? '🤝' : '🌙',
      title, sub: (r.rounds ? 'Rounds ' : '') + r.tags.c + ' – ' + r.tags.p + ' · ' + Math.floor(r.secs / 60) + ':' + String(r.secs % 60).padStart(2, '0') + (r.best ? ' · best tip ' + r.best + ' ' + TIPN[r.best] : ''), stars: st,
      steps: GAME_STEPS, misses: 0, first: thisGame.firstClear, score: pts,
      stats: [['💡', (crew ? r.mine + ' of ' + r.tags.c : r.tags.c) + ' tags'], ['😵', r.dimmed.c + ' dimmed'], ['🎯', r.best ? r.best + ' best' : 'no tags'], ['⏱️', r.secs + ' s']].concat(r.byTip['🛢️'] ? [['💥', r.byTip['🛢️'] + ' splash']] : []),
      save: thisGame.note, buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), levelsText: G.net ? G.net.roomText() : undefined, again: G.net ? G.net.again() : () => startGame(G.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(nextL)){ PICK.lvl = nextL; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: 'Next level ▶', againText: G.net ? G.net.againText() : '⚔️ Play again'});
    const rc = $('result-card'); if(rc && !rc.querySelector('.sc-card')){ const h = rc.querySelector('h2,h3'); (h || rc.firstChild).insertAdjacentHTML('afterend', card); }
    if(rc && !rc.querySelector('.tg-scene')){ rc.classList.add('tg-story'); rc.insertAdjacentHTML('afterbegin', jarScene(win ? 'win' : r.winner === 'd' ? 'draw' : 'lose', r.winner)); }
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
