
/* ================= ① CONFIG ================= */
const GAME_ID = 'globearth', GAME_NAME = 'Globearth', GAME_ICON = '🌋', GAME_VERSION = '1.0';
const GAME_GOAL = 'Shape the Earth: find out why it looks the way it does!';
const GAME_STEPS = ['study', 'explore', 'understand'];   // 🌟 b6b steps this game trains
const MOOD_FAMILY = 'climb';
const E = window.GlobearthEngine, P = window.GlobearthPlaces, F = window.GlobearthForms, Q = window.GlobearthQuests;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Globearth ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['Spin the globe and find out why the Earth looks the way it does.',
  'Drag to spin, pinch or tap ＋ － to come closer. Tap a spot to put your flag there, then tap 🚩 Check here.', 'Stuck? Tap 💡 Hint. The place you need will start to glow.'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});   // loader in the player's look before the server answers
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
let G = null, rafId = 0, lockHandle = null, LANG = 'en';
function tr(k, v){ let t = Q.STR[LANG][k]; if(v && typeof t === 'string') for(const i in v) t = t.split('{' + i + '}').join(v[i]); return t == null ? k : t; }

/* ================= ② LEVELS + MODES ================= */
const LEVELS = [
  {name: 'Basic', emoji: '🌱', blurb: {en: 'Hot and cold help, take your time', th: 'มีร้อน-เย็นช่วยบอก ไม่ต้องรีบ'}},
  {name: 'Junior', emoji: '🐣', blurb: {en: '3 tries, volcanoes and islands', th: 'ลองได้ 3 ครั้ง มีภูเขาไฟและเกาะ'}},
  {name: 'Intermediate', emoji: '🔦', blurb: {en: '2 tries, trenches and canyons', th: 'ลองได้ 2 ครั้ง มีร่องลึกและแคนยอน'}}
];
const MODES = [
  {k: 'quest', icon: '🔥', name: 'quest', sub: {en: 'Stories with Zirky the crystal', th: 'เรื่องราวกับผลึกเซอร์กี้'}},
  {k: 'river', icon: '💧', name: 'river', sub: {en: 'Ride from the snow to the sea', th: 'ล่องจากหิมะไปถึงทะเล'}},
  {k: 'lab', icon: '🧪', name: 'lab', sub: {en: 'Push plates, turn time and ice', th: 'ดันแผ่นดิน หมุนเวลาและน้ำแข็ง'}},
  {k: 'biome', icon: '🌿', name: 'biome', sub: {en: 'Turn heat and rain, grow nature', th: 'หมุนความร้อนและฝน ปลูกธรรมชาติ'}},
  {k: 'explore', icon: '🧭', name: 'explore', sub: {en: 'Visit places, collect stamps', th: 'เที่ยวชมที่ต่าง ๆ สะสมตราประทับ'}},
  {k: 'spotter', icon: '🔍', name: 'spotter', sub: {en: 'Find any real island, desert…', th: 'หาเกาะ ทะเลทราย… ของจริง'}},
  {k: 'hunt', icon: '🏆', name: 'hunt', sub: {en: 'The highest, deepest, driest…', th: 'สูงที่สุด ลึกที่สุด แห้งที่สุด…'}}
];

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ Start names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const PICK = {mode: 'quest', quest: 'rf1', lvl: 0, ex: 30, voice: true};
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
function canPlay(i){ return i < LEVELS.length && i <= (progressOf(S.player).unlocked || 0); }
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
  LANG = window.Motto ? Motto.lang(name) : 'en'; loadLog(name);
  PICK.mode = MODES.some(m => m.k === ls.get('mode')) ? ls.get('mode') : 'quest'; PICK.quest = Q.QUESTS.some(q => q.k === ls.get('quest')) ? ls.get('quest') : 'rf1';
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.ex = [15, 30, 45].includes(Number(ls.get('ex'))) ? Number(ls.get('ex')) : 30; PICK.voice = ls.get('voice') == null ? PICK.lvl === 0 : ls.get('voice') === '1';
  if(MODE_LINK && MODES.some(m => m.k === MODE_LINK)) PICK.mode = MODE_LINK;
  $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(MODE_LINK) startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(Cover && Cover.who !== S.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, acts: [GAME_ID + '.point', GAME_ID + '.found', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: () => { Cover.hide(); showScreen('menu'); preload(); } }); Cover.who = S.player; }
  Cover.show();
}
const thEn = x => typeof x === 'string' ? x : x[LANG];
function tile(o){ const b = document.createElement('button'); b.className = 'tile' + (o.on ? ' on' : '') + (o.lock ? ' lock' : ''); b.dataset.k = o.k; b.setAttribute('data-sound', o.lock ? 'none' : 'pop'); b.setAttribute('aria-pressed', !!o.on);
  b.innerHTML = '<span class="e">' + o.e + '</span><span><b>' + UI.esc(o.t) + '</b>' + (o.s ? '<small>' + UI.esc(o.s) + '</small>' : '') + '</span>' + (o.st ? '<span class="st">' + o.st + '</span>' : ''); b.onclick = o.go; return b; }
function fill(id, list){ const e = $(id); e.innerHTML = ''; list.forEach(x => e.appendChild(x)); }
/* 🗄️ the open drawer = the one the picked quest lies in */
const inDrawer = k => Q.QUESTS.filter(q => q.chapter === k), drawerNow = () => (Q.QUESTS.find(q => q.k === PICK.quest) || Q.QUESTS[0]).chapter;
function renderSetup(){
  document.documentElement.lang = LANG; $('m-goal').textContent = LANG === 'th' ? 'ปั้นโลกด้วยมือเธอ แล้วค้นหาว่าทำไมโลกถึงหน้าตาแบบนี้!' : GAME_GOAL;
  $('h-drawer').textContent = '1. ' + tr('s2'); $('h-mode').textContent = '2. ' + tr('s1'); { const c = Q.CHAPTERS.find(x => x.k === drawerNow()); $('h-quest').textContent = c.em + ' ' + c[LANG]; } $('h-level').textContent = '3. ' + tr('s3'); $('h-opt').textContent = '4. ' + tr('s4'); $('lvl-note').textContent = '🔒 ' + tr('next3');
  fill('drawers', Q.CHAPTERS.map(c => { const b = document.createElement('button'); b.className = 'drawer ' + (c.open ? 'open' : 'shut') + (c.open && c.k === drawerNow() ? ' on' : ''); b.style.setProperty('--dc', c.c); b.setAttribute('data-sound', c.open ? 'pop' : 'none'); b.innerHTML = '<span class="lab">' + c.em + ' ' + UI.esc(c[LANG]) + '</span><small>' + (c.open ? inDrawer(c.k).filter(q => LOG.quests[q.k]).length + ' / ' + inDrawer(c.k).length + ' ' + tr('quest') : '🔒 ' + UI.esc(tr('soon'))) + '</small>'; b.setAttribute('aria-pressed', c.open && c.k === drawerNow()); b.onclick = () => { if(!c.open) return UI.toast('🔒 ' + tr('soon')); if(PICK.mode !== 'quest'){ PICK.mode = 'quest'; ls.set('mode', 'quest'); } if(c.k !== drawerNow()){ const L = inDrawer(c.k); PICK.quest = (L.find(q => !LOG.quests[q.k]) || L[0]).k; ls.set('quest', PICK.quest); } renderSetup(); }; return b; }));
  fill('mode-box', MODES.map(m => tile({k: m.k, e: m.icon, t: tr(m.name), s: m.sub[LANG], on: PICK.mode === m.k, go: () => { PICK.mode = m.k; ls.set('mode', m.k); renderSetup(); }})));
  $('quest-sec').classList.toggle('hidden', PICK.mode !== 'quest');
  fill('quest-list', inDrawer(drawerNow()).map(q => tile({k: q.k, e: q.em, t: q.name[LANG], s: LOG.quests[q.k] ? '⭐'.repeat(LOG.quests[q.k]) : '', on: PICK.quest === q.k, go: () => { PICK.quest = q.k; ls.set('quest', q.k); renderSetup(); }})));
  fill('level-list', LEVELS.map((L, i) => { const open = canPlay(i), done = (progressOf(S.player).unlocked || 0) > i; return tile({k: i, e: L.emoji, t: L.name + (done ? ' 🏅' : open ? '' : ' 🔒'), s: L.blurb[LANG], on: PICK.lvl === i, lock: !open, go: () => { if(!open){ UISound.play('error'); UI.toast(LANG === 'th' ? 'ผ่านระดับก่อนหน้านี้ก่อนนะ 🔓' : 'Clear the level before to open it 🔓'); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); }}); }));
  const row = (label, list, cur, set) => { const d = document.createElement('div'); d.className = 'optrow'; d.innerHTML = '<span>' + label + '</span>'; const s = document.createElement('div'); s.className = 'seg'; list.forEach(([v, t]) => { const b = document.createElement('button'); b.textContent = t; b.className = v === cur ? 'on' : ''; b.setAttribute('data-sound', 'tap'); b.onclick = () => { set(v); renderSetup(); }; s.appendChild(b); }); d.appendChild(s); return d; };
  fill('opt-list', [row('⛰️ ' + tr('mount'), [[15, '×15'], [30, '×30'], [45, '×45']], PICK.ex, v => { PICK.ex = v; ls.set('ex', v); }), row('🗣️ ' + tr('lang'), [['en', 'English'], ['th', 'ไทย']], LANG, v => { LANG = v; if(window.Motto) Motto.setLang(S.player, v); }), row('🔊 ' + tr('voice'), [[true, tr('on')], [false, tr('off')]], PICK.voice, v => { PICK.voice = v; ls.set('voice', v ? 1 : 0); })]);
  const M = MODES.find(m => m.k === PICK.mode), q = Q.QUESTS.find(x => x.k === PICK.quest); $('btn-start').textContent = '▶ ' + (PICK.mode === 'quest' ? q.em + ' ' + q.name[LANG] : M.icon + ' ' + tr(M.name)) + ' · ' + LEVELS[PICK.lvl].emoji + ' ' + LEVELS[PICK.lvl].name; $('btn-log').textContent = '📔 ' + logCount(); $('btn-log').setAttribute('aria-label', tr('log'));
  ['t-in', 'zin', 't-out', 'zout', 't-log', 'log', 't-size', 'size'].forEach((k, i, a) => { if(i % 2) return; const b = $(k); b.title = tr(a[i + 1]); b.setAttribute('aria-label', b.title); });
}
function startSetup(){ if(!canPlay(PICK.lvl)) PICK.lvl = 0; startGame(PICK.lvl); }
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.ended && !free_()), onLeave: () => { hush(); stopMood(); },
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => fit()});
function setPaused(on, why){ if(!G) return; G.pz[why] = on; const was = G.paused; G.paused = Object.values(G.pz).some(Boolean); if(W.g) W.g.pause(G.paused || isLab() || isRide() || isBio()); if(BI){ BI.h.pause(G.paused || !BI.on); bioAir(); } if(LB) LB.h.pause(G.paused || !LB.on); if(RV){ RV.h.pause(G.paused || !RV.on); rideHum(!G.paused && RV.on && RV.h.mode === 'ride'); } if(G.paused && !was){ hush(); G.p0 = performance.now(); } if(!G.paused && was) G.off += performance.now() - G.p0; if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
const refit = () => { if(G){ if(G.card) shrink(); fit(); } };
if(window.ResizeObserver) new ResizeObserver(refit).observe($('stage')); addEventListener('resize', refit);

/* ================= ⑤ THE GLOBE — map packs, the workshop room, where everything stands on the screen ================= */
const stage = $('stage'), W = {g: null, room: null, marks: null, big: false, zoom: 1, z0: 1, uz: 1, V: null, to: null, ex: 30, sea: 'water', k: 1, range: [0.6, 5]};
const DATA = {};   // key → promise: each map file is fetched once per visit
/* 🔍 ge-r1b (Aowu 12:30: bigger image to see details): the 720 px pictures, one pack read when a picture is tapped */
const BIG = {himalaya:12, everest:12, tibet:12, deccan:13, inthanon:13, fuji:13, krakatau:14, mauna_kea:14, hawaii:14, philippines:14, ring_of_fire:15, arabia:15, kra:15, panama:16, gibraltar:16, malacca:16, phang_nga:17, grand_canyon:17, challenger:17, mariana:18, amazon:18, amazon_mouth:19, angel:19, antarctica:20, atacama:20, baikal:20, black_forest:21, borneo:21, chao_phraya:22, congo:22, dead_sea:23, dry_valleys:23, erebus:23, fjord:24, fundy:24, galapagos:25, ganges:25, gbr:26, gobi:26, great_plains:26, greenland:26, gulf_stream:27, humboldt:27, iceland:28, maldives:28, meghalaya:29, mekong:29, mekong_source:30, mississippi:30, monsoon_th:31, nile:31, ojos:31, rift:32, sahara:32, san_andreas:32, serengeti:32, taiga:33, tundra:34, valdivia:34, victoria:35};
function part(i){ return DATA[i] || (DATA[i] = new Promise((ok, no) => google.script.run.withSuccessHandler(x => UI.loadData(x).then(r => r ? ok(i) : no(new Error('no map part ' + i)), no)).withFailureHandler(no).getGlobearthData(i)).catch(e => { delete DATA[i]; throw e; })); }
const PARTS = {lo: [1, 2, 3], hi: [6, 7, 8, 9, 10, 11], zirky: [4, 5]};
let mapWait = null;
function loadMap(onP){ if(mapWait && mapWait.big === bigScreen()){ mapWait.on.push(onP); return mapWait.p; } const big = bigScreen(), on = [onP], list = PARTS[big ? 'hi' : 'lo'], w = mapWait = {big, on}; let n = 0;
  w.p = Promise.all(list.map(i => part(i).then(() => { n++; on.forEach(f => f && f(n / list.length)); }))).then(() => Promise.all([GlobearthRoom.image(big ? 'hhi' : 'hlo'), GlobearthRoom.image(big ? 'texhi' : 'texlo')]))
    .then(([h, t]) => { const TR = GlobearthTerrain.make(h), tex = document.createElement('canvas'), out = document.createElement('canvas'); tex.width = out.width = t.width; tex.height = out.height = t.height; tex.getContext('2d').drawImage(t, 0, 0); return {big, TR, tex, out, bump: GlobearthTerrain.bump(TR, big ? 2048 : 1024)}; });
  w.p.catch(() => { if(mapWait === w) mapWait = null; }); return w.p; }
const bigScreen = () => Math.min(innerWidth, innerHeight) > 700;   /* a tablet / computer gets the finer map; a phone stays cool with the small one */
const VF = 32 * Math.PI / 180, dist0 = q => { const hf = 2 * Math.atan(Math.tan(VF / 2) * q); return 1.32 / Math.sin(Math.min(VF, hf) / 2) - 1; }, distOf = (q, z) => 1 + dist0(q) / z;
/* 🧍 ge-r1c: the avatar glides with the table while the view moves, so the feet never hang below the table edge when the card opens or closes */
const meGlide = () => { const d = W.V && W.to ? Math.round(W.V.cy - W.to.cy) : 0; if(W.glide !== d){ W.glide = d; $('me').style.transform = d ? 'translateY(' + d + 'px)' : ''; } };
/* the free part of the screen (not under the card) → where the globe sits, how big it is, where Zirky and the avatar stand */
function fit(now){ if(!G) return; if(isRide()) return rideFit(); if(isBio()) return bioFit(); if(isLab()) return labFit(); const s = stage.getBoundingClientRect(), c = $('ge-card').getBoundingClientRect(), w = Math.max(1, s.width), h = Math.max(1, s.height), side = w > h * 1.1; document.body.classList.toggle('ge-side', side);
  const card = $('ge-card').classList.contains('hidden') ? null : c, floor = Math.min(110, h * 0.17), L = 0, R = side && card ? Math.max(w * 0.4, c.left - s.left) : w, B = !side && card ? Math.max(h * 0.4, c.top - s.top) : h, tool = 58;
  const box = {l: L + (side ? 8 : 4), r: R - (side ? 8 : 4), t: 6, b: B - floor}, rr = Math.max(40, side ? Math.min((box.r - box.l) / 2 / 1.22, (h - 12) / 2.98) : Math.min((box.r - box.l) / 2, (box.b - box.t) / 2) / 1.2);   /* sideways: ring + brass foot + a strip of table all fit */
  const cx = (box.l + box.r) / 2, cy = side ? box.t + rr * 1.2 : Math.max(box.t + rr * 1.2, (box.t + box.b) / 2), F = h / 2 / Math.tan(VF / 2), d = F / rr; W.F = F; W.w = w; W.h = h; W.q = w / h; W.z0 = Math.max(0.5, Math.min(3, dist0(w / h) / Math.max(0.5, d - 1)));
  W.to = {cx, cy}; if(!W.V || now) W.V = {cx, cy}; meGlide(); W.range[0] = W.z0; W.range[1] = Math.min(6, W.z0 * 5); if(W.g) W.g.zoom(W.z0 * W.uz);
  if(W.room){ const D = distOf(W.q, W.z0), dx = -(cx - w / 2) * D / F, dy = (cy - h / 2) * D / F, foot = B - (side ? Math.max(8, h * 0.03) : 6), z = Math.max(side ? -0.9 : 0.3, Math.min(1.15, D - F * (dy - GlobearthRoom.TOP) / Math.max(1, foot - h / 2))), sx = side ? L + Math.max(74, w * 0.1) : w - Math.max(56, w * 0.15), k = (D - z) / F; W.footY = h / 2 + F * (dy - GlobearthRoom.TOP) / (D - z); W.room.at(dx + (sx - w / 2) * k, z, Math.max(0.5, Math.min(0.86, floor * 1.25 * k))); }
  const me = $('me'), mh = Math.round(Math.min(118, Math.max(70, floor * 1.12))), mw = Math.round(mh * 0.86); W.me = {w: mw, h: mh}; me.style.width = mw + 'px'; me.style.height = mh + 'px'; me.style.left = (side ? Math.min(R - mw - 6, Math.max(R * 0.68, 130)) : Math.max(6, w * 0.03)) + 'px'; me.style.top = Math.round(Math.min(B - 2, (W.footY || B) + 8) - mh) + 'px'; const dp = Math.min(2, devicePixelRatio || 1); me.width = mw * dp; me.height = mh * dp; W.dp = dp;
  const key = Math.round(w) + 'x' + Math.round(h); if(W.wallKey !== key){ W.wallKey = key; GlobearthRoom.wall($('wall'), w, h, Math.min(2, devicePixelRatio || 1)); } }
async function openGlobe(onP){ const D = W.D = await loadMap(onP); if(W.g) return true; await pic2(); if(!G) return false; if(W.g) return true;   /* let the full bar show first */ W.V = null; W.uz = 1; fit(true); paintGlobe(D);
  const lift = (la, lo) => Math.max(0, D.TR.height(la, lo)) / 6371000 * W.ex * W.k;
  const g = await GlobeKit.open({host: $('globe'), tex: D.out, start: 'globe', cLat: 0, cLon: 88, cls: 'gk-globe ge', zoom: W.z0, zoomFree: W.range, sel: '#FFE9B8', selCalm: true, idleFps: 30, pinInk: true,
    relief: {height: (la, lo) => { const m = D.TR.height(la, lo); return m >= 60 || m <= -120 ? m : m > -30 ? 60 : -120; },   /* ✨ nothing lies almost AT the water ball, or both fight for the same pixels and glitter: low land (also dry land below sea level, down to −30 m) goes to 60 m, shallow sea to −120 m */
      detail: D.big ? 720 : 512, exaggerate: Math.max(0.01, W.ex * W.k), sea: W.k < 1 ? 'flat' : W.sea, bump: D.bump, bumpScale: 3.2},
    lookX: (q, z) => { W.zoom = z; W.uz = z / W.z0; return W.V ? -(W.V.cx - W.w / 2) * distOf(W.q, z) / W.F : 0; }, lookY: (q, z) => W.V ? (W.V.cy - W.h / 2) * distOf(W.q, z) / W.F : 0,
    scene: (T, sc, o) => { W.T = T; W.room = GlobearthRoom.build(T, sc, o); W.marks = GlobearthRoom.marks(T, o.grp, {lon0: 88, lift, zoom: () => W.uz}); W.fx = window.GlobearthFX ? GlobearthFX.make(T, sc, o, {lift, lon0: 88, zirky: () => { const z = W.room.zk; return [z.position.x, z.position.y + 0.92 * z.scale.x, z.position.z + 0.12]; }, full: () => { const S = GlobeKit._S && GlobeKit._S(); if(S) S.dirty = true; }}) : null;   /* 🎇 full = all frames while light is in the air */
      return {frame: now => { W.room.frame(now); W.marks.frame(now); if(W.fx) W.fx.frame(now); if(W.V && W.to){ W.V.cx += (W.to.cx - W.V.cx) * 0.18; W.V.cy += (W.to.cy - W.V.cy) * 0.18; meGlide(); } }, dispose: () => { if(W.fx) W.fx.dispose(); W.fx = null; W.room.dispose(); W.marks.dispose(); }}; },
    pins: () => pinsNow(), pinHit: (x, y) => { if(!W.fx || !W.fx.pins) return pinNear(x, y); const id = W.fx.hit(x, y); return PINS.find(p => p.id === id) || null; }, onTap: (la, lo, pin) => onTap(la, lo, pin)});
  if(!g) return false; if(!G){ g.dispose(); return false; } W.g = g; fit(true); GlobearthRoom.zirky(W.T, W.room); await warm(g, Promise.all(PARTS.zirky.map(part)).then(() => W.g === g && GlobearthRoom.zirky(W.T, W.room), () => {})); return W.g === g; }
/* ⏱️ ge-r1e (Aowu 17:21 "a bit lag on load"): the slow first moments happen behind the loading card. The shaders are built side by side while nothing is drawn, Zirky joins (at most 1.5 s of waiting), two pictures are drawn, THEN the card opens */
const nap = ms => new Promise(r => setTimeout(r, ms)), pic2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
async function warm(g, zk){ const S = GlobeKit._S && GlobeKit._S(); if(!S || !S.rd.compileAsync){ await pic2(); return; } const rd = S.rd, own = Object.prototype.hasOwnProperty.call(rd, 'render'), draw = rd.render; rd.render = () => {};
  try{ await Promise.race([zk, nap(1500)]); if(W.g === g) await Promise.race([rd.compileAsync(S.sc, S.cam), nap(4000)]); }catch(e){ console.warn('Globearth warm', e && e.message); }
  finally{ if(own) rd.render = draw; else delete rd.render; S.dirty = true; } if(W.g === g){ await pic2(); S.dirty = true; await pic2(); } }
/* the menu gets the rest ready: the globe engine and Zirky */
const preload = () => loadMap().then(() => { PARTS.zirky.forEach(i => part(i).catch(() => {})); import('three').catch(() => {}); }).catch(() => {});
function closeGlobe(){ if(W.g){ try{ W.g.dispose(); }catch(e){} } W.g = W.room = W.marks = null; }
function paintGlobe(D){ GlobearthTerrain.clay(D.out, D.tex, W.k); if(W.g) W.g.setTex(D.out); }
/* 😴 → 🌍 k 0 = flat grey clay · 1 = real mountains and colours */
function wake(k){ W.k = k; if(!W.g) return; W.g.relief({exaggerate: Math.max(0.01, W.ex * k), sea: k < 1 ? 'flat' : W.sea});   /* asleep = one clay ball, no water yet */ paintGlobe(W.D); }
function setSea(floor){ W.sea = floor ? 'floor' : 'water'; if(W.g && W.k >= 1) W.g.relief({sea: W.sea}); const b = $('t-sea'); if(b){ b.classList.toggle('on', floor); b.setAttribute('aria-pressed', floor); b.title = tr(floor ? 'seaback' : 'undersea'); b.setAttribute('aria-label', b.title); } }
function zoomBy(f){ if(!W.g) return; const a = W.zoom, b = Math.max(W.range[0], Math.min(W.range[1], a * f)), t0 = performance.now(); const go = now => { if(!W.g) return; const t = Math.min(1, (now - t0) / 220); W.g.zoom(a + (b - a) * t); if(t < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
/* 📍 the pins the globe shows now (GlobeKit asks every frame) */
let PINS = [];
/* 📍 the markers (🎇 PinKit through GlobearthFX.pins, Aowu 17:46 "Yes, put them in"): red pin with a picture = a place to visit · gold stamp = visited, also in the Field Log. The first Explore card shows this key */
/* the old small balls stay only for a device where the effects can't start */
function pinNear(x, y){ let b = null, bd = 26; pinsNow().forEach(p => { const s = GlobeKit.screenOf(p.lat, p.lon), d = s.front ? Math.hypot(s.x - x, s.y - y) : 1e9; if(d < bd){ bd = d; b = p; } }); return b; }
function pinsNow(){ if(W.fx && W.fx.pins){ W.fx.pins(G ? PINS : [], {hop: !!G && G.mode === 'explore' && !PINS.some(p => p.done)}); return []; } if(!G) return []; const p = performance.now(), z = Math.pow(Math.max(1, W.uz), 0.6); PINS.forEach((q, i) => { q.size = (q.big || 1.5) * (q.glow ? 1 + 0.28 * Math.sin(p / 260 + i) : 1) / z; }); return PINS; }
const spin = (la, lo, ms) => W.g ? W.g.spinTo(la, lo, ms == null ? 900 : ms) : Promise.resolve();

/* ================= ⑥ THE CARD — one chalkboard card says what to do; big buttons; one language ================= */
function card(o){ const el = $('ge-card'); G.card = o; el.classList.remove('hidden'); el.dataset.t = o.kind || '';
  const pic = o.pic ? '<div class="ge-pic" id="ge-pic"></div>' : o.art ? '<div class="ge-pic art">' + Q.art(o.art) + '</div>' : o.who ? '<div class="ge-pic who">' + o.who + '</div>' : '';
  el.innerHTML = (o.tabs ? '<div class="ge-tabs">' + o.tabs.map(t => '<button data-k="' + t.k + '" data-sound="pop" class="' + (t.on ? 'on ' : '') + (t.done ? 'done' : '') + '" aria-pressed="' + !!t.on + '"><b>' + t.em + '</b><span>' + UI.esc(t.t) + '</span></button>').join('') + '</div>' : '') + '<div class="ge-top"><span class="ge-kick">' + UI.esc(o.kick || '') + '</span>' + (o.dots ? '<span class="ge-dots" aria-label="' + o.dots[0] + '/' + o.dots[1] + '">' + Array.from({length: o.dots[1]}, (_, i) => '<i class="' + (i < o.dots[0] ? 'on' : '') + '"></i>').join('') + '</span>' : '') + '<button class="ge-say" data-sound="none" aria-label="' + tr('again') + '">🔊</button></div>' +
    '<div class="ge-main">' + pic + '<div class="ge-txt">' + (o.title ? '<b>' + UI.esc(o.title) + '</b>' : '') + (o.lines || []).filter(Boolean).map(t => '<p>' + UI.esc(t) + '</p>').join('') + (o.big != null ? '<p class="ge-big2" id="ge-big2">' + UI.esc(o.big) + '</p>' : '') + (o.key ? '<p class="ge-key"><span><svg class="ge-pin" viewBox="0 0 34 46" aria-hidden="true"><path d="M17 2.4c-8.3 0-14.6 6.2-14.6 14.2 0 4.6 2.6 8.6 5.6 13.2L17 43.5l9-13.7c3-4.6 5.6-8.6 5.6-13.2C31.6 8.6 25.3 2.4 17 2.4z" fill="#EE5A3A" stroke="#3A2214" stroke-width="3.6" stroke-linejoin="round"/><circle cx="17" cy="16.8" r="9.8" fill="#FFF6DF"/><path d="M8.8 22.5L14.8 12l3.7 5.8 2-2.9 4.9 7.6z" fill="#6B7684"/><path d="M12.6 15.8L14.8 12l2.3 3.7-1.4.9-1-1.3-1 1.4z" fill="#fff"/></svg>' + tr('dotNew') + '</span><span><svg class="ge-pin" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l4.3 3.2 5.3-.5 2 4.9 4.9 2-.5 5.3L39 20l-3 4.2.5 5.2-4.9 2.1-2 4.9-5.3-.6L20 38l-4.3-2.2-5.3.6-2-4.9-4.9-2.1.5-5.2L1 20l3-2.1-.5-5.3 4.9-2 2-4.9 5.3.5z" fill="#FFC22E" stroke="#3A2214" stroke-width="3.2" stroke-linejoin="round"/><path d="M12.5 20.5l5.2 5.2 10-11" fill="none" stroke="#3A2214" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 20.5l5.2 5.2 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' + tr('dotSeen') + '</span></p>' : '') + (o.heat != null ? '<div class="ge-heat h' + o.heat + '"><i style="width:' + (12 + o.heat * 22) + '%"></i><span>' + tr('heat')[o.heat] + '</span></div>' : '') + '</div>' + (o.crank ? '<svg id="ge-crank" viewBox="-60 -60 120 120" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="6" aria-label="' + tr('crank') + '">' + CRANK + '</svg>' : '') + '</div>' +
    (o.opts ? '<div class="ge-opts">' + o.opts.map((p, i) => '<button class="ge-opt" data-i="' + i + '" data-sound="none">' + (p.art ? '<span class="a">' + Q.art(p.art) + '</span>' : '<span class="e">' + p.em + '</span>') + '<span class="t">' + UI.esc(p[LANG]) + '</span></button>').join('') + '</div>' : '') +
    (o.btns && o.btns.length ? '<div class="ge-btns">' + o.btns.map((b, i) => '<button class="ge-btn ' + (b.cls || '') + '" id="' + (b.id || 'ge-b' + i) + '" data-sound="none"' + (b.off ? ' disabled' : '') + '>' + b.t + '</button>').join('') + '</div>' : '');
  if(o.pic){ const p = $('ge-pic'), code = 'globearth:' + o.pic; p.innerHTML = '<span class="wait">🖼️</span>'; PicPool.url(code).then(u => { if(u && p.isConnected){ p.innerHTML = '<img alt=""><i class="zoom" aria-hidden="true">🔍</i>'; p.firstChild.src = u; p.setAttribute('role', 'button'); p.tabIndex = 0; p.setAttribute('aria-label', tr('bigger')); p.onclick = () => openPic(o.pic); p.onkeydown = e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openPic(o.pic); } }; } }); }
  el.querySelector('.ge-say').onclick = () => speak(o, true); el.querySelectorAll('.ge-opt').forEach(b => { b.onclick = () => o.onOpt(Number(b.dataset.i), b); }); (o.btns || []).forEach((b, i) => { const e = $(b.id || 'ge-b' + i); if(b.hold) holdButton(e, b.hold); else e.onclick = () => { if(!e.disabled) b.go(e); }; });
  el.querySelectorAll('.ge-tabs button').forEach(b => { b.onclick = () => (o.tabGo || labGo)(b.dataset.k); }); shrink(); fit(); if(!o.quiet) speak(o); }
/* the words always fit: the card's letters get a little smaller instead of scrolling */
function shrink(){ const el = $('ge-card'), s = stage.getBoundingClientRect(), side = s.width > s.height * 1.1, max = side ? s.height - 36 : s.height * 0.5; let f = 1; el.style.setProperty('--f', 1); while(el.scrollHeight > max && f > 0.68){ f -= 0.04; el.style.setProperty('--f', f.toFixed(2)); } }
const plain = t => String(t || '').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F]/gu, '');
function speak(o, force){ try{ if(!window.speechSynthesis) return; speechSynthesis.cancel(); if((!PICK.voice && !force) || !UISound.get().enabled) return; const u = new SpeechSynthesisUtterance(plain([o.title].concat(o.lines || [], (o.opts || []).map(p => p[LANG])).filter(Boolean).join('. '))); u.lang = LANG === 'th' ? 'th-TH' : 'en-US'; u.rate = 0.92; u.pitch = 1.15; speechSynthesis.speak(u); }catch(e){} }
const hush = () => { try{ window.speechSynthesis && speechSynthesis.cancel(); }catch(e){} };
const nm = x => x[LANG], km_ = v => Number(Math.max(10, Math.round(v / 10) * 10)).toLocaleString('en-US'), place = id => P.PLACES.find(p => p.id === id), kind = k => F.TYPES.find(t => t.k === k), cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ================= 🎬 BEATS — my avatar points, cheers, wobbles; the flag lands on the act's CONTACT ================= */
window.SCB_LOG = [];
const now_ = () => performance.now() / 1000;
function act(k, contact){ const id = GAME_ID + '.' + k; if(!G) return; if(typeof Acting === 'undefined' || !Acting.act || !Acting.act(id)){ if(contact) contact(); return; }
  const t = now_(); G.act = Acting.play(G.who, id, {t0: t, contactAt: t + 0.22, onContact: r => { window.SCB_LOG.push({kind: k, t: now_()}); if(window.SCB_LOG.length > 200) window.SCB_LOG.shift(); if(contact) contact(); }}); }
function drawMe(t){ const c = $('me'); if(!W.me) return; const bio = isBio(), far = isLab() || isRide() || bio || W.uz < 1.55; if(c._far !== far){ c._far = far; c.style.opacity = far ? 1 : 0; }   /* close to the globe: my avatar steps aside */ const g = c.getContext('2d'), F_ = G.act && G.act.at(t); g.setTransform(W.dp, 0, 0, W.dp, 0, 0); g.clearRect(0, 0, W.me.w, W.me.h); const x = W.me.w / 2 + (bio ? bioBack(g, t) : 0), y = W.me.h - 6, k = W.me.h * 0.74 / 105;
  g.fillStyle = 'rgba(20,8,2,.35)'; g.beginPath(); g.ellipse(x, y, W.me.w * 0.26, 5, 0, 0, 7); g.fill();
  try{ if(F_ && !F_.done) Acting.draw(g, G.who, x, y, k, F_, {t, keep: true}); else { G.act = null; drawAvatar(g, G.who, x, y, k, {t}); } }catch(e){ G.act = null; drawAvatar(g, G.who, x, y, k, {t}); } if(bio) bioFront(g, t); }
let lastMe = 0;
function loop(ms){ if(!G) return; rafId = requestAnimationFrame(loop); if(G.paused) return; if(ms - lastMe > (G.act ? 15 : isBio() ? 32 : 60)){ lastMe = ms; drawMe(now_()); } if(isRide()) rideTick(ms); if(G.hold) G.hold(ms); }

/* ================= 🎮 THE ROUND — a list of steps; every step ends with next() ================= */
const LV = () => G.lvl, TRIES = [99, 3, 2];
function startGame(lvl){ cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide(); hush(); const L = LEVELS[lvl], mode = PICK.mode, quest = mode === 'quest' ? Q.QUESTS.find(q => q.k === PICK.quest) || Q.QUESTS[0] : null;
  const seed = window.GE_SEED || (Date.now() >>> 0) ^ 0x5eed, steps = quest ? E.questSteps(quest, lvl).slice() : mode === 'explore' ? [{t: 'explore'}] : mode === 'lab' ? [{t: 'free'}] : mode === 'river' ? [{t: 'ride'}] : mode === 'biome' ? [{t: 'grow'}] : E.roundOf(mode, lvl, {places: P.PLACES, clues: Q.CLUES, types: F.TYPES}, E.rng(seed));
  G = {lvl, L, mode, quest, steps, i: -1, rand: E.rng(seed + 7), t0: performance.now(), off: 0, pz: {}, paused: false, score: 0, misses: 0, asked: 0, right: 0, stamps: {}, lab: {}, st: {quests: 0, stars: 0, recordsFound: 0, landformsSpotted: 0, stamps: 0, games: 1}, who: {name: S.player, av: myAvatar()}, act: null};
  labT++; rideClose(); bioClose(); if(LB) labShow(false); PINS = []; W.ex = PICK.ex; W.k = quest && quest.k === 'rf1' ? 0 : 1; W.sea = 'water';
  BAR.level(L.emoji + ' ' + L.name, ''); BAR.score(0); hud(); $('ge-tools').classList.toggle('hidden', false); $('ge-card').classList.add('hidden'); showScreen('play'); BAR.fit(); fit(true); closeLog(); setSea(false);
  const wait = $('ge-wait'), bar = $('ge-wait-bar'), me = G; wait.classList.remove('hidden', 'bad'); stage.classList.toggle('warming', !W.g); $('ge-wait-t').textContent = tr('opening'); bar.style.width = '6%';
  if(W.fx) W.fx.clear(true); if(W.g){ wake(W.k); W.g.zoom(W.z0); W.marks.clear(); quietMark(); }
  G.mood = startMood(); calloutSetup(); rafId = requestAnimationFrame(loop);
  const grow = p => { bar.style.width = Math.round(6 + p * 90) + '%'; }, table = steps.some(s => s.t === 'lab' || s.t === 'free'), grows = steps.some(s => s.t === 'grow'); (mode === 'river' ? pic2().then(() => rideOpen()) : mode === 'biome' ? pic2().then(() => bioOpen()) : mode === 'lab' ? loadMap(grow).then(() => pic2()).then(labOpen) : openGlobe(grow).then(ok => ok && table ? labOpen() : ok).then(ok => ok && grows ? bioOpen() : ok)).then(ok => { if(G !== me) return; if(!ok) return noNet(); wait.classList.add('hidden'); stage.classList.remove('warming'); G.t0 = performance.now(); next(); }, e => { console.warn('Globearth', e && e.message); if(G === me) noNet(); }); }
function noNet(){ const w = $('ge-wait'); w.classList.remove('hidden'); w.classList.add('bad'); $('ge-wait-t').innerHTML = '<b>' + tr('netTitle') + '</b><br>' + tr('netText'); }
function hud(){ BAR.score(G.score); if(G.mode === 'river') BAR.count('q', '💧', String(G.st.deltasGrown || 0), tr('deltas')); else if(G.mode === 'biome') BAR.count('q', '🌿', bioCount() + '/' + C.KINDS.length, tr('biome')); else if(G.mode === 'lab') BAR.count('q', '🧪', Object.keys(G.lab).length + '/' + LABS.length, tr('lab')); else if(G.mode === 'explore') BAR.count('q', '📔', logCount() + '/' + P.PLACES.length, tr('stamps')); else BAR.count('q', G.quest ? Q.CHAPTERS.find(c => c.k === G.quest.chapter).em : '🚩', Math.min(G.steps.length, G.i + 1) + '/' + G.steps.length, tr('q')); }
const kick = () => G.quest ? nm(G.quest.name) : G.mode === 'explore' ? tr('explore') : tr(G.mode === 'hunt' ? 'hunt' : 'spotter') + ' · ' + (G.i + 1) + '/' + G.steps.length;
/* the place we talk about: one quiet circle in the ground (GlobearthFX), or GlobeKit's ring when the effects can't start */
function quietMark(la, lo){ if(!W.g) return; if(!W.fx) return W.g.select(la == null ? null : la, lo); W.g.select(); W.fx.pick(la, lo); }
function next(){ if(!G || G.ended) return; G.i++; G.flag = null; G.tries = 0; G.hints = 0; G.busy = false; G.hold = null; PINS = []; if(W.fx) W.fx.clear(); if(W.marks){ W.marks.clear(); if(G.ring) ringOn(); quietMark(); } hud(); const s = G.step = G.steps[G.i]; if(!s) return finishGame(); if(G.mood && G.mood.tension && G.steps.length > 1) G.mood.tension(G.i / G.steps.length); rideShow(s.t === 'ride'); if(s.t !== 'ride' && RV) rideClose(); if(s.t !== 'grow'){ bioShow(false); if(BI && !G.steps.slice(G.i).some(x => x.t === 'grow')) bioClose(); } labShow(s.t === 'lab' || s.t === 'free'); $('t-size').classList.toggle('hidden', s.t !== 'explore'); STEP[s.t](s); }
const nextBtn = (t, id) => ({t: (t || tr('next')) + ' ▶', cls: 'main', id: id || 'ge-next', go: () => { UISound.play('pop'); next(); }});
function points(n){ G.score += Math.round(n); hud(); }
function miss(){ G.misses++; act('oops'); UISound.play('error'); }
function win(big){ act(big ? 'cheer' : 'found'); UISound.play('success'); if(W.room) W.room.hop(); if(big && G.mood && G.mood.lift) G.mood.lift(); }
const STEP = {
  say(s){ if(W.room) W.room.hop(); card({kind: 'say', kick: kick(), title: 'Zirky', who: Q.art('zirky'), lines: [s[LANG]], btns: [nextBtn()]}); },
  push(s){ if(W.fx) W.fx.asleep(29, 84); spin(24, 82, 900); W.marks.line('hima', F.HIMA, '#ff8a3d', 0.012, {glow: 1}); W.g.zoom(Math.min(W.range[1], W.z0 * 1.5));
    card({kind: 'push', kick: kick(), title: nm({en: 'Push!', th: 'ดัน!'}), art: 'range', lines: [s[LANG]], btns: [{t: '🤜 ' + tr('hold') + '<span class="ge-fill" id="ge-fill"></span>', cls: 'main hold', id: 'ge-push', hold: 1}]}); },
  ask(s){ G.asked++; const opts = E.pick(s.opts, s.opts.length, G.rand); let bad = 0;
    card({kind: 'ask', kick: kick(), title: s.q[LANG], opts, onOpt: (i, b) => { if(G.busy || b.disabled) return; if(!opts[i].ok){ bad++; b.disabled = true; b.classList.add('no'); miss(); if(bad >= opts.length - 1){ const r = $('ge-card').querySelector('.ge-opt:not(:disabled)'); if(r) r.classList.add('glow'); } return; }
      G.busy = true; b.classList.add('yes'); win(); points([50, 25, 10][Math.min(2, bad)]); if(!bad) G.right++; setTimeout(() => { if(!G || G.step !== s) return; if(s.safe) return safeCard(s.safe); because(s.why); }, 750); }}); },
  find(s){ G.asked++; const p = G.target = place(s.id), c = Q.CLUES[s.id][LANG]; findCard(p, c, LV() === 0 ? 2 : 1); },
  spot(s){ G.asked++; const T = G.target = kind(s.k); spotCard(T, s); },
  fire(s){ const V = kind('volcano'), on = V.items.filter(it => F.RING.some(r => E.shapeKm('line', r, it[2][0][0], it[2][0][1]) < 700)); G.fire = {n: s.n, got: 0}; PINS = on.map((it, i) => ({lat: it[2][0][0], lon: it[2][0][1], color: '#ff6a1f', big: 2.6, glow: 1, id: 'v' + i, icon: 'volcano', name: it})); const f = PINS[0]; spin(20, 150, 900); fireCard(); },
  explore(){ const L = E.atLevel(P.PLACES, LV()); PINS = L.map(p => ({lat: p.lat, lon: p.lon, color: LOG.stamps[p.id] ? '#ffcf4a' : '#ff4fa0', big: 2.3, glow: !LOG.stamps[p.id], id: p.id, icon: p.type, done: !!LOG.stamps[p.id]})); spin(12, 100, 900); card({kind: 'hi', kick: tr('explore') + ' · ' + G.L.name, title: nm({en: 'Where shall we go?', th: 'ไปไหนกันดี?'}), who: '🧭', lines: [tr('exploreHi')], key: 1}); },
  lab(s){ labGo(s.k); },
  free(){ labGo('push'); },
  end(s){ const p = place(s.id); if(s.ring) ringOn(); spin(p.lat, p.lon, 900); stamp(G.quest.stamp); win(true); if(W.fx) W.fx.finish(p.lat, p.lon, $('t-log')); card({kind: 'end', kick: tr('because'), title: nm(p.name), pic: p.id, lines: [nm(p.because), s.ring ? P.CONCEPTS[0][LANG] : '', s.fin ? '🎉 ' + tr('chapterDone')[G.quest.chapter] : '', G.stamps[G.quest.stamp] ? '📔 ' + tr('newStamp') : ''].filter(Boolean), btns: [nextBtn(tr('finish'), 'ge-end')]}); }
};
function ringOn(){ G.ring = true; W.marks.line('ring', F.RING, '#ff5a1f', 0.016, {glow: 1}); }
/* 🤜 hold the button: every ⅓ second the mountains rise one step (8 steps); letting go only waits */
function holdButton(b){ let on = false, n = 0, t = 0; const N = 8, me = G.step; const down = e => { e.preventDefault(); on = true; b.classList.add('down'); try{ b.setPointerCapture(e.pointerId); }catch(x){} t = Math.min(t, performance.now() - 300); }, up = () => { on = false; b.classList.remove('down'); };
  b.addEventListener('pointerdown', down); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => b.addEventListener(k, up)); b.addEventListener('keydown', e => { if((e.code === 'Space' || e.code === 'Enter') && !e.repeat){ e.preventDefault(); on = true; } }); b.addEventListener('keyup', up); b.addEventListener('contextmenu', e => e.preventDefault());
  G.hold = now => { if(!on || G.step !== me || now - t < 330) return; t = now; n++; wake(n / N); if(W.fx){ if(n < N) W.fx.push(29, 84, n / N, F.HIMA); else W.fx.awake(29, 84); } UISound.play('tap'); const f = $('ge-fill'); if(f) f.style.width = n / N * 100 + '%'; stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); if(n >= N){ G.hold = null; stage.classList.remove('shake'); quietMark(); W.marks.line('hima', F.HIMA, '#ff8a3d', 0.012, {glow: 1}); win(true); points(50); card({kind: 'say', kick: kick(), title: 'Zirky', who: Q.art('zirky'), lines: [tr('awake')], btns: [nextBtn()]}); } }; }
/* 🚩 find a place by its clue · 🔍 any real landform */
const maxTries = () => TRIES[LV()], dots = () => LV() ? [maxTries() - G.tries, maxTries()] : null;
function findCard(p, c, n, more){ card(Object.assign({kind: 'find', kick: kick(), title: tr('findThis'), who: '🔎', lines: c.slice(0, n), dots: dots(), btns: checkBtns()}, more || {})); }
function spotCard(T, s, more){ card(Object.assign({kind: 'spot', kick: kick(), title: s.only ? tr('find') + ': ' + s.name[LANG] : tr('any') + ' ' + nm(T.name), art: T.k, lines: [s[LANG] || (s.only ? '' : nm(T.def)), tr('anyDef')].slice(0, s.only ? 1 : 2), dots: dots(), btns: checkBtns()}, more || {})); }
function checkBtns(){ const h = canHint(); return (h ? [{t: '💡 ' + tr('hint'), id: 'ge-hint', go: hint}] : []).concat([{t: '🚩 ' + tr('check'), cls: 'main', id: 'ge-check', off: !G.flag, go: check}]); }
const canHint = () => G.hints < (G.step.t === 'find' ? [1, 2, 1][LV()] : [1, 1, 0][LV()]);
function again(more){ const s = G.step; if(s.t === 'find') findCard(G.target, Q.CLUES[s.id][LANG], LV() === 0 || G.hints ? 2 : 1, more); else spotCard(G.target, s, more); }
function onTap(la, lo, pin){ if(!G || G.paused || G.busy || G.ended || !G.step) return; const s = G.step.t;
  if(s === 'size' || s === 'explore' && G.lay) return sizeTo(la, lo); if(s === 'explore') return pin ? visit(pin.id) : measure(la, lo); if(s === 'fire') return tapFire(la, lo); if(s !== 'find' && s !== 'spot') return;
  G.flag = [la, lo]; act('point', () => { if(!G || !W.marks || !G.flag) return; W.marks.flag(G.flag[0], G.flag[1]); if(W.fx) setTimeout(() => { if(G && W.fx && G.flag && !G.busy) W.fx.flag(G.flag[0], G.flag[1]); }, 190); UISound.play('pop'); }); const b = $('ge-check'); if(b){ b.disabled = false; b.classList.add('ready'); } }
function hint(){ if(!canHint()) return; G.hints++; UISound.play('pop'); const s = G.step;
  if(s.t === 'find'){ if(LV() === 0 || G.hints > 1) glowAt(LV() === 1); return again({quiet: G.hints > 1}); } glowAt(false); again({quiet: true}); }
/* glow: the place itself (Basic) or the place + one other (Junior: 50 / 50) */
function glowAt(two){ const s = G.step; let q; if(s.t === 'find') q = [G.target.lat, G.target.lon]; else { const list = G.target.items.filter(i => s.only ? i[0] === s.only : i[0]); q = E.middle(s.only ? list[0] : list[Math.floor(G.rand() * Math.min(8, list.length))]); if(s.t === 'spot' && s.k === 'ocean' && s.only) q = [0, -150]; }
  PINS = [{lat: q[0], lon: q[1], color: '#ffe14a', big: 3, glow: 1, id: 'glow', icon: 'star'}]; if(two){ const o = E.pick(P.PLACES.filter(p => E.km(p.lat, p.lon, q[0], q[1]) > 3500), 1, G.rand)[0]; PINS.push({lat: o.lat, lon: o.lon, color: '#ffe14a', big: 3, glow: 1, id: 'glow2', icon: 'star'}); } spin(q[0], q[1] + (two ? 0 : 25), 900); }
function check(){ if(!G.flag || G.busy) return; const s = G.step, [la, lo] = G.flag; let ok, d, heat, item = null;
  if(s.t === 'find'){ const r = E.hunt(G.target, la, lo, LV()); ok = r.ok; d = r.km; heat = r.heat; } else { const r = E.spot(G.target, la, lo, LV(), W.D.TR.height(la, lo), s.only); ok = r.ok; d = r.km; item = r.item; heat = ok ? 4 : d < 1200 ? 3 : d < 2500 ? 2 : d < 5000 ? 1 : 0; }
  if(ok){ G.busy = true; const first = G.tries === 0; if(first) G.right++; points(Math.max(20, E.points(G.tries + 1, 0, true) - G.hints * 20)); win(first); if(W.fx) W.fx.found(s.t === 'find' ? G.target.lat : la, s.t === 'find' ? G.target.lon : lo); return found(item, true); }
  G.tries++; miss(); if(W.fx) W.fx.near(la, lo, LV() === 0 ? heat : 1); if(G.tries >= maxTries()){ G.busy = true; points(E.points(9, d, false)); return found(item, false, d); }
  if(LV() === 0 && G.tries >= 3 && !PINS.length) glowAt(false); const tip = LV() === 0 && PINS.length ? tr('watchOne') : tr('notYet'); again({title: tip, heat: LV() === 0 ? heat : null, lines: LV() === 0 ? cardLines() : [tr('away', {km: km_(d)})].concat(cardLines().slice(-1))}); G.flag = null; if(W.marks) W.marks.flag(null); const b = $('ge-check'); if(b) b.disabled = true; }
const cardLines = () => G.step.t === 'find' ? Q.CLUES[G.step.id][LANG].slice(LV() === 0 || G.hints ? 1 : 0, 2) : [G.step.only ? G.step.name[LANG] : nm(G.target.def)];
function found(item, ok, d){ const s = G.step, me = G; PINS = [];
  if(s.t === 'find'){ const p = G.target; if(ok) G.st.recordsFound++; stamp(p.id, !ok); if(!ok && G.flag) W.marks.line('way', [E.arc(G.flag[0], G.flag[1], p.lat, p.lon, 48)], '#ffe14a', 0.012, {hump: 0.16, glow: 1}); quietMark(p.lat, p.lon); spin(p.lat, p.lon, ok ? 700 : 1300); placeCard(p, ok ? tr('foundName', {n: nm(p.name)}) : tr('here', {n: nm(p.name)}), ok ? null : tr('wasAway', {km: km_(d)})); return; }
  const T = G.target; if(ok){ G.st.landformsSpotted++; LOG.kinds[T.k] = (LOG.kinds[T.k] || 0) + 1; saveLog(); } if(!ok || !item){ const n = E.nearest(T, G.flag[0], G.flag[1], s.only); item = T.items[n.i]; }
  show(T, item, ok ? G.flag : null, !ok); const name = item[LANG === 'th' ? 1 : 0] || ''; card({kind: 'because', kick: ok ? tr('found') : tr('watch'), title: ok ? (name ? cap(name) : tr('foundOne', {k: nm(T.name)})) : tr('here', {n: name || nm(T.name)}), art: T.k, lines: [ok && name ? tr('foundOne', {k: nm(T.name)}) : ok ? '' : tr('wasAway', {km: km_(d)}), nm(T.def)], btns: [nextBtn()]}); }
/* the landform lights up: a warm cream line around it (areas) · along it (rivers, trenches) · a ring (points) */
function show(T, item, near, arc){ let f = item[2].slice().sort((a, b) => b.length - a.length); const pr = q => { const o = []; for(let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; }, m = near || E.middle(item);
  if(T.shape === 'poly') W.g.select({rings: f.slice(0, 40).map(pr), width: 0.01, color: '#FFE9B8'}); else if(T.shape === 'line') W.marks.line('shape', f, '#FFE9B8', 0.01, {glow: 1}); else quietMark(m[0], m[1]); if(arc && G.flag) W.marks.line('way', [E.arc(G.flag[0], G.flag[1], m[0], m[1], 48)], '#ffe14a', 0.012, {hump: 0.16, glow: 1}); if(!near) spin(m[0], m[1], 1200); }
function placeCard(p, title, line){ card({kind: 'because', kick: tr('because'), title, pic: p.id, lines: [line, nm(p.fact), nm(p.because)], btns: [G.mode === 'explore' ? {t: tr('gotit') + ' ✓', cls: 'main', id: 'ge-next', go: () => { UISound.play('pop'); quietMark(); card({kind: 'hi', kick: tr('explore') + ' · ' + G.L.name, title: nm({en: 'Where next?', th: 'ไปไหนต่อดี?'}), who: '🧭', lines: [tr('exploreHi')], key: 1, quiet: true}); }} : nextBtn()]}); }
function because(id){ const p = place(id); quietMark(p.lat, p.lon); spin(p.lat, p.lon, 900); placeCard(p, nm(p.name)); }
function safeCard(id){ const c = P.SAFE.find(x => x.id === id); card({kind: 'safe', kick: '🛟 ' + tr('safe'), title: '', who: '🛟', lines: [c[LANG]], btns: [nextBtn(tr('gotit'))]}); }
/* 🌋 Ring of Fire */
function fireCard(more){ card(Object.assign({kind: 'fire', kick: kick(), title: tr('ring'), art: 'volcano', lines: [tr('fireLeft', {a: G.fire.got, b: G.fire.n})], quiet: G.fire.got > 0}, more || {})); }
function tapFire(la, lo){ const s = GlobeKit.screenOf(la, lo); let b = null, bd = 46; PINS.forEach(p => { if(p.lit) return; const q = GlobeKit.screenOf(p.lat, p.lon), d = q.front ? Math.hypot(q.x - s.x, q.y - s.y) : 1e9; if(d < bd){ bd = d; b = p; } }); if(!b) return; b.lit = true; b.done = true; b.glow = 0; b.color = '#ffe14a'; b.big = 3; G.fire.got++; act('point'); snd('boom.big', 'pop', {v: 0.8}); points(10); if(W.fx && G.fire.got < G.fire.n) W.fx.erupt(b.lat, b.lon);
  const name = b.name[LANG === 'th' ? 1 : 0]; if(G.fire.got < G.fire.n) return fireCard({title: name || tr('ring')}); G.busy = true; if(W.fx){ G.ring = true; W.fx.fire(F.RING, PINS, b.lat, b.lon); } else ringOn(); win(true); const c = P.CONCEPTS.find(x => x.id === 'ring_of_fire'); stamp('ring_of_fire'); W.g.zoom(W.z0); spin(10, 170, 1200); card({kind: 'because', kick: '🌋 ' + tr('ring'), title: '', pic: 'ring_of_fire', lines: [c[LANG]], btns: [nextBtn()]}); }
/* 🧭 Explore */
function visit(id){ const p = place(id); if(!p) return; W.marks.flag(null); quietMark(p.lat, p.lon); spin(p.lat, p.lon, 800); act('point'); snd('page.turn', 'pop', {v: 0.7}); const fresh = !LOG.stamps[id]; stamp(id); const q = PINS.find(x => x.id === id); if(q){ q.glow = 0; q.color = '#ffcf4a'; q.done = true; } if(fresh){ if(W.fx) W.fx.found(p.lat, p.lon, {small: 1}); act('found'); if(W.room) W.room.hop(); } placeCard(p, nm(p.name)); hud(); }
function measure(la, lo){ const m = W.D.TR.height(la, lo), r = Math.round(Math.abs(m) / 100) * 100, n = r.toLocaleString('en-US'); act('point', () => { if(G && W.marks) W.marks.flag(la, lo); }); UISound.play('tap'); quietMark(); card({kind: 'hi', kick: tr('explore') + ' · ' + G.L.name, title: m < 0 ? (r < 200 ? tr('seaTop') : tr('sea', {m: n})) : r < 100 ? tr('landLow') : tr('land', {m: n}), who: m < 0 ? '🌊' : r < 1500 ? '🌾' : '⛰️', lines: [tr('stretched', {n: W.ex})], quiet: false}); }

/* ================= 🧪 THE LAND TABLE (ge-r2, bundle 2) — GlobearthLab stands in front of the globe: push · pull · slide · ⏳ time · 🌺 islands ================= */
const LABS = ['push', 'pull', 'slide', 'time', 'isle', 'ice', 'deep'], LAB_AT = {push: 'himalaya', pull: 'rift', slide: 'san_andreas', time: 'grand_canyon', isle: 'hawaii', ice: 'fjord', deep: 'challenger'}, LAB_EM = {push: '🏔️', pull: '🌋', slide: '🫨', time: '⏳', isle: '🌺', ice: '🧊', deep: '🌊'}, LAB_STAT = {push: 'mountainsMade', time: 'timeCranked', isle: 'timeCranked', ice: 'timeCranked'}, WHEEL = {time: 'time', isle: 'sea', ice: 'ice', deep: 'deep'};   /* the tables with the brass wheel → the number it turns */
let LB = null, labT = 0, labDrag = null, crankAt = null, crankN = 0;   /* LB = {h: the scene, k: which table, stage 0 start · 1 on the way · 2 done} */
const isLab = () => !!LB && LB.on, free_ = () => !!G && (G.mode === 'explore' || G.mode === 'lab' || G.mode === 'biome');
const labProg = () => { const s = LB.h.S; return LB.k === 'push' ? Math.max(0, s.push) : LB.k === 'pull' ? Math.max(0, -s.push) : LB.k === 'slide' ? Math.abs(s.slip) : s[WHEEL[LB.k]] || 0; };
async function labOpen(){ if(LB) return true; const D = W.D || (W.D = await loadMap()), me = G; document.body.classList.add('ge-lab'); let h; try{ h = await GlobearthLab.open({host: $('lab'), wall: $('wall'), map: {TR: D.TR, tex: D.tex, bump: D.bump}, quality: D.big ? 'hi' : 'lo'}); } finally { document.body.classList.remove('ge-lab'); } if(!h) return false; if(G !== me || !G){ h.dispose(); return false; } document.body.classList.add('ge-lab'); h.fit(); for(let i = 0; i < 2; i++) h.draw(performance.now()); document.body.classList.remove('ge-lab'); LB = {h, k: 'push', stage: 0, on: false}; h.pause(true); Promise.all(PARTS.zirky.map(part)).then(() => LB && LB.h === h && h.zirky(), () => {}); return true; }
function labShow(on){ if(!LB || LB.on === on) return; LB.on = on; document.body.classList.toggle('ge-lab', on); LB.h.pause(!on || (G && G.paused)); if(W.g) W.g.pause(on || (G && G.paused)); W.wallKey = null; if(on){ LB.h.box(labFree); } else if(G) fit(true); }
function labClose(){ labT++; labDrag = null; if(LB){ LB.h.dispose(); LB = null; } document.body.classList.remove('ge-lab'); }
/* the free part of the screen for the table, and the avatar standing on it */
function labFree(w, h){ const s = stage.getBoundingClientRect(), c = $('ge-card').getBoundingClientRect(), side = w > h * 1.1, hid = $('ge-card').classList.contains('hidden'); return side ? {l: 8, t: 8, r: hid ? w - 8 : c.left - s.left - 8, b: h - 12} : {l: 4, t: 8, r: w - 4, b: hid ? h - 16 : c.top - s.top - 6}; }
function labFit(){ if(!isLab()) return; const s = stage.getBoundingClientRect(); document.body.classList.toggle('ge-side', s.width > s.height * 1.1); LB.h.fit(); const p = LB.h.stand(), mh = Math.round(Math.max(84, Math.min(190, p.px * 1.6))), mw = Math.round(mh * 0.86), me = $('me'); W.me = {w: mw, h: mh}; W.glide = 0; me.style.transform = ''; me.style.width = mw + 'px'; me.style.height = mh + 'px'; me.style.left = Math.max(2, Math.round(p.x - mw / 2)) + 'px'; me.style.top = Math.round(p.y + 5 - mh) + 'px'; W.dp = Math.min(2, devicePixelRatio || 1); me.width = mw * W.dp; me.height = mh * W.dp; lastMe = 0; }
/* the words on the card follow the hands: only the text changes, the card itself stays */
function labWords(k, st){ const t = Q.LAB[k][LANG]; let big = ''; const s = LB.h.S; if(k === 'time') big = tr('years', {n: (s.time * 6).toFixed(1)}) + '\n' + tr('deep', {m: GlobearthLand.metres(s.time).toLocaleString('en-US')}); else if(k === 'isle') big = tr('years', {n: ((s.sea || 0) * 6).toFixed(1)}) + '\n' + tr('isles', {n: GlobearthLand.isles(s.sea || 0)}); else if(k === 'slide' && st < 2){ const f = Math.abs(s.far - s.slip); if(f > 0.02) big = '💪 ' + '▮'.repeat(Math.min(8, 1 + Math.round(f / GlobearthLand.QUAKE * 7))); }
  else if(k === 'deep'){ const D = GlobearthLand; big = s.deep > 0.56 ? '🏔️ ' + tr('evHigh') : '📏 ' + tr('deep', {m: D.deepM(s.deep || 0).toLocaleString('en-US')}).replace('📏 ', ''); }
  const mid = st === 1 && t[6] && (s[WHEEL[k]] || 0) > (k === 'ice' ? 0.72 : 0.56) ? t[6] : t[1 + st];
  return {title: t[0], line: mid, big: st === 2 ? (big ? big + '\n' : '') + '📍 ' + t[4] : big}; }
function labCard(k, o){ const w = labWords(k, LB.stage), done = LB.stage === 2, crank = !!WHEEL[k], quest = !!G.quest;
  card({kind: 'lab', kick: quest ? kick() : tr('lab'), title: w.title, lines: [w.line], quiet: o && o.quiet, tabs: quest ? null : LABS.map(x => ({k: x, em: LAB_EM[x], t: Q.LAB[x][LANG][5], on: x === k, done: !!G.lab[x]})), crank, big: w.big, btns: quest ? [Object.assign(nextBtn(), {off: !done})] : null}); if(crank) crankOn(); labFit(); }
function labLive(){ if(!isLab() || !G || G.card.kind !== 'lab') return; const k = LB.k, p = labProg(), s = LB.h.S, st = k === 'slide' ? (Math.abs(s.slip) > 0.05 ? 2 : Math.abs(s.far - s.slip) > 0.06 ? 1 : 0) : p >= (WHEEL[k] ? 0.985 : 0.9) ? 2 : p > 0.04 ? 1 : 0, was = LB.stage; LB.stage = Math.max(st, quest_() && was === 2 ? 2 : 0); const w = labWords(k, LB.stage), el = $('ge-card'), P_ = el.querySelector('.ge-txt p'), b = $('ge-big2'); if(P_ && P_.textContent !== w.line) P_.textContent = w.line; if(b && b.textContent !== w.big) b.textContent = w.big;
  const n = LB.stage; if(k === 'isle'){ const c = GlobearthLand.isles(s.sea || 0); if(c > (LB.n || 0)){ UISound.play('pop'); if(LB.h.quake) LB.h.quake(0.45); } LB.n = c; }
  if(n === was) return; G.card.lines = [w.line]; G.card.title = w.title; if(n === 2) labDone(k); else if(n === 1 && was === 0) act('point'); shrink(); if(n) speak(G.card); }
const quest_ = () => !!(G && G.quest);
function labDone(k){ const first = !G.lab[k]; G.lab[k] = 1; if(first){ const f = LAB_STAT[k]; if(f) G.st[f] = (G.st[f] || 0) + 1; const id = LAB_AT[k]; if(!quest_() || id !== G.quest.stamp) stamp(id); if(quest_()) points(50); } win(true); LB.h.hop(); const b = $('ge-next'); if(b){ b.disabled = false; b.classList.add('ready'); } const t = $('ge-card').querySelector('.ge-tabs [data-k="' + k + '"]'); if(t) t.classList.add('done'); hud(); }
/* 🧪 one table: from any state back to flat land (or the sea), then the hand shows what to do */
function labGo(k, o){ const h = LB.h, id = ++labT, own = WHEEL[k] && k !== 'time' ? {sea: null, ice: null, deep: null, [WHEEL[k]]: 0} : null; LB.k = k; LB.stage = 0; LB.n = 0; labDrag = null; h.look(LAB_AT[k]); if(own || h.S.sea != null || h.S.ice != null || h.S.deep != null){ h.set(Object.assign({push: 0, far: 0, slip: 0, time: 0, river: k === 'time' ? 1 : 0, sea: null, ice: null, deep: null}, own)); } else { h.set({river: k === 'time' ? 1 : 0, time: k === 'time' ? 0 : h.S.time}); if(k !== 'time') h.set({time: 0}); labTo({push: 0, far: 0, slip: 0}, 420); }
  labCard(k, o); crankTurn(); setTimeout(() => { if(G && LB && LB.k === k && labT - id <= 1 && isLab() && !LB.stage) labHint(); }, 900); }
function labTo(to, ms, end){ const id = ++labT, a = LB.h.get(), t0 = performance.now(), f = n => { if(id !== labT || !LB) return; const q = Math.min(1, (n - t0) / ms), e = q * q * (3 - 2 * q), o = {}; for(const i in to) o[i] = a[i] + (to[i] - a[i]) * e; LB.h.set(o); if(q < 1) requestAnimationFrame(f); else if(end) end(); }; requestAnimationFrame(f); }
function labHint(){ const el = $('ge-hand'), k = LB.k, s = stage.getBoundingClientRect(); if(WHEEL[k]){ const c = $('ge-crank'); if(!c) return; const w = c.getBoundingClientRect(), x = w.left - s.left + w.width / 2, y = w.top - s.top + w.height / 2, R = w.width * 0.36; el.animate(Array.from({length: 13}, (_, i) => ({left: x + Math.sin(i / 12 * 6.283) * R - 14 + 'px', top: y - Math.cos(i / 12 * 6.283) * R - 4 + 'px', opacity: i < 1 || i > 11 ? 0 : 1})), {duration: 1900}); return; }
  const c = LB.h.mid(), u = LB.h.pick(0).px, A = k === 'push' ? [c.x - u * 1.05, c.y] : k === 'pull' ? [c.x - u * 0.45, c.y] : [c.x - u * 0.7, c.y + u * 0.25], B = k === 'push' ? [c.x - u * 0.4, c.y] : k === 'pull' ? [c.x - u * 1.1, c.y] : [c.x - u * 0.7, c.y - u * 0.4], P_ = q => ({left: q[0] + 'px', top: q[1] + 'px'}); el.animate([Object.assign({opacity: 0}, P_(A)), Object.assign({opacity: 1, offset: 0.2}, P_(A)), Object.assign({opacity: 1, offset: 0.8}, P_(B)), Object.assign({opacity: 0}, P_(B))], {duration: 1500, easing: 'ease-in-out'}); }
function labQuake(){ const s = LB.h.S, from = s.slip, to = s.far, t0 = performance.now(), id = ++labT; LB.h.quake(); act('oops'); UISound.play('error'); try{ navigator.vibrate && navigator.vibrate([60, 30, 90]); }catch(e){} const f = n => { if(id !== labT || !LB) return; const q = Math.min(1, (n - t0) / 420), e = q < 1 ? 1 - Math.exp(-7 * q) * Math.cos(11 * q) : 1; LB.h.set({slip: from + (to - from) * e}); if(q < 1) requestAnimationFrame(f); else labLive(); }; requestAnimationFrame(f); }
function labMove(v){ const h = LB.h, c = (x, a, b) => Math.max(a, Math.min(b, x)), b4 = labProg(); if(LB.k === 'slide'){ h.set({far: c(v, -1, 1)}); if(GlobearthLand.stuck(h.S.far, h.S.slip)) labQuake(); } else h.set({push: LB.k === 'push' ? c(v, 0, 1) : c(v, -1, 0)}); if(LB.k !== 'slide' && Math.floor(labProg() * 7) > Math.floor(b4 * 7)) UISound.play('tap'); labLive(); }
{ const el = $('lab'); el.addEventListener('pointerdown', e => { if(!isLab() || !G || G.paused || WHEEL[LB.k]) return; labT++; try{ el.setPointerCapture(e.pointerId); }catch(x){} const p = LB.h.pick(e.clientX - stage.getBoundingClientRect().left); labDrag = {id: e.pointerId, x: e.clientX, y: e.clientY, side: p.side, px: p.px, a: LB.h.get()}; });
  el.addEventListener('pointermove', e => { const d = labDrag; if(!d || d.id !== e.pointerId || !isLab()) return; labMove(LB.k === 'slide' ? d.a.far + d.side * (e.clientY - d.y) / d.px / 0.5 : d.a.push - d.side * (e.clientX - d.x) / d.px / 0.62); });
  ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { labDrag = null; })); }
/* the arrow keys do the same on a computer */
addEventListener('keydown', e => { if(!isLab() || !G || G.paused || G.card.kind !== 'lab') return; const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if(!d) return; e.preventDefault(); labT++; const s = LB.h.S; if(WHEEL[LB.k]) crankBy(d * 0.35); else labMove(LB.k === 'slide' ? s.far + d * 0.08 : s.push + d * 0.08); });
/* ⏳ the brass wheel of time: one full turn = one million years */
const CRANK = (() => { let s = '<defs><radialGradient id="ge-br" cx=".38" cy=".3"><stop offset="0" stop-color="#ffe6a6"/><stop offset=".55" stop-color="#d59a3e"/><stop offset="1" stop-color="#8c5a1c"/></radialGradient></defs><g><circle r="47" fill="none" stroke="#2b2116" stroke-width="17"/><circle r="47" fill="none" stroke="url(#ge-br)" stroke-width="11"/>'; for(let i = 0; i < 6; i++) s += '<path transform="rotate(' + i * 60 + ')" d="M-4 -10L-3 -42H3L4 -10Z" fill="url(#ge-br)" stroke="#2b2116" stroke-width="2.4"/>'; for(let i = 0; i < 36; i++) s += '<rect x="-.8" y="-51" width="1.6" height="' + (i % 6 ? 4 : 8) + '" fill="#5a3408" transform="rotate(' + i * 10 + ')"/>'; return s + '<circle r="14" fill="url(#ge-br)" stroke="#2b2116" stroke-width="3"/><circle r="4.5" fill="#6b3f12"/><g transform="translate(0,-44)"><circle r="12.5" fill="#2b2116"/><circle r="10" fill="#b5452c"/><ellipse cx="-3" cy="-4" rx="4" ry="2.6" fill="#ff9d7c"/></g></g>'; })();
const crankVal = () => LB ? LB.h.S[WHEEL[LB.k]] || 0 : 0;
function crankTurn(){ const c = $('ge-crank'); if(c){ c.querySelector('g').setAttribute('transform', 'rotate(' + crankVal() * 2160 + ')'); c.setAttribute('aria-valuenow', (crankVal() * 6).toFixed(1)); } }
function crankBy(rad){ const v = Math.max(0, Math.min(1, crankVal() + rad / (Math.PI * 12))); LB.h.set({[WHEEL[LB.k]]: v}); const n = Math.floor(v * 24); if(n !== crankN){ crankN = n; snd('latch', 'tap', {v: 0.35}); } crankTurn(); labLive(); }
function crankOn(){ const c = $('ge-crank'); crankTurn(); const ang = e => { const r = c.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }; crankAt = null;
  c.onpointerdown = e => { if(!G || G.paused) return; labT++; try{ c.setPointerCapture(e.pointerId); }catch(x){} crankAt = ang(e); }; c.onpointermove = e => { if(crankAt == null || !isLab() || G.paused) return; const a = ang(e); let d = a - crankAt; if(d > Math.PI) d -= 2 * Math.PI; if(d < -Math.PI) d += 2 * Math.PI; crankAt = a; crankBy(d); }; c.onpointerup = c.onpointercancel = () => { crankAt = null; }; }

/* ================= 📔 FIELD LOG — stamps on this device + the server save slot (newer wins) ================= */
let LOG = {v: 1, stamps: {}, kinds: {}, quests: {}, at: 0}, logT = 0;
const logKey = n => 'sp_globearth_log:' + n, logCount = () => P.PLACES.filter(p => LOG.stamps[p.id]).length;
function loadLog(name){ LOG = {v: 1, stamps: {}, kinds: {}, quests: {}, at: 0}; try{ const d = JSON.parse(localStorage.getItem(logKey(name)) || 'null'); if(d && d.v === 1) LOG = Object.assign(LOG, d); }catch(e){}
  try{ google.script.run.withSuccessHandler(f => { const d = f && f.data; if(!d || d.v !== 1 || S.player !== name) return; for(const k of ['stamps', 'kinds', 'quests']) for(const i in d[k] || {}) LOG[k][i] = Math.max(Number(LOG[k][i]) || 0, Number(d[k][i]) || 0); if(!G) renderSetup(); }).withFailureHandler(() => {}).loadGameFile(name, GAME_ID, 1); }catch(e){} }
function saveLog(){ const name = S.player; LOG.at = Date.now(); try{ localStorage.setItem(logKey(name), JSON.stringify(LOG)); }catch(e){} clearTimeout(logT); const d = JSON.stringify({meta: {stamps: logCount()}, data: LOG, at: LOG.at}); logT = setTimeout(() => { try{ google.script.run.withSuccessHandler(() => {}).withFailureHandler(() => {}).saveGameFile(name, GAME_ID, 1, d); }catch(e){} }, 1500); }
function stamp(id, seen){ if(LOG.stamps[id]) return; LOG.stamps[id] = 1; if(G){ G.stamps[id] = 1; G.st.stamps++; if(G.step && G.step.t !== 'explore') snd('page.turn', null, {v: 0.7, delay: 0.5}); } saveLog(); }
function openLog(){ hush(); if(G) setPaused(true, 'log'); const el = $('ge-log'); el.classList.remove('hidden'); const n = logCount();
  el.querySelector('.ge-log-h').innerHTML = '<b>📔 ' + tr('log') + '</b><span>' + n + ' / ' + P.PLACES.length + ' ' + tr('stamps') + '</span><button class="ge-x" data-sound="pop" aria-label="' + tr('close') + '">✕</button>'; el.querySelector('.ge-x').onclick = closeLog;
  const body = el.querySelector('.ge-log-b'); body.innerHTML = '<div class="ge-kinds">' + F.TYPES.map(t => '<div class="' + (LOG.kinds[t.k] ? 'on' : '') + '">' + Q.art(t.k) + '<span>' + UI.esc(cap(nm(t.name))) + (LOG.kinds[t.k] ? ' ×' + LOG.kinds[t.k] : '') + '</span></div>').join('') + '</div><div class="ge-kinds grow">' + C.KINDS.map(k => '<div class="' + (bioHas(k) ? 'on' : '') + '"><b>' + KIND_EM[k] + '</b><span>' + UI.esc(Q.GROW[LANG].k[k][0]) + '</span></div>').join('') + '</div><div class="ge-stamps">' + P.PLACES.map(p => '<button data-id="' + p.id + '" data-sound="' + (LOG.stamps[p.id] ? 'pop' : 'none') + '" class="' + (LOG.stamps[p.id] ? 'on' : '') + '"' + (LOG.stamps[p.id] ? '' : ' disabled') + '><span class="pp"><i>' + (LOG.stamps[p.id] ? '🖼️' : '?') + '</i></span><span class="nn">' + (LOG.stamps[p.id] ? UI.esc(nm(p.name)) : '· · ·') + '</span></button>').join('') + '</div><p class="ge-cred"><b>' + tr('about') + '</b><br>' + Q.CREDITS.map(UI.esc).join('<br>') + '</p>'; body.scrollTop = 0;
  body.querySelectorAll('.ge-stamps button.on').forEach(b => { PicPool.url('globearth:' + b.dataset.id).then(u => { if(u && b.isConnected) b.querySelector('.pp').innerHTML = '<img alt="" src="' + u + '">'; }); b.onclick = () => { const p = place(b.dataset.id), was = body.querySelector('.ge-more'); if(was) was.remove(); const m = document.createElement('div'); m.className = 'ge-more'; m.innerHTML = '<button class="ge-look" data-sound="none">🔍 ' + tr('bigger') + '</button><b>' + UI.esc(nm(p.name)) + '</b><p>' + UI.esc(nm(p.fact)) + '</p><p>' + UI.esc(nm(p.because)) + '</p>'; m.querySelector('.ge-look').onclick = () => openPic(p.id); b.after(m); m.scrollIntoView({block: 'nearest'}); }; }); }
/* 🔍 the big picture: the small one shows at once, the sharp one takes its place when it has arrived */
let picT = 0;
function openPic(id){ const el = $('ge-big'), p = place(id), t = ++picT; if(!p) return; UISound.play('pop'); el.classList.remove('hidden'); el.innerHTML = '<figure><img alt="' + UI.esc(nm(p.name)) + '"><figcaption>' + UI.esc(nm(p.name)) + '</figcaption></figure><button class="ge-x" data-sound="pop" aria-label="' + tr('close') + '">✕</button>'; const im = el.querySelector('img'); el.onclick = closePic; el.querySelector('.ge-x').focus({preventScroll: true}); if(G) setPaused(true, 'pic');
  PicPool.url('globearth:' + id).then(u => { if(u && t === picT && !im.dataset.big) im.src = u; });
  if(BIG[id]) part(BIG[id]).then(() => { const d = (window.GE_DATA || {})['big_' + id]; if(!d || t !== picT) return; const sharp = new Image(); sharp.onload = () => { if(t === picT){ im.dataset.big = 1; im.src = sharp.src; } }; sharp.src = 'data:image/webp;base64,' + d; }, () => {}); }
function closePic(){ picT++; $('ge-big').classList.add('hidden'); if(G) setPaused(false, 'pic'); }
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !$('ge-big').classList.contains('hidden')){ e.stopPropagation(); closePic(); } }, true);
function closeLog(){ $('ge-log').classList.add('hidden'); if(G) setPaused(false, 'log'); }

/* ================= 💧 WATER & ICE (ge-r3, bundle 3) — ① the raindrop ride (GlobearthRiver) · ② 📏 real shapes laid on the globe, true to size · ③ real sounds ================= */
/* 🔊 a real sound on the touch; the old one plays while its pack is still loading */
function snd(code, old, o){ if(UISound.sfx) return UISound.sfx(code, Object.assign({or: old}, o)); if(old) UISound.play(old); return false; }
if(window.UISound && UISound.need) UISound.need(['page', 'toy', 'step', 'stone', 'toon', 'river', 'metal', 'card']);
let RV = null, rideT = 0, rideDrag = null, rideLoop = null, sayT = 0;   /* RV = {h: the ride, on, sec, end} */
const isRide = () => !!RV && RV.on, RT = () => Q.RIDE[LANG], RF = window.GlobearthFlow;
/* the strip on top: the mountain on the left, the sea on the right, the drop between them */
const mapX = d => d / RF.END * 1000, mapY = y => 186 - y / 200 * 160;
{ let a = '', b = ''; for(let d = 0; d <= RF.END; d += 6){ const p = mapX(d).toFixed(1) + ' ' + mapY(RF.level(d)).toFixed(1); a += 'L' + p; b += (d ? 'L' : 'M') + p; } $('rv-land').setAttribute('d', 'M0 200' + a + 'L1000 200Z'); $('rv-water').setAttribute('d', b); }
function ridePin(d){ const m = $('rv-map'), w = m.clientWidth, h = m.clientHeight, p = $('rv-pin'); p.style.left = Math.max(0, Math.min(w - 22, mapX(d) / 1000 * w - 11)) + 'px'; p.style.top = Math.max(0, Math.min(h - 23, mapY(RF.level(d)) / 200 * h - 21)) + 'px'; }
function rideSay(k){ const t = RT()[k], el = $('rv-say'); clearTimeout(sayT); if(!t){ el.classList.remove('on'); return; } el.querySelector('b').textContent = t[0]; el.querySelector('span').textContent = t[1]; el.classList.add('on'); if(PICK.voice) speak({title: t[0], lines: [t[1]]}); sayT = setTimeout(() => el.classList.remove('on'), k === 'fall' ? 2600 : 5600); }
function rideOn(e, v){ if(!isRide() || !G) return; if(e === 'sec'){ RV.sec = v; rideSay(v); if(v === 'fall') act('point'); }
  else if(e === 'soil'){ $('rv-n').textContent = v; const j = $('rv-jar'); j.classList.remove('pop'); void j.offsetWidth; j.classList.add('pop'); snd('dig', 'pop', {v: 0.5}); if(v % 10 === 0) act('found'); }
  else if(e === 'at') ridePin(v); else if(e === 'bump'){ snd('stone.hit', 'tap', {v: 0.6}); act('oops'); try{ navigator.vibrate && navigator.vibrate(30); }catch(x){} } else if(e === 'splash') snd('water.splash', 'pop', {v: 0.8}); else if(e === 'end') rideEnd(v); }
/* the ride opens behind the loading card, like the globe and the table */
async function rideOpen(){ if(RV) return true; const me = G; document.body.classList.add('ge-ride'); let h = null; try{ h = await GlobearthRiver.open({host: $('river'), quality: bigScreen() ? 'hi' : 'lo', on: rideOn, still: !!window.GE_STILL}); }catch(e){ console.warn('Globearth ride', e && e.message); } finally { document.body.classList.remove('ge-ride'); }
  if(!h) return false; if(G !== me || !G){ h.dispose(); return false; } RV = {h, on: false, sec: '', end: null}; h.pause(true); return true; }
function rideShow(on){ if(!RV || RV.on === on) return; RV.on = on; document.body.classList.toggle('ge-ride', on); RV.h.pause(!on || (G && G.paused)); if(W.g) W.g.pause(on || (G && G.paused)); W.wallKey = null; rideHum(false); $('rv-say').classList.remove('on'); if(on) RV.h.fit(); else if(G) fit(true); }
function rideClose(){ rideT++; rideDrag = null; rideHum(false); clearTimeout(sayT); if(RV){ RV.h.dispose(); RV = null; } document.body.classList.remove('ge-ride', 'ge-riding'); }
function rideHum(on){ if(on && !rideLoop && UISound.loop) rideLoop = UISound.loop('stream', {v: 0.55}); else if(!on && rideLoop){ try{ rideLoop.stop(); }catch(e){} rideLoop = null; } }
/* my avatar watches from a round window in the corner while the drop rides */
function rideFit(){ const s = stage.getBoundingClientRect(), me = $('me'), side = s.width > s.height * 1.1; document.body.classList.toggle('ge-side', side); const mh = Math.round(Math.max(76, Math.min(112, s.height * 0.13))), mw = Math.round(mh * 0.86), c = $('ge-card'), hid = c.classList.contains('hidden'); W.me = {w: mw, h: mh}; W.glide = 0; me.style.transform = ''; me.style.width = mw + 'px'; me.style.height = mh + 'px'; me.style.left = '12px'; me.style.top = Math.round((!hid && !side ? c.getBoundingClientRect().top - s.top - 8 : s.height - 30) - mh) + 'px'; W.dp = Math.min(2, devicePixelRatio || 1); me.width = mw * W.dp; me.height = mh * W.dp; lastMe = 0; if(RV) ridePin(RV.h.S.d); }
/* the step: wait card → ride → what the soil built */
async function rideStep(s){ const me = G, w = $('ge-wait'), id = ++rideT; $('ge-card').classList.add('hidden'); if(!RV){ w.classList.remove('hidden', 'bad'); $('ge-wait-t').textContent = RT().load; $('ge-wait-bar').style.width = '55%'; await pic2(); const ok = await rideOpen(); if(G !== me || id !== rideT || G.step !== s) return; if(!ok) return noNet(); $('ge-wait-bar').style.width = '100%'; w.classList.add('hidden'); }
  rideShow(true); rideWait(); }
function rideWait(){ const t = RT().start; document.body.classList.remove('ge-riding'); RV.end = null; RV.h.wait(); ridePin(0); $('rv-n').textContent = 0; card({kind: 'ride', kick: G.quest ? kick() : '💧 ' + tr('river'), title: t[0], lines: [t[1]], btns: [{t: t[2] + ' ▶', cls: 'main', id: 'ge-go', go: rideGo}]}); }
function rideGo(){ snd('water.small', 'pop'); hush(); $('ge-card').classList.add('hidden'); RV.end = null; $('rv-n').textContent = 0; document.body.classList.add('ge-riding'); G.card = {kind: 'riding'}; rideFit(); RV.h.go(); rideHum(true); const id = rideT; setTimeout(() => { if(isRide() && id === rideT && RV.h.mode === 'ride') $('ge-hand').animate([{left: '46%', top: '68%', opacity: 0}, {left: '46%', top: '68%', opacity: 1, offset: 0.15}, {left: '26%', top: '68%', opacity: 1, offset: 0.45}, {left: '66%', top: '68%', opacity: 1, offset: 0.85}, {left: '66%', top: '68%', opacity: 0}], {duration: 2600, easing: 'ease-in-out'}); }, 700); }
function rideEnd(v){ RV.end = v; rideHum(false); $('rv-say').classList.remove('on'); document.body.classList.remove('ge-riding'); G.st.deltasGrown = (G.st.deltasGrown || 0) + 1; if(G.quest) points(50 + Math.min(100, v.soil * 2)); stamp('mekong'); win(true); const me = G, id = rideT; setTimeout(() => { if(G !== me || id !== rideT || !isRide()) return; const t = RT().end;
    card({kind: 'ride', kick: G.quest ? kick() : '💧 ' + tr('river'), title: t[0], lines: [t[1].replace('{n}', v.soil), t[3]], btns: G.quest ? [{t: '↻', id: 'ge-ragain', go: rideWait}, nextBtn()] : [{t: '🌍 ' + tr('menu'), id: 'ge-rout', go: () => leavePlay()}, {t: '↻ ' + t[2], cls: 'main', id: 'ge-ragain', go: rideWait}]}); }, 1500); }
{ const el = $('river'); el.addEventListener('pointerdown', e => { if(!isRide() || !G || G.paused) return; rideDrag = [e.pointerId, e.clientX]; try{ el.setPointerCapture(e.pointerId); }catch(x){} });
  el.addEventListener('pointermove', e => { if(!rideDrag || rideDrag[0] !== e.pointerId || !isRide() || RV.h.mode !== 'ride' || G.paused) return; RV.h.nudge((e.clientX - rideDrag[1]) * RV.h.perPx() * 1.25); rideDrag[1] = e.clientX; }); ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { rideDrag = null; })); }
const RKEY = {ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1}, rideKeys = {}; let rideK0 = 0;
addEventListener('keydown', e => { const k = RKEY[e.key]; if(k && isRide()){ rideKeys[k] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { const k = RKEY[e.key]; if(k) rideKeys[k] = 0; }); addEventListener('blur', () => { rideKeys[1] = rideKeys[-1] = 0; });
function rideTick(ms){ const dt = Math.min(0.05, (ms - rideK0) / 1000), v = (rideKeys[1] || 0) - (rideKeys[-1] || 0); rideK0 = ms; if(v && RV.h.mode === 'ride') RV.h.nudge(v * dt * (RV.h.S.d > 300 && RV.h.S.d < 400 || RV.h.S.d > 860 ? 22 : 11)); }

/* ---------- 📏 the size table on the globe: a real shape is lifted off its home and laid anywhere, and never stretched ---------- */
const SIZE_K = ['nile', 'mekong', 'greenland'], THAI = [13.2, 101.2], SIZE_EM = {nile: '🏜️', mekong: '🐟', greenland: '🧊'};
const sizeRuns = k => k === 'greenland' ? kind('island').items.find(i => i[0] === 'Greenland')[2] : [Q.SIZES[k].line];
/* one shape = points in its own frame (east, north, up of its middle) → the same points around any other middle */
const v3of = (la, lo) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; }, frameOf = (la, lo) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; return [[Math.cos(b), 0, -Math.sin(b)], [-Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)], v3of(la, lo)]; };
function layAt(runs, from, to){ const A = frameOf(from[0], from[1]), B = frameOf(to[0], to[1]); return runs.map(r => { const o = []; for(let i = 0; i < r.length; i += 2){ const p = v3of(r[i], r[i + 1]), c = A.map(a => a[0] * p[0] + a[1] * p[1] + a[2] * p[2]), q = [0, 1, 2].map(j => B[0][j] * c[0] + B[1][j] * c[1] + B[2][j] * c[2]); o.push(Math.asin(Math.max(-1, Math.min(1, q[1]))) * 180 / Math.PI, Math.atan2(q[0], q[2]) * 180 / Math.PI); } return o; }); }
function sizeDraw(k, to){ const Z = Q.SIZES[k], runs = sizeRuns(k), here = to || Z.mid, L = layAt(runs, Z.mid, here); W.marks.line('home', to ? runs : null, '#d9c79a', 0.012); W.marks.line('size', L, k === 'greenland' ? '#f4fbff' : '#4fc3ff', k === 'greenland' ? 0.016 : 0.022); G.lay = {k, at: here, runs: L}; }
const thaiRun = () => [Q.SIZES.thai];
function sizeCard(k, more){ const Z = Q.SIZES[k][LANG], done = !!(G.lay && G.lay.moved), quest = !!G.quest; card(Object.assign({kind: 'size', kick: quest ? kick() : '📏 ' + tr('size'), title: Z[0], lines: [done ? Z[2] : Z[1]], tabs: quest ? null : SIZE_K.map(x => ({k: x, em: SIZE_EM[x], t: Q.SIZES[x][LANG][3], on: x === k, done: !!(G.sized && G.sized[x])})), tabGo: sizeGo, btns: quest ? [Object.assign(nextBtn(), {off: !done})] : [{t: tr('gotit') + ' ✓', cls: 'main', id: 'ge-next', go: () => { snd('page.turn', 'pop'); sizeOff(); }}]}, more || {})); }
function sizeGo(k){ const Z = Q.SIZES[k]; G.lay = null; W.marks.flag(null); quietMark(); if(W.fx) W.fx.clear(); sizeDraw(k); W.marks.line('thai', thaiRun(), '#ffd34d', 0.022); PINS = [{lat: THAI[0], lon: THAI[1], color: '#ffe14a', big: 3, glow: 1, id: 'glow', icon: 'star'}]; const m = E.arc(Z.mid[0], Z.mid[1], THAI[0], THAI[1], 4)[1]; spin(m[0], m[1], 900); sizeCard(k); }
/* the shape glides over the globe to the finger; it keeps its true size all the way */
function sizeTo(la, lo){ const a = G.lay, me = G, st = G.step, from = a.at; if(a.busy) return; a.busy = true; const near = E.km(la, lo, THAI[0], THAI[1]) < 1100, to = near ? THAI : [Math.max(-70, Math.min(70, la)), lo], path = E.arc(from[0], from[1], to[0], to[1], 14), k = a.k; act('point'); snd('card.slide', 'tap'); if(W.marks) W.marks.flag(null); spin(to[0], to[1], 900); let i = 0; const go = () => { if(G !== me || G.step !== st || G.lay !== a && !(G.lay && G.lay.k === k) || !W.marks) return; if(G.paused) return setTimeout(go, 120); i++; sizeDraw(k, path[Math.min(path.length - 1, i)]); G.lay.busy = true; if(i < path.length - 1) return setTimeout(go, 55); G.lay.busy = false; G.lay.moved = true; if(near){ G.sized = G.sized || {}; const first = !G.sized[k]; G.sized[k] = 1; PINS = []; if(first){ if(G.quest) points(50); win(true); G.st.sizes = (G.st.sizes || 0) + 1; } sizeCard(k); const b = $('ge-next'); if(b) b.classList.add('ready'); } else sizeCard(k, {lines: [tr('sizeAny')], quiet: true}); }; go(); }
function sizeOff(){ G.lay = null; if(W.marks) ['size', 'home', 'thai'].forEach(i => W.marks.line(i)); quietMark(); STEP.explore(); }
Object.assign(STEP, {ride: s => { rideStep(s); }, size: s => sizeGo(s.k)});

/* ================= 🌿 THE BIOME LAB (ge-r4, bundle 3 part 2) — GlobearthBiome's land on the turntable · three dials · goals · the 10 kinds of nature · 📍 where on Earth ================= */
const C = window.GlobearthClime, KIND_EM = {rainforest: '🌴', savanna: '🦒', desert: '🏜️', grassland: '🌾', temperate_forest: '🌳', cold_forest: '🌲', tundra: '🪨', ice: '❄️', reef: '🪸', kelp: '🌿'};
let BI = null, bioT = 0, bioDrag = null, bioRest = 0, bioHelp = 0, bioLoop = null;   /* BI = {h: the scene, on, S: the dials, goal, won, moved, sp: what the avatar feels} */
const isBio = () => !!BI && BI.on, BT = () => Q.GROW[LANG], bioHas = k => !!LOG.kinds['b_' + k], bioCount = () => C.KINDS.filter(bioHas).length;
const bioFrozen = () => C.kind(BI.S) === 'ice' && BI.S.elev < 0, bioPlace = () => bioFrozen() ? 'seaice' : C.place(BI.S);
/* the dials: 0 … 1000 ↔ the real numbers (the first bit of the height dial lies under the sea) */
const bioElev = v => v < 150 ? -1 : Math.round(Math.pow((v - 150) / 850, 1.35) * C.TOP / 50) * 50, bioElevAt = e => e < 0 ? 60 : 150 + 850 * Math.pow(e / C.TOP, 1 / 1.35);
const bioMm = v => v < 1000 ? Math.round(v / 50) * 50 : Math.round(v / 100) * 100, bioD = i => $('bio-d' + i);
function bioPut(){ const s = BI.S; bioD(0).value = s.lat / 90 * 1000; bioD(1).value = bioElevAt(s.elev); bioD(2).value = s.rain * 1000; }
/* a small picture: the real place, or a drawn sign while it loads */
function bioPic(el, id, em){ const w = id + em; if(el.dataset.w === w) return; el.dataset.w = w; el.innerHTML = '<span class="em">' + em + '</span>'; const p = place(id); el.onclick = p ? () => openPic(id) : null; el.style.cursor = p ? 'pointer' : ''; if(p) PicPool.url('globearth:' + id).then(u => { if(u && el.dataset.w === w) el.innerHTML = '<img alt="" src="' + u + '">'; }); }
/* the words on the panel follow the dials */
function bioShowWords(){ if(!BI) return; const t = BT(), s = BI.S, k = C.kind(s), p = bioPlace(), n = $('bio-now'), v = [t.lat(s.lat), t.elev(s.elev), t.rain(bioMm(C.mm(s.rain)))], K = bioFrozen() ? t.seaice : t.k[k];
  document.querySelectorAll('.bdial').forEach((e, i) => { e.children[0].textContent = t.d[i]; e.children[1].textContent = v[i]; bioD(i).setAttribute('aria-valuetext', v[i]); });
  n.querySelector(':scope>div b').textContent = K[0]; n.querySelector(':scope>div span').textContent = t.like + (place(p) && !t.pl[p] ? nm(place(p).name) : t.pl[p]); n.querySelector('em').textContent = Math.round(C.temp(s)) + ' °C'; $('bio-why').textContent = K[1]; bioPic($('bio-np'), p, KIND_EM[k]);
  const w = $('bio-where'); w.classList.toggle('hidden', !!G.quest || !place(p)); w.title = t.where; w.setAttribute('aria-label', t.where); }
/* the card on top: what to grow now */
function bioGoal(say){ if(!BI) return; const t = BT(), g = $('bio-goal'), b = BI.goal, X = b && t.goals[b], n = bioCount(), c = X ? (BI.won ? [X[2], X[3]] : [X[0], X[1]]) : n > 9 ? t.all : [t.free[0], t.free[1].replace('{n}', n)];
  g.classList.toggle('ok', !!b && BI.won); g.classList.toggle('all', !b); g.querySelector('.bio-t').textContent = c[0]; g.querySelector('.bio-l').textContent = c[1]; $('bio-kick').textContent = G.quest ? kick() : '🌿 ' + tr('biome'); $('bio-next').innerHTML = b && BI.won ? '<button class="ge-btn main ready" data-sound="none" id="ge-next">' + tr('next') + ' ▶</button>' : '<button class="ge-say" id="bio-say" data-sound="none" aria-label="' + tr('again') + '">🔊</button>'; const go = $('bio-next').firstChild;
  G.card = {kind: 'grow', title: c[0], lines: [c[1]]}; go.onclick = b && BI.won ? () => { UISound.play('pop'); bioNext(); } : () => speak(G.card, true); bioPic($('bio-gp'), b === 'antarctica' || b === 'kili' ? b : b || 'book', b === 'kili' ? '🏔️' : b ? KIND_EM[C.kind(C.GOALS[b].at)] : '📔');
  const bk = $('bio-book'); bk.innerHTML = b ? '' : C.KINDS.map(k => '<i class="' + (bioHas(k) ? 'got' : '') + '" title="' + UI.esc(t.k[k][0]) + '">' + KIND_EM[k] + '</i>').join(''); if(say) speak(G.card); }
const BIO_FREE = ['amazon', 'sahara', 'kili'];
function bioNext(){ if(G.quest) return next(); BI.goal = BIO_FREE.find(id => !LOG.kinds['m_' + id]) || null; BI.won = false; bioGoal(true); bioFit(); bioSettle(); }
/* a kind counts when the hand rests on it for a moment */
function bioSettle(){ clearTimeout(bioRest); const id = bioT; bioRest = setTimeout(() => { if(id !== bioT || !isBio() || !G || !BI.moved) return; const k = C.kind(BI.S), p = bioPlace(), isNew = !bioHas(k), hit = BI.goal && !BI.won && C.GOALS[BI.goal].ok(BI.S);
    if(isNew){ LOG.kinds['b_' + k] = 1; saveLog(); G.st.biomesMade = (G.st.biomesMade || 0) + 1; } if(hit){ BI.won = true; bioGlow(false); if(!isNew) G.st.biomesMade = (G.st.biomesMade || 0) + 1; if(!G.quest){ LOG.kinds['m_' + BI.goal] = 1; saveLog(); } else points(50); if(place(p) && !(G.quest && p === G.quest.stamp)) stamp(p); win(true); }
    else if(isNew && !G.quest){ if(place(p)) stamp(p); win(bioCount() > 9); } if(hit || isNew){ hud(); bioGoal(hit); bioFit(); if(isNew && !hit && !BI.goal){ const t = BT().k[k]; speak({title: t[0], lines: [t[1]]}); } } if(!BI.won) bioWait(); }, 450); }
/* stuck? on Basic and Junior the balls that still have to move begin to shine */
function bioWait(){ clearTimeout(bioHelp); const id = bioT; if(!BI.goal || BI.won || LV() > 1) return; bioHelp = setTimeout(() => { if(id === bioT && isBio() && G && !BI.won) bioGlow(true); }, LV() ? 20000 : 9000); }
function bioGlow(on){ const g = on && BI.goal && C.GOALS[BI.goal], s = BI.S; document.querySelectorAll('.bdial').forEach((e, i) => { e.classList.toggle('glow', !!g && [Math.abs(s.lat - g.at.lat) > 9, (s.elev < 0) !== (g.at.elev < 0) || Math.abs(s.elev - g.at.elev) > 900, Math.abs(s.rain - g.at.rain) > 0.12 && g.at.elev >= 0][i]); }); if(g && !document.querySelector('.bdial.glow')){ const o = g.ok; ['lat', 'elev', 'rain'].forEach((k, i) => { if(o(Object.assign({}, s, {[k]: g.at[k]}))) bioD(i).parentNode.classList.add('glow'); }); } }
function bioTurn(i){ if(!isBio() || !G || G.paused) return; const s = BI.S, n = Math.floor(bioD(i).value / 50); s.lat = Math.round(bioD(0).value / 1000 * 90); s.elev = bioElev(Number(bioD(1).value)); s.rain = bioD(2).value / 1000; BI.moved = true; BI.h.set(s); if(BI.n !== i * 100 + n){ BI.n = i * 100 + n; snd('latch', 'tap', {v: 0.25}); } bioD(i).parentNode.classList.remove('glow'); bioShowWords(); bioAir(); bioSettle(); }
/* 🔊 what you hear: rain while it rains, the sea when the land lies under it */
function bioAir(off){ const s = BI && BI.S, k = off || !isBio() || !G || G.paused ? '' : s.elev < 0 ? (bioFrozen() ? '' : 'sea.waves') : s.rain > 0.36 && C.temp(s) > 0 ? 'rain' : ''; if((bioLoop ? bioLoop.k : '') === k) return; if(bioLoop){ try{ bioLoop.h.stop(); }catch(e){} bioLoop = null; } if(k && UISound.loop){ const h = k === 'rain' ? UISound.loop('rain', {v: 0.5}) : UISound.loop('sea.waves', {v: 0.5}); if(h) bioLoop = {k, h}; } }
async function bioOpen(){ if(BI) return true; if(UISound.need) UISound.need(['rain', 'sea', 'metal']); const me = G; document.body.classList.add('ge-bio'); let h = null; const S = Object.assign({}, C.START); try{ h = await GlobearthBiome.open({host: $('bio'), quality: bigScreen() ? 'hi' : 'lo', still: !!window.GE_STILL, state: S, pad: {t: 100}}); }catch(e){ console.warn('Globearth biome', e && e.message); } finally { document.body.classList.remove('ge-bio'); }
  if(!h) return false; if(G !== me || !G){ h.dispose(); return false; } BI = {h, on: false, S, goal: null, won: false, moved: false}; h.pause(true); return true; }
function bioShow(on){ if(!BI || BI.on === on) return; BI.on = on; document.body.classList.toggle('ge-bio', on); BI.h.pause(!on || (G && G.paused)); if(W.g) W.g.pause(on || (G && G.paused)); W.wallKey = null; if(!on){ $('bio-next').innerHTML = '';   /* one #ge-next on the page */ bioAir(true); clearTimeout(bioHelp); bioDrag = null; if(G) fit(true); } }
function bioClose(){ bioT++; clearTimeout(bioRest); clearTimeout(bioHelp); bioDrag = null; bioAir(true); if(BI){ BI.h.dispose(); BI = null; } document.body.classList.remove('ge-bio'); }
async function bioStep(s){ const me = G, w = $('ge-wait'); bioT++; $('ge-card').classList.add('hidden'); $('ge-card').innerHTML = ''; if(!BI){ w.classList.remove('hidden', 'bad'); $('ge-wait-t').textContent = BT().load; $('ge-wait-bar').style.width = '55%'; await pic2(); const ok = await bioOpen(); if(G !== me || G.step !== s) return; if(!ok) return noNet(); w.classList.add('hidden'); }
  const free = !s.go, from = s.go && C.GOALS[s.go].from; BI.goal = s.go || BIO_FREE.find(id => !LOG.kinds['m_' + id]) || null; BI.won = false; BI.moved = false; Object.assign(BI.S, from ? C.GOALS[from].at : C.START); if(BI.goal && !free && C.GOALS[BI.goal].ok(BI.S)) Object.assign(BI.S, C.START);
  BI.h.set(BI.S, !BI.on); bioPut(); bioGlow(false); bioShow(true); bioShowWords(); bioGoal(true); bioFit(); bioAir(); bioWait(); if(LV() === 0 || free) setTimeout(() => { if(isBio() && !BI.moved && G && G.step === s) bioHand(s.go); }, 900); }
/* the hand shows how a dial moves (the ball that matters first) */
function bioHand(id){ const g = id && C.GOALS[id].at, S = BI.S, i = !g ? 2 : (S.elev < 0) !== (g.elev < 0) || Math.abs(S.elev - g.elev) > 900 ? 1 : Math.abs(S.lat - g.lat) > 9 ? 0 : 2, r = bioD(i).getBoundingClientRect(), s = stage.getBoundingClientRect(), x = r.left - s.left + 21 + (r.width - 42) * bioD(i).value / 1000 - 14, y = r.top - s.top + r.height / 2; $('ge-hand').animate([{left: x + 'px', top: y + 'px', opacity: 0}, {left: x + 'px', top: y + 'px', opacity: 1, offset: 0.2}, {left: x + (x > r.width / 2 ? -70 : 70) + 'px', top: y + 'px', opacity: 1, offset: 0.8}, {left: x + (x > r.width / 2 ? -70 : 70) + 'px', top: y + 'px', opacity: 0}], {duration: 1700, easing: 'ease-in-out'}); }
/* the land gets the room between the cards; my avatar looks out of a round window beside it */
function bioFit(){ if(!isBio()) return; const s = stage.getBoundingClientRect(), w = Math.max(1, s.width), h = Math.max(1, s.height), side = w > h * 1.1, el = $('bio'); document.body.classList.toggle('ge-side', side); const p = $('bio-panel').getBoundingClientRect(), g = $('bio-goal').getBoundingClientRect(), gb = g.bottom - s.top, low = h < 400;
  el.style.height = (side ? h : p.top - s.top + 16) + 'px'; BI.h.pad(side ? {l: 0, r: w - (p.left - s.left) + 4, t: low ? gb - 26 : gb, b: low ? 0 : 16} : {l: 0, r: 0, t: gb, b: 16}); BI.h.fit(); if(window.GE_STILL){ BI.h.tick(0.016, 1); BI.h.draw(); } GlobearthRoom.wall($('wall'), w, h, Math.min(2, devicePixelRatio || 1), true);
  const me = $('me'), room = side ? h - gb : p.top - s.top - gb, mh = Math.round(Math.max(58, Math.min(side ? Math.max(120, h * 0.18) : 120, room * 0.3))), mw = Math.round(mh * 0.86); W.me = {w: mw, h: mh}; W.glide = 0; me.style.transform = ''; me.style.width = mw + 'px'; me.style.height = mh + 'px'; me.style.left = (side ? 12 : 10) + 'px'; me.style.top = Math.round((side ? h - 28 : p.top - s.top - 10) - mh - 8) + 'px'; W.dp = Math.min(2, devicePixelRatio || 1); me.width = mw * W.dp; me.height = mh * W.dp; lastMe = 0; }
/* 🧍 what the avatar feels: sweat in the heat, shivers and breath in the cold, an umbrella in the rain, bubbles under the sea */
const bioFeel = () => { const s = BI.S, t = C.temp(s), sea = s.elev < 0, sm = x => Math.max(0, Math.min(1, x)); return {t, sea, hot: sea ? 0 : sm((t - 21) / 5), cold: sm((4 - t) / 8), wet: sea ? 0 : sm((s.rain - 0.3) / 0.35), snow: t < 0}; };
function bioBack(g, t){ const f = bioFeel(), w = W.me.w, h = W.me.h, q = g.createLinearGradient(0, 0, 0, h), c = f.sea ? ['#7fd0e6', '#1f7ea6'] : f.cold > 0.5 ? ['#bcd9ee', '#f3f9fd'] : f.wet > 0.4 ? ['#8fa7b3', '#cfdcd9'] : f.hot > 0.5 ? ['#ffd98a', '#ffefc4'] : ['#a9d8ee', '#eef6dc']; q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(0, 0, w, h); return f.cold > 0.35 ? Math.sin(t * 46) * w * 0.012 * f.cold : 0; }
function bioFront(g, t){ const f = bioFeel(), w = W.me.w, h = W.me.h, u = h / 100, fr = v => v - Math.floor(v); g.lineCap = 'round'; g.lineJoin = 'round';
  if(f.sea){ g.fillStyle = 'rgba(30,120,165,.22)'; g.fillRect(0, 0, w, h); for(let i = 0; i < 5; i++){ const p = fr(t * 0.35 + i * 0.21), r = (2 + i % 3) * u; g.strokeStyle = 'rgba(255,255,255,' + (0.95 - p * 0.5) + ')'; g.lineWidth = 1.5 * u; g.beginPath(); g.arc(w * (0.2 + 0.15 * i) + Math.sin(t * 3 + i) * 3 * u, h * (0.95 - p * 0.9), r, 0, 7); g.stroke(); } return; }
  if(f.wet > 0.05){ const n = Math.round(4 + f.wet * 12); for(let i = 0; i < n; i++){ const p = fr(t * (f.snow ? 0.35 : 1.7) + i * 0.379), x = w * fr(i * 0.618 + 0.1) + (f.snow ? Math.sin(t * 2 + i) * 3 * u : 0), y = h * p; if(!f.snow && f.wet > 0.3 && Math.abs(x - w / 2) < 30 * u && y > 22 * u) continue; if(f.snow){ g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2 * u, 0, 7); g.fill(); } else { g.strokeStyle = '#3f86b5'; g.lineWidth = 1.8 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.5 * u, y + 7 * u); g.stroke(); } } }
  if(f.wet > 0.3 && !f.snow){ const x = w / 2, y = 25 * u + Math.sin(t * 2) * u, R = 33 * u; g.strokeStyle = '#3a2214'; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(x + 17 * u, y - 4 * u); g.lineTo(x + 17 * u, y + 46 * u); g.stroke(); g.fillStyle = '#e5573f'; g.beginPath(); g.moveTo(x - R, y); g.quadraticCurveTo(x - R * 0.8, y - R * 0.72, x, y - R * 0.72); g.quadraticCurveTo(x + R * 0.8, y - R * 0.72, x + R, y); for(let i = 4; i > 0; i--){ const a = x - R + R * 2 * i / 4, b = x - R + R * 2 * (i - 1) / 4; g.quadraticCurveTo((a + b) / 2, y - 5 * u, b, y); } g.closePath(); g.fill(); g.stroke(); }
  if(f.hot > 0.3 && f.wet < 0.3){ for(let i = 0; i < 3; i++){ const p = fr(t * 0.7 + i * 0.37), x = w / 2 + [-25, 26, -30][i] * u, y = (34 + i * 5 + p * 22) * u; g.globalAlpha = 1 - p; g.fillStyle = '#4db3ea'; g.strokeStyle = '#1d4f73'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(x, y - 6 * u); g.quadraticCurveTo(x + 5 * u, y + 2 * u, x, y + 4 * u); g.quadraticCurveTo(x - 5 * u, y + 2 * u, x, y - 6 * u); g.fill(); g.stroke(); } g.globalAlpha = 1; }
  if(f.cold > 0.3){ const p = fr(t * 0.6); g.fillStyle = 'rgba(255,255,255,' + 0.9 * (1 - p) + ')'; g.beginPath(); g.arc(w / 2 + (14 + p * 18) * u, (52 - p * 10) * u, (3 + p * 7) * u, 0, 7); g.fill(); g.strokeStyle = '#4d86b8'; g.lineWidth = 2 * u; for(const d of [-1, 1]){ g.beginPath(); for(let i = 0; i < 4; i++) g.lineTo(w / 2 + d * (31 + (i % 2) * 4) * u, (42 + i * 7) * u); g.stroke(); } } }
/* 📍 where on Earth does it look like this? The globe turns to the real place */
async function bioWhere(){ const me = G, id = bioPlace(), p = place(id), s = G && G.step; if(!isBio() || !p || G.paused || BI.trip) return; BI.trip = true; UISound.play('pop'); const w = $('ge-wait'), bar = $('ge-wait-bar'); bioShow(false); if(!W.g){ w.classList.remove('hidden', 'bad'); $('ge-wait-t').textContent = tr('opening'); bar.style.width = '6%'; stage.classList.add('warming'); }
  const ok = await openGlobe(v => { bar.style.width = Math.round(6 + v * 90) + '%'; }).catch(() => false); stage.classList.remove('warming'); if(G !== me || !G || G.step !== s || !BI) return; BI.trip = false; if(!ok) return noNet(); w.classList.add('hidden'); W.g.pause(!!G.paused); fit(true); spin(p.lat, p.lon, 1300); quietMark(p.lat, p.lon); stamp(p.id); if(W.fx) W.fx.found(p.lat, p.lon, {small: 1}); act('point');
  card({kind: 'because', kick: '📍 ' + BT().where, title: nm(p.name), pic: p.id, lines: [nm(p.fact), nm(p.because)], btns: [{t: '🌿 ' + tr('biome') + ' ▶', cls: 'main', id: 'ge-back', go: () => { UISound.play('pop'); hush(); quietMark(); $('ge-card').classList.add('hidden'); bioShow(true); bioShowWords(); bioGoal(); bioFit(); bioAir(); }}]}); }
{ [0, 1, 2].forEach(i => bioD(i).addEventListener('input', () => bioTurn(i))); $('bio-where').onclick = bioWhere;
  const el = $('bio'); el.addEventListener('pointerdown', e => { if(!isBio() || !G || G.paused) return; bioDrag = [e.pointerId, e.clientX, performance.now(), 0]; try{ el.setPointerCapture(e.pointerId); }catch(x){} }); el.addEventListener('pointermove', e => { const d = bioDrag; if(!d || d[0] !== e.pointerId || !isBio()) return; const a = (e.clientX - d[1]) / Math.max(200, el.clientWidth) * 3.6, n = performance.now(); d[3] = d[3] * 0.6 + a / Math.max(0.008, (n - d[2]) / 1000) * 0.4; BI.h.spin(a, 0); d[1] = e.clientX; d[2] = n; });
  ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { if(bioDrag && isBio()) BI.h.spin(0, Math.max(-4, Math.min(4, bioDrag[3]))); bioDrag = null; }));
  const svg = s => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + s + '</svg>') + '")'; [['linear-gradient(90deg,#e8622e,#f2b84a 35%,#a9cf7a 60%,#9fd0ec 80%,#eef7ff)', '<g stroke="#5a3a14" stroke-width="2.4" stroke-linecap="round"><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M4 20l2-2"/></g><circle cx="12" cy="12" r="5" fill="#ffd45a" stroke="#5a3a14" stroke-width="2"/>'], ['linear-gradient(90deg,#1f6f9c 0 15%,#6fb04a 15% 40%,#a08058 65%,#f4f7fa 88%)', '<path d="M1 21L9 5l5 9 2-3 7 10z" fill="#8a7a6a" stroke="#5a3a14" stroke-width="2" stroke-linejoin="round"/><path d="M9 5l-3 6 3-1 2 2 1-2z" fill="#fff"/>'], ['linear-gradient(90deg,#e8c27a,#b9c77a 30%,#4f9f8a 60%,#1f6fb0)', '<path d="M12 2C16 9 19 12 19 16a7 7 0 0 1-14 0c0-4 3-7 7-14z" fill="#4db3ea" stroke="#1d4f73" stroke-width="2"/>']].forEach((x, i) => { bioD(i).style.setProperty('--g', x[0]); bioD(i).style.setProperty('--i', svg(x[1])); }); }
Object.assign(STEP, {grow: s => { bioStep(s); }});

// 🎵 mood · 💬 callouts keep away from the card
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID); return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
function calloutSetup(){ try{ if(UI.callout && UI.callout.setup) UI.callout.setup({keep: () => [$('ge-card').getBoundingClientRect(), $('me').getBoundingClientRect()].map(r => ({l: r.left, t: r.top, r: r.right, b: r.bottom})), inside: () => true, at: () => { const r = $('me').getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE — the shared 🏁 card, saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.ended){ backToMenu(); return; } if(free_()){ saveExplore(); backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: tr('leave'), body: tr('leaveBody'), okText: tr('go'), cancelText: tr('stay')}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok) backToMenu(); });
}
function backToMenu(){ if(G) saveExplore(); hush(); stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} cancelAnimationFrame(rafId); G = null; rideClose(); bioClose(); labClose(); closeGlobe(); closeLog(); hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
const secsNow = () => Math.max(1, Math.round((performance.now() - G.t0 - G.off) / 1000));
function saveExplore(){ if(!G || !free_() || G.saved || !(G.st.stamps || Object.keys(G.lab).length || G.st.deltasGrown || G.st.biomesMade || G.st.sizes)) return; G.saved = true; saveWin(G.lvl, {timeSec: secsNow(), stars: 0, score: 0, theme: G.mode, cleared: false, stats: G.st}); }   /* 🧭 🧪 no score, no level: only the stamps and what you made count */
function finishGame(){
  if(!G || G.ended) return; G.ended = true; const me = G, secs = secsNow(), quest = !!G.quest, cleared = quest || G.right * 2 >= G.asked || G.lvl === 0, stars = cleared ? E.stars(G.misses, G.asked) : 0, firstClear = cleared && (progressOf(S.player).unlocked || 0) <= G.lvl;
  hush(); stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  G.st.stars = stars; if(quest){ G.st.quests = 1; LOG.quests[G.quest.k] = Math.max(LOG.quests[G.quest.k] || 0, stars); saveLog(); }
  saveWin(G.lvl, {timeSec: secs, stars, score: G.score, theme: quest ? 'quest ' + G.quest.k : G.mode, cleared, stats: G.st}); $('ge-card').classList.add('hidden'); if(isLab()) labFit(); else fit();
  const qi = quest ? Q.QUESTS.indexOf(G.quest) : -1, nq = quest && Q.QUESTS[qi + 1], nl = !quest && cleared && canPlay(G.lvl + 1), n = Object.keys(G.stamps).length;
  setTimeout(() => { if(G !== me) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: cleared, icon: cleared ? '🌍' : '💎', title: tr(quest ? 'questDone' : 'roundDone'), sub: quest ? G.quest.em + ' ' + nm(G.quest.name) : stars === 3 ? '' : tr('sleepy'), stars: cleared ? stars : null, steps: GAME_STEPS, misses: G.misses, first: firstClear, score: G.score,
      stats: [['✅', G.right + '/' + G.asked + ' ' + tr('right')], ['📔', '+' + n + ' ' + tr('stamps')], ['⏱', secs + ' s']], save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(me.lvl), next: nq ? () => { PICK.quest = nq.k; ls.set('quest', nq.k); startGame(me.lvl); } : nl ? () => { PICK.lvl = me.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } : null, nextText: nq ? nq.em + ' ' + nm(nq.name) + ' ▶' : 'Next level ▶'}); if(W.g) W.g.pause(true); if(LB) LB.h.pause(true); }, 250);
}
window.GE = {get G(){ return G; }, get LB(){ return LB; }, get RV(){ return RV; }, get BI(){ return BI; }, grow: s => { Object.assign(BI.S, s); BI.moved = true; bioPut(); BI.h.set(BI.S, true); bioShowWords(); bioSettle(); }, lab: k => labGo(k), size: k => sizeGo(k), layAt, live: () => labLive(), stop: () => { labT++; }, W, E, P, F, Q, tap: (la, lo) => onTap(la, lo, PINS.find(p => E.km(p.lat, p.lon, la, lo) < 1) || null), log: () => LOG, start: (mode, lvl, quest) => { PICK.mode = mode; if(quest) PICK.quest = quest; startGame(lvl || 0); }};   // tests + look rigs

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
