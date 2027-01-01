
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
const S = {players: [], progress: {}, progBow: {}, progSiege: {}, settings: {}, avatars: {}, player: '', age: '', jav: {}, bows: {}};   // bows = {Name: [ways…]} (fl-c4a, Collection line bowrack)
   // progBow = 🏹 the Flingbow board (fl-c3b)   // jav = {Name: [ways…]} (fl-j2, Collection line javskin)
const ENG = window.FlingdomEngine;   // ③ ENGINE = FlingdomEngine.html (pure rules, node-tested: Test Harness/flingdom/flingdom.js)
let G = null, lockHandle = null, FIELD = null, LINEUP = null;
['t-icon'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_ICON; }); ['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + THROWS + MODES ================= */
// 6 levels (🌱 guided: the aim snaps to the best angle, no wind, no fouls · 💀 no help, 1 foul is a foul, ×3)
const LEVELS = ENG.LEVELS.map((k, i) => ({k, name: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'][i], emoji: ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'][i], goal: ENG.GOAL[k],   // goal = 🗡️ m · goalFor(mode) per event (fl-c3a)
  guided: k === 'basic', hardcore: k === 'hardcore', mult: k === 'hardcore' ? 3 : 1,
  blurb: {basic: 'No wind · the arc shows the way', beginner: 'Light wind · fouls shown, not counted', intermediate: 'Wind + half an arc · real fouls',
    hard: 'Gusts · just the angle', extreme: 'Turning wind · no arc', hardcore: 'No help at all · points ×3'}[k]}));
// 🗺️ throws a round → points × size (core plan §12) · the size goes in the board Theme ("🗡️ Javelin · 5 throws")
// fl-c3a: ⚫ 🔨 🥏 = the same 3 · 5 · 6 throws · 🏅 Fling Four = 1 · 2 · 3 throws EACH event (core §12)
const FOUR = mode => mode === 'four', BOWM = mode => mode === 'target' || mode === 'homing' || mode === 'kyudo' || mode === 'mounted' || mode === 'siegelab' || mode === 'holdwall' || mode === 'takewall', WALLM = mode => mode === 'holdwall', TAKEM = mode => mode === 'takewall', TEAMM = mode => WALLM(mode) || TAKEM(mode), TKR = window.FlingdomTake && FlingdomTake.R, WR = window.FlingdomWall && FlingdomWall.R, SIEGEM = mode => mode === 'siegelab', HOMEM = mode => mode === 'homing', KYUM = mode => mode === 'kyudo', RIDEM = mode => mode === 'mounted', EVM = mode => ENG.ev(FOUR(mode) || BOWM(mode) ? 'javelin' : mode);   // 🏹 fl-c3b: target = Flingbow (its own board 'flingbow') · 🧭 fl-c4a homing = the same board
// 🏹 fl-c4a: the Flingbow scorer for a mode (🎯 arrows · 🧭 flights) — same shape, so the meet / result / save code is shared
const BX = mode => TAKEM(mode) ? {total: TKR.total, avg: TKR.avg, rank: TKR.rank, form: TKR.form, stars: (best, form, n, lv, p) => TKR.starsP(p), score: TKR.score, feats: TKR.feats, n: TKR.n, extra: TKR.extra}   // ⚔️ fl-s4a: best = flags · form = castles taken
  : WALLM(mode) ? {total: WR.total, avg: WR.avg, rank: WR.rank, form: WR.form, stars: (best, form, n, lv, p) => WR.starsP(p), score: WR.score, feats: WR.feats, n: WR.n, extra: WR.extra}   // 🛡️ fl-s3a: best = waves held · form = nobody reached the wall · extra = hearts left
  : SIEGEM(mode) ? {total: ENG.siegeTotal, avg: ENG.siegeAvg, rank: ENG.siegeRank, form: ENG.siegeGood, stars: ENG.siegeStars, score: ENG.siegeScore, feats: ENG.siegeFeats, n: p => (p.jobs || []).length, extra: ENG.siegeDone}   // 🏰 fl-s1b: best = jobs done ÷ jobs · form = good guesses
  : KYUM(mode) ? {total: ENG.kyuTotal, avg: ENG.kyuHits, rank: ENG.kyuRank, form: ENG.kyuCalm, stars: ENG.kyuStars, score: ENG.kyuScore, feats: ENG.kyuFeats, n: p => (p.kyu || []).length, extra: ENG.kyuCalm}   // 🎌 fl-c4b: best = hits · form = 🍃 calm
  : RIDEM(mode) ? {total: ENG.rideTotal, avg: ENG.rideAvg, rank: ENG.rideRank, form: ENG.rideClean, stars: ENG.rideStars, score: ENG.rideScore, feats: ENG.rideFeats, n: p => (p.rides || []).length, extra: ENG.rideHits}   // 🐎 fl-c4c: best = hits a run · form = clean runs
  : HOMEM(mode) ? {total: ENG.homeTotal, avg: ENG.homeAvg, rank: ENG.homeRank, form: ENG.homeClean, stars: ENG.homeStars, score: ENG.homeScore, feats: ENG.homeFeats, n: p => (p.flights || []).length, extra: ENG.homeRings}
  : {total: ENG.bowTotal, avg: ENG.bowAvg, rank: ENG.bowRank, form: ENG.bowTens, stars: ENG.bowStars, score: ENG.bowScore, feats: ENG.bowFeats, n: p => (p.arrows || []).length, extra: ENG.bowXs};
const sizesFor = mode => TAKEM(mode) ? TKR.TAKE.sizes.map((z, i) => ({k: 't' + z.n, n: z.n, mult: z.mult, icon: '🏰'.repeat(i + 1), name: z.n + (z.n > 1 ? ' castles' : ' castle'), sub: 'about ' + z.n * 2 + ' minutes · ×' + z.mult})) : WALLM(mode) ? WR.WALL.sizes.map((z, i) => ({k: 'w' + z.n, n: z.n, mult: z.mult, icon: '🛡️'.repeat(i + 1), name: z.n + ' waves', sub: 'then the Big Tower · ×' + z.mult})) : SIEGEM(mode) ? ENG.SIEGE.sizes.map((z, i) => ({k: 's' + z.n, n: z.n, mult: z.mult, icon: '🧪'.repeat(i + 1), name: z.n + ' jobs', sub: '🏰 🐏 🪨 🌉 🗼 🏹 🛡️ machines · ×' + z.mult})) : KYUM(mode) ? ENG.KYU.sizes.map((z, i) => ({k: 'k' + z.n, n: z.n, mult: z.mult, icon: '🎌'.repeat(i + 1), name: z.n + ' arrows', sub: (z.n / 2) + ' pairs · haya + otoya · ×' + z.mult})) : RIDEM(mode) ? ENG.RIDE.sizes.map((z, i) => ({k: 'r' + z.n, n: z.n, mult: z.mult, icon: '🐎'.repeat(i + 1), name: z.n + ' runs', sub: 'down the lane · ×' + z.mult})) : HOMEM(mode) ? ENG.HOME.sizes.map((z, i) => ({k: 'h' + z.n, n: z.n, mult: z.mult, icon: '🧭'.repeat(i + 1), name: z.n + ' flights', sub: 'rings + the face · ×' + z.mult})) : BOWM(mode) ? ENG.BOW.sizes.map((z, i) => ({k: 'e' + z.n, n: z.n, mult: z.mult, icon: '🎯'.repeat(i + 1), name: z.n + ' ends', sub: '3 arrows each · ×' + z.mult})) : FOUR(mode) ? ENG.FOUR.sizes.map(z => ({k: 'f' + z.n, n: z.n, mult: z.mult, icon: '🏅'.repeat(z.n), name: z.n + ' each', sub: '4 events · ×' + z.mult}))
  : ENG.SIZES.map(z => ({k: String(z.n), n: z.n, mult: z.mult, icon: EVM(mode).D.icon.repeat({3: 1, 5: 2, 6: 3}[z.n]), name: z.n + ' throws', sub: 'best counts · ×' + z.mult}));
let MAP_SIZES = sizesFor('javelin');
const goalFor = (mode, k, n) => TAKEM(mode) ? Array.from({length: n || ((MAP_SIZES.find(m => m.k === PICK.size) || MAP_SIZES[0] || {}).n) || 1}, (_, i) => TKR.castle(k, i).lanes.length).reduce((a, b) => a + b, 0) : WALLM(mode) ? 3 : SIEGEM(mode) ? Math.ceil(ENG.SIEGE.goal[k] * (n || ((MAP_SIZES.find(m => m.k === PICK.size) || MAP_SIZES[0] || {}).n) || 3) - 1e-9) : KYUM(mode) ? ENG.kyuGoal(k, n || ((MAP_SIZES.find(m => m.k === PICK.size) || MAP_SIZES[0] || {}).n) || 4) : RIDEM(mode) ? ENG.RIDE.goal[k] : HOMEM(mode) ? ENG.HOME.goal[k] : BOWM(mode) ? ENG.BOW.goal[k] : FOUR(mode) ? ENG.FOUR.goal[k] : EVM(mode).GOAL[k], unitOf = mode => TAKEM(mode) ? ' flags' : WALLM(mode) ? ' hearts left' : SIEGEM(mode) ? ' jobs' : KYUM(mode) || RIDEM(mode) ? ' hits' : HOMEM(mode) ? ' pts' : BOWM(mode) ? ' avg' : FOUR(mode) ? ' pts' : ' m';
function levelFor(i, sizeKey){ const L = Object.assign({}, LEVELS[i]), M = MAP_SIZES.find(m => m.k === sizeKey) || MAP_SIZES[0]; L.size = M.n; L.sizeMult = M.mult; L.mode = PICK.mode;
  L.goal = goalFor(PICK.mode, L.k, M.n); L.unit = unitOf(PICK.mode); if(L.goal === 1 && SIEGEM(PICK.mode)) L.unit = ' job'; L.theme = TAKEM(PICK.mode) ? TKR.theme(M.n) : WALLM(PICK.mode) ? WR.theme(M.n) : SIEGEM(PICK.mode) ? ENG.siegeTheme(M.n) : KYUM(PICK.mode) ? ENG.kyuTheme(M.n) : RIDEM(PICK.mode) ? ENG.rideTheme(M.n) : HOMEM(PICK.mode) ? ENG.homeTheme(M.n) : BOWM(PICK.mode) ? ENG.bowTheme(M.n) : FOUR(PICK.mode) ? ENG.fourTheme(M.n) : EVM(PICK.mode).theme(M.n); L.icon = TAKEM(PICK.mode) ? '⚔️' : WALLM(PICK.mode) ? '🛡️' : SIEGEM(PICK.mode) ? '🧪' : KYUM(PICK.mode) ? '🎌' : RIDEM(PICK.mode) ? '🐎' : HOMEM(PICK.mode) ? '🧭' : BOWM(PICK.mode) ? '🎯' : FOUR(PICK.mode) ? '🏅' : EVM(PICK.mode).D.icon; return L; }
// 🗂️ modes in groups (core plan §11) — pick 24: the coming events are 🔜 cards
const MODE_GROUPS = [{k: 'field', icon: '🏅', en: 'Flingfield', th: 'ลานขว้าง', c: '#3FA34D'}, {k: 'bow', icon: '🏹', en: 'Flingbow', th: 'ลานธนู', c: '#7B5FE0'}, {k: 'siege', icon: '🏰', en: 'Siege Yard', th: 'ลานล้อมเมือง', c: '#8A5A2B'}];
const MODES = ENG.MODES.map(m => Object.assign({}, m, {soon: !m.live}));
window.MODE_TYPE = {javelin: 'A track-and-field game', shot: 'A track-and-field game', hammer: 'A track-and-field game', discus: 'A track-and-field game', four: 'A track-and-field game', target: 'An archery game', homing: 'An archery game', kyudo: 'An archery game', mounted: 'An archery game', siegelab: 'A science game', holdwall: 'A science game', takewall: 'A science game', dthrow: 'A family daily', dend: 'A family daily'};
const PART_OF = mode => null;   // 🌱 born split: the next zones (Flingbow …) are born as parts
const HANDS = [{k: 'right', icon: '✋', name: 'Right hand'}, {k: 'left', icon: '🤚', name: 'Left hand'}];

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {mode: 'javelin', size: '3', lvl: 0, bots: 0, hand: 'right', swirl: false, bow: '', rival: true, daily: ''};   // daily = 🌟 fl-d1 'dthrow' | 'dend' (then mode = today's event) · rival = 📖 fl-r2a the ground's rival takes a seat (pick 4 ⭐)
const DLY = window.FlingdomDaily || null, dayNow = () => DLY && S.daily ? DLY.dayOf(S.daily.date) : null;
const dailyRows = k => ((S.daily || {})[k === 'dend' ? 'end' : 'throw'] || {}).rows || {}, dailyNames = () => S.players.map(p => p.Name), dailyLeft = () => humans().filter(n => !dailyRows(PICK.daily)[n]);   // dailyLeft = who on this device still has today's try
/* 🌟 fl-d1 the family board: a fresh answer from the server never drops a mark that is still on its way */
function setDaily(d){ if(!d || !d.date) return; const o = S.daily; S.daily = d; if(o && o.date === d.date) ['throw', 'end'].forEach(k => { const from = (o[k] || {}).rows || {}, to = d[k].rows; Object.keys(from).forEach(n => { if(!to[n]) to[n] = from[n]; }); }); }
let dailyAt = 0;
function askDaily(){ if(Date.now() - dailyAt < 30000 || !google.script.run.getFlingDaily) return; dailyAt = Date.now();
  google.script.run.withSuccessHandler(d => { const was = JSON.stringify(S.daily); setDaily(d); if(JSON.stringify(S.daily) !== was && PICK.daily && !G && !$('scr-menu').classList.contains('hidden')){ if(PICK.daily === 'dthrow') PICK.mode = dayNow().ev; renderSetup(); } }).withFailureHandler(() => {}).getFlingDaily(); }
/* save one mark: the first try of the day counts, the server decides (late = another day) · no answer → it waits in the pending list */
function saveDaily(name, rec, tries){ const mine = name === S.player, put = h => { const go = () => { const n = $('save-note'); if(n) n.innerHTML = h; }; if(!mine) return; if($('save-note')) go(); else setTimeout(go, 1500); };
  google.script.run.withSuccessHandler(r => { setDaily(r.daily); put(r.late ? '🌙 A new day has started, so this one was practice. Today’s notice is up!' : r.first ? '📌 Your mark is on the family board' + (r.daily.streaks[name] > 1 ? ' · 🔥 ' + r.daily.streaks[name] + ' days in a row' : '') + (r.feats ? saveText(r).replace('✅ Score saved', '') : '') : '📌 Your first mark of today stays on the board'); })
    .withFailureHandler(() => { if(!tries){ setTimeout(() => saveDaily(name, rec, 1), 1200); return; } writePending(readPending().concat([{name, daily: rec}])); put('⚠️ Could not save yet. It will be sent again next time.'); }).saveFlingDaily(name, rec); }
const DSIZE = [{k: 'd1', n: 1, mult: 1, icon: '🌟', name: 'today', sub: 'one try'}];
const FAIR = window.FlingdomFair || null;   // 📖🎨 fl-r2a the Great Fling Fair (FlingdomFair.html) — every screen is a Fair object
const rivalOn = hs => !!(FAIR && !PICK.daily && !TEAMM(PICK.mode) && PICK.rival && FAIR.rivalBot(PICK.mode) && (hs || humans()).length < 4);   // bow = '' (the level's) or a BowRack key (fl-c4a)
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
  if(FIELD) FIELD.sleep(name !== 'play');
}
const BOARD = mode => SIEGEM(mode) || TEAMM(mode) ? 'flingsiege' : BOWM(mode) ? 'flingbow' : GAME_ID, PROG = mode => SIEGEM(mode) || TEAMM(mode) ? S.progSiege : BOWM(mode) ? S.progBow : S.progress;   // 🏰 fl-s1b: the Siege Yard has its own board 'flingsiege'   // 🏹 fl-c3b: Flingbow levels unlock on their own board
function progressOf(name, mode){ return PROG(mode || PICK.mode)[name] || {unlocked: 0, tokens: [], best: []}; }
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
  PICK.daily = ''; const lm = MODES.find(m => m.k === (MODE_LINK || ls.get('mode')) && !m.soon); PICK.mode = lm ? lm.k : 'javelin'; MAP_SIZES = sizesFor(PICK.mode);
  PICK.size = MAP_SIZES.some(m => m.k === ls.get('size:' + PICK.mode)) ? ls.get('size:' + PICK.mode) : MAP_SIZES[0].k;
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.bots = Math.max(0, Math.min(3, Number(ls.get('bots')) || 0)); PICK.hand = ls.get('hand') === 'left' ? 'left' : 'right'; PICK.swirl = ls.get('swirl') === '1'; PICK.rival = ls.get('rival') !== '0'; PICK.bow = ls.get('bow') || '';
  LINEUP = null; $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(DLY && S.daily && DLY.KINDS.some(d => d.k === MODE_LINK)) pickDaily(MODE_LINK);   // 🌟 fl-d1: a Daily link opens the notice (one try, so it never starts by itself)
  else if(MODES.some(m => m.k === MODE_LINK && !m.soon)) startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
// 🎬 the cover (GameFrame): who's here (1–4 on this device) + champions + how to play; ▶ Play opens the setup page
let Cover = null;
function openCover(){
  dailyOff();
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 4}, steps: GAME_STEPS, acts: [GAME_ID + '.throw', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: lineup => { LINEUP = (lineup || []).filter(s => s && s.name); Cover.hide(); renderSetup(); showScreen('menu'); } }); Cover.who = S.player; }
  quickBtn(); Cover.show();
}
/* ⚡ fl-q1 (grade: "five choices before the first throw"): a Throw now! button on the cover stage → straight onto the field with the last picks (first time: 🗡️ Javelin · 3 throws · 🌱 Page Day). ▶ Play still opens the Festival Board. */
function quickBtn(){ const st = Cover && Cover.el && Cover.el.querySelector('.gf-stage'); if(!st) return; let q = Cover.quick;
  if(!q){ q = Cover.quick = document.createElement('button'); q.className = 'sp-btn sp-primary fl-quick'; q.dataset.sound = 'pop'; if(window.CoverLive && CoverLive.on(GAME_ID)) Cover.el.querySelector('.gf-play').after(q); /* 🎬 pl-age4: on the live front page it is a button under ▶ Play */ else { st.style.position = 'relative'; st.appendChild(q); } { const p = st.querySelector('.gf-prop'); if(p) p.style.display = 'none'; }   /* fit-1: this button has the prop's place */
    q.onclick = e => { e.stopPropagation(); if(!canPlay(PICK.lvl)) PICK.lvl = 0; LINEUP = [{name: S.player}]; Cover.hide(); renderSetup(); showScreen('menu'); startSetup(); }; }
  const M = MODES.find(m => m.k === PICK.mode) || MODES[0]; q.innerHTML = '⚡ Throw now!<small>' + UI.esc(M.icon + ' ' + M.name) + '</small>'; }
const humans = () => { const l = (LINEUP && LINEUP.length ? LINEUP.map(s => s.name) : [S.player]).filter(Boolean); return l.length ? l.slice(0, 4) : [S.player || 'You']; };
function pickDaily(k){ PICK.daily = k; PICK.mode = k === 'dend' ? 'target' : dayNow().ev; MAP_SIZES = DSIZE; PICK.size = 'd1'; if(!canPlay(PICK.lvl)) PICK.lvl = 0; $('mode-box').dataset.ground = 'daily'; renderSetup(); askDaily(); }
function dailyOff(){ if(!PICK.daily) return; PICK.daily = ''; const m = MODES.find(x => x.k === ls.get('mode') && !x.soon); PICK.mode = m ? m.k : 'javelin'; MAP_SIZES = sizesFor(PICK.mode); const z = ls.get('size:' + PICK.mode); PICK.size = MAP_SIZES.some(m => m.k === z) ? z : MAP_SIZES[0].k; if(!canPlay(PICK.lvl)) PICK.lvl = 0; delete $('mode-box').dataset.ground; }   // ⚡ Throw now! on the cover never uses up today's try
function renderSetup(){
  // 🎮 1. modes
  if(FAIR) FAIR.board($('scr-menu'), {who: S.player});   // 📖🎨 fl-r2a: the 🧾 Festival Board (head + Rope Day mural)
  const pickMode = k => { if(DLY && S.daily && DLY.KINDS.some(d => d.k === k)){ pickDaily(k); return false; }
    PICK.daily = ''; const m = MODES.find(x => x.k === k);
    if(!m || m.soon){ UISound.play('error'); UI.toast('🔜 ' + (m ? m.icon + ' ' + m.name : 'This one') + ' is coming soon!'); return 'stop'; }
    PICK.mode = k; ls.set('mode', k); MAP_SIZES = sizesFor(k); if(!canPlay(PICK.lvl)) PICK.lvl = 0; if(!MAP_SIZES.some(z => z.k === PICK.size)) PICK.size = MAP_SIZES.some(z => z.k === ls.get('size:' + k)) ? ls.get('size:' + k) : MAP_SIZES[0].k; renderSetup(); return false; };
  // 🎮 ① ground + ② event tags, each with its rival (FlingdomFair.events) · no Fair kit → the shared mode groups
  if(FAIR) FAIR.events($('mode-box'), DLY && S.daily ? DLY.KINDS.concat(MODES) : MODES, PICK.daily || PICK.mode, pickMode, g => { UISound.play('error'); UI.toast('🔜 ' + g.icon + ' The ' + g.name + ' ground opens soon!'); });
  else UI.modeGroups($('mode-box'), MODE_GROUPS, MODES.map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: pickMode});
  // 🌟 fl-d1: the Daily ground = Flicky's notice under the two tags (no size, no bots: one try each)
  $('scr-menu').classList.toggle('fd-on', !!PICK.daily); $('level-head').textContent = PICK.daily ? '③ Your Fair round' : '④ Fair round'; { const l = $('mode-box').querySelectorAll('.ff-lab')[1]; if(l && PICK.daily) l.textContent = '② One try each, every day'; }
  if(PICK.daily){ const h = document.createElement('div'); h.innerHTML = DLY.panel(PICK.daily, S.daily, {names: dailyNames(), me: S.player, face: k => FAIR.face(k, 52), roundName: i => (FAIR.ROUNDS[i] || FAIR.ROUNDS[0]).short}); $('mode-box').appendChild(h); DLY.paint(h, myAvatar, drawPreviewCanvas); }
  // 🗺️ 2. throws
  const mb = $('map-list'); mb.innerHTML = '';
  MAP_SIZES.forEach(m => { const b = document.createElement('button'); b.className = 'pick card map'; b.dataset.k = m.k; b.setAttribute('data-sound', 'pop');
    b.innerHTML = '<div class="big">' + m.icon + '</div><div class="nm">' + m.name + '</div><div class="sub">' + m.sub + '</div>' + (FAIR && m.mult > 1 ? '<span class="mul">×' + m.mult + '</span>' : '');
    b.onclick = () => { PICK.size = m.k; ls.set('size:' + PICK.mode, m.k); markPicks(); }; mb.appendChild(b); });
  // 🎚️ 3. levels
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'pick card lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      (FAIR ? FAIR.roundInner(i, open, done) + '<span class="ff-sr">' + L.name + '</span><div class="goal ff-sr">' : '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="goal">') + '🎯 Goal ' + levelFor(i, PICK.size).goal + levelFor(i, PICK.size).unit + '</div><div class="sub' + (FAIR ? ' ff-sr' : '') + '">' + (L.hardcore && !open ? 'Beat Extreme to open 💀' : KYUM(PICK.mode) ? (i >= 3 ? '🎌 Enteki 60 m · 1 m mato · ' : '🎌 28 m · 36 cm mato · ') + ['very calm breaths', 'calm breaths', 'steady breaths', 'tight breaths', 'tighter breaths', 'tightest · ×3'][i] : TAKEM(PICK.mode) ? '⚔️ ' + TKR.castle(L.k, 0).lanes.length + ' lanes · ' + ['ram and tower, all sizes ready', 'moats and bridges', 'read the signs, pick the size', 'wind · weights shown', 'wind · Bastia mends her gate', 'no signs, measure it · ×3'][i] : WALLM(PICK.mode) ? '🛡️ ' + WR.WALL.lanes[L.k] + ' lanes · ' + WR.WALL.v[L.k].toFixed(1) + ' m/s · ' + ['the ring aims for you', 'a yellow ring helps', 'speeds shown', 'speeds shown · wind', 'no help · wind', 'no help · wind · ×3'][i] : SIEGEM(PICK.mode) ? '🧪 ' + ['live green arc', 'arc after your guess', 'no arc · Calc card', 'wind · Calc card', '2 tries · wind', '1 try · wind · ×3'][i] : RIDEM(PICK.mode) ? '🐎 ' + ENG.RIDE.targets[L.k] + ' targets · ' + ENG.RIDE.speed[L.k] + ' m/s · ' + (ENG.RIDE.ghost[L.k] ? 'green aim ring' : ENG.RIDE.windOn[L.k] ? 'wind' : 'calm') : HOMEM(PICK.mode) ? '🧭 ' + ENG.HOME.rings[L.k] + ' rings · ' + (ENG.HOME.move[L.k] ? 'moving · ' : '') + (ENG.HOME.windOn[L.k] ? 'wind' : 'calm') : BOWM(PICK.mode) ? '🏹 ' + ENG.bowOf(L.k).name + ' · ' + (PICK.daily ? ENG.BOW.dists[L.k][dayNow().seed % ENG.BOW.dists[L.k].length] : ENG.BOW.dists[L.k].join(' · ')) + ' m' : L.blurb) + '</div>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open 💀 Hardcore!' : 'Reach the goal on the level before to unlock it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  // 👥 4. players: who is here comes from the cover lineup · 🤖 bots fill seats only when asked (pick 25)
  const pb = $('players-box'); pb.innerHTML = ''; const hs = humans(), rivOn = rivalOn(hs), room = 4 - hs.length - (rivOn ? 1 : 0);
  // 🗡️ fl-j2: one chip per human = name + their javelin → tap = the javelin sheet
  hs.forEach(n => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip jv-chip'; b.dataset.who = n; b.setAttribute('data-sound', 'pop');
    b.innerHTML = (FAIR ? '<canvas class="av" width="144" height="168"></canvas><span>' + UI.esc(n) + '</span>' : '<span>🧒 ' + UI.esc(n) + '</span>') + '<canvas class="jv" width="128" height="44"></canvas>' + (FAIR ? '' : '<span>🗡️</span>'); b.title = 'Pick ' + n + "'s javelin"; b.onclick = () => javSheet(n); pb.appendChild(b); paintChip(b, n);
    const av = b.querySelector('canvas.av'); if(av) try{ drawPreviewCanvas(av, myAvatar(n), {name: '', t: 1, k: av.height / 78}); }catch(e){} });
  // 🎟️ fl-r2a (pick 4 ⭐): the ground's rival takes a seat — tap the ticket to untick (saved per player)
  if(TAKEM(PICK.mode)) pb.insertAdjacentHTML('beforeend', '<div class="sub" style="width:100%;text-align:center">⚔️ ' + (hs.length > 1 ? 'One robot crew for all of you: a new captain after every flag!' : 'You are the captain of the robot crew.') + '</div>');   // ⚔️ fl-s4a
  else if(WALLM(PICK.mode)) pb.insertAdjacentHTML('beforeend', '<div class="sub" style="width:100%;text-align:center">🛡️ ' + (hs.length > 1 ? 'You hold one wall together: a new wave, a new keeper!' : 'You and the wind-up helper hold the wall.') + '</div>');   // 🛡️ fl-s3a: no bots on the wall, the family plays together
  else if(FAIR && FAIR.rivalBot(PICK.mode) && hs.length < 4){ pb.insertAdjacentHTML('beforeend', FAIR.ticketRival(PICK.mode, rivOn)); const rb = pb.querySelector('.rival-pick');
    rb.onclick = () => { PICK.rival = !rivOn; ls.set('rival', PICK.rival ? 1 : 0); renderSetup(); }; }
  if(PICK.bots > room) PICK.bots = Math.max(0, room);
  if(!TEAMM(PICK.mode)) for(let n = 0; n <= Math.min(3, room); n++){ const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip bot-pick'; b.dataset.k = n; b.setAttribute('data-sound', 'pop');
    b.textContent = n ? '➕ ' + ENG.BOTS.slice(0, n).map(x => x.em).join('') + ' ' + n + ' bot' + (n > 1 ? 's' : '') : '🚫 No bots';
    b.onclick = () => { PICK.bots = n; ls.set('bots', n); markPicks(); }; pb.appendChild(b); }
  // ⚙️ 5. options: ✋ throwing hand (right by default, Aowu 16:00)
  const ob = $('opt-list'); ob.innerHTML = '';
  HANDS.forEach(h => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip hand-pick'; b.dataset.k = h.k; b.setAttribute('data-sound', 'pop'); b.textContent = h.icon + ' ' + h.name;
    b.onclick = () => { PICK.hand = h.k; ls.set('hand', h.k); markPicks(); }; ob.appendChild(b); });
  // 🌀 fl-c3b (core pick 3): hammer swirl — circle your thumb instead of tapping (🔨 hammer + 🏅 Fling Four only)
  if(PICK.mode === 'hammer' || FOUR(PICK.mode)){ const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip swirl-pick'; b.setAttribute('data-sound', 'pop'); b.textContent = '🌀 Hammer swirl';
    b.title = 'Circle your thumb round the ring instead of tapping'; b.onclick = () => { PICK.swirl = !PICK.swirl; ls.set('swirl', PICK.swirl ? 1 : 0); markPicks(); }; ob.appendChild(b); }
  // 🏹 fl-c4a Bow Rack (pitch fl-c4 pick 2): 🎚️ the level's bow, or any bow you own (Collection line bowrack) — locked bows say how to earn them
  if(BOWM(PICK.mode) && !PICK.daily && !KYUM(PICK.mode) && !RIDEM(PICK.mode) && !SIEGEM(PICK.mode) && !TEAMM(PICK.mode) && window.BowRack){   /* 🐎 fl-c4c: the ride = the level's horse bow (short → composite, pitch §2) */   /* 🎌 fl-c4b: kyudo = the yumi only (pitch pick 4) */ const lvb = ENG.BOW.bow[LEVELS[PICK.lvl].k], own = bowsOwnedBy(S.player);
    const mk = (k, html, title) => { const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip bow-pick' + (k && own.indexOf(k) < 0 ? ' locked' : ''); b.dataset.k = k; b.setAttribute('data-sound', k && own.indexOf(k) < 0 ? 'none' : 'pop'); b.innerHTML = html; b.title = title;
      b.onclick = () => { if(k && own.indexOf(k) < 0){ UISound.play('error'); UI.toast('🔒 ' + BowRack.BY[k].name + ': ' + ENG.RACKWAY[ENG.RACK.indexOf(k) - 1]); return; } PICK.bow = k; ls.set('bow', k); markPicks(); }; ob.appendChild(b); return b; };
    mk('', '🎚️ Level bow · ' + UI.esc(ENG.bowOf(LEVELS[PICK.lvl].k).name), "This level's own bow");
    BowRack.LIST.forEach(B => { const b = mk(B.k, '<canvas width="72" height="44"></canvas><span>' + UI.esc(B.name) + (own.indexOf(B.k) < 0 ? ' 🔒' : '') + '</span>', B.note + ' · ' + B.v + ' m/s'); const c = b.querySelector('canvas');
      BowRack.draw(c.getContext('2d'), B.k, c.width * (B.k === 'crossbow' || B.k === 'ballista' ? 0.45 : 0.4), c.height * 0.5, c.height * 0.92, {arrow: B.k !== 'ballista'}); }); }
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.size));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  document.querySelectorAll('#players-box .bot-pick').forEach(b => gfPick(b, Number(b.dataset.k) === PICK.bots));
  document.querySelectorAll('#opt-list .hand-pick').forEach(b => gfPick(b, b.dataset.k === PICK.hand));
  document.querySelectorAll('#opt-list .swirl-pick').forEach(b => { gfPick(b, !!PICK.swirl); b.setAttribute('aria-pressed', !!PICK.swirl); });
  { const own = bowsOwnedBy(S.player), cur = PICK.bow && own.indexOf(PICK.bow) >= 0 ? PICK.bow : ''; document.querySelectorAll('#opt-list .bow-pick').forEach(b => gfPick(b, b.dataset.k === cur)); }
  const L = levelFor(PICK.lvl, PICK.size), M = MODES.find(m => m.k === PICK.mode);
  const what = M.icon + ' ' + M.name + ' · ' + L.size + (TAKEM(PICK.mode) ? (L.size > 1 ? ' castles' : ' castle') : WALLM(PICK.mode) ? ' waves' : SIEGEM(PICK.mode) ? ' jobs' : KYUM(PICK.mode) ? ' arrows' : RIDEM(PICK.mode) ? ' runs' : HOMEM(PICK.mode) ? ' flights' : BOWM(PICK.mode) ? ' ends' : FOUR(PICK.mode) ? ' each' : ' throws');
  if(!FAIR){ $('btn-start').textContent = '▶ Start · ' + what + ' · ' + L.emoji + ' ' + L.name; return; }
  if(PICK.daily){ const left = dailyLeft(), up = !left.length, E = DLY.EV[PICK.mode]; $('btn-start').innerHTML = (up ? 'Practise it again' : PICK.daily === 'dend' ? 'Shoot today’s arrows!' : E.go + '!') + '<small>' + UI.esc(up ? 'just for fun, today’s mark stays' : (humans().length > 1 ? 'one try for ' + left.join(', ') : 'one try') + ' · ' + L.emoji + ' ' + FAIR.roundName(PICK.lvl)) + '</small>'; }
  // 📖🎨 fl-r2a: the gold wax-seal button + the round plate (goal + how the round plays) under the rosettes
  else $('btn-start').innerHTML = (KYUM(PICK.mode) ? 'Enter the Quiet Hall' : 'Enter the Fair!') + '<small>' + UI.esc(what + ' · ' + L.emoji + ' ' + FAIR.roundName(PICK.lvl)) + '</small>';
  const cb = document.querySelector('#level-list .lvl[data-i="' + PICK.lvl + '"]'), sub = cb && cb.querySelector('.sub'), goal = cb && cb.querySelector('.goal');
  $('round-plate').innerHTML = '<b>' + L.emoji + ' ' + UI.esc(FAIR.roundName(PICK.lvl)) + '</b> · ' + UI.esc(goal ? goal.textContent : '') + '<br><span' + (L.hardcore ? ' class="hc"' : '') + '>' + UI.esc(sub ? sub.textContent : '') + '</span>';
}
/* ---------- 🗡️ fl-j2 javelins: owned = Classic + Mix + the Collection ways · the pick lives on this device (JavSkins.load / save) ---------- */
const JV = window.JavSkins;
const javOwned = name => JV ? JV.owned(S.jav[name]) : ['classic'];
// 🏹 fl-c4a: bows this player may shoot here = Short + this level's bow + the Bow Rack ways · the pick is per device (ls 'bow') and falls back to the level's bow for anyone who doesn't own it
const bowsOwnedBy = name => ENG.bowsOwned(S.bows[name], LEVELS[PICK.lvl].k), bowKeyFor = (name, lvl) => { const k = PICK.bow, own = ENG.bowsOwned(S.bows[name], LEVELS[lvl].k); return k && own.indexOf(k) >= 0 ? k : ''; };
function javPick(name){ if(!JV) return {id: 'classic', mix: null}; const p = JV.load(name); if(javOwned(name).indexOf(p.id) < 0) p.id = 'classic'; return p; }
function paintChip(b, n){ if(!JV) return; const c = b.querySelector('canvas:not(.av)'), g = c.getContext('2d'), pk = javPick(n); g.clearRect(0, 0, c.width, c.height);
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
function snd(code, old, o){ if(UISound.sfx) return UISound.sfx(code, Object.assign({or: old}, o)); if(old) UISound.play(old); return false; }   // 🔊 tu-2d: the old sound plays while a real one is not there yet
UISound.need && UISound.need(['bow', 'work', 'crowd', 'wood', 'body', 'metal']);
function startGame(lvl){
  hideResult(); if(Cover) Cover.hide();
  const L = levelFor(lvl, PICK.size), hs = humans(), my = (G && G.run || 0) + 1;
  const kidJav = hs.map(n => javPick(n)), avoid = kidJav.map(p => p.id), botJav = [];   // 🤖 random themed javelins, never a human's, never two the same
  const players = hs.map((n, i) => ({name: n, em: i ? '🧒' : '🧒', bot: false, look: myAvatar(n), hand: i === 0 ? PICK.hand : 'right', jav: kidJav[i], bowK: PICK.daily ? '' : bowKeyFor(n, lvl),
    records: bestAll(n, lvl)})).concat(rivalOn(hs) ? [Object.assign(FAIR.rivalBot(PICK.mode, 77 + my * 13), {jav: {id: (id => (botJav.push(id), id))(JV ? JV.bot(77 + my * 7 + lvl * 3, avoid) : 'classic')}})] : [])   // 📖 fl-r2a: the ground's rival takes a seat
    .concat(ENG.BOTS.slice(0, TEAMM(PICK.mode) || PICK.daily ? 0 : PICK.bots).map((b, i) => { const id = JV ? JV.bot(11 + i * 101 + my * 7 + lvl * 3, avoid.concat(botJav)) : 'classic'; botJav.push(id);
      return {name: b.name, em: b.em, bot: true, look: b.look, seed: 11 + i * 101, jav: {id}}; }));
  G = {run: my, lvl, L, daily: PICK.daily, day: PICK.daily ? S.daily.date : '', had: PICK.daily ? hs.filter(n => dailyRows(PICK.daily)[n]) : [], mode: PICK.mode, players, pz: {}, paused: false, over: false, t0: performance.now(), mood: null};
  BAR.level(L.emoji + ' ' + (FAIR ? FAIR.roundName(lvl) : L.name) + ' · 🎯 ' + L.goal + L.unit, L.hardcore ? 'hc' : ''); BAR.score(0); BAR.count('throw', L.icon, '1/' + L.size, 'Throw'); standings();
  showScreen('play'); BAR.fit();
  needField(F => { if(!G || G.run !== my) return; F.fit(); G.mood = KYUM(L.mode) ? null : startMood(); calloutSetup();   // 🎌 fl-c4b: the dojo is near-silent (no mood music)
    const crank = players[0] && players[0].bowK && ENG.RACK.indexOf(players[0].bowK) >= 3;   // 🎯 🏰 fl-c4a: crank bows
    UI.banner && !KYUM(L.mode) && !TEAMM(L.mode) && UI.banner(SIEGEM(L.mode) ? (L.guided ? '🧪 Turn the dials — the green dots show where it flies!' : '🏰 Finish ' + L.goal + ' jobs — guess close for ⭐⭐⭐!') : RIDEM(L.mode) ? (L.guided ? '🐎 Pull down, aim at the green ring — your arrow keeps the pony\'s speed!' : '🐎 Hit ' + L.goal + ' targets a run!') : crank && !HOMEM(L.mode) ? '🔧 Crank ×3 — then touch, slide and let go!' : HOMEM(L.mode) ? (L.guided ? '✊ Pull down, let go — then drag to steer through the rings!' : '🧭 Average ' + L.goal + ' pts a flight!') : BOWM(L.mode) ? (L.guided ? '✊ Pull down to draw — the green dot shows where it lands!' : '🎯 Average ' + L.goal + ' a arrow!') : L.guided ? '👆 Drag to aim — the green line shows the best angle!' : L.icon + ' Beat ' + L.goal + L.unit + '!', {icon: GAME_ICON});   // 🎌 fl-r2c: no bright banner in the Quiet Hall — its own hall plaque says "Eight calm steps" (FlingdomKyudo)
    F.meet({players, size: L.size, level: L.k, event: L.mode, day: G.daily ? DLY.dayOf(G.day).seed : 0, swirl: !!PICK.swirl, on: (type, d) => onField(type, d, my)}).then(ps => { if(!G || G.run !== my || !ps) return; G.over = true; G.result = ps; setTimeout(() => finishGame(), 400); });
    if(G.paused) F.pause(true); });   /* ⏸️ fl-qa1: paused (or screen time over) while the 3D was still loading */
}
function onField(type, d, my){ if(!G || G.run !== my) return;
  if(type === 'event'){ const D = ENG.EVENTS[d.k]; say('🏅 Event ' + (d.i + 1) + ' of 4: ' + D.icon + ' ' + D.name, 'big'); }
  if(type === 'turn'){ G.now = d.p; if(d.k === 'kyudo') BAR.count('throw', '🎌', (d.n + 1) + '/' + G.L.size, 'Arrow'); else if(d.k === 'homing') BAR.count('throw', '🧭', (d.n + 1) + '/' + G.L.size, 'Flight'); else if(d.k === 'mounted') BAR.count('throw', '🐎', (d.n + 1) + '/' + G.L.size, 'Run'); else if(d.k === 'takewall') BAR.count('throw', '🏰', (d.n + 1) + '/' + G.L.size, 'Castle'); else if(d.k === 'holdwall') BAR.count('throw', '🛡️', (d.n + 1) + '/' + G.L.size, 'Wave'); else if(d.k === 'siegelab') BAR.count('throw', '🧪', (d.n + 1) + '/' + G.L.size, 'Job'); else if(d.k === 'target') BAR.count('throw', '🎯', (d.n + 1) + '/' + G.L.size, 'End'); else BAR.count('throw', ENG.EVENTS[d.k || 'javelin'].icon, (d.n + 1) + '/' + G.L.size, 'Throw'); standings(); }
  if(type === 'arrow'){ standings(); const mine = FIELD.players.find(p => !p.bot && p.name === S.player); if(mine) BAR.score(ENG.bowScore(ENG.bowTotal(mine), G.L.sizeMult, G.L.k));   // 🏹 fl-c3b
    if(!d.p.bot){ if(d.a.X) say('🎯 X — dead centre!', 'big'); else if(d.a.s === 10) say('🎯 Ten!', 'big'); else if(!d.a.s) say('Missed — aim a little higher for far targets!', 'good'); }
    if(G.mood && G.mood.tension && mine) G.mood.tension(Math.min(1, ENG.bowAvg(mine) / G.L.goal)); }
  if(type === 'land'){ standings(); const mine = G.players.length && FIELD.players.find(p => !p.bot && p.name === S.player), eg = ENG.ev(d.k || 'javelin').GOAL[G.L.k];
    if(mine) BAR.score(FOUR(G.mode) ? ENG.fourScore(ENG.fourTotal(mine).total, G.L.sizeMult, G.L.k) : ENG.ev(d.k).score(ENG.bestOf(mine), G.L.sizeMult, G.L.k));
    if(!d.p.bot){ if(d.t.shownFoul) say(d.t.foul ? '🚩 Foul!' : d.k === 'javelin' ? 'Almost! Keep behind the arc' : 'Almost! Stay inside the circle', 'good'); else if(d.t.m >= eg) say('🎯 Goal reached!', 'big'); else if(d.t.gs.every(g => g === 'P')) say('⭐ Perfect form!', 'big'); }
    if(G.mood && G.mood.tension){ const b = mine ? (FOUR(G.mode) ? ENG.fourTotal(mine).total : ENG.bestOf(mine)) : 0; G.mood.tension(Math.min(1, b / G.L.goal)); } }
  if(type === 'flight'){ standings(); const mine = FIELD.players.find(p => !p.bot && p.name === S.player); if(mine) BAR.score(ENG.homeScore(ENG.homeTotal(mine), G.L.sizeMult, G.L.k));   // 🧭 fl-c4a
    if(!d.p.bot){ if(d.f.clean && d.f.face >= 9) say('🧭 Every ring + gold!', 'big'); else if(d.f.clean) say('💫 Every ring!', 'big'); else if(d.f.why === 'ground') say('😮‍💨 Out of puff — smoother turns keep your speed!', 'good'); }
    if(G.mood && G.mood.tension && mine) G.mood.tension(Math.min(1, ENG.homeAvg(mine) / G.L.goal)); }
  if(type === 'take'){ standings(); BAR.score(TKR.score(d.r.pts, G.L.sizeMult, G.L.k)); if(G.mood && G.mood.tension) G.mood.tension(Math.min(1, d.S.t / d.S.T)); }   // ⚔️ fl-s4a
  if(type === 'wall'){ standings(); BAR.score(WR.score(d.S.sum.pts, G.L.sizeMult, G.L.k)); if(G.mood && G.mood.tension) G.mood.tension(1 - d.S.hp / WR.WALL.hp); }   // 🛡️ fl-s3a
  if(type === 'kyu'){ standings(); const mine = FIELD.players.find(p => !p.bot && p.name === S.player); if(mine) BAR.score(ENG.kyuScore(ENG.kyuHits(mine) * 100, G.L.sizeMult, G.L.k));   /* 🐞 fl-qa1: hits only while you play — with the calm average in it the score went DOWN after a miss; the 🍃 calm comes on the result card */   // 🎌 fl-c4b — quiet: no big callouts
    if(!d.p.bot && d.a.hit && d.a.calm >= 85) say('🍃 Calm and true', 'good'); }
  if(type === 'ride' || type === 'job'){ standings(); const mine = FIELD.players.find(p => !p.bot && p.name === S.player), X = BX(G.mode); if(mine) BAR.score(X.score(X.total(mine), G.L.sizeMult, G.L.k));   /* 🐞 fl-qa1: 🐎 Ride Range + 🧪 Siege Lab kept ⭐ 0 for the whole game */
    if(G.mood && G.mood.tension && mine) G.mood.tension(Math.min(1, X.avg(mine) / G.L.goal)); }
  if(type === 'record' && G.mood && G.mood.lift) G.mood.lift();
}
function standings(){ const ps = FIELD && FIELD.players.length ? FIELD.players : (G ? G.players.map(p => Object.assign({throws: []}, p)) : []), f4 = G && FOUR(G.mode), bw = G && BOWM(G.mode), X = bw ? BX(G.mode) : null, lead = bw ? X.rank(ps)[0] : f4 ? ENG.fourRank(ps)[0] : ENG.rank(ps)[0];
  const ky = G && KYUM(G.mode), val = p => ky ? ENG.kyuHits(p) : bw ? X.total(p) : f4 ? ENG.fourTotal(p).total : ENG.bestOf(p), txt = p => G && TAKEM(G.mode) ? '🚩 ' + (p.own ? p.own.flags : 0) : G && WALLM(G.mode) ? '🏰 ' + (p.own ? p.own.stopped : 0) : ky ? ((p.kyu || []).map(a => a.hit ? '◯' : '✕').join('') || '–') : !val(p) ? '–' : bw ? val(p) + ' pts' : f4 ? val(p) + ' pts' : val(p).toFixed(1) + ' m';
  try { BAR.players(ps.map((p, i) => ({k: 'p' + i, name: p.name + (ps.length > 1 && p === lead && val(p) > 0 ? ' 👑' : ''), av: p.em, score: txt(p), on: G && G.now && G.now.name === p.name, bot: !!p.bot}))); } catch(e){} }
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
  const went = G.daily && FIELD ? FIELD.players.filter(p => !p.bot && G.had.indexOf(p.name) < 0 && (BOWM(G.mode) ? BX(G.mode).n(p) : p.throws.length)).map(p => p.name) : [];   // 🌟 fl-d1: what is shot counts, what is not shot yet waits
  UI.confirm({icon: '◀', title: 'Leave the meet?', body: G.daily ? (went.length ? 'This counts as today’s try for ' + went.join(' and ') + '.' : G.players.every(p => G.had.indexOf(p.name) >= 0) ? 'This is only practice.' : 'Today’s try waits for you.') : TAKEM(G.mode) ? 'The flags you took will be saved.' : WALLM(G.mode) ? 'The waves you held will be saved.' : 'Your best throw so far will be saved.', okText: 'Leave', cancelText: TAKEM(G.mode) ? 'Keep playing' : 'Keep throwing'}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ finishGame(true); backToMenu(); } });
}
function backToMenu(){ stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(FIELD){ FIELD.pause(false); FIELD.idle(); } G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(quiet){
  if(!G || G.done) return; G.done = true; const thisGame = G, L = G.L, ps = (G.result || (FIELD ? FIELD.players : [])) || [];
  const meP = ps.find(p => !p.bot && p.name === S.player) || ps.find(p => !p.bot), secs = Math.max(1, Math.round((performance.now() - G.t0) / 1000));
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  if(!meP){ if(!quiet) backToMenu(); return; }
  // 💾 every human on this device saves their own meet
  const f4 = FOUR(G.mode), bw = BOWM(G.mode), hm = HOMEM(G.mode), ky = KYUM(G.mode), rd = RIDEM(G.mode), sg = SIEGEM(G.mode), X = bw ? BX(G.mode) : null, EM = f4 || bw ? null : ENG.ev(G.mode), rank0 = bw ? X.rank(ps)[0] : f4 ? ENG.fourRank(ps)[0] : EM.rank(ps)[0];
  ps.filter(p => !p.bot && (bw ? X.n(p) : p.throws.length)).forEach(p => { let best, form, st, score, fe, bt = null;
    if(bw){ best = +X.avg(p).toFixed(2); form = X.form(p); st = X.stars(best, form, L.size, L.k, p); score = X.score(X.total(p), L.sizeMult, L.k); fe = X.feats(p, L.k); bt = {total: X.total(p), xs: X.extra(p), n: X.n(p)}; }   // 🏹 fl-c3b: best = average per arrow · 🧭 fl-c4a: average pts a flight, form = clean flights
    else if(f4){ const T = ENG.fourTotal(p), bts = ENG.FOUR.order.map(k => (p.events[k] || []).filter(t => !t.foul).sort((a, b) => b.m - a.m)[0]).filter(Boolean);
      best = T.total; form = bts.length ? Math.round(bts.reduce((s2, t) => s2 + t.form, 0) / 4) : 0; st = ENG.fourStars(best, form, L.k); score = ENG.fourScore(best, L.sizeMult, L.k); bt = {per: T.per};
      fe = {fourBest: best, games: 1, perfects: 0}; ENG.FOUR.order.forEach(k => { const f = ENG.ev(k).feats({throws: p.events[k] || []}); for(const x in f) if(x !== 'games') fe[x] = x === 'perfects' ? fe.perfects + f[x] : f[x]; }); }
    else { best = EM.bestOf(p); bt = p.throws.filter(t => !t.foul).sort((a, b) => b.m - a.m)[0]; form = bt ? bt.form : 0; st = EM.stars(best, form, L.k); score = EM.score(best, L.sizeMult, L.k); fe = EM.feats(p); }
    const cleared = st >= 2; Object.assign(fe, {stars3: st === 3 ? 1 : 0, win4: ps.length >= 4 && p === rank0 && best > 0 ? 1 : 0});   // 🗡️ fl-j2 unlock feats (any event)
    if(thisGame.daily){ if(p === meP) thisGame.my = {best, form, st, cleared, bt};
      if(thisGame.had.indexOf(p.name) >= 0) return;   /* practice: today's mark stays */
      const end = thisGame.daily === 'dend', row = end ? {v: ENG.bowTotal(p), lvl: G.lvl, st, a: p.arrows.slice(0, 3).map(a => ({s: a.s, y: a.y, z: a.z}))} : {v: bw ? X.total(p) : +best.toFixed(1), lvl: G.lvl, st};
      if(S.daily.date === thisGame.day) dailyRows(thisGame.daily)[p.name] = row; (thisGame.fresh = thisGame.fresh || []).push(p.name);
      saveDaily(p.name, Object.assign({date: thisGame.day, kind: thisGame.daily}, row)); return; }   // 🌟 fl-d1
    if(p === meP){ thisGame.my = {best, form, st, cleared, bt}; thisGame.firstClear = cleared && ((PROG(G.mode)[S.player] || {}).unlocked || 0) <= G.lvl; }
    saveWin(p.name, G.lvl, {timeSec: secs, stars: st, score, theme: L.theme, cleared, stats: fe}, 0, bw ? null : p.events, BOARD(G.mode)); });
  if(quiet || !thisGame.my) return;
  const R = thisGame.my, dl = !!thisGame.daily, order = bw ? X.rank(ps) : f4 ? ENG.fourRank(ps) : EM.rank(ps), hasNext = !dl && R.cleared && G.lvl < LEVELS.length - 1, allT = bw ? [] : f4 ? [].concat(...Object.values(meP.events || {})) : meP.throws;
  const perfects = allT.reduce((c, t) => c + (t.gs || []).filter(x => x === 'P').length, 0), fouls = sg ? (meP.jobs || []).filter(j => !j.done).length : ky ? (meP.kyu || []).filter(a => !a.hit).length : rd ? (meP.rides || []).reduce((t, r) => t + r.of - r.hits, 0) : hm ? (meP.flights || []).filter(f => !f.face).length : bw ? (meP.arrows || []).filter(a => !a.s).length : allT.filter(t => t.shownFoul).length, val = p => ky ? ENG.kyuHits(p) : bw ? X.total(p) : f4 ? ENG.fourTotal(p).total : ENG.bestOf(p);
  const tw = TAKEM(G.mode), tr = tw ? meP.take : null, wl = WALLM(G.mode), wr = wl ? meP.wall : null, bestTxt = tw ? tr.flags + ' of ' + tr.of + ' flags' : wl ? wr.held + ' of ' + wr.n + ' waves held' : sg ? Math.round(R.best * R.bt.n) + ' of ' + R.bt.n + ' jobs' : ky ? R.best + ' of ' + R.bt.n + ' hits' : rd ? R.best.toFixed(1) + ' hits a run' : hm ? R.best.toFixed(1) + ' pts a flight' : bw ? R.best.toFixed(1) + ' per arrow' : f4 ? R.best + ' pts' : R.best.toFixed(2) + ' m', medal = f4 ? ENG.fourMedal(R.best) : null;
  setTimeout(() => {
    if(G !== thisGame) return;
    const RC = GF.result({wrap: $('result'), card: $('result-card'), win: R.cleared, levelsText: FAIR ? (ky ? '🏠 Hall' : '🏠 Board') : null, icon: R.cleared ? '🏆' : L.icon,
      title: medal ? medal[1] + ' ' + medal[2] + ' Fling Four!' : tw ? (R.st === 3 ? 'Long before the bell!' : R.st === 2 ? 'Every flag is yours!' : tr.flags ? 'Flags for the camp!' : 'Lunch time came first') : wl ? (R.st === 3 ? 'Nobody touched the wall!' : wr.won ? 'The wall stands!' : 'The wall fell over') : R.cleared ? (R.st === 3 ? (sg ? 'Siege scientist!' : ky ? 'Calm and true!' : rd ? 'Horse archer!' : hm ? 'Ace pilot!' : bw ? 'Robin Hood aim!' : 'Gold-medal form!') : 'Goal reached!') : R.best > 0 ? (sg ? 'Good engineering!' : ky ? 'Good shooting!' : rd ? 'Good riding!' : hm ? 'Good flying!' : bw ? 'Good shooting!' : 'Good throwing!') : sg ? 'No jobs done — turn the dials and try again' : ky ? 'No hits — breathe and try again' : rd ? 'No hits — aim a little behind!' : hm ? 'No rings this time' : bw ? 'Every arrow missed' : 'Every throw was a foul',
      sub: (R.best ? (sg || wl || tw ? '' : ky ? '' : rd ? 'Average ' : bw ? 'Average ' : f4 ? 'Total ' : 'Best ') + bestTxt : tw ? '0 of ' + tr.of + ' flags' : 'No mark yet') + (tw ? (R.st === 3 ? '' : R.st === 2 ? ' · keep 40 % of the morning for ⭐⭐⭐' : ' · take them all to go up a level') : wl ? ' · ' + wr.hp + (wr.hp === 1 ? ' heart left' : ' hearts left') + (wr.won && R.st < 2 ? ' · keep 3 to go up a level' : '') : ' · goal ' + L.goal + L.unit) + (wl || tw ? '' : ps.length > 1 ? ' · ' + ['🥇', '🥈', '🥉', '4️⃣'][order.indexOf(meP)] + ' in the meet' : ''), stars: R.st,
      steps: GAME_STEPS, misses: fouls, first: thisGame.firstClear,
      score: bw ? X.score(R.bt.total, L.sizeMult, L.k) : f4 ? ENG.fourScore(R.best, L.sizeMult, L.k) : EM.score(R.best, L.sizeMult, L.k),
      stats: (tw ? [['🏰', tr.won + ' of ' + tr.n + (tr.n === 1 ? ' castle' : ' castles')], ['🎯', tr.hits + (tr.hits === 1 ? ' pie thrower' : ' pie throwers') + ' asleep'], ['🥧', tr.pied + (tr.pied === 1 ? ' robot' : ' robots') + ' got pie'], ['☀️', Math.round(tr.left) + ' s to spare']] : wl ? [['🏰', wr.stopped + (wr.stopped === 1 ? ' engine' : ' engines') + ' stopped'], ['🎯', wr.moving + (wr.moving === 1 ? ' moving hit' : ' moving hits')], ['🌟', wr.perfect + (wr.perfect === 1 ? ' bullseye' : ' bullseyes')]] : sg ? [['🧪', R.bt.total + ' pts · ' + R.bt.n + ' jobs'], ['🚩', R.form + ' close guess' + (R.form === 1 ? '' : 'es')]] : rd ? [['🐎', R.bt.total + ' pts · ' + R.bt.n + ' runs'], ['🎯', R.bt.xs + ' hits · ' + R.form + ' clean']] : ky ? [['🎌', R.best + ' / ' + R.bt.n + ' hits' + (ENG.kaichu(meP) ? ' · kaichū ×' + ENG.kaichu(meP) : '')], ['🍃', 'calm ' + R.form]] : hm ? [['🧭', R.bt.total + ' pts · ' + R.bt.n + ' flights'], ['💫', R.form + ' clean · ' + R.bt.xs + ' rings']] : bw ? [['🎯', R.bt.total + ' pts · ' + R.bt.n + ' arrows'], ['🔟', R.form + ' ten' + (R.form === 1 ? '' : 's') + ' · ' + R.bt.xs + ' X']] : f4 ? ENG.FOUR.order.map(k => [ENG.EVENTS[k].icon, R.bt.per[k].best ? R.bt.per[k].best.toFixed(1) + ' m · ' + R.bt.per[k].pts : '–']) : [['📏', R.best ? bestTxt : '–'], [L.icon, allT.length + ' throws']])
        .concat(bw ? [] : [['💪', 'form ' + R.form + '/20'], ['⭐', perfects + ' perfect']])
        .concat(tw ? (ps.length > 1 ? [['👥', ps.map(p => p.name + ' 🚩' + (p.own ? p.own.flags : 0)).join(' · ')]] : []) : wl ? (ps.length > 1 ? [['👥', ps.map(p => p.name + ' ' + (p.own ? p.own.stopped : 0)).join(' · ')]] : []) : ps.length > 1 ? [['🏅', order.map((p, i) => ['🥇', '🥈', '🥉', '4️⃣'][i] + ' ' + p.name + ' ' + (val(p) ? (f4 || bw ? val(p) : val(p).toFixed(1)) : '–')).join(' · ')]] : []),
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl), againText: thisGame.daily ? '🔄 Practise' : null,
      next: hasNext ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: FAIR ? (G.lvl === 4 ? '💀 Crown Round ▶' : FAIR.roundName(G.lvl + 1) + ' ▶') : G.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next level ▶'});
    // 🎀 fl-r2a: the Ribbon card — rosette in the round's colour · the rival's face reacts · Fair rank = ribbons won (🎌 the Quiet Hall: paper + ink)
    if(FAIR && RC && RC.el){ const rv = ps.find(p => p.rival), vi = rv ? val(rv) : 0, mi = val(meP), vs = !rv ? '' : mi === vi ? 'tie' : order.indexOf(meP) < order.indexOf(rv) ? 'beaten' : 'won';
      const got = Math.max((PROG(thisGame.mode)[S.player] || {}).unlocked || 0, R.cleared ? thisGame.lvl + 1 : 0);
      try{ FAIR.ribbon(RC.el, {round: thisGame.lvl, won: R.cleared, stars: R.st, rival: rv ? rv.rival : '', host: TAKEM(thisGame.mode) ? 'bastia' : '', vs, ribbons: got, hall: ky}); }catch(e){ console.warn('fair ribbon', e); }
      if(thisGame.daily && DLY){ const el = RC.el, h2 = el.querySelector('.gf-r-head h2'), rk = el.querySelector('.ff-rank'), h = document.createElement('div'); el.classList.add('fd-res'); if(rk) rk.remove(); const th = thisGame.daily === 'dthrow', sb = el.querySelector('.gf-r-sub'); if(sb) sb.textContent = th && !bw ? R.best.toFixed(1) + ' m · goal ' + L.goal + L.unit : (R.bt ? R.bt.total : 0) + ' points';
        const own = (thisGame.fresh || []).indexOf(meP.name) >= 0, ev = thisGame.mode, W = !own ? ['Just for fun', R.best > 0 ? 'Nice one!' : 'Try again!'] : !th ? ['Your arrows', R.best > 0 ? 'are in!' : 'flew past'] : ev === 'mounted' ? ['Your flags', R.best > 0 ? 'are up!' : 'wait for next time'] : ev === 'siegelab' ? ['Your bricks', R.best > 0 ? 'are in!' : 'wait for next time'] : ['Your plank', R.best > 0 ? 'is laid!' : 'fell in the water'];
        if(h2) h2.innerHTML = '<span class="g">' + W[0] + '</span> <br>' + W[1]; const b = el.querySelector('.ff-rival .bub'); if(b) b.textContent = !own ? 'Practice, practice! Your mark on the board stays.' : R.best > 0 ? (th ? (bw ? 'Hear, hear! The whole Fair is cheering!' : 'Hear, hear! The bridge grows!') : 'Hear, hear! Straight into the straw!') : 'Oh, bananas! A new notice comes tomorrow.';
        if(!own){ const n = $('save-note'); if(n) n.textContent = '📌 Your first mark of today stays on the board'; }
        h.innerHTML = DLY.panel(thisGame.daily, S.daily, {names: dailyNames(), me: S.player, fresh: thisGame.fresh, result: true, roundName: i => (FAIR.ROUNDS[i] || FAIR.ROUNDS[0]).short}); (el.querySelector('.ff-rival') || el.querySelector('.gf-r-top')).insertAdjacentElement('afterend', h); DLY.paint(h, myAvatar, drawPreviewCanvas); } }
  }, 200);
}

const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => w.daily ? saveDaily(w.name, w.daily, 1) : google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(w.game || GAME_ID, w.name, w.lvl, w.extra)); }
const BESTK = (name, lvl, k) => 'sp_' + GAME_ID + '_' + ({javelin: 'jav', shot: 'shot', hammer: 'ham', discus: 'disc'}[k || 'javelin']) + ':' + name + ':' + lvl;   // 🏆 record line per event (fl-c3a)
function bestMetres(name, lvl, k){ try{ return Number(localStorage.getItem(BESTK(name, lvl, k))) || 0; }catch(e){ return 0; } }
const bestAll = (name, lvl) => { const o = {}; ['javelin', 'shot', 'hammer', 'discus'].forEach(k => { o[k] = bestMetres(name, lvl, k); }); return o; };
function saveWin(name, lvlIdx, extra, tries, events, board){
  tries = tries || 0; const mine = name === S.player; board = board || GAME_ID; const PR = board === 'flingsiege' ? S.progSiege : board === 'flingbow' ? S.progBow : S.progress;   // 🏹 fl-c3b: the Flingbow board
  try{ Object.keys(events || {}).forEach(k => { const b = ENG.bestOf({throws: events[k] || []}); if(b > bestMetres(name, lvlIdx, k)) localStorage.setItem(BESTK(name, lvlIdx, k), String(+b.toFixed(2))); }); }catch(e){}
  const p = PR[name] || (PR[name] = {unlocked: 0, tokens: [], best: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best; PR[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending();
      javCheck(name); if(BOARD_IS_BOW(board)) bowCheck(name);
      if(!mine) return; const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = saveText(res); }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(name, lvlIdx, extra, tries + 1, null, board), 1200); return; }   // the record lines were already kept above
      writePending(readPending().concat([{name, lvl: lvlIdx, extra, game: board}]));
      if(!mine) return; const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = '⚠️ Could not save yet — it will be sent again next time.'; }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).saveLevelResult(board, name, lvlIdx, extra);
}
// 🗡️ fl-j2: after a save, ask which javelins this player owns now → "New javelin!" (on the result card for me, a toast for the others on this device)
function javCheck(name){ if(!JV || !(google.script.run.getMyItems)) return; const before = javOwned(name);
  google.script.run.withSuccessHandler(it => { if(!it || !it.ways) return; S.jav[name] = (it.ways.javskin || []).map(Boolean); const now = javOwned(name), fresh = now.filter(id => before.indexOf(id) < 0);
    if(!fresh.length) return; const txt = fresh.map(id => JV.BY[id].em + ' ' + JV.BY[id].name).join(' · '), note = $('save-note');
    UISound.play('unlock'); UI.toast('🗡️ ' + (name === S.player ? 'New javelin: ' : name + ' got a new javelin: ') + txt);
    if(note && name === S.player) note.insertAdjacentHTML('beforeend', '<br>🗡️ New javelin: <b>' + UI.esc(txt) + '</b> — pick it on the setup page!'); paintAllChips(); }).withFailureHandler(() => {}).getMyItems(name); }
const BOARD_IS_BOW = b => b === 'flingbow';
// 🏹 fl-c4a: after a Flingbow save, ask which bows this player owns now → "New bow!" (like the javelins)
function bowCheck(name){ if(!window.BowRack || !(google.script.run.getMyItems)) return; const before = ENG.bowsOwned(S.bows[name], 'basic');
  google.script.run.withSuccessHandler(it => { if(!it || !it.ways) return; S.bows[name] = (it.ways.bowrack || []).map(Boolean); const now = ENG.bowsOwned(S.bows[name], 'basic'), fresh = now.filter(k => before.indexOf(k) < 0);
    if(!fresh.length) return; const txt = fresh.map(k => BowRack.BY[k].em + ' ' + BowRack.BY[k].name).join(' · '), note = $('save-note');
    UISound.play('unlock'); UI.toast('🏹 ' + (name === S.player ? 'New bow: ' : name + ' got a new bow: ') + txt);
    if(note && name === S.player) note.insertAdjacentHTML('beforeend', '<br>🏹 New bow: <b>' + UI.esc(txt) + '</b> — pick it on the setup page!'); }).withFailureHandler(() => {}).getMyItems(name); }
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
      S.players = d.players || []; S.progress = d.progress || {}; S.progBow = d.progressBow || {}; S.progSiege = d.progressSiege || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.jav = d.javSkins || {}; S.bows = d.bowRack || {}; S.daily = d.flingDaily || null; dailyAt = Date.now();
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: pauseGame});
      flushPending();
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
