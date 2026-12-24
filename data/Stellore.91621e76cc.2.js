
/* ================= ① CONFIG — 🧩 the ONE block a new game edits first (new_game.py fills it) ================= */
const GAME_ID = 'stellore';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Stellore';
const GAME_ICON = '☄️';
const GAME_VERSION = '0.2';           // shown on the cover footer — bump with each round of your game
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
  'Every Nebula you make gives you a night card, like Deep Freeze or Big Blast. Tap the card at night to use it, then it rests for a while. When the Nebula grows into its Galaxy, the card gets stronger.'];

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
const MODE_GROUPS = [{k: 'classic', icon: '🏛️', en: 'Classic', th: 'คลาสสิก', c: '#3A2D8C'}];
const MODES = [{k: 'classic', g: 'classic', icon: '🌸', name: 'Classic 50', type: 'Tower defense', sub: '50 nights on the Star Flower, about 1 hour. Every night is saved.'}];
window.MODE_TYPE = {classic: 'Tower defense'};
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
  /* dust → pebble → chunk → ingot → star-forged → cosmic: the six grades of the game are the six levels */
  const facet = (pts, c) => '<polygon points="' + pts + '" fill="' + c + '"/>', edge = pts => '<polygon points="' + pts + '" fill="none" stroke="#FFF1D6" stroke-width="2.4" stroke-linejoin="round"/>';
  const glow = (c, r) => '<circle cx="32" cy="33" r="' + r + '" fill="' + c + '" opacity=".22"/><circle cx="32" cy="33" r="' + (r * 0.72) + '" fill="' + c + '" opacity=".25"/>';
  const star5 = (cx, cy, R, r) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return (cx + Math.cos(a) * q).toFixed(1) + ',' + (cy + Math.sin(a) * q).toFixed(1); });
  const ROCK = [
    [[20, 46, 5], [31, 48, 7], [43, 47, 5], [27, 38, 4], [37, 37, 5], [32, 28, 3], [50, 42, 2.5], [14, 41, 2.5], [44, 29, 2], [22, 27, 2]].map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + (q[2] > 4 ? '#B9C2E8' : '#8FD3A0') + '" stroke="#FFF1D6" stroke-width="1.6"/>').join(''),
    '<path d="M14 42c-1-9 6-17 17-17s20 7 20 16-8 13-19 13-17-4-18-12z" fill="#D9A35C" stroke="#FFF1D6" stroke-width="2.4"/><path d="M22 34c4-4 9-4 12-3" ' + ck + ' stroke-width="2.4"/><circle cx="39" cy="44" r="3" fill="#A97538"/><circle cx="28" cy="46" r="2" fill="#A97538"/>',
    facet('12,44 18,24 34,16 32,36', '#7FB4EE') + facet('34,16 51,27 53,45 32,36', '#5A8FD6') + facet('12,44 32,36 53,45 38,54 20,53', '#3C68AE') + edge('12,44 18,24 34,16 51,27 53,45 38,54 20,53'),
    glow('#FFB23E', 28) + facet('10,44 18,29 46,29 54,44', '#FFD98A') + facet('10,44 54,44 50,53 14,53', '#D98A2B') + edge('10,44 18,29 46,29 54,44 50,53 14,53') + '<path d="M24 36h16" ' + ck + ' stroke-width="2.6"/>',
    glow('#FF7A4A', 30) + (() => { const p = star5(32, 34, 23, 11); return p.map((a, i) => facet('32,34 ' + a + ' ' + p[(i + 1) % 10], i % 2 ? '#F0622E' : '#FFB45A')).join('') + edge(p.join(' ')); })(),
    glow('#B36BFF', 31) + '<ellipse cx="32" cy="34" rx="28" ry="8" transform="rotate(-24 32 34)" fill="none" stroke="#FF9BB5" stroke-width="3.4"/><circle cx="32" cy="34" r="15" fill="#4B1F7A" stroke="#FFF1D6" stroke-width="2.4"/><path d="M24 30c5-6 13-3 12 3s-9 5-7 0" ' + ck + ' stroke-width="2.2"/><path d="M17 41c9 3 22-3 29-12" fill="none" stroke="#FF9BB5" stroke-width="3.4" stroke-linecap="round"/>'];
  const PET = ['#E2584F', '#9A5BD6', '#4F8FE8', '#3FAE6A', '#E3B93A', '#EE8433'];
  const jar = svg(92, 112, '<path d="M22 24h48v6c10 5 13 13 13 22v40c0 9-6 14-14 14H23c-8 0-14-5-14-14V52c0-9 3-17 13-22z" fill="#8FB6FF" fill-opacity=".14" stroke="#FFF1D6" stroke-width="2.6"/><rect x="18" y="9" width="56" height="15" rx="4" fill="#C88B45" stroke="#FFF1D6" stroke-width="2.4"/><path d="M27 13v7M37 12v8M52 13v7M63 12v8" stroke="#8A5A10" stroke-width="2" stroke-linecap="round"/><circle cx="46" cy="66" r="33" fill="#FFD23E" opacity=".16"/>'
    + PET.map((c, i) => '<ellipse cx="46" cy="50" rx="8.5" ry="12" fill="' + c + '" stroke="#10142E" stroke-width="1.6" transform="rotate(' + (i * 60) + ' 46 66)"/>').join('') + '<circle cx="46" cy="66" r="8" fill="#FFF6D0" stroke="#FFD23E" stroke-width="2.4"/><path d="M18 50v32" stroke="#fff" stroke-opacity=".55" stroke-width="3.6" stroke-linecap="round"/>');
  const comet = svg(74, 74, '<path d="M66 8 38 38M70 20 45 43M54 5 33 31" ' + ck + ' stroke-width="2.6" stroke-dasharray="1 5 9 5"/><circle cx="29" cy="46" r="20" fill="#FFB23E" opacity=".2"/><path d="M14 46c0-9 7-15 15-15s15 6 15 15-6 15-15 15-15-6-15-15z" fill="#E07B2E" stroke="#FFF1D6" stroke-width="2.6"/><path d="M20 44l6-4 5 5-3 7-7-1zM35 38l4 3-2 5" fill="#FFD23E" stroke="#8A3C10" stroke-width="1.6" stroke-linejoin="round"/>');
  const lock = svg(22, 22, '<path d="M7 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#8E99CC" stroke-width="2.4"/><rect x="4" y="10" width="14" height="10" rx="2.5" fill="#8E99CC"/>', 'lock'), done = svg(22, 22, '<circle cx="11" cy="11" r="10" fill="#FFD23E"/><path d="M6 11.5l3.5 3.5L16 8" fill="none" stroke="#141833" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>', 'done');
  /* the paper: Prisma's own star chart in chalk, orbits, a few constellations, dust */
  const paper = (() => { let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, W = 1200, H = 900, L = (d, o, x) => '<path d="' + d + '" fill="none" stroke="#C9D3FF" stroke-opacity="' + o + '" stroke-width="2" ' + (x || '') + '/>'; let g = '';
    for(let i = 0; i < 130; i++) g += '<circle cx="' + (R() * W).toFixed(0) + '" cy="' + (R() * H).toFixed(0) + '" r="' + (0.6 + R() * 1.6).toFixed(1) + '" fill="#FFF1D6" opacity="' + (0.12 + R() * 0.4).toFixed(2) + '"/>';
    for(const r of [150, 250, 365, 500]) g += '<circle cx="1010" cy="170" r="' + r + '" fill="none" stroke="#C9D3FF" stroke-opacity=".13" stroke-width="2" stroke-dasharray="' + (r % 100 ? '3 9' : '14 8') + '"/>';
    [[60, 560, 130, 500, 190, 600, 90, 690], [1090, 520, 1150, 600, 1060, 660]].forEach(q => { let d = ''; for(let i = 0; i < q.length; i += 2){ d += (i ? 'L' : 'M') + q[i] + ' ' + q[i + 1]; g += '<circle cx="' + q[i] + '" cy="' + q[i + 1] + '" r="4.5" fill="#FFF1D6" opacity=".34"/>'; } g += L(d, 0.17); });
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMin slice"><rect width="1200" height="900" fill="#10142E"/>' + g + '</svg>') + '")'; })();
  /* the bench itself: telescope, lantern, a rolled chalk map, cracked rocks, flasks — chalk on night-blue, brass where it catches the light */
  const C2 = 'stroke="#7F8CC4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"', table = '<svg viewBox="0 0 1400 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect y="176" width="1400" height="74" fill="#232B5E"/><path d="M0 176h1400" stroke="#E0A94A" stroke-width="4"/><path d="M0 196h1400M120 214h260M620 222h300M1080 210h240" stroke="#36407C" stroke-width="3"/>'
    + '<g ' + C2 + ' fill="#1A2150"><path d="M250 176l38-92 38 92M288 84v92"/><path d="M196 108l150-66 16 34-150 66z"/><path d="M346 42l20-9 20 43-20 9z" fill="#8A5A10" stroke="#E0A94A"/><path d="M196 108l-14 6 16 34 14-6"/></g>'
    + '<circle cx="1064" cy="128" r="66" fill="#FFB23E" opacity=".13"/><circle cx="1064" cy="128" r="38" fill="#FFD23E" opacity=".2"/><g ' + C2 + ' fill="#1A2150"><path d="M1040 98h48v62h-48z" fill="#3A3458"/><path d="M1034 160h60v16h-60zM1036 98l12-16h32l12 16z" stroke="#E0A94A" fill="#8A5A10"/><path d="M1048 82c0-26 32-26 32 0" fill="none" stroke="#E0A94A"/></g><path d="M1064 112c9 12 11 18 11 25a11 11 0 0 1-22 0c0-7 4-13 11-25z" fill="#FFD23E"/>'
    + '<g ' + C2 + '><path d="M450 176c-18 0-18-28 0-28h170c18 0 18 28 0 28z" fill="#2B3570"/><path d="M620 148c-14 0-14 28 0 28" fill="none"/><path d="M520 148v28M534 148v28" stroke="#E2584F"/></g>'
    + '<g ' + C2 + '><path d="M1190 176c-24 0-28-20-16-34l18-24V96h28v22l18 24c12 14 8 34-16 34z" fill="#1A2150"/><path d="M1174 150h64c4 12-2 22-16 22h-32c-14 0-20-10-16-22z" fill="#9A5BD6" stroke="none" opacity=".75"/><path d="M1186 96h40" /></g><circle cx="1200" cy="140" r="4" fill="#C9A0F5"/><circle cx="1212" cy="128" r="3" fill="#C9A0F5"/>'
    + '<g ' + C2 + '><path d="M860 176l10-30 28-14 26 14 8 30z" fill="#3C68AE"/><path d="M870 146l26 8 28-8M896 154l-4 22" fill="none"/><path d="M940 176l6-18 18-6 14 10 4 14z" fill="#D9A35C"/></g><g ' + C2 + '><path d="M80 176l10-40h48l10 40z" fill="#1A2150"/><path d="M92 160h44" stroke="#3FAE6A"/></g></svg>';
  const dents = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="132" height="66">' + [[14, 14, 10], [40, 9, 8], [62, 22, 11], [92, 10, 9], [118, 24, 10], [26, 38, 11], [52, 50, 9], [82, 44, 11], [108, 52, 9], [6, 56, 8]].map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#0B1030" opacity=".11"/><path d="M' + (q[0] - q[2] * 0.8) + ' ' + (q[1] + q[2] * 0.6) + 'a' + q[2] + ' ' + q[2] + ' 0 0 0 ' + q[2] * 1.6 + ' 0" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.6"/>').join('') + '</svg>') + '")';
  const scroll = svg(40, 40, '<path d="M9 7h20c5 0 5 7 0 7H9c-5 0-5-7 0-7z" fill="#FFD98A" stroke="#FFF1D6" stroke-width="2"/><path d="M8 13h22v18H8z" fill="#33408C" stroke="#FFF1D6" stroke-width="2"/><path d="M13 20h12M13 25h8" ' + ck + ' stroke-width="2.2"/><path d="M9 29h20c5 0 5 7 0 7H9c-5 0-5-7 0-7z" fill="#FFD98A" stroke="#FFF1D6" stroke-width="2"/>');
  const book = svg(40, 40, '<path d="M7 6h22a4 4 0 0 1 4 4v24H11a4 4 0 0 1-4-4z" fill="#7C3FA8" stroke="#FFF1D6" stroke-width="2.200" stroke-linejoin="round"/><path d="M7 30a4 4 0 0 1 4-4h22" ' + ck + ' stroke-width="2.200"/><polygon points="' + star5(21, 16, 7, 3).join(' ') + '" fill="#FFD23E"/>');
  return {scroll, book, table, dents, rock: i => svg(64, 64, ROCK[i], 'rock'), jar, comet, lock, done, paper};
})();
/* Prisma's chalk note about the picked level (≤ 2 lines) */
const LEVEL_NOTE = ['Best for your first sky.', 'Still gentle, and nobody flies yet.', 'Now some of them fly. Watch the sky lane.', 'They need more calm. Fuse early.', 'Only a good plan wins here.', 'One touch and the light is gone.'];
$('scr-menu').style.setProperty('--sky-map', LAB.paper); $('scr-menu').style.setProperty('--dents', LAB.dents); $('m-logo').innerHTML = LAB.comet; $('m-table').innerHTML = LAB.table; $('lvl-prisma').innerHTML = StelloreStory.prisma(); $('ic-story').innerHTML = LAB.scroll; $('ic-book').innerHTML = LAB.book;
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
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : '';
  PICK.mode = 'classic';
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
const runKey = () => 'sp_' + GAME_ID + '_run:' + (S.player || '');
function runRead(){ try{ const r = JSON.parse(localStorage.getItem(runKey()) || 'null'); return r && r.v === 1 && (r.round > 1 || r.pieces.length) ? r : null; }catch(e){ return null; } }
function runWrite(r){ try{ if(r) localStorage.setItem(runKey(), JSON.stringify(r)); else localStorage.removeItem(runKey()); }catch(e){} }
function goOn(){ const r = runRead(); if(!r) return renderSetup(); PICK.lvl = r.level || 0; startGame(PICK.lvl, r); }
function renderCont(){ const r = runRead(), b = $('btn-cont'); b.classList.toggle('hidden', !r); if(r) b.innerHTML = '<span><b>Go on with your sky</b><br>' + LEVELS[r.level || 0].name + ' · night ' + r.round + ' of ' + GD.ROUNDS + ' · ' + r.core + ' light' + (r.core > 1 ? 's' : '') + ' left</span><i>▶</i>'; }
/* ⭐ st-r11: the stars you won (best 1–3 of each level) light your own skills, kept on this device per player */
const starsWon = () => StelloreChart.total(progressOf(S.player).best), myPick = () => { let m = null; try{ m = JSON.parse(ls.get('mine') || 'null'); }catch(e){} return StelloreChart.fit(m, starsWon()); };
function openChart(){ StelloreChart.open({total: starsWon(), pick: myPick(), save: m => ls.set('mine', JSON.stringify(m)), onClose: renderSetup}); }
function renderChart(){ const left = starsWon() - StelloreChart.cost(myPick()); $('btn-chart').innerHTML = StelloreChart.icon() + 'Star chart' + (left > 0 ? '<span class="sl-new" title="Stars to use">' + left + '</span>' : ''); }
function renderSetup(){
  renderCont(); renderChart();
  // 🫙 the ways to play (one jar each)
  const mb = $('mode-box'); mb.innerHTML = '';
  MODES.forEach(m => { const b = document.createElement('button'); b.className = 'sl-jar' + (m.k === PICK.mode ? ' on' : ''); b.dataset.mode = m.k; b.setAttribute('data-sound', 'pop'); b.setAttribute('aria-pressed', m.k === PICK.mode);
    b.innerHTML = LAB.jar + '<span><b>' + m.name + '</b><small>' + m.sub + '</small></span>'; b.onclick = () => { PICK.mode = m.k; ls.set('mode', m.k); renderSetup(); }; mb.appendChild(b); });
  // 🪨 levels (only how much calm the Astrolings need): one rock sample each
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player);
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, b = document.createElement('button');
    b.className = 'lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''); b.dataset.i = i; b.setAttribute('data-sound', open ? 'pop' : 'none');
    b.innerHTML = LAB.rock(i) + (done ? LAB.done : open ? '' : LAB.lock) + '<span class="nm">' + L.name + '</span>';
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open Hardcore' : 'Win ' + LEVELS[i - 1].name + ' to open ' + L.name); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); };
    lb.appendChild(b); });
  StelloreStory.strip(StelloreStory.met(), $('friends'), (n, met) => { if(met) StelloreStory.play(StelloreStory.of(n), {always: true, last: 'Done'}); else UI.toast('Someone big comes on night ' + n); });
  markPicks();
}
function markPicks(){
  document.querySelectorAll('#level-list .lvl').forEach(b => { const on = Number(b.dataset.i) === PICK.lvl; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const L = LEVELS[PICK.lvl]; $('lvl-note').innerHTML = '<span><b>' + L.name + ':</b> ' + LEVEL_NOTE[PICK.lvl] + '<br>The Core has ' + L.core + ' light' + (L.core > 1 ? 's' : '') + (GD.LEVELS[PICK.lvl].guard ? ', max ' + GD.LEVELS[PICK.lvl].guard + ' lost a night' : '') + '.' + (L.hardcore && StelloreChart.words(myPick()).length ? ' Star skills rest here.' : '') + '</span>';
  $('btn-start').innerHTML = '🔨 Start cracking<small>' + MODES.find(m => m.k === PICK.mode).name + ' · ' + L.name + (!L.hardcore && StelloreChart.words(myPick()).length ? ' · ⭐ ' + StelloreChart.words(myPick()).length + ' star skill' + (StelloreChart.words(myPick()).length > 1 ? 's' : '') : '') + '</small>';
}
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; }
  const r = runRead(); if(!r) return startGame(PICK.lvl);
  UI.confirm({icon: '☄️', title: 'Start a new sky?', body: 'Your saved game (night ' + r.round + ') will be gone.', okText: 'Start new', cancelText: 'Go back'}).then(ok => { if(ok){ runWrite(null); startGame(PICK.lvl); } }); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the 3D board (StellorePlay) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => {}});
const cv = $('cv');
let PLAY = null, PLAY_P = null;
function playReady(go){
  if(PLAY) return go(PLAY);
  if(!PLAY_P) PLAY_P = StellorePlay.boot({canvas: cv, root: $('stage'), player: S.player, avatar: S.avatars[S.player] || null}).then(P => { PLAY = P; return P; });
  PLAY_P.then(go, () => { PLAY_P = null; UI.toast('📡 The 3D board did not load — check the internet, then tap Start again', 'err'); showScreen('menu'); });
}
function setPaused(on, why){ if(!G) return; G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(PLAY) PLAY.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }

/* ================= ⑥ THE GAME — Classic 50; light scores on CONTACT (StelloreEngine) ================= */
function startGame(lvl, resume){
  hideResult(); if(Cover) Cover.hide();
  const L = LEVELS[lvl]; G = {lvl, L, pz: {}, paused: false, over: false, sum: null, st: null, t0: performance.now() - (resume ? (resume.secs || 0) * 1000 : 0)}; const g0 = G;
  BAR.level(L.emoji + ' ' + L.name, L.hardcore ? 'hc' : ''); BAR.score(0); showScreen('play'); BAR.fit();
  playReady(P => { if(G !== g0) return;
    P.start({level: lvl, seed: window.SL_SEED || (Date.now() >>> 0) ^ 0x57e1, resume, mine: myPick(), on: {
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
  BAR.count('night', '🌙', st.round + '/' + st.rounds, 'Night'); BAR.count('dust', '✨', String(st.dust), 'Stardust: swap 15, new rocks 30'); BAR.lives(st.core, st.core <= Math.max(1, st.coreMax / 5));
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
  if(n > 0) saveWin(G.lvl, {timeSec: secs, stars, score, theme: 'Classic 50' + (st.mine ? ' · ⭐ star skills' : ''), cleared, stats: {home: s2.home || 0, worlds: s2.worlds || 0, starsMade: s2.stars || 0, galaxies: s2.galaxies || 0, nights: n, games: 1}});
  if(quiet) return; const hasNext = cleared && G.lvl < LEVELS.length - 1;
  setTimeout(() => {
    if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: cleared, icon: cleared ? '🌌' : '🌙',
      title: cleared ? 'Every little star is home!' : 'The light is asleep', sub: cleared ? 'All 50 nights, ' + (s2.home || 0) + ' Astrolings flew home' : 'The little stars camp here tonight, and tomorrow we try again. You reached night ' + st.round + ' of ' + st.rounds + '. A longer road and one more star will help!',
      stars: cleared ? stars : null, steps: GAME_STEPS, misses: s2.touched || 0, first: firstClear, score,
      stats: [['🌠', (s2.home || 0) + ' went home'], ['🪐', (s2.worlds || 0) + ' worlds'], ['⭐', (s2.stars || 0) + ' stars'], ['🌌', (s2.nebulae || 0) + ' nebulae · ' + (s2.galaxies || 0) + ' galaxies']],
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
