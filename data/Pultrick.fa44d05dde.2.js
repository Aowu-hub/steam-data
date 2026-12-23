
/* ================= ① CONFIG ================= */
const GAME_ID = 'pultrick', GAME_NAME = 'Pultrick', GAME_ICON = '🪝', GAME_VERSION = '0.3';
const GAME_GOAL = 'Build a pulley rig and lift the giant load with the lightest pull!';
const GAME_STEPS = ['understand', 'explore', 'plan', 'improvise'];
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Pultrick ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Lift the load with a rig you build yourself.',
  '① Pick a wheel and tap a hook. ② Tap the wheels in order to thread the rope: beam, load, beam, load. ③ Hold the button to pull.',
  'Every rope that holds the load shares the weight. More ropes = a lighter pull, but more rope to pull.'];
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});   // loader + menus in the player's look before the server answers
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const PE = window.PultrickEngine, ART = window.PultrickArt;
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
let G = null, rafId = 0, lockHandle = null;

/* ================= ② JOBS — the quests that are open now (data = PultrickQuests) ================= */
const LEVELS = ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'], LV_ICON = ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'];
const WORLDS = {H: {icon: '⚓', name: 'Old Harbour'}, T: {icon: '🌳', name: 'Treehouse Village'}, J: {icon: '🐘', name: 'Mud Jungle'}, S: {icon: '🎭', name: 'Stage House'}, M: {icon: '⛰️', name: 'Mountain Rescue'}, L: {icon: '🌕', name: 'Moon Base'}};
const OPEN = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'J3'];   // pul-r1c: all of Old Harbour + 1 jungle job
const job = id => (SCHOOL.find(l => l.q.id === id) || {}).q || PE.quest(id), titleOf = q => q.load.replace(/\b\w/g, c => c.toUpperCase());
const PARS = {}; const parOf = q => PARS[q.id] || (PARS[q.id] = PE.par(q));
const LOADS = PultrickLoads.LOADS, SCHOOL = PultrickSchool.LESSONS;   // sizes + drawings of the loads · 🎓 lesson words
const IMG = {}; Object.keys(ART || {}).forEach(k => { const i = new Image(); i.onload = () => { if(!$('scr-menu').classList.contains('hidden')) renderJobs(); }; i.src = ART[k].src; IMG[k] = i; });
/* 💾 the player's book: best points per job + Rig School lessons done. On this device AND on the server (Code.gs saveGameFile 'pultrick' slot 1), merged: the better one wins */
const bookKey = n => 'sp_pultrick_book:' + (n || S.player || '');
function book(n){ let b = null; try{ b = JSON.parse(localStorage.getItem(bookKey(n)) || 'null'); }catch(e){} b = b || {}; return {jobs: b.jobs || {}, school: b.school || {}, at: b.at || 0}; }
function mergeBook(a, b){ const o = {jobs: Object.assign({}, a.jobs), school: Object.assign({}, b.school, a.school), at: Math.max(a.at || 0, b.at || 0)}; Object.keys(b.jobs || {}).forEach(k => { o.jobs[k] = Math.max(o.jobs[k] || 0, b.jobs[k] || 0); }); return o; }
function saveBook(b, n){ b.at = Date.now(); const s = JSON.stringify(b); try{ localStorage.setItem(bookKey(n), s); }catch(e){} try{ google.script.run.withSuccessHandler(() => {}).withFailureHandler(() => {}).saveGameFile(n || S.player, GAME_ID, 1, JSON.stringify({meta: {title: Object.keys(b.jobs).length + ' jobs · ' + Object.keys(b.school).length + ' lessons'}, data: {jobs: b.jobs, school: b.school}, at: b.at})); }catch(e){} }
function loadBook(n){ try{ google.script.run.withSuccessHandler(r => { if(!r || !r.data) return; const m = mergeBook(book(n), {jobs: r.data.jobs, school: r.data.school, at: r.at}); try{ localStorage.setItem(bookKey(n), JSON.stringify(m)); }catch(e){} if(S.player === n && !G) renderJobs(); }).withFailureHandler(() => {}).loadGameFile(n, GAME_ID, 1); }catch(e){} }
const doneJobs = () => book().jobs;
/* lessons 1–3 open the jobs (whoever has lifted a job already keeps them open) */
const nextLesson = () => { const d = book().school; return SCHOOL.find(l => !d[l.n]) || null; }, jobsOpen = () => !nextLesson() || Object.keys(doneJobs()).length > 0;

/* ================= ③ JOB BOARD ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
}
function renderPlayers(){
  const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet. Add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function choosePlayer(name){
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : '';
  $('who-name').textContent = name; loadBook(name); renderJobs(); showScreen('menu'); openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, acts: [GAME_ID + '.pull', GAME_ID + '.place', GAME_ID + '.win'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: () => { Cover.hide(); renderJobs(); showScreen('menu'); if(!jobsOpen() && !Object.keys(book().school).length) startGame('L1'); } });   /* 🎓 the first time: straight into lesson 1 */ Cover.who = S.player; }
  Cover.show();
}
function renderJobs(){
  const box = $('jobs'), done = doneJobs(), sd = book().school, open = jobsOpen(), nx = nextLesson(); box.innerHTML = '';
  /* 🎓 Rig School first (🌟 Daily will hang above it) */
  box.insertAdjacentHTML('beforeend', '<div class="jb-world">🎓 Rig School</div>'); const sc = document.createElement('div'); sc.className = 'rs-cards'; box.appendChild(sc);
  SCHOOL.forEach(l => { const b = document.createElement('button'), ok = !!sd[l.n]; b.className = 'lesson' + (ok ? ' ok' : '') + (nx === l ? ' next' : ''); b.dataset.id = l.q.id; b.setAttribute('data-sound', 'pop');
    b.innerHTML = '<span class="n">' + (ok ? '⭐' : l.icon) + '</span><span class="t"><b>' + l.n + '. ' + UI.esc(l.title[0]) + '</b><span class="th">' + UI.esc(l.title[1]) + '</span></span>'; b.onclick = () => startGame(l.q.id); sc.appendChild(b); });
  Object.keys(WORLDS).forEach(w => { const list = OPEN.map(job).filter(q => q.w === w); if(!list.length) return;
    box.insertAdjacentHTML('beforeend', '<div class="jb-world">' + WORLDS[w].icon + ' ' + WORLDS[w].name + '</div>'); const row = document.createElement('div'); row.className = 'jb-cards'; box.appendChild(row);
    list.forEach(q => { const b = document.createElement('button'), l = LEVELS.indexOf(q.level); b.className = 'order' + (open ? '' : ' shut'); b.dataset.id = q.id; b.setAttribute('data-sound', 'pop');
      b.innerHTML = '<canvas width="208" height="192"></canvas><h3>' + UI.esc(titleOf(q)) + '</h3><div><div class="kg">' + q.kg + ' kg · lift ' + q.lift + ' m</div><span class="tag">' + LV_ICON[l] + ' ' + q.level + '</span></div><div class="q">' + UI.esc(q.en) + '<span class="th">' + UI.esc(q.th) + '</span></div>' +
        (done[q.id] ? '<div class="st">LIFTED ' + done[q.id] + '</div>' : open ? '' : '<div class="st shut">🎓 Lesson ' + nx.n + ' first</div>');
      const c = b.querySelector('canvas'), g2 = c.getContext('2d'), L = LOADS[q.load], k = Math.min(196 / L.w, 176 / L.h); drawLoad(g2, q, 104, 186, k); b.onclick = () => startGame(open ? q.id : nextLesson().q.id); row.appendChild(b); }); });
  $('jb-more').textContent = '📌 ' + ((window.PultrickQuests || []).length - OPEN.length) + ' more work orders are on the way';
}

/* ================= ④ PLAY — one board, three steps: ① hang wheels ② thread the rope ③ lift ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => backToMenu(), playing: () => !!(G && !G.over && G.wheels()), onLeave: () => stopMood(), pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => layout()});
const cv = $('cv'), g = cv.getContext('2d');
/* the plan in metres: x 0 = left edge, y 0 = floor (up is +) → px. The avatar stands left, the rig hangs over the load. */
const V = {w: 0, h: 0, dpr: 1, k: 100, ox: 0, fy: 0};
const R_OF = {S: 0.112, M: 0.148, L: 0.18, XL: 0.205}, GAP = 0.37, KID_X = 0.5, WINCH_AT = {x: 0.93, y: 0.78, r: 0.075};
const x0 = () => LOADS[G.q.load].x0 || 1.06;   // where the first beam hook hangs: a wide load needs room beside the kid
/* pulling UP from the deck: the rope starts on the LOAD, so the load wheels slide to the front of the beam wheels (G.up runs 0 → 1 while the kid climbs) */
const beamX = i => x0() + (i * 2 + (G.up || 0)) * GAP, loadXOf = i => x0() + (i * 2 + 1 - (G.up || 0)) * GAP;
const X = x => V.ox + x * V.k, Y = y => V.fy - y * V.k;
function topOf(q){ return LOADS[q.load].h + (LOADS[q.load].sling ? 0.22 : 0.16); }                    // the spreader bar the load wheels sit on (m over the floor, load on the ground)
function beamY(q){ return topOf(q) + 0.26 + q.lift + 0.44; }                                                  // centre of the beam wheels
const deckY = q => topOf(q) + 0.26 + q.lift - 0.1, DECK_X = 0.72, BEAM_X = 0.9;                               // the deck to climb on (jobs with q.up) · its edge · where the beam starts there
function kidAt(){ const u = G.up || 0; return {x: KID_X + (G.B.winch ? 0.02 : 0) - 0.27 * Math.sin(Math.PI * u), y: u ? deckY(G.q) * Math.max(0, Math.min(1, (u - 0.18) / 0.64)) : 0}; }
function slotXY(id){ const i = +id.slice(1), q = G.q; return id[0] === 'b' ? {x: beamX(i), y: beamY(q)} : {x: loadXOf(i), y: topOf(q) + 0.26 + G.h}; }
function worldW(){ const n = G.B.beam.length + G.B.load.length, L = LOADS[G.q.load]; return Math.max(3.1, x0() + (n - 1) * GAP + 0.32, x0() + GAP * (G.B.load.length > 1 ? 2 : 1) + L.w / 2 + 0.3); }
const headY = q => q.up ? deckY(q) + 1.46 : beamY(q) + 0.42;                                                  // the highest thing on the plan
function layout(){
  if(!G) return; const r = $('stage').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if(r.width < 2 || r.height < 2) return;
  V.w = Math.round(r.width); V.h = Math.round(r.height); V.dpr = dpr; cv.width = Math.round(V.w * dpr); cv.height = Math.round(V.h * dpr);
  const H = headY(G.q), WW = worldW(), floor = Math.max(16, V.h * 0.055); V.k = Math.min(V.w / WW, (V.h - floor - 6) / H); V.fy = V.h - floor; V.ox = (V.w - WW * V.k) / 2;
  G.paper = null;
}
if(window.ResizeObserver) new ResizeObserver(() => { if(G) layout(); }).observe($('stage')); addEventListener('resize', () => { if(G) layout(); });
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(G.paused) G.hold = false; if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
function pauseGame(){ setPaused(true, 'lock'); }

function startGame(id){ if(typeof id !== 'string') id = OPEN[id | 0] || OPEN[0];   /* the shared page tests start by number */
  cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide(); const q = job(id), LS = q.school ? SCHOOL[q.school - 1] : null; if(G) backToMenu();
  G = {q, LS, ropes: 0, lvl: Math.max(0, LEVELS.indexOf(q.level)), B: LS ? PultrickSchool.board(PE, q, 0) : PE.plan(q), pick: Object.keys(q.kit).filter(k => q.kit[k])[0], step: 'hang', h: 0, L: null, t: 0, last: performance.now(), t0: performance.now(), pz: {}, paused: false, hold: false, over: false,
    up: 0, guess: null, guesses: 0, tries: 0, cracks: 0, pop: {}, fx: [], shake: 0, tilt: 0, view: '2d', me: {who: {name: S.player, av: myAvatar()}, act: null}, wheels: () => PE.ids(G.B).length};
  if(LS){ G.step = q.school === 1 ? 'ready' : q.rope6 ? 'pick' : 'hang'; if(q.school === 2) G.pick = 'S'; } G.loadX = loadGoal();
  BAR.level(LS ? '🎓 Lesson ' + LS.n + ' of ' + SCHOOL.length : LV_ICON[G.lvl] + ' ' + q.level + ' · ' + titleOf(q)); BAR.score(0);
  showScreen('play'); BAR.fit(); layout(); if($('tack')) $('tack').src = ART.tack.src; $('slate').style.minHeight = ''; hint(LS ? 'says' : 'job'); $('slate').style.minHeight = Math.max(76, $('slate').offsetHeight) + 'px'; renderBelt(); layout(); hud(); G.mood = startMood();
  G.last = performance.now(); rafId = requestAnimationFrame(loop);
}
/* the load stands under the middle of its own wheels */
function loadGoal(){ const on = G.B.load.map((s, i) => s ? i : null).filter(i => i !== null), th = G.B.thread, z = th[th.length - 1]; if(!on.length && z) return beamX(+z.slice(1)) + R_OF[PE.slotOf(G.B, z).size] * 0.9 + 0.03;   // no wheel on the load: it hangs straight under the tied end
  const a = on.length ? on : G.B.load.map((s, i) => i); return a.length ? a.reduce((n, i) => n + loadXOf(i), 0) / a.length : x0() + R_OF.M; }
const SAY = {
  job: q => [q.en, q.th], says: q => G.LS.says, schoolhint: q => G.LS.hint || SAY.lift(q),
  hang: q => ['Pick a wheel below, then tap a <b>glowing hook</b>.' + (q.hooks && q.hooks < 3 ? ' One hook holds 2 wheels.' : ''), 'เลือกรอก แล้วแตะตะขอที่เรืองแสง' + (q.hooks && q.hooks < 3 ? ' ตะขอ 1 อันแขวนรอกได้ 2 ตัว' : '')],
  thread: q => q.up ? ['Start on the <b>beam</b> to pull DOWN, or on the <b>load</b> to climb the deck and pull UP!', 'เริ่มที่คาน = ดึงลง หรือเริ่มที่ของ = ปีนขึ้นไปดึงขึ้น!'] : ['Tap the wheels in rope order. Start on the <b>beam</b>, then the load, then the beam again.', 'แตะรอกตามลำดับเชือก: คาน → ของ → คาน'],
  guess: q => ['The rope is tied. How hard will the pull feel? <b>Guess first!</b>', 'ผูกเชือกแล้ว ทายก่อนว่าต้องออกแรงกี่กิโล!'],
  guessed: q => ['You said <b>' + G.guess + ' kg</b>. The scale says <b>' + G.st.res.pull.toFixed(0) + ' kg</b>! ' + (G.st.res.pull <= q.max ? 'Now lift it.' : 'That is too heavy for you.'), 'ทาย ' + G.guess + ' กก. ตาชั่งบอก ' + G.st.res.pull.toFixed(0) + ' กก.!'],
  ready: q => ['The rope is tied. <b>' + G.st.ropes + (G.st.ropes === 1 ? ' rope holds' : ' ropes hold') + '</b> the load. Now pull!', 'ผูกเชือกแล้ว มีเชือก ' + G.st.ropes + ' เส้นช่วยรับน้ำหนัก ดึงเลย!'],
  lift: q => ['Hold the button and keep pulling!', 'กดค้างไว้แล้วดึงต่อไป!'],
  'beam first': q => ['The rope starts in your hands, so it goes <b>up to the beam</b> first.', 'เชือกเริ่มจากมือเรา ต้องขึ้นไปที่คานก่อน'],
  'load next': q => ['It came over the beam. Now it goes <b>down to a wheel on the load</b>.', 'พ้นคานแล้ว ต่อไปลงไปที่รอกบนของ'],
  'beam next': q => ['It went under the load wheel. Now it goes <b>up to the beam</b>.', 'ลอดรอกที่ของแล้ว ต่อไปขึ้นไปที่คาน'],
  'none left': q => ['That size is all used. Pick another wheel.', 'รอกขนาดนี้หมดแล้ว เลือกขนาดอื่นนะ'],
  loose: q => ['One wheel has no rope yet. Tap it, or take it off.', 'ยังมีรอกที่ไม่มีเชือก แตะเพื่อร้อยเชือก หรือถอดออก'],
  heavy: q => ['Too heavy! Your pull must be <b>' + q.max + ' kg</b> or less, this rig needs <b>' + G.L.res.pull.toFixed(0) + ' kg</b>. Get more ropes to share it.', 'หนักไป! ต้องดึงไม่เกิน ' + q.max + ' กก. เพิ่มเชือกมาช่วยกันรับน้ำหนัก'],
  crack: q => ['Crack! A small wheel had too much weight. Try a bigger one there.', 'รอกแตก! ตัวเล็กรับน้ำหนักไม่ไหว ลองตัวใหญ่ขึ้น'],
  beam: q => ['The beam is bending! Use a rig that puts less weight on it.', 'คานจะหักแล้ว! ลดน้ำหนักบนคานหน่อย'], rope: q => ['Out of rope! Fewer ropes on the load need less rope.', 'เชือกหมด! ใช้เชือกรับน้ำหนักน้อยเส้นลง'], no3d: q => ['The 3D view needs the internet. Your plan works fine without it!', 'มุมมอง 3D ต้องใช้อินเทอร์เน็ต แต่แบบแปลนเล่นได้ตามปกติ'],
  overgreen: q => G.LS.end[G.st.ropes],
  hooks: q => ['Not enough hooks for this rig.', 'ตะขอไม่พอ']
};
function hint(k, warn){ const m = SAY[k] ? SAY[k](G.q) : [k, '']; $('msg').innerHTML = m[0] + (m[1] ? '<small>' + m[1] + '</small>' : ''); $('slate').classList.toggle('warn', !!warn); }
/* a predict job keeps its pull secret until the guess is in */
const secret = () => G.q.kind === 'predict' && G.guess == null;
/* the toolbelt (wheels + winch) and the one big button of the step */
function renderBelt(){
  const q = G.q, left = PE.left(q, G.B), box = $('tools'), st = G.st = PE.state(q, G.B); box.innerHTML = '';
  if(G.step !== 'ready' && G.step !== 'lift') G.guess = null;   /* a new rig = a new guess */
  const G_ = G.step === 'ready' && secret(); if(G_){ /* 🤔 guess the pull first */ G.g0 = G.g0 || 100; const show = () => { $('g-val').innerHTML = G.g0 + ' kg'; $('btn-big').textContent = '🤔 I guess ' + G.g0 + ' kg!'; };
    [-50, -5, 0, 5, 50].forEach(d => { const b = document.createElement(d ? 'button' : 'div'); b.className = d ? 'tool step' : 'g-val'; if(d){ b.setAttribute('data-sound', 'tick'); b.textContent = (d > 0 ? '+' : '−') + Math.abs(d); b.dataset.d = d; b.onclick = () => { G.g0 = Math.max(5, Math.min(700, G.g0 + d)); show(); }; } else { b.id = 'g-val'; b.textContent = G.g0 + ' kg'; } box.appendChild(b); }); }
  else if(q.rope6) [1, 2, 3].forEach(n => { const b = document.createElement('button'); b.className = 'tool ropes' + (G.ropes === n ? ' on' : '') + (G.tries >= 2 && n === 3 && G.step !== 'lift' ? ' glow' : ''); b.dataset.n = n; b.setAttribute('data-sound', 'pop'); b.innerHTML = '<span>' + n + (n > 1 ? ' ropes' : ' rope') + '<small>เชือก ' + n + ' เส้น</small></span>'; b.onclick = () => { if(G.step === 'lift') return; G.ropes = n; G.B = PultrickSchool.board(PE, q, n); G.B.thread.concat().forEach(id => { G.pop[id] = G.t; }); G.step = 'ready'; act('place'); hud(); renderBelt(); }; box.appendChild(b); });
  else if(q.school === 1) box.innerHTML = '';
  else Object.keys(q.kit).filter(k => !(q.school === 2 && k !== 'S')).forEach(k => { const b = document.createElement('button'), n = left[k]; b.className = 'tool' + (G.step === 'hang' && G.pick === k ? ' on' : '') + (n > 0 ? '' : ' out'); b.dataset.k = k; b.setAttribute('data-sound', 'pop');
    b.innerHTML = '<canvas width="88" height="88"></canvas><span>' + k + ' ×' + n + '<small>holds ' + PE.SIZES[k].hold + ' kg</small></span>'; drawWheel(b.querySelector('canvas').getContext('2d'), 44, 44, {S: 25, M: 31, L: 37, XL: 41}[k], k, 0.3); b.setAttribute('aria-label', k + ' wheel, ' + n + ' left');
    b.onclick = () => { if(G.step === 'lift') return; G.pick = k; G.step = 'hang'; hint(n > 0 ? 'hang' : 'none left'); renderBelt(); }; box.appendChild(b); });
  (G_ ? [] : q.winch || []).forEach(k => { const b = document.createElement('button'), on = G.B.winch === k; b.className = 'tool' + (on ? ' on' : ''); b.dataset.k = 'winch'; b.setAttribute('data-sound', 'pop'); b.innerHTML = '<canvas width="88" height="88"></canvas><span>Winch<small>' + (on ? 'tap = take off' : 'counts as ' + PE.WINCH[k].count) + '</small></span>';
    drawWinch(b.querySelector('canvas').getContext('2d'), 44, 40, 26, 0.6, [72, 16]); b.onclick = () => { if(G.step === 'lift') return; G.B.winch = on ? null : k; if(!on) act('place'); hud(); renderBelt(); }; box.appendChild(b); });
  const a = $('acts'); a.innerHTML = '';
  const small = (t, fn, id) => { const b = document.createElement('button'); b.className = 'smallb'; b.id = id; b.innerHTML = t; b.setAttribute('data-sound', 'pop'); b.onclick = fn; a.appendChild(b); };
  const big = document.createElement('button'); big.className = 'bigb'; big.id = 'btn-big'; big.setAttribute('data-sound', 'none');
  if(G_){ small('🛞 Wheels', () => { G.step = 'hang'; hint('hang'); renderBelt(); }, 'btn-wheels'); big.textContent = '🤔 I guess ' + G.g0 + ' kg!'; big.onclick = () => { G.guess = G.g0; G.guesses++; UISound.play('success'); act('place'); hint('guessed', st.res.pull > q.max); hud(); renderBelt(); }; }
  else if(G.step === 'pick' || (q.school === 2 && G.step === 'hang')){ big.textContent = '💪 Lift! ยก!'; big.disabled = true; }
  else if(G.step === 'hang'){ if(st.wheels) small('🧹 Clear', () => { G.B = PE.plan(q); hint('hang'); hud(); renderBelt(); }, 'btn-clear'); big.textContent = '🪢 Thread the rope'; big.disabled = !G.wheels(); big.onclick = () => { UISound.play('pop'); G.step = 'thread'; hint(PE.state(q, G.B).phase === 'ready' ? (q.kind === 'predict' ? 'guess' : 'ready') : 'thread'); if(PE.state(q, G.B).phase === 'ready') G.step = 'ready'; renderBelt(); }; }
  else if(G.step === 'thread'){ small('🛞 Wheels', () => { G.step = 'hang'; hint('hang'); renderBelt(); }, 'btn-wheels'); big.textContent = '🪢 ' + G.B.thread.length + ' of ' + G.wheels() + ' threaded'; big.disabled = true; }
  else { if(G.step === 'ready' && !q.school) small('🛞 Wheels', () => { G.step = 'hang'; hint('hang'); renderBelt(); }, 'btn-wheels');
    big.textContent = q.rope6 ? '💪 Lift! ยก!' : G.B.winch ? '⚙️ Hold to crank!' : G.B.dir === 'up' ? '💪 Hold to pull UP!' : '💪 Hold to pull!'; const on = e => { e.preventDefault(); big.classList.add('down'); try{ big.setPointerCapture(e.pointerId); }catch(x){} if(G.up !== (G.B.dir === 'up' ? 1 : 0)) return; if(G.step === 'ready') beginLift(); G.hold = true; }, off = () => { big.classList.remove('down'); if(G) G.hold = !!(G.q.rope6 && G.step === 'lift'); };   /* the rope trade: one tap pulls all 6 m */
    big.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => big.addEventListener(t, off)); }
  a.appendChild(big);
  const t3 = $('tag3d'), rd = st.phase === 'ready'; t3.classList.toggle('hidden', G.view !== '3d'); t3.classList.toggle('bad', rd && !secret() && st.res.pull > q.max); t3.innerHTML = '💪 ' + (rd && !secret() ? st.res.pull.toFixed(0) + ' kg' : '?') + '<small>you: ' + q.max + ' kg</small>';
  const b3 = $('btn-3d'); b3.classList.remove('hidden'); b3.textContent = G.view === '3d' ? '📐 Plan' : '🧊 3D'; b3.onclick = () => setView(G.view === '3d' ? '2d' : '3d');
}
/* 🧊 3D Test: the SAME board and the SAME running lift, drawn in 3D by PultrickView3D */
async function setView(v){ const me = G; if(v === '3d' && !(await load3D())){ if(G === me) hint('no3d', true); return; } if(G !== me || !G) return;
  G.view = v; $('view3d').classList.toggle('hidden', v !== '3d'); if(v === '3d') PultrickView3D.open($('view3d'), G, {avatar: myAvatar(), player: S.player}); else if(window.PultrickView3D) PultrickView3D.close(); renderBelt(); }
/* 🧊 the 3D files sit asleep in <template id="t3d"> (a browser neither loads nor runs what is in there) and wake on the first 🧊 tap, one after the other.
   Online each include is <script src + integrity> + a backup line SP_NET.alt(file, backup url, …); in the 📲 offline app and in tests the whole file is inline. */
let W3 = null;
function load3D(){ if(window.PultrickView3D) return Promise.resolve(true); if(W3) return W3;
  const run = el => new Promise(ok => { const s = document.createElement('script'); if(el.id) s.id = el.id; if(!el.getAttribute('src')){ s.textContent = el.textContent; document.head.appendChild(s); return ok(true); }
    const go = (url, next) => { const t = document.createElement('script'); t.charset = 'utf-8'; if(el.id) t.id = el.id; if(el.getAttribute('integrity')){ t.integrity = el.getAttribute('integrity'); t.crossOrigin = 'anonymous'; } t.onload = () => ok(true); t.onerror = () => { t.remove(); next(); }; t.src = url; document.head.appendChild(t); };
    const alt = el.nextElementSibling && /SP_NET\.alt\('[^']*','([^']*)'/.exec(el.nextElementSibling.textContent || ''); go(el.getAttribute('src'), () => alt ? go(alt[1], () => ok(false)) : ok(false)); });
  W3 = (async () => { try{ UI.KINDS.pultrick3d = ['🪝', 'Building your rig for real', 'bob']; UI.loading('pultrick3d'); }catch(e){}
    try{ if(navigator.onLine === false || !document.createElement('canvas').getContext('webgl2')) throw new Error('no internet or no WebGL'); await import('three');
      for(const el of [...$('t3d').content.children]){ const tx = el.textContent || ''; if(el.tagName === 'SCRIPT'){ if(!el.getAttribute('src') && /^\s*(window\.SP_NET\|\||SP_NET\.alt\()/.test(tx)) continue; if(!(await run(el))) throw new Error('3D file did not load: ' + el.getAttribute('src')); } else document.head.appendChild(el.cloneNode(true)); }
      return !!window.PultrickView3D; }
    catch(e){ console.warn('[pultrick3d]', e && e.message || e); try{ UI.loaded(); }catch(x){} W3 = null; return false; } })(); return W3; }
addEventListener('keydown', e => { if(e.code === 'Space' && G && !G.paused && !e.repeat && (G.step === 'ready' || G.step === 'lift')){ e.preventDefault(); if(G.step === 'ready') beginLift(); G.hold = true; } });
addEventListener('keyup', e => { if(e.code === 'Space' && G) G.hold = false; });
/* a tap on the plan: the nearest hook inside a thumb's reach */
cv.addEventListener('pointerdown', e => { if(!G || G.paused || G.over || G.step === 'lift' || (G.q.school && G.q.school !== 2)) return; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let best = null, bd = Math.max(34, V.k * 0.24);
  G.B.beam.map((s, i) => 'b' + i).concat(G.B.load.map((s, i) => 'l' + i)).forEach(id => { const p = slotXY(id), d = Math.hypot(X(p.x) - px, Y(p.y) - py); if(d < bd){ bd = d; best = id; } }); if(best) tapHook(best); });
function tapHook(id){ const q = G.q, B = G.B, s = PE.slotOf(B, id);
  if(q.school === 2){ if(id[0] !== 'l' || s) return; PE.place(q, B, id, 'S'); G.pop[id] = G.t; act('place'); UISound.play('success'); PE.tap(q, B, 'b0'); PE.tap(q, B, id); G.step = 'ready'; hud(); hint('ready'); renderBelt(); return; }
  if(G.step === 'hang'){
    if(!s){ const r = PE.place(q, B, id, G.pick); if(!r.ok){ UISound.play('error'); hint(r.why, true); return; } G.pop[id] = G.t; act('place'); UISound.play('pop'); if(!(PE.left(q, B)[G.pick] > 0)){ const n = Object.keys(q.kit).find(k => PE.left(q, B)[k] > 0); if(n) G.pick = n; } hint('hang'); }
    else { PE.remove(B, id); UISound.play('drop'); }
  } else { const r = PE.tap(q, B, id); if(!r.ok){ if(r.why !== 'used' && r.why !== 'empty'){ UISound.play('error'); hint(r.why, true); } return; } G.pop[id] = G.t; UISound.play(r.off ? 'drop' : 'pop');
    const st = PE.state(q, B); G.step = st.phase === 'ready' ? 'ready' : 'thread'; G.st = st; hint(st.phase === 'ready' ? (secret() ? 'guess' : 'ready') : 'thread'); if(st.phase === 'ready') UISound.play('success'); }
  hud(); renderBelt(); }
function hud(){ const st = G.st = PE.state(G.q, G.B), p = parOf(G.q); BAR.count('wheels', '🛞', st.wheels, 'Wheels used'); const Q = G.q, lim = Q.rope || Q.rope6, rd = st.phase === 'ready'; BAR.count('rope', '📏', G.L ? G.L.pulled.toFixed(1) + (lim ? '/' + lim : '') + ' m' : rd && !Q.rope6 ? st.res.rope.toFixed(1) + ' m' : (Q.rope6 || 0) + ' m', 'Rope to pull');
  /* the job's own limits, on the slate: red when this rig breaks them */ const c = []; if(Q.rope) c.push(['📏 rope: ' + (rd ? st.res.rope.toFixed(0) : '?') + ' of ' + Q.rope + ' m', rd && st.res.rope > Q.rope + 1e-9]); if(Q.beamMax) c.push(['🪵 beam: ' + (rd ? st.res.beam.toFixed(0) : '?') + ' of ' + Q.beamMax + ' kg', rd && st.res.beam > Q.beamMax]);
  $('lims').innerHTML = c.map(x => '<span class="' + (x[1] ? 'bad' : rd ? 'ok' : '') + '">' + x[0] + '</span>').join(''); $('lims').classList.toggle('hidden', !c.length); }
function beginLift(){ if(G.step !== 'ready') return; G.step = 'lift'; G.tries++; G.L = G.q.rope6 ? PultrickSchool.ropeTrade(PE, G.q, G.B) : PE.lift(G.q, G.B); G.stroke = null; hint('lift'); renderBelt(); }
/* one stroke: the hands go down (or the handle goes round) and the rope runs with them */
const STROKE = {pull: {ms: 590, a: 0.07, b: 0.4, m: 0.42}, crank: {ms: 560, a: 0.0, b: 0.56, m: 0.6}}; STROKE.heave = STROKE.pull;
/* rope per stroke: a big winch and the rope trade run faster, or the arms would work for half a minute */
const perStroke = () => STROKE[G.B.winch ? 'crank' : 'pull'].m * (G.B.winch === 'L' ? 2.6 : G.q.rope6 ? 1.7 : 1), CRANK_M = () => 0.6 * (G.B.winch === 'L' ? 2.6 : 1);   // CRANK_M = m of rope for one turn of the handle
function stepLift(dt){
  const L = G.L; if(!L || G.failT || L.done) return; const kind = G.B.winch ? 'crank' : G.B.dir === 'up' ? 'heave' : 'pull', K = STROKE[kind], M = perStroke();
  if(!G.stroke){ if(!G.hold) return; if(L.fail && L.fail.at === 0){ failLift(); return; } G.stroke = {t: 0}; act(kind); }
  const s = G.stroke, t0 = s.t, sm = t => { const u = Math.max(0, Math.min(1, (t - K.a) / (K.b - K.a))); return kind === 'crank' ? u : u * u * (3 - 2 * u); }; s.t += dt;
  L.pull((sm(s.t) - sm(t0)) * M); G.h = L.h; hud(); if(sm(t0) < 0.5 && sm(s.t) >= 0.5) UISound.play('tick');
  if(L.fail && L.fail.hit){ failLift(); return; } if(L.done){ if(G.LS) endLesson(); else winLift(); return; } if(s.t * 1000 >= K.ms) G.stroke = null; }
function failLift(){ const k = G.L.fail.kind; G.failT = G.t; G.hold = false; G.failH = G.h; G.stroke = null; act(k === 'crack' || k === 'beam' ? 'crack' : 'strain'); if(k === 'crack') G.cracks++; UISound.play(k === 'crack' ? 'boom' : 'error'); G.shake = 1; hint(k, true); }
function winLift(){ G.stroke = null; G.hold = false; G.over = true; G.overT = G.t; party(); setTimeout(((me) => () => { if(G === me) finishGame(); })(G), 1500); }
function party(){ act('win'); UISound.play('win'); for(let i = 0; i < 26; i++){ const a = Math.random() * 6.28, v = 0.8 + Math.random() * 1.6; G.fx.push({x: G.loadX, y: topOf(G.q) + G.h, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, t: 0, c: ['#FFD979', '#FFF3D6', '#F08A5B', '#8FD3C4'][i % 4]}); } }
/* 🎓 the end of a lesson: green = the line to keep + why · the wrong number of ropes = what happened + try again */
function endLesson(){ const L = G.L, ok = !G.q.rope6 || L.right, me = G; G.stroke = null; G.hold = false; G.over = true; G.overT = G.t; if(ok){ party(); const b = book(); b.school[G.LS.n] = b.school[G.LS.n] || Date.now(); saveBook(b); } else { act(L.ropes === 1 ? 'crack' : 'strain'); UISound.play(L.ropes === 1 ? 'boom' : 'error'); G.shake = L.ropes === 1 ? 1 : 0; hint('overgreen', true); }
  setTimeout(() => { if(G === me) lessonCard(ok); }, ok ? 1300 : 1900); }
function lessonCard(ok){ const l = G.LS, E = l.end && l.end[G.st.ropes], two = (a, c) => '<p class="' + c + '">' + UI.esc(a[0]) + '<span class="th">' + UI.esc(a[1]) + '</span></p>', c = $('result-card'), last = l.n >= SCHOOL.length;
  c.innerHTML = '<div class="lsn"><img alt="Tack the gull" src="' + ART.tack.src + '"><div class="lsn-star">' + (ok ? '⭐' : '📏') + '</div><h2>' + (ok ? UI.esc(l.title[0]) : 'Almost!') + '</h2>' + (ok ? two(l.keep, 'keep') + (E ? two(E, 'why') : two(l.why, 'why')) : two(E, 'keep') + (G.tries >= 2 ? two(l.hint, 'why') : '')) + '<div class="lsn-b"></div></div>';
  const add = (id, t, th, fn, main) => { const b = document.createElement('button'); b.id = id; b.className = main ? 'bigb' : 'smallb'; b.setAttribute('data-sound', 'pop'); b.innerHTML = t + ' <small>' + th + '</small>'; b.onclick = fn; c.querySelector('.lsn-b').appendChild(b); };
  if(ok){ add('ls-again', '🔁 Again', 'ลองอีกครั้ง', () => startGame(G.q.id)); $('ls-again').setAttribute('aria-label', 'Try again'); if(last) add('ls-next', '📌 Job Board', 'ไปรับงาน', () => backToMenu(), true); else add('ls-next', 'Next lesson', 'บทต่อไป', () => startGame('L' + (l.n + 1)), true); }
  else add('ls-again', 'Try again', 'ลองอีกครั้ง', () => { const n = G.tries, id = G.q.id; startGame(id); G.tries = n; if(n >= 2) hint('schoolhint'); renderBelt(); }, true);
  $('result').classList.remove('hidden'); }

/* ================= ⑤ ACTS — every action = 3–5 beats with one contact (AvatarActs 🎭 BLOCK `pultrick`) ================= */
function act(k){ const A = G.me; if(typeof Acting === 'undefined' || !Acting.act(GAME_ID + '.' + k)) return; A.act = {k, run: Acting.play(A.who, GAME_ID + '.' + k, {t0: G.t, from: A.act && A.act.run.last || undefined})}; A.act.run.at(G.t); }
/* where the front hand is, avatar units from the feet (the same maths as AvatarActing's handAt, which is private) */
function handOf(P){ const Q = Object.assign({armR: 0.15}, window.Motion && Motion.REAL_ARMS && Motion.realPose ? Motion.realPose(Object.assign({armR: 0.15}, P)) : P), h = AKJ.frontHand(Q, 1, 16), o = (Q.twist || Q.shrugR || Q.real) && window.Motion && Motion.shoulderOff ? Motion.shoulderOff(Q, 'R') : [0, 0]; let x = h[0] + o[0], y = h[1] + o[1];
  const rot = (cx, cy, a) => { const dx = x - cx, dy = y - cy, c = Math.cos(a), s = Math.sin(a); x = cx + dx * c - dy * s; y = cy + dx * s + dy * c; }; if(Q.bend) rot(0, -20, Q.bend); if(Q.rot) rot(0, 0, Q.rot); return [x * (Q.sx || 1) + (Q.shift || 0), y * (Q.sy || 1) + (Q.dy || 0)]; }
const restPose = () => { const k = G.step === 'ready' || G.step === 'lift' ? (G.B.winch ? 'crankU' : G.B.dir === 'up' ? (G.up === 1 ? 'scoop' : 'stand') : 'grip') : 'stand'; return Acting.pose(GAME_ID + '.p.' + k) || {}; };

/* ================= the loop ================= */
function loop(now){ if(!G) return; const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now; if(!G.paused) tick(dt); if(G.view === '2d') draw(); else window.PultrickView3D && PultrickView3D.frame(dt); rafId = requestAnimationFrame(loop); }
function tick(dt){ G.t += dt;
  { const to = G.B.dir === 'up' ? 1 : 0; if(G.up !== to){ G.up = to > G.up ? Math.min(1, G.up + dt / 1.1) : Math.max(0, G.up - dt / 0.8); if(!G.me.act) act('climb'); if(G.up === to) G.me.act = null; } } G.loadX += (loadGoal() - G.loadX) * Math.min(1, dt * 9); G.shake = Math.max(0, G.shake - dt * 2.2); if(G.step === 'lift') stepLift(dt);
  if(G.me.act){ const f = G.me.act.run.at(G.t); if(f.done) G.me.act = null; }
  if(G.failT != null && G.L && !G.over){ const u = G.t - G.failT, k = G.L.fail.kind; if(k !== 'rope'){ const d = Math.min(1, u / 0.28); G.h = G.failH * (1 - d * d); }   /* the load drops back */
    if(u > (k === 'heavy' ? 1.5 : 1.3)){ G.L = null; G.failT = null; G.h = 0; G.step = 'hang'; hud(); renderBelt(); } }
  G.fx = G.fx.filter(p => (p.t += dt) < 1.1); G.fx.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 3.4 * dt; }); }

/* ================= ⑥ DRAWING — blueprint paper, chalk lines, painted wood + brass on top ================= */
function drawWheel(g, x, y, r, k, a, o){ o = o || {}; g.save(); g.translate(x, y); if(o.pop) g.scale(o.pop, o.pop);
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#6E4526'; g.fill(); g.beginPath(); g.arc(0, 0, r * 0.93, 0, 7); const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, '#E9B878'); gr.addColorStop(1, '#B4773F'); g.fillStyle = gr; g.fill();
  g.beginPath(); g.arc(0, 0, r * 0.78, 0, 7); g.lineWidth = Math.max(1, r * 0.05); g.strokeStyle = 'rgba(94,59,33,.65)'; g.stroke();
  g.rotate(a || 0); g.fillStyle = '#7A4C2A'; for(let i = 0; i < 4; i++){ g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.14, r * 0.17, 0, 0, 7); g.fill(); } g.rotate(-(a || 0));
  g.beginPath(); g.arc(0, 0, r * 0.36, 0, 7); const b = g.createRadialGradient(-r * 0.12, -r * 0.14, 0, 0, 0, r * 0.36); b.addColorStop(0, '#FFF0BE'); b.addColorStop(0.5, '#E2B04A'); b.addColorStop(1, '#9A6B1E'); g.fillStyle = b; g.fill(); g.lineWidth = Math.max(1, r * 0.05); g.strokeStyle = '#6B4712'; g.stroke();
  if(k){ g.fillStyle = '#4A2D0C'; g.font = '700 ' + Math.round(r * (k.length > 1 ? 0.36 : 0.46)) + 'px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k, 0, r * 0.03); } g.restore(); }
/* the winch: drum + ratchet + a handle that always reaches the hand */
function drawWinch(g, x, y, r, a, hand){ const w = Math.max(2, r * 0.22); g.save(); g.lineCap = 'round';
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#5B6B70'; g.fill(); g.lineWidth = w * 0.5; g.strokeStyle = '#2E3A3E'; g.stroke();
  for(let i = 0; i < 10; i++){ const b = a + i * Math.PI / 5; g.beginPath(); g.moveTo(x + Math.cos(b) * r, y + Math.sin(b) * r); g.lineTo(x + Math.cos(b) * r * 1.2, y + Math.sin(b) * r * 1.2); g.lineWidth = w * 0.8; g.strokeStyle = '#2E3A3E'; g.stroke(); }
  g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.fillStyle = '#D8B47A'; g.fill(); g.lineWidth = Math.max(1, w * 0.3); g.strokeStyle = '#8A6534'; g.stroke();
  g.beginPath(); g.moveTo(x, y); g.lineTo(hand[0], hand[1]); g.lineWidth = w; g.strokeStyle = '#2E3A3E'; g.stroke(); g.lineWidth = w * 0.55; g.strokeStyle = '#8FA2A8'; g.stroke();
  g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fillStyle = '#E2B04A'; g.fill(); g.beginPath(); g.arc(hand[0], hand[1], w * 0.95, 0, 7); g.fillStyle = '#B4773F'; g.fill(); g.lineWidth = Math.max(1, w * 0.3); g.strokeStyle = '#5E3B21'; g.stroke(); g.restore(); }
/* a load standing with its feet at (x, y) px, k = px per metre */
function drawLoad(g, q, x, y, k){ PultrickLoads.draw(g, q, x, y, k, IMG[LOADS[q.load].art]); }
/* the paper (grid, margin notes, floor line, beam) is drawn once per layout */
function paper(){ const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const p = c.getContext('2d'); p.scale(V.dpr, V.dpr); const k = V.k, q = G.q;
  let gr = p.createRadialGradient(V.w * 0.5, V.h * 0.4, 0, V.w * 0.5, V.h * 0.5, Math.max(V.w, V.h) * 0.75); gr.addColorStop(0, '#2C6590'); gr.addColorStop(1, '#1A4567'); p.fillStyle = gr; p.fillRect(0, 0, V.w, V.h);
  const st = k * 0.1; for(let x = V.ox % st - st, i = 0; x < V.w; x += st, i++){ const m = Math.round((x - V.ox) / st) % 5 === 0; p.fillStyle = m ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.055)'; p.fillRect(Math.round(x), 0, 1, V.h); }
  for(let y = V.fy % st - st; y < V.h; y += st){ const m = Math.round((y - V.fy) / st) % 5 === 0; p.fillStyle = m ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.055)'; p.fillRect(0, Math.round(y), V.w, 1); }
  /* floor: dock planks or mud */
  if(q.w === 'J'){ p.fillStyle = '#6B4A2E'; p.beginPath(); p.moveTo(0, V.fy + 2); for(let x = 0; x <= V.w; x += 12) p.lineTo(x, V.fy + Math.sin(x * 0.045) * 2.2); p.lineTo(V.w, V.h); p.lineTo(0, V.h); p.closePath(); p.fill(); p.fillStyle = '#4F341E'; for(let i = 0; i < 9; i++){ p.beginPath(); p.ellipse((i * 137 + 40) % V.w, V.fy + 9 + (i % 2) * 7, 16 + i % 3 * 7, 3, 0, 0, 7); p.fill(); } }
  else { p.fillStyle = '#8A5A34'; p.fillRect(0, V.fy, V.w, V.h - V.fy); p.fillStyle = '#B07B49'; p.fillRect(0, V.fy, V.w, 4); p.fillStyle = '#5E3B21'; for(let x = V.ox % (k * 0.5) - k * 0.5; x < V.w; x += k * 0.5) p.fillRect(x, V.fy, 2, V.h); }
  /* beam: harbour timber · jungle branch */
  const by = Y(beamY(q) + 0.3), bh = k * 0.15;
  if(q.w === 'J'){ p.fillStyle = '#6E4A2B'; p.beginPath(); p.moveTo(-6, by - bh * 0.62); for(let x = 0; x <= V.w + 8; x += 20) p.lineTo(x, by - bh * 0.62 + Math.sin(x * 0.03) * bh * 0.12); p.lineTo(V.w + 8, by + bh * 0.5); for(let x = V.w; x >= -4; x -= 20) p.lineTo(x, by + bh * 0.5 + Math.sin(x * 0.04 + 1) * bh * 0.1); p.lineTo(-6, by + bh * 0.5); p.closePath(); p.fill(); p.strokeStyle = '#3F2815'; p.lineWidth = 2; p.stroke(); p.strokeStyle = 'rgba(40,24,12,.5)'; for(let i = 0; i < 3; i++){ p.beginPath(); p.moveTo(0, by - bh * 0.3 + i * bh * 0.28); for(let x = 0; x <= V.w; x += 24) p.lineTo(x, by - bh * 0.3 + i * bh * 0.28 + Math.sin(x * 0.05 + i) * 2); p.stroke(); }
    for(let i = 0; i < V.w / 46; i++){ const x = i * 46 + (i % 2) * 14; for(let j = -1; j < 2; j++){ p.save(); p.translate(x, by - bh * 0.55); p.rotate(j * 0.7 + (i % 3 - 1) * 0.2); p.fillStyle = ['#3F7D4A', '#59A05E', '#2F6640'][(i + j + 3) % 3]; p.beginPath(); p.ellipse(0, -11, 6.5, 14, 0, 0, 7); p.fill(); p.restore(); } } }
  else { gr = p.createLinearGradient(0, by - bh / 2, 0, by + bh / 2); gr.addColorStop(0, '#B98350'); gr.addColorStop(1, '#7A4C2A'); const bx = q.up ? X(BEAM_X) : -3, old = q.beamMax ? 1 : 0; if(q.up){ /* the beam ends beside the deck: iron rods hold it from above */ p.strokeStyle = '#2E3A3E'; p.lineWidth = Math.max(4, k * 0.05); p.beginPath(); for(const x of [bx + k * 0.12, Math.min(V.w - k * 0.12, X(worldW() - 0.12))]){ p.moveTo(x, -4); p.lineTo(x, by); } p.stroke(); p.strokeStyle = '#8FA2A8'; p.lineWidth *= 0.45; p.stroke(); }
    p.fillStyle = gr; p.fillRect(bx, by - bh / 2, V.w, bh); p.fillStyle = 'rgba(60,34,14,.45)'; p.fillRect(bx, by - bh * 0.1, V.w, 1.5); p.fillRect(bx, by + bh * 0.2, V.w, 1); p.strokeStyle = '#4A2D17'; p.lineWidth = 2; p.strokeRect(bx, by - bh / 2, V.w + 6, bh);
    if(old){ /* an old beam: cracks, moss, a rope bandage, its limit on a tag */ p.strokeStyle = '#2E1A0A'; p.lineWidth = 2; for(const u of [0.3, 0.62, 0.84]){ const x = bx + (V.w - bx) * u; p.beginPath(); p.moveTo(x, by - bh / 2); p.lineTo(x + bh * 0.12, by - bh * 0.18); p.lineTo(x - bh * 0.08, by + bh * 0.05); p.lineTo(x + bh * 0.1, by + bh * 0.28); p.stroke(); } p.fillStyle = '#5E8F4C'; for(let i = 0; i < 9; i++){ p.beginPath(); p.ellipse(bx + (V.w - bx) * ((i * 0.137 + 0.08) % 1), by - bh * 0.48, bh * (0.16 + i % 3 * 0.07), bh * 0.09, 0, 0, 7); p.fill(); } } }
  if(q.up){ /* the deck + its ladder */ const dy = Y(deckY(q)), t = k * 0.085, ex = X(DECK_X), post = (x, w, y) => { const s = p.createLinearGradient(x, 0, x + w, 0); s.addColorStop(0, '#A9743F'); s.addColorStop(1, '#6E4526'); p.fillStyle = s; p.fillRect(x, y, w, V.fy - y); p.strokeStyle = '#4A2D17'; p.lineWidth = 2; p.strokeRect(x, y, w, V.fy - y); };
    post(X(-0.02), k * 0.09, dy); p.strokeStyle = '#C28C50'; p.lineCap = 'round'; for(const x of [0.11, 0.33]){ p.strokeStyle = '#5E3B21'; p.lineWidth = k * 0.05; p.beginPath(); p.moveTo(X(x), V.fy); p.lineTo(X(x), dy - k * 0.24); p.stroke(); p.strokeStyle = '#C28C50'; p.lineWidth = k * 0.032; p.stroke(); } for(let y = 0.2; y < deckY(q); y += 0.21){ p.strokeStyle = '#5E3B21'; p.lineWidth = k * 0.042; p.beginPath(); p.moveTo(X(0.12), Y(y)); p.lineTo(X(0.32), Y(y)); p.stroke(); p.strokeStyle = '#D9A668'; p.lineWidth = k * 0.024; p.stroke(); }
    p.fillStyle = '#6E4526'; p.beginPath(); p.moveTo(X(0.06), dy + k * 0.42); p.lineTo(X(0.4), dy + t); p.lineTo(X(0.5), dy + t); p.lineTo(X(0.06), dy + k * 0.52); p.closePath(); p.fill(); const s = p.createLinearGradient(0, dy, 0, dy + t); s.addColorStop(0, '#CF9A5A'); s.addColorStop(1, '#8A5A34'); p.fillStyle = s; p.fillRect(-4, dy, ex + 4, t); p.strokeStyle = '#4A2D17'; p.lineWidth = 2; p.strokeRect(-4, dy, ex + 4, t); p.fillStyle = 'rgba(60,34,14,.5)'; for(let x = 0.12; x < DECK_X; x += 0.2) p.fillRect(X(x), dy, 1.5, t); }
  /* the plan's title block, chalked in the empty corner above the beam */
  const tx = q.up ? X(BEAM_X) + k * 0.3 : 14, line2 = q.school ? '' : q.kg + ' kg · up ' + q.lift + ' m · you pull ' + q.max + ' kg or less'; if(by - bh > 62){ p.fillStyle = 'rgba(255,255,255,.9)'; p.font = '700 ' + Math.round(Math.min(22, k * 0.17)) + 'px Fredoka, sans-serif'; p.textBaseline = 'middle'; p.fillText(q.school ? 'Rig School · ' + q.school : 'Plan ' + q.id + ' · ' + titleOf(q), tx, by - bh - (by - bh) / 2 - 9); p.fillStyle = 'rgba(255,255,255,.65)'; p.font = '700 ' + Math.round(Math.min(15, k * 0.115)) + 'px Fredoka, sans-serif'; if(p.measureText(line2).width > V.w - tx - 8) p.font = '700 11px Fredoka, sans-serif'; p.fillText(line2, tx, by - bh - (by - bh) / 2 + 13); }
  return c; }
const chalkText = (s, x, y, px, al) => { g.font = '700 ' + px + 'px Fredoka, SPThai, sans-serif'; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText(s, x, y); };
/* the rope: every piece the rig gives, hemp strands that run with the pull (marks are counted from the TIED end, so each part moves at its true speed) */
function ropeStroke(P, w){ g.lineCap = 'round'; const line = (lw, col) => { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); P.seg.forEach((s, i) => { if(s.k === 'line'){ if(!i) g.moveTo(s.x1, s.y1); g.lineTo(s.x2, s.y2); } else g.arc(s.x, s.y, s.r, s.a0, s.a1, s.d < 0); }); g.stroke(); };
  g.lineJoin = 'round'; line(w + 2.4, '#5A3D1C'); line(w, '#E0BC80'); const step = w * 1.25; let end = P.len; g.lineWidth = Math.max(1, w * 0.26); g.strokeStyle = '#9A7238'; g.beginPath();
  P.seg.forEach(s => { const len = s.k === 'line' ? Math.hypot(s.x2 - s.x1, s.y2 - s.y1) : Math.abs(s.a1 - s.a0) * s.r, e0 = end, e1 = end - len; end = e1; for(let m = Math.floor(e0 / step) * step; m > e1; m -= step){ const u = (e0 - m) / (len || 1); let x, y, a; if(s.k === 'line'){ x = s.x1 + (s.x2 - s.x1) * u; y = s.y1 + (s.y2 - s.y1) * u; a = Math.atan2(s.y2 - s.y1, s.x2 - s.x1); } else { const b = s.a0 + (s.a1 - s.a0) * u; x = s.x + s.r * Math.cos(b); y = s.y + s.r * Math.sin(b); a = b + (s.d > 0 ? Math.PI / 2 : -Math.PI / 2); } const c = Math.cos(a + 0.75) * w * 0.55, n = Math.sin(a + 0.75) * w * 0.55; g.moveTo(x - c, y - n); g.lineTo(x + c, y + n); } }); g.stroke(); }
/* how far a wheel has turned = the rope that ran over it ÷ its radius */
function drawSpring(x, y, k, res, max){ /* the brass spring scale in the rope: the needle shows the pull */ const w = k * 0.19, h = k * 0.44, v = Math.min(1.15, res ? res.pull / (max * 1.6) : 0); g.save(); g.translate(x, y); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, w * 0.3); const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#B98327'); gr.addColorStop(0.4, '#FFE59B'); gr.addColorStop(1, '#A87320'); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = '#6B4712'; g.stroke();
  const t = -h * 0.38, L = h * 0.76, z = 1 / 1.6; g.fillStyle = '#FFF9E8'; g.fillRect(-w * 0.27, t, w * 0.54, L); g.fillStyle = '#7CC48A'; g.fillRect(-w * 0.27, t, w * 0.2, L * z); g.fillStyle = '#E8604C'; g.fillRect(-w * 0.27, t + L * z, w * 0.2, L * (1 - z)); g.fillStyle = '#6B4712'; for(let i = 0; i <= 8; i++) g.fillRect(w * 0.02, t + L * i / 8 - 0.5, w * (i % 2 ? 0.14 : 0.24), 1); if(res){ g.fillStyle = '#C22F1E'; g.fillRect(-w * 0.36, t + L * Math.min(1, v) - 1.5, w * 0.72, 3); } g.restore(); }
function draw(){
  const q = G.q, B = G.B, k = V.k, t = G.t; g.setTransform(1, 0, 0, 1, 0, 0); if(!G.paper) G.paper = paper(); g.drawImage(G.paper, 0, 0); g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  const jig = G.shake ? Math.sin(t * 60) * G.shake * 3 : 0, st = G.st, LD = LOADS[q.load], top = topOf(q) + G.h, by = beamY(q), tiny = Math.max(11, k * 0.105);
  /* chalk: the goal line and how high it is */
  const gy = Y(q.goal || q.lift), gx0 = X(G.loadX - LD.w / 2 - 0.12), lastT = B.thread[B.thread.length - 1], gx1 = X(Math.max(G.loadX + LD.w / 2 + 0.16, ...B.load.map((s, i) => s ? loadXOf(i) + 0.2 : 0), lastT && lastT[0] === 'b' ? slotXY(lastT).x + 0.38 : 0)); g.setLineDash([7, 6]); g.lineWidth = 2; g.strokeStyle = G.over ? '#8CF0A2' : 'rgba(150,240,170,.75)'; g.beginPath(); g.moveTo(gx0, gy); g.lineTo(gx1, gy); g.stroke(); g.setLineDash([]);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx1, Y(0)); g.lineTo(gx1, gy); g.moveTo(gx1 - 4, Y(0) - 6); g.lineTo(gx1, Y(0)); g.lineTo(gx1 + 4, Y(0) - 6); g.moveTo(gx1 - 4, gy + 6); g.lineTo(gx1, gy); g.lineTo(gx1 + 4, gy + 6); g.stroke(); chalkText((q.goal || q.lift) + ' m', gx1 + 6, (gy + Y(0)) / 2, tiny);
  /* the rope line */
  const wheels = B.thread.map(id => { const p = slotXY(id); return {id, x: X(p.x), y: Y(p.y), r: R_OF[PE.slotOf(B, id).size] * k * 0.9, beam: id[0] === 'b'}; });
  const A = G.me, F = A.act && A.act.run.last, pose = F && !F.done ? F.pose : restPose(), slide = G.failT != null && G.L && G.L.fail.kind === 'heavy' ? Math.min(0.12, (t - G.failT) * 0.12) : 0, ak = k * 1.32 / 78, KA = kidAt(), kx = KA.x + slide, ky = KA.y, hp = handOf(pose), hand = [X(kx) + hp[0] * ak, Y(ky) + hp[1] * ak], UPR = B.dir === 'up', calm = !UPR ? G.up === 0 : G.up === 1;
  let P = null; const ready = st.phase === 'ready';
  if(wheels.length){ const w0 = wheels[0], lastW = wheels[wheels.length - 1], roped = calm && (G.step === 'ready' || G.step === 'lift' || G.over);
    const start = B.winch ? {x: X(WINCH_AT.x), y: Y(WINCH_AT.y), r: WINCH_AT.r * k * 0.62, d: 1} : roped ? {x: hand[0], y: hand[1], r: 0} : UPR ? {x: X(0.79), y: Y(deckY(q) + 0.5), r: 0} : {x: w0.x - w0.r - k * 0.02, y: Y(0.55), r: 0};
    const end = lastW.beam ? {x: lastW.x + lastW.r + k * 0.03, y: Y(top + 0.03), r: 0} : {x: lastW.x + lastW.r + k * 0.03, y: Y(by + 0.21), r: 0}; P = PE.ropePath(PE.ropeNodes(start, wheels, end)); P.end = end; P.start = start; }
  /* hangers: hook + strap from the beam to each beam wheel, spreader bar with pins for the load wheels */
  const free = {}; const slots = B.beam.map((s, i) => ['b' + i, s]).concat(B.load.map((s, i) => ['l' + i, s]));
  g.lineCap = 'round'; const on = B.load.map((s, i) => s ? loadXOf(i) : null).filter(x => x != null), all = B.load.map((s, i) => loadXOf(i));
  const tieX = P && ready && wheels[wheels.length - 1].beam ? (P.end.x - V.ox) / k : null, bx = (on.length ? on : tieX != null ? [] : all).concat(tieX != null ? [tieX] : []), hw = LD.bar || 0, b0 = Math.min(...bx, G.loadX - hw) - 0.12, b1 = Math.max(...bx, G.loadX + hw) + 0.12, sy = Y(top);
  /* load first, then its slings and the bar */
  g.save(); g.translate(jig, 0); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(X(G.loadX), Y(0) + 3, LD.w * k * 0.44 * (1 - G.h * 0.25), 5, 0, 0, 7); g.fill();
  drawLoad(g, q, X(G.loadX), Y(G.h), k);
  if(LD.sling){ [-0.2, 0.2].forEach(d => { const sx = X(G.loadX + d), y0 = Y(G.h + LD.h * (d < 0 ? 0.88 : 0.8)), y1 = Y(G.h + LD.h * 0.27); g.lineWidth = k * 0.085; g.strokeStyle = '#9A3E22'; g.beginPath(); g.moveTo(sx, y0); g.quadraticCurveTo(sx + k * 0.035 * Math.sign(d), (y0 + y1) / 2, sx, y1); g.stroke(); g.lineWidth = k * 0.05; g.strokeStyle = '#F08A5B'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#5A3D1C'; g.beginPath(); g.moveTo(sx, y0); g.lineTo(X(G.loadX + d * 0.8), sy); g.stroke(); }); }
  else { g.lineWidth = 3.4; g.strokeStyle = '#5A3D1C'; LD.at.forEach(a => { g.beginPath(); g.moveTo(X(G.loadX + a[0]), Y(G.h + a[1])); g.lineTo(X(G.loadX + (LD.bar ? a[0] : a[0] * 0.3)), sy); g.stroke(); }); }
  g.beginPath(); g.roundRect(X(b0), sy - k * 0.032, (b1 - b0) * k, k * 0.064, k * 0.03); const sg = g.createLinearGradient(0, sy - k * 0.03, 0, sy + k * 0.03); sg.addColorStop(0, '#C9D4D7'); sg.addColorStop(1, '#6A7B81'); g.fillStyle = sg; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#2E3A3E'; g.stroke(); g.restore();
  slots.forEach(([id, s]) => { const p = slotXY(id), x = X(p.x) + (id[0] === 'l' ? jig : 0), y = Y(p.y), beam = id[0] === 'b'; if(!s && !(G.step === 'hang' && !G.over)) return;
    if(s){ g.lineWidth = Math.max(3, k * 0.05); g.strokeStyle = '#2E3A3E'; g.beginPath(); g.moveTo(x, beam ? Y(by + 0.23) : sy); g.lineTo(x, y); g.stroke(); g.lineWidth = Math.max(1.5, k * 0.03); g.strokeStyle = '#8FA2A8'; g.stroke(); return; }
    const glow = 0.55 + 0.35 * Math.sin(t * 4.5 + p.x * 3), r = k * 0.12; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, beam ? Y(by + 0.23) : sy); g.lineTo(x, y + (beam ? -r : r)); g.stroke();
    g.fillStyle = 'rgba(255,217,121,' + (0.12 + glow * 0.16) + ')'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.setLineDash([5, 4]); g.strokeStyle = 'rgba(255,225,140,' + glow + ')'; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(255,240,200,.9)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - r * 0.35, y); g.lineTo(x + r * 0.35, y); g.moveTo(x, y - r * 0.35); g.lineTo(x, y + r * 0.35); g.stroke(); });
  /* the winch post stands behind the rope */
  if(B.winch){ const wx = X(WINCH_AT.x), wy = Y(WINCH_AT.y); g.fillStyle = '#7A4C2A'; g.fillRect(wx - k * 0.045, wy, k * 0.09, Y(0) - wy); g.strokeStyle = '#4A2D17'; g.lineWidth = 2; g.strokeRect(wx - k * 0.045, wy, k * 0.09, Y(0) - wy); }
  /* wheels, then the rope in their grooves */
  slots.forEach(([id, s]) => { if(!s) return; const p = slotXY(id), i = B.thread.indexOf(id); let a = 0.4; if(P && i >= 0){ const L = G.L ? G.L.pulled : 0, share = st.res ? (st.ropes - i) / Math.max(1, st.ropes) : 0; a += (id[0] === 'b' ? -1 : 1) * L * share / (G.B.winch ? PE.WINCH[G.B.winch].ratio : 1) / R_OF[s.size]; }
    const u = G.pop[id] != null ? Math.min(1, (t - G.pop[id]) / 0.28) : 1, pop = u < 1 ? 1 + Math.sin(u * Math.PI) * 0.22 : 1; drawWheel(g, X(p.x) + (id[0] === 'l' ? jig : 0), Y(p.y), R_OF[s.size] * k, s.size, a, {pop});
    if(G.step === 'thread' && i < 0){ const glow = 0.5 + 0.5 * Math.sin(t * 5); g.strokeStyle = 'rgba(255,217,121,' + (0.35 + glow * 0.5) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(X(p.x), Y(p.y), R_OF[s.size] * k + 5, 0, 7); g.stroke(); } });
  if(P){ const w = Math.max(3.5, k * 0.036); if(!ready){ const Q = {seg: P.seg.slice(0, -1), len: 0}; ropeStroke({seg: Q.seg, len: P.len}, w); const e = P.seg[P.seg.length - 1]; g.setLineDash([6, 6]); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,236,190,.7)'; g.beginPath(); g.moveTo(e.x1, e.y1); g.lineTo(e.x2, e.y2); g.stroke(); g.setLineDash([]); }
    else { ropeStroke(P, w); g.fillStyle = '#8A6534'; g.beginPath(); g.ellipse(P.end.x, P.end.y, w * 1.1, w * 1.3, 0, 0, 7); g.fill(); g.strokeStyle = '#4A2D12'; g.lineWidth = 1.5; g.stroke();
      /* number the ropes that hold the load */ let n = 0; const up = B.dir === 'up'; P.seg.filter(s => s.k === 'line').forEach((s, i) => { if(!up && i === 0) return; n++; const u = 0.5, x = s.x1 + (s.x2 - s.x1) * u, y = s.y1 + (s.y2 - s.y1) * u, r = Math.max(9, k * 0.075); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#FFD979'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#7C5315'; g.stroke(); g.fillStyle = '#4A2D0C'; g.font = '700 ' + Math.round(r * 1.25) + 'px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, y + 1); }); } }
  /* the rope tail under the hands + the kid + the winch handle in the hand */
  const roped = P && calm && !B.winch && (G.step === 'ready' || G.step === 'lift' || G.over);
  if(P && !B.winch){ const s = P.start, fl = UPR ? deckY(q) : 0, side = UPR ? -0.09 : 0.02, cx = UPR ? 0.21 : 0.02; g.lineWidth = Math.max(3.5, k * 0.036) + 2; g.strokeStyle = '#5A3D1C'; const tail = () => { g.beginPath(); g.moveTo(s.x, s.y); g.bezierCurveTo(s.x + k * (UPR ? -0.1 : 0.03), s.y + (Y(fl) - s.y) * (UPR ? 0.2 : 0.5), s.x + k * (UPR ? -0.1 : 0.1), Y(fl) - 6, s.x + k * side, Y(fl) - 3); g.stroke(); }; tail(); g.lineWidth -= 2.4; g.strokeStyle = '#E0BC80'; tail();
    const coil = Math.max(0, G.L ? G.L.pulled : 0), n = 1 + Math.min(4, Math.floor(coil)); for(let i = 0; i < n; i++){ g.beginPath(); g.ellipse(s.x - k * (UPR ? cx : -cx), Y(fl) - 3 - i * k * 0.028, k * 0.115, k * 0.03, 0, 0, 7); g.lineWidth = k * 0.036 + 2; g.strokeStyle = '#5A3D1C'; g.stroke(); g.lineWidth = k * 0.036 - 0.4; g.strokeStyle = '#E0BC80'; g.stroke(); } }
  if(B.winch) drawWinch(g, X(WINCH_AT.x), Y(WINCH_AT.y), WINCH_AT.r * k * (B.winch === 'L' ? 1.75 : 1.25), G.L ? G.L.pulled / CRANK_M() * 6.283 : 0, G.step === 'ready' || G.step === 'lift' ? hand : [X(WINCH_AT.x) - k * 0.1, Y(WINCH_AT.y) - k * 0.15]);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(X(kx), Y(ky) + 2, k * 0.22, k * 0.035, 0, 0, 7); g.fill();
  try{ if(F && !F.done) Acting.draw(g, A.who, X(kx), Y(ky), ak, F, {t, keep: true}); else drawAvatar(g, Object.assign({}, A.who, {pose: restPose()}), X(kx), Y(ky), ak, {t, pose: restPose()}); }catch(e){ drawAvatar(g, A.who, X(kx), Y(ky), ak, {t}); }
  if(roped && P.seg[0].k === 'line'){ /* the rope passes in FRONT of the fist, so the hand really holds it */ const s = P.seg[0], u = Math.min(1, k * 0.16 / Math.hypot(s.x2 - s.x1, s.y2 - s.y1)); g.lineWidth = Math.max(3.5, k * 0.036); g.strokeStyle = '#E0BC80'; }
  /* the spring scale + the pull, once the rope is tied */
  let sx = X(0.2); const sy2 = q.up ? Y(by - 0.4) : Y(by - 0.26); const see = ready && !secret(); if(q.up) sx = X(worldW() - 0.62); else { g.font = '700 ' + Math.max(12, Math.ceil(tiny * 0.92)) + 'px Fredoka, sans-serif'; sx = Math.max(12, Math.min(sx, X(0.66) - k * 0.13 - g.measureText('you: ' + q.max + ' kg').width - 6)); } drawSpring(sx, sy2, k, see ? st.res : null, q.max); chalkText('you: ' + q.max + ' kg', sx + k * 0.13, sy2 + k * 0.13, tiny * 0.92); if(see){ const ok = st.res.pull <= q.max; g.font = '700 ' + Math.round(k * 0.19) + 'px Fredoka, sans-serif'; g.textAlign = 'left'; g.fillStyle = ok ? '#9BF0AC' : '#FFB39E'; g.fillText(st.res.pull.toFixed(0) + ' kg', sx + k * 0.13, sy2 - k * 0.07); } else chalkText('pull ?', sx + k * 0.13, sy2 - k * 0.07, k * 0.14);
  G.fx.forEach(p => { g.globalAlpha = 1 - p.t / 1.1; g.fillStyle = p.c; g.beginPath(); g.arc(X(p.x), Y(p.y), 3.5, 0, 7); g.fill(); }); g.globalAlpha = 1; }
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID); return UISound.mood(known ? GAME_ID : {fam: 'think', id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }

/* ================= ⑦ END + SAVE ================= */
function backToMenu(){ stopMood(); if(G && G.view === '3d' && window.PultrickView3D) PultrickView3D.close(); $('view3d').classList.add('hidden'); cancelAnimationFrame(rafId); G = null; hideResult(); renderJobs(); showScreen('menu'); }
function finishGame(){
  if(!G || G.saved) return; G.saved = true; const q = G.q, r = G.L.res, p = parOf(q), pts = q.kind === 'predict' ? PE.guessScore(G.guess, r.pull, G.guesses) : PE.scoreOf(q, p, r), par = p.best.s, stars = pts >= 990 ? 3 : pts >= 750 ? 2 : 1, times = PE.times(q), secs = Math.max(1, Math.round(G.t));
  const first = ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl, bk = book(); bk.jobs[q.id] = Math.max(bk.jobs[q.id] || 0, pts); saveBook(bk); stopMood(); BAR.score(pts);
  saveWin(G.lvl, {timeSec: secs, stars, score: pts, theme: WORLDS[q.w].name + ' · ' + titleOf(q), cleared: true, stats: {parHits: pts >= 1000 ? 1 : 0, liftKg: q.kg, timesWeight: Math.round(times * 10) / 10, wheels: r.count, cracks: G.cracks, games: 1}});
  GF.result({wrap: $('result'), card: $('result-card'), win: true, icon: '🪝', title: q.kind === 'predict' ? (pts >= 990 ? 'Great guess!' : 'Boat up!') : pts >= 990 ? 'Perfect rig!' : titleOf(q) + ' is up!', sub: q.aha, stars, steps: GAME_STEPS, misses: G.tries - 1, first, score: pts,
    stats: [['🛞', r.count + ' wheels (best ' + par.count + ')'], ['💪', 'pull ' + r.pull.toFixed(0) + ' kg (' + (q.kind === 'predict' ? 'you guessed ' + G.guess : 'best ' + par.pull.toFixed(0)) + ')'], ['📏', r.rope.toFixed(1) + ' m of rope'], ['🧒', '× ' + times.toFixed(1) + ' your weight']],
    save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()}, levels: () => backToMenu(), again: () => startGame(q.id)});
}
const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveWin(lvlIdx, extra, tries){
  tries = tries || 0; const name = S.player;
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
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();

