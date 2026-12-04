
/* ================= ① CONFIG ================= */
const GAME_ID = 'flingdom';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Flingdom';
const GAME_ICON = '🎯';
const GAME_VERSION = '0.3';           // fl-c2: 🗡️ javelin live · fl-j2: 🗡️ javelin skins
const GAME_GOAL = 'Fling it far, land it true!';
const GAME_STEPS = ['explore', 'understand', 'adapt', 'improvise'];
const MOOD_FAMILY = 'sport';          // 🎵 stadium mood until the 🎵 lane gives Flingdom its own recipe
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Flingdom ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Throw the javelin as far as you can — best throw counts!',
  '📐 Drag UP / DOWN for the angle, LEFT / RIGHT to aim → ✋ GO! → tap tap tap to run → 💪 stop the power needle → 🎯 let go on the gold.',
  'A javelin is a little wing: about 35° flies furthest. Stay inside the white lines and behind the arc!'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: '', jav: {}};   // jav = {Name: [ways…]} (fl-j2, Collection line javskin)
const ENG = window.FlingdomEngine;   // ③ ENGINE = FlingdomEngine.html (pure rules, node-tested: Test Harness/flingdom/flingdom.js)
let G = null, lockHandle = null, FIELD = null, LINEUP = null;
['t-icon'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_ICON; }); ['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + THROWS + MODES ================= */
// 6 levels (🌱 guided: the aim snaps to the best angle, no wind, no fouls · 💀 no help, 1 foul is a foul, ×3)
const LEVELS = ENG.LEVELS.map((k, i) => ({k, name: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'][i], emoji: ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'][i], goal: ENG.GOAL[k],
  guided: k === 'basic', hardcore: k === 'hardcore', mult: k === 'hardcore' ? 3 : 1,
  blurb: {basic: 'No wind · the arc shows the way', beginner: 'Light wind · fouls shown, not counted', intermediate: 'Wind + half an arc · real fouls',
    hard: 'Gusts · just the angle', extreme: 'Turning wind · no arc', hardcore: 'No help at all · points ×3'}[k]}));
// 🗺️ throws a round → points × size (core plan §12) · the size goes in the board Theme ("🗡️ Javelin · 5 throws")
const MAP_SIZES = ENG.SIZES.map(z => ({k: String(z.n), n: z.n, mult: z.mult, icon: {3: '🗡️', 5: '🗡️🗡️', 6: '🏅'}[z.n], name: z.n + ' throws', sub: 'best counts · ×' + z.mult}));
function levelFor(i, sizeKey){ const L = Object.assign({}, LEVELS[i]), M = MAP_SIZES.find(m => m.k === sizeKey) || MAP_SIZES[0]; L.size = M.n; L.sizeMult = M.mult; L.theme = ENG.theme(M.n); return L; }
// 🗂️ modes in groups (core plan §11) — pick 24: the coming events are 🔜 cards
const MODE_GROUPS = [{k: 'field', icon: '🏅', en: 'Flingfield', th: 'ลานขว้าง', c: '#3FA34D'}, {k: 'bow', icon: '🏹', en: 'Flingbow', th: 'ลานธนู', c: '#7B5FE0'}];
const MODES = ENG.MODES.map(m => Object.assign({}, m, {soon: !m.live}));
window.MODE_TYPE = {javelin: 'A track-and-field game'};
const PART_OF = mode => null;   // 🌱 born split: the next zones (Flingbow …) are born as parts
const HANDS = [{k: 'right', icon: '✋', name: 'Right hand'}, {k: 'left', icon: '🤚', name: 'Left hand'}];

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'javelin', size: '3', lvl: 0, bots: 0, hand: 'right'};
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
  if(FIELD) FIELD.sleep(name !== 'play');
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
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
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : '';
  PICK.size = MAP_SIZES.some(m => m.k === ls.get('size')) ? ls.get('size') : '3';
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.bots = Math.max(0, Math.min(3, Number(ls.get('bots')) || 0)); PICK.hand = ls.get('hand') === 'left' ? 'left' : 'right';
  LINEUP = null; $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(MODE_LINK === 'javelin') startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
// 🎬 the cover (GameFrame): who's here (1–4 on this device) + champions + how to play; ▶ Play opens the setup page
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 4}, steps: GAME_STEPS, acts: [GAME_ID + '.throw', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: lineup => { LINEUP = (lineup || []).filter(s => s && s.name); Cover.hide(); renderSetup(); showScreen('menu'); } }); Cover.who = S.player; }
  Cover.show();
}
const humans = () => { const l = (LINEUP && LINEUP.length ? LINEUP.map(s => s.name) : [S.player]).filter(Boolean); return l.length ? l.slice(0, 4) : [S.player || 'You']; };
function renderSetup(){
  // 🎮 1. modes
  UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: k => { const m = MODES.find(x => x.k === k);
    if(!m || m.soon){ UISound.play('error'); UI.toast('🔜 ' + (m ? m.icon + ' ' + m.name : 'This one') + ' is coming soon — 🗡️ Javelin is open now!'); return 'stop'; } PICK.mode = k; renderSetup(); return false; }});
  // 🗺️ 2. throws
  const mb = $('map-list'); mb.innerHTML = '';
  MAP_SIZES.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map'; b.dataset.k = m.k; b.setAttribute('data-sound', 'pop');
    b.innerHTML = '<div class="big">' + m.icon + '</div><div class="nm">' + m.name + '</div><div class="sub">' + m.sub + '</div>';
    b.onclick = () => { PICK.size = m.k; ls.set('size', m.k); markPicks(); }; mb.appendChild(b); });
  // 🎚️ 3. levels
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">🎯 Goal ' + L.goal + ' m</div><div class="sub">' + (L.hardcore && !open ? 'Beat Extreme to open 💀' : L.blurb) + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open 💀 Hardcore!' : 'Reach the goal on the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  // 👥 4. players: who is here comes from the cover lineup · 🤖 bots fill seats only when asked (pick 25)
  const pb = $('players-box'); pb.innerHTML = ''; const hs = humans(), room = 4 - hs.length;
  // 🗡️ fl-j2: one chip per human = name + their javelin → tap = the javelin sheet
  hs.forEach(n => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip jv-chip'; b.dataset.who = n; b.setAttribute('data-sound', 'pop');
    b.innerHTML = '<span>🧒 ' + UI.esc(n) + '</span><canvas width="128" height="44"></canvas><span>🗡️</span>'; b.title = 'Pick ' + n + "'s javelin"; b.onclick = () => javSheet(n); pb.appendChild(b); paintChip(b, n); });
  if(PICK.bots > room) PICK.bots = Math.max(0, room);
  for(let n = 0; n <= Math.min(3, room); n++){ const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip bot-pick'; b.dataset.k = n; b.setAttribute('data-sound', 'pop');
    b.textContent = n ? '➕ ' + ENG.BOTS.slice(0, n).map(x => x.em).join('') + ' ' + n + ' bot' + (n > 1 ? 's' : '') : '🚫 No bots';
    b.onclick = () => { PICK.bots = n; ls.set('bots', n); markPicks(); }; pb.appendChild(b); }
  // ⚙️ 5. options: ✋ throwing hand (right by default, Aowu 16:00)
  const ob = $('opt-list'); ob.innerHTML = '';
  HANDS.forEach(h => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip hand-pick'; b.dataset.k = h.k; b.setAttribute('data-sound', 'pop'); b.textContent = h.icon + ' ' + h.name;
    b.onclick = () => { PICK.hand = h.k; ls.set('hand', h.k); markPicks(); }; ob.appendChild(b); });
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.size));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  document.querySelectorAll('#players-box .bot-pick').forEach(b => gfPick(b, Number(b.dataset.k) === PICK.bots));
  document.querySelectorAll('#opt-list .hand-pick').forEach(b => gfPick(b, b.dataset.k === PICK.hand));
  const L = levelFor(PICK.lvl, PICK.size), M = MODES.find(m => m.k === PICK.mode);
  $('btn-start').textContent = '▶ Start · ' + M.icon + ' ' + M.name + ' · ' + L.size + ' throws · ' + L.emoji + ' ' + L.name;
}
/* ---------- 🗡️ fl-j2 javelins: owned = Classic + Mix + the Collection ways · the pick lives on this device (JavSkins.load / save) ---------- */
const JV = window.JavSkins;
const javOwned = name => JV ? JV.owned(S.jav[name]) : ['classic'];
function javPick(name){ if(!JV) return {id: 'classic', mix: null}; const p = JV.load(name); if(javOwned(name).indexOf(p.id) < 0) p.id = 'classic'; return p; }
function paintChip(b, n){ if(!JV) return; const c = b.querySelector('canvas'), g = c.getContext('2d'), pk = javPick(n); g.clearRect(0, 0, c.width, c.height);
  JV.draw(g, pk.id, c.width * 0.5, c.height * 0.5, c.width * 0.98, 0, {mix: pk.mix, trail: false, fat: 1.8}); }
let JSHEET = null;
function javSheet(name){ if(!JV || JSHEET) return; const own = javOwned(name); let pk = javPick(name), tab = pk.id === 'mix' ? 'mix' : 'themed', raf = 0;
  const el = document.createElement('div'); el.className = 'jv-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="jv-card"><h3>🗡️ ' + UI.esc(name) + "'s javelin</h3>" + '<canvas class="jv-big" width="720" height="136"></canvas><div class="jv-name"></div>' +
    '<div class="jv-tabs"><button class="sp-btn sp-secondary chip" data-tab="themed" data-sound="pop">⭐ Themed</button><button class="sp-btn sp-secondary chip" data-tab="mix" data-sound="pop">🖌️ Mix my own</button></div>' +
    '<div class="jv-grid"></div><div class="jv-mix hidden"></div><button class="sp-btn sp-primary jv-done" data-sound="pop">✅ Done</button></div>';
  document.body.appendChild(el); JSHEET = el; const $s = q => el.querySelector(q), big = $s('.jv-big'), bg = big.getContext('2d');
  const ids = ['classic'].concat(JV.WAYS);
  $s('.jv-grid').innerHTML = ids.map(id => { const sk = JV.BY[id], has = own.indexOf(id) >= 0;
    return '<button class="jv-it' + (has ? '' : ' lock') + '" data-id="' + id + '" data-sound="' + (has ? 'pop' : 'none') + '" title="' + UI.esc(has ? sk.name : sk.unlock.text) + '"><canvas width="140" height="60"></canvas><b>' + sk.em + ' ' + UI.esc(sk.name) + '</b>' + (has ? '' : '<span class="lk">🔒</span>') + '</button>'; }).join('');
  el.querySelectorAll('.jv-it canvas').forEach(c => { const id = c.parentNode.dataset.id; JV.draw(c.getContext('2d'), id, c.width * 0.52, c.height * 0.55, c.width * 0.98, -0.32, {trail: false, fat: 1.6}); });
  const ROWS = [['shaft', 's', 'Shaft'], ['tip', 't', 'Tip'], ['grip', 'g', 'Grip']];
  const mixUi = () => { const m = JV.normMix(pk.mix); $s('.jv-mix').innerHTML = ROWS.map(([row, k, lab]) => '<label>' + lab + '</label><div class="jv-dots">' + JV.MIX[row].map((c, i) =>
    '<button class="jv-dot' + (m[k] === i ? ' on' : '') + '" data-k="' + k + '" data-i="' + i + '" title="' + c[1] + '" aria-label="' + lab + ' ' + c[1] + '" style="background:' + c[0] + '" data-sound="pop"></button>').join('') + '</div>').join(''); };
  const show = () => { el.querySelectorAll('.jv-tabs .chip').forEach(b => { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-pressed', b.dataset.tab === tab); }); $s('.jv-grid').classList.toggle('hidden', tab !== 'themed'); $s('.jv-mix').classList.toggle('hidden', tab !== 'mix');
    el.querySelectorAll('.jv-it').forEach(b => b.classList.toggle('on', b.dataset.id === pk.id)); if(tab === 'mix') mixUi();
    const sk = JV.BY[pk.id]; $s('.jv-name').innerHTML = sk.em + ' ' + UI.esc(sk.name) + '<small>' + (pk.id === 'classic' || pk.id === 'mix' ? 'Every javelin flies the same — your throw makes the difference!' : '✨ with its own trail') + '</small>'; };
  const set = p => { pk = p; JV.save(name, pk); show(); paintAllChips(); };
  el.addEventListener('click', e => { const t = e.target;
    if(t === el || t.closest('.jv-done')){ close(); return; }
    const tb = t.closest('.jv-tabs .chip'); if(tb){ tab = tb.dataset.tab; if(tab === 'mix') set({id: 'mix', mix: pk.mix}); else show(); return; }
    const it = t.closest('.jv-it'); if(it){ const id = it.dataset.id; if(own.indexOf(id) < 0){ UISound.play('error'); UI.toast('🔒 ' + JV.BY[id].name + ': ' + JV.lockText(id)); return; } set({id, mix: pk.mix}); return; }
    const d = t.closest('.jv-dot'); if(d){ const m = JV.normMix(pk.mix); m[d.dataset.k] = +d.dataset.i; set({id: 'mix', mix: m}); } });
  const onKey = e => { if(e.key === 'Escape') close(); }; document.addEventListener('keydown', onKey);
  function close(){ cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); el.remove(); JSHEET = null; paintAllChips(); }
  const tick = now => { const w = big.width, h = big.height; bg.clearRect(0, 0, w, h); JV.draw(bg, pk.id, w * 0.56, h * 0.52 + Math.sin(now / 500) * 3, Math.min(w * 0.8, h * 5), -0.06, {mix: pk.mix, t: now / 1000, fat: 1.5}); raf = requestAnimationFrame(tick); };
  show(); raf = requestAnimationFrame(tick); }
function paintAllChips(){ document.querySelectorAll('#players-box .jv-chip').forEach(b => paintChip(b, b.dataset.who)); }
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } startGame(PICK.lvl); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the 🏟️ 3D field (FlingdomField.html) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => { if(FIELD) FIELD.fit(); }});
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(FIELD) FIELD.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
function needField(go){
  if(FIELD) return go(FIELD);
  UI.loading(GAME_ID);
  FlingdomField.mount($('fl-mount'), {player: S.player, look: myAvatar(), strip: false}).then(F => { UI.loaded(); if(!F){ UI.toast('📡 The 3D stadium did not load — check the internet, then tap ▶ Start again', 'err'); showScreen('menu'); return; }
    FIELD = F; go(F); });
}

/* ================= ⑥ BEATS — the javelin turn is 5 beats on the 3D rig (FlingdomField POSE / DELIV): ready (aim) · anticipation (withdraw + crossovers) ·
   contact (the javelin leaves the hand = the score moment) · follow-through (whip + recovery) · settle (cheer / sad). The 2D acts (cover / cards) = AvatarActs 🎭 BLOCK flingdom. */

/* ================= the meet ================= */
function startGame(lvl){
  hideResult(); if(Cover) Cover.hide();
  const L = levelFor(lvl, PICK.size), hs = humans(), my = (G && G.run || 0) + 1;
  const kidJav = hs.map(n => javPick(n)), avoid = kidJav.map(p => p.id), botJav = [];   // 🤖 random themed javelins, never a human's, never two the same
  const players = hs.map((n, i) => ({name: n, em: i ? '🧒' : '🧒', bot: false, look: myAvatar(n), hand: i === 0 ? PICK.hand : 'right', jav: kidJav[i],
    record: bestMetres(n, lvl)})).concat(ENG.BOTS.slice(0, PICK.bots).map((b, i) => { const id = JV ? JV.bot(11 + i * 101 + my * 7 + lvl * 3, avoid.concat(botJav)) : 'classic'; botJav.push(id);
      return {name: b.name, em: b.em, bot: true, look: b.look, seed: 11 + i * 101, jav: {id}}; }));
  G = {run: my, lvl, L, mode: PICK.mode, players, pz: {}, paused: false, over: false, t0: performance.now(), mood: null};
  BAR.level(L.emoji + ' ' + L.name + ' · 🎯 ' + L.goal + ' m', L.hardcore ? 'hc' : ''); BAR.score(0); BAR.count('throw', '🗡️', '1/' + L.size, 'Throw'); standings();
  showScreen('play'); BAR.fit();
  needField(F => { if(!G || G.run !== my) return; F.fit(); G.mood = startMood(); calloutSetup();
    UI.banner && UI.banner(L.guided ? '👆 Drag to aim — the green line shows the best angle!' : '🗡️ Beat ' + L.goal + ' m!', {icon: GAME_ICON});
    F.meet({players, size: L.size, level: L.k, on: (type, d) => onField(type, d, my)}).then(ps => { if(!G || G.run !== my || !ps) return; G.over = true; G.result = ps; setTimeout(() => finishGame(), 400); }); });
}
function onField(type, d, my){ if(!G || G.run !== my) return;
  if(type === 'turn'){ G.now = d.p; BAR.count('throw', '🗡️', (d.n + 1) + '/' + G.L.size, 'Throw'); standings(); }
  if(type === 'land'){ standings(); const mine = G.players.length && FIELD.players.find(p => !p.bot && p.name === S.player); if(mine) BAR.score(ENG.score(ENG.bestOf(mine), G.L.sizeMult, G.L.k));
    if(!d.p.bot){ if(d.t.shownFoul) say(d.t.foul ? '🚩 Foul!' : 'Almost! Keep behind the arc', 'good'); else if(d.t.m >= G.L.goal) say('🎯 Goal reached!', 'big'); else if(d.t.gs.every(g => g === 'P')) say('⭐ Perfect form!', 'big'); }
    if(G.mood && G.mood.tension){ const b = mine ? ENG.bestOf(mine) : 0; G.mood.tension(Math.min(1, b / G.L.goal)); } }
  if(type === 'record' && G.mood && G.mood.lift) G.mood.lift();
}
function standings(){ const ps = FIELD && FIELD.players.length ? FIELD.players : (G ? G.players.map(p => Object.assign({throws: []}, p)) : []), lead = ENG.rank(ps)[0];
  try { BAR.players(ps.map((p, i) => ({k: 'p' + i, name: p.name + (ps.length > 1 && p === lead && ENG.bestOf(p) > 0 ? ' 👑' : ''), av: p.em, score: ENG.bestOf(p) ? ENG.bestOf(p).toFixed(1) + ' m' : '–', on: G && G.now && G.now.name === p.name, bot: !!p.bot}))); } catch(e){} }
function say(text, rank){ try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); }catch(e){} }
// 🎵 mood: tension = how close your best is to the goal; lift on a record; stop on the result card / leaving
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
// 💬 words during play go through UI.callout, beside the thrower (never over the athlete)
function calloutSetup(){ try{ if(!(UI.callout && UI.callout.setup)) return; const box = () => $('stage').getBoundingClientRect();
  UI.callout.setup({keep: () => { const r = box(); return [{l: r.left + r.width * 0.3, t: r.top + r.height * 0.25, r: r.left + r.width * 0.7, b: r.top + r.height * 0.85}]; },
    inside: (x, y) => { const r = box(); return x > r.left && x < r.right && y > r.top && y < r.bottom; },
    at: () => { const r = box(); return {x: r.left + r.width * 0.5, y: r.top + r.height * 0.2}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE — the shared 🏁 card, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: 'Leave the meet?', body: 'Your best throw so far will be saved.', okText: 'Leave', cancelText: 'Keep throwing'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ finishGame(true); backToMenu(); } });
}
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(FIELD) FIELD.idle(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(quiet){
  if(!G || G.done) return; G.done = true; const thisGame = G, L = G.L, ps = (G.result || (FIELD ? FIELD.players : [])) || [];
  const meP = ps.find(p => !p.bot && p.name === S.player) || ps.find(p => !p.bot), secs = Math.max(1, Math.round((performance.now() - G.t0) / 1000));
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  if(!meP){ if(!quiet) backToMenu(); return; }
  // 💾 every human on this device saves their own meet
  const rank0 = ENG.rank(ps)[0];
  ps.filter(p => !p.bot && p.throws.length).forEach(p => { const best = ENG.bestOf(p), bt = p.throws.filter(t => !t.foul).sort((a, b) => b.m - a.m)[0], form = bt ? bt.form : 0, st = ENG.stars(best, form, L.k), cleared = st >= 2;
    const fe = Object.assign(ENG.feats(p), {stars3: st === 3 ? 1 : 0, win4: ps.length >= 4 && p === rank0 && best > 0 ? 1 : 0});   // 🗡️ fl-j2 javelin unlock feats
    if(p === meP){ thisGame.my = {best, form, st, cleared, bt}; thisGame.firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl; }
    saveWin(p.name, G.lvl, {timeSec: secs, stars: st, score: ENG.score(best, L.sizeMult, L.k), theme: L.theme, cleared, stats: fe}); });
  if(quiet || !thisGame.my) return;
  const R = thisGame.my, order = ENG.rank(ps), hasNext = R.cleared && G.lvl < LEVELS.length - 1, perfects = ENG.feats(meP).perfects, fouls = meP.throws.filter(t => t.shownFoul).length;
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: R.cleared, icon: R.cleared ? '🏆' : '🗡️',
      title: R.cleared ? (R.st === 3 ? 'Gold-medal form!' : 'Goal reached!') : R.best > 0 ? 'Good throwing!' : 'Every throw was a foul',
      sub: (R.best ? 'Best ' + R.best.toFixed(2) + ' m' : 'No mark yet') + ' · goal ' + L.goal + ' m' + (ps.length > 1 ? ' · ' + ['🥇', '🥈', '🥉', '4️⃣'][order.indexOf(meP)] + ' in the meet' : ''), stars: R.st,
      steps: GAME_STEPS, misses: fouls, first: thisGame.firstClear,
      score: ENG.score(R.best, L.sizeMult, L.k),
      stats: [['📏', R.best ? R.best.toFixed(2) + ' m' : '–'], ['💪', 'form ' + R.form + '/20'], ['⭐', perfects + ' perfect'], ['🗡️', meP.throws.length + ' throws']]
        .concat(ps.length > 1 ? [['🏅', order.map((p, i) => ['🥇', '🥈', '🥉', '4️⃣'][i] + ' ' + p.name + ' ' + (ENG.bestOf(p) ? ENG.bestOf(p).toFixed(1) : '–')).join(' · ')]] : []),
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl),
      next: hasNext ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: G.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next level ▶'});
  }, 200);
}

const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
const BESTK = (name, lvl) => 'sp_' + GAME_ID + '_jav:' + name + ':' + lvl;
function bestMetres(name, lvl){ try{ return Number(localStorage.getItem(BESTK(name, lvl))) || 0; }catch(e){ return 0; } }
function saveWin(name, lvlIdx, extra, tries){
  tries = tries || 0; const mine = name === S.player;
  try{ const b = extra.stats && extra.stats.javBest; if(b > bestMetres(name, lvlIdx)) localStorage.setItem(BESTK(name, lvlIdx), String(b)); }catch(e){}
  const p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: [], best: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best; S.progress[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending();
      javCheck(name);
      if(!mine) return; const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = saveText(res); }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(name, lvlIdx, extra, tries + 1), 1200); return; }
      writePending(readPending().concat([{name, lvl: lvlIdx, extra}]));
      if(!mine) return; const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = '⚠️ Could not save yet — it will be sent again next time.'; }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).saveLevelResult(GAME_ID, name, lvlIdx, extra);
}
// 🗡️ fl-j2: after a save, ask which javelins this player owns now → "New javelin!" (on the result card for me, a toast for the others on this device)
function javCheck(name){ if(!JV || !(google.script.run.getMyItems)) return; const before = javOwned(name);
  google.script.run.withSuccessHandler(it => { if(!it || !it.ways) return; S.jav[name] = (it.ways.javskin || []).map(Boolean); const now = javOwned(name), fresh = now.filter(id => before.indexOf(id) < 0);
    if(!fresh.length) return; const txt = fresh.map(id => JV.BY[id].em + ' ' + JV.BY[id].name).join(' · '), note = $('save-note');
    UISound.play('unlock'); UI.toast('🗡️ ' + (name === S.player ? 'New javelin: ' : name + ' got a new javelin: ') + txt);
    if(note && name === S.player) note.insertAdjacentHTML('beforeend', '<br>🗡️ New javelin: <b>' + UI.esc(txt) + '</b> — pick it on the setup page!'); paintAllChips(); }).withFailureHandler(() => {}).getMyItems(name); }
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
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.jav = d.javSkins || {};
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: pauseGame});
      flushPending();
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
