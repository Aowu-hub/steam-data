
/* ================= ① CONFIG ================= */
const GAME_ID = 'sortopus';            // GameID (Games tab · LEVEL_GAMES · boards · UI.KINDS · GameCovers block · 🎭 block)
const GAME_NAME = 'Sortopus';
const GAME_ICON = '🐙';
const GAME_VERSION = '0.1';           // sort-b1 = the 🌊 beach stop
const GAME_GOAL = 'Help Sortopus put everything where it belongs!';
const GAME_STEPS = ['rules', 'plan', 'understand'];   // 🌟 b6b: the 11 Steps it trains (pitch §1: understand · rules · explore · adapt → the brain group's three)
const MOOD_FAMILY = 'think';          // 🎵 pitch §7: think family (marimba sea) until the 🎵 lane gives Sortopus its own recipe
const DEMO = false;
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Getting Sortopus ready', 'a-bounce'];
if(window.UI && UI.GAME_HELP && !UI.GAME_HELP[GAME_ID]) UI.GAME_HELP[GAME_ID] = ['A storm wave mixed up Sortopus\'s shop! Put every lost thing where it belongs.',
  'Drag a thing from the wave onto the right jar, drawer or bin — or tap it, then tap where it goes. Not sure yet? Put it on the 🪵 Table for now.',
  'Look at the picture on each bin. Same picture = same home!'];

const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const $ = id => document.getElementById(id);
const S = {players: [], progress: {}, settings: {}, avatars: {}, player: '', age: ''};
let G = null, lockHandle = null, SCENE = null;
const ENG = window.SortopusEngine, WS = window.SortopusWorlds, IT = window.SortopusItems || null;
['t-icon'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_ICON; }); ['t-name', 'm-name'].forEach(id => { const e = $(id); if(e) e.textContent = GAME_NAME; }); $('m-goal').textContent = GAME_GOAL;

/* ================= ② LEVELS + SIZES + RULES (numbers live in SortopusEngine) ================= */
const LEVELS = ENG.LEVELS;   // 🌱 🐣 🔦 play in B1 · ⚡ 🌋 💀 `soon` (B3)
const MAP_SIZES = ENG.SIZES;
const MODE_GROUPS = [{k: 'look', icon: '👀', en: 'Sort by look', th: 'แยกตามหน้าตา', c: '#1fb5a8'}, {k: 'world', icon: '🌍', en: 'Sort for the world', th: 'แยกเพื่อโลก', c: '#2FA84F'}];
/* 🎮 each stop plays its own rules (pitch §3): the targets are dressed from the stop's story (← 🌱) — 🌊 jars · drawers · Thai bins · 👕 baskets · dresser · washing line · 🛒 shelves · line-up steps */
const MODES_BY = {
  sea: [
    {k: 'colour', g: 'look', icon: '🎨', name: 'Colour', type: 'Paint jars', sub: 'Same colour, same jar'},
    {k: 'shape', g: 'look', icon: '🔷', name: 'Shape', type: 'Shell drawers', sub: 'Same shape, same drawer'},
    {k: 'trash', g: 'world', icon: '♻️', name: 'Trash', type: '4 Thai bins', sub: 'Keep the sea clean'}],
  laundry: [
    {k: 'wash', g: 'world', icon: '🧺', name: 'Wash', type: 'Wash baskets', sub: 'Whites · colours · darks'},
    {k: 'kind', g: 'world', icon: '👕', name: 'Clothes', type: 'Granny\'s dresser', sub: 'Tops · pants · dresses'},
    {k: 'pair', g: 'look', icon: '🧦', name: 'Pairs', type: 'Washing line', sub: 'Hang each sock with its twin'},
    {k: 'pattern', g: 'look', icon: '🔁', name: 'Patterns', type: 'Swatch baskets', sub: 'Plain · stripes · dots · check'},
    {k: 'season', g: 'world', icon: '🌦️', name: 'Weather', type: 'Granny\'s door rack', sub: 'Sunny · rainy · cold day'}],
  market: [
    {k: 'kind', g: 'world', icon: '🍎', name: 'Food + kitchen', type: 'Shop shelves', sub: 'Fruit · veg · drinks · kitchen'},
    {k: 'daily', g: 'world', icon: '🧴', name: 'Daily products', type: 'Daily aisle', sub: 'Care · cleaning · paper'},
    {k: 'size', g: 'look', icon: '📏', name: 'Small → big', type: 'Line-up steps', sub: 'Line up small, middle, big'},
    {k: 'match', g: 'look', icon: '🧺', name: 'Match 3', type: 'Shop cubbies', sub: '3 of the same thing clear away'}],   /* 🗄️ sh-1 (Aowu 13:49 "a shelf sorting kind too") */
  toys: [   /* 🧸 sort-b3 */
    {k: 'kind', g: 'world', icon: '🧸', name: 'Toy kinds', type: 'Grandpa\'s toy chests', sub: 'Blocks · cars · dolls · balls · animals'},
    {k: 'shape', g: 'look', icon: '🧩', name: 'Shape', type: 'Shape sorter', sub: 'Each piece through its hole'},
    {k: 'colour', g: 'look', icon: '🎨', name: 'Colour', type: 'Colour tubs', sub: 'Same colour, same tub'},
    {k: 'size', g: 'look', icon: '🥣', name: 'Small → big', type: 'Cup stools', sub: 'Nesting cups small, middle, big'}],
  home: [   /* 🏠 sort-b3 */
    {k: 'room', g: 'world', icon: '🏠', name: 'Where it belongs', type: 'The new rooms', sub: 'Kitchen · bathroom · school bag · tools'},
    {k: 'daily', g: 'world', icon: '🧴', name: 'Unpack the shopping', type: 'Kitchen · bathroom · laundry', sub: 'Daily things from Uncle Kaeng'}],
  space: [   /* 🚀 sort-b3 */
    {k: 'kind', g: 'world', icon: '🛰️', name: 'Cargo bays', type: 'Neon cargo bays', sub: 'Fuel · food · tools · science'},
    {k: 'weight', g: 'world', icon: '⚖️', name: 'Balance', type: 'Cargo hold', sub: 'Heavy low, light high'},
    {k: 'shape', g: 'look', icon: '🔷', name: 'Shape ports', type: 'Hull ports', sub: 'Each crate to its shape'},
    {k: 'size', g: 'look', icon: '🪨', name: 'Small → big', type: 'Floor hatches', sub: 'Moon rocks small, middle, big'}]
};
/* 🗄️ sh-2: every stop's own shelf — 🧺 Match 3 + 🌈 Tidy shelf (rows by kind / colour), named from its story (Shelf Tidy pitch §1) */
const SHELF_MODES = {sea: ['Crate cubbies', 'Rainbow crates', 'Rows by colour'], laundry: ['Linen cupboard', 'Rainbow cupboard', 'Rows by colour'], market: [null, 'Shop aisle', 'Rows by kind'],
  toys: ['Toy cubbies', 'Toy shelf', 'Rows by kind'], home: ['New pantry', 'New bookcase', 'Rows by room'], space: ['Magnet racks', 'Cargo racks', 'Rows by kind']};
Object.keys(SHELF_MODES).forEach(k => { const [m, t, sub] = SHELF_MODES[k], L = MODES_BY[k];
  if(m && !L.some(x => x.k === 'match')) L.push({k: 'match', g: 'look', icon: '🧺', name: 'Match 3', type: m, sub: '3 of the same thing clear away'});
  if(!L.some(x => x.k === 'tidy')) L.push({k: 'tidy', g: 'world', icon: '🌈', name: 'Tidy shelf', type: t, sub: sub + ' · each row its own'}); });
/* 🔀 sort-b3h: Mix = the sign changes each wave (the stop's own rules, pitch §2) — at every stop */
Object.keys(MODES_BY).forEach(k => { const L = MODES_BY[k]; if(!L.some(x => x.k === 'mix')) L.push({k: 'mix', g: 'look', icon: '🔀', name: 'Mix', type: 'The sign changes', sub: 'A new rule each wave'}); });
const modesOf = w => MODES_BY[w] || MODES_BY.sea;
const MODES = [].concat(...Object.values(MODES_BY)).filter((m, i, a) => a.findIndex(x => x.k === m.k) === i);
window.MODE_TYPE = {colour: 'Paint jars', shape: 'Shell drawers', trash: '4 Thai bins', wash: 'Wash baskets', kind: 'Drawers · shelves', pair: 'Washing line', pattern: 'Swatch baskets', daily: 'Daily aisle', size: 'Line-up steps', season: 'Door rack', room: 'The new rooms', weight: 'Cargo hold', match: 'Shop cubbies', tidy: 'Tidy shelf', mix: 'The sign changes'};
const fixMode = () => { const ms = modesOf(PICK.world); if(!ms.some(m => m.k === PICK.mode)) PICK.mode = ms[0].k; return ms.find(m => m.k === PICK.mode); };
const PART_OF = mode => null;   // 🌱 born split: the stops past 🌊 arrive as SortopusItems_<world> parts (🧊) + rows in SortopusWorlds
function levelFor(i, sizeKey){
  const L = Object.assign({}, LEVELS[i]), Z = MAP_SIZES.find(z => z.k === sizeKey) || MAP_SIZES[0];
  L.size = Z.k; L.n = Z.n || L.n; const dk = ENG.dropOf(WS.get(PICK.world), PICK.mode); if(dk === 'cubby' && ENG.cubbyPlan) L.n = ENG.cubbyPlan(i, Z.k).n; if(dk === 'tidy' && ENG.tidyPlan) L.n = ENG.tidyPlan(i).n;   /* 🧺 Match 3: the shelf's own count (kinds × 3) */ L.sizeMult = Z.mult; L.theme = (Z.k === 'std' ? L.n : Z.n) + ' items'; return L;   /* the crate size goes in the Archive Theme column */
}
const tr = (en, th) => PICK.lang === 'th' ? (th || en) : en;   /* 🔤 TH / EN: one language at a time (pitch §1) */

/* ================= ④ SETUP PAGE — cover first, then ONE page; a tap PICKS, ▶ names the picks ================= */
var NAV_INNER = {menu: ['◀ ' + GAME_NAME, () => openCover()]};
UI.navBar($('back-btn'), {onclick: false});
const pickKey = k => 'sp_' + GAME_ID + '_' + k + ':' + (S.player || '');
const ls = {get: k => { try{ return localStorage.getItem(pickKey(k)); }catch(e){ return null; } }, set: (k, v) => { try{ localStorage.setItem(pickKey(k), String(v)); }catch(e){} }};
const gfPick = (el, on) => { if(window.GF && GF.pick) GF.pick(el, on); };
const PICK = {world: 'sea', mode: 'colour', size: 'std', lvl: 0, lang: 'en', hints: true, vs: 'solo'};   /* 🐚 sort-b4a: vs = solo | hermy (👥 together = b4b) */
function myAvatar(name){ const a = S.avatars[name || S.player]; return a ? fixAv(a) : defaultAvatar(name || S.player || GAME_ID); }
function showScreen(name){ SoVoice.hush();
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER); window.scrollTo(0, 0);
  if(SCENE) SCENE.sleep(name !== 'play');
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
/* sh-1b: 🧺 Match 3 opens ⚡ Hard + 🌋 Extreme already (the 5 × 4 shelf wall, Aowu 14:27) — every other rule keeps them `soon` */
const CUB_BLURB = {hard: ['5 × 4 shelf · Sortopus inside', 'ชั้น 5 × 4 · ซอร์โทปัสอยู่ข้างใน'], extreme: ['5 × 4 · 2 glass doors', '5 × 4 · ประตูกระจก 2 บาน'], hardcore: ['3 look-alikes · 3 doors · move limit', 'หน้าคล้าย 3 คู่ · ประตู 3 บาน · ย้ายจำกัด']};
const cubbyMode = () => ENG.dropOf(WS.get(PICK.world), PICK.mode) === 'cubby';
const shelfDrop = () => ENG.dropOf(WS.get(PICK.world), PICK.mode);
const SHELF_BLURB = {cubby: CUB_BLURB, tidy: {hard: ['5 × 4 shelf · 4 rows', 'ชั้น 5 × 4 · 4 แถว'], extreme: ['5 × 4 · look-alike rows', '5 × 4 · แถวหน้าคล้าย'], hardcore: ['❓ hidden row signs · 3 slips', '❓ ป้ายแถวถูกซ่อน · พลาดได้ 3 ครั้ง']}};
/* sort-b3h: ⚡ 🌋 💀 play for every rule · the 🗄️ shelves open ⚡ 🌋 (💀 shelves come later) */
const soonOf = i => { const d = ENG.dropOf(WS.get(PICK.world), PICK.mode); return !!LEVELS[i].soon || (ENG.shelfOpen ? !ENG.shelfOpen(i, d) : false); };
/* 🧭 sort-b3h: the Journey opens one stop at a time — ⭐⭐⭐ in any round at a stop opens the next (pitch §1b ⑥). Kept on this device per player.
   A player who already played before the journey had doors (sort-b3 opened all 6) keeps every stop open. */
const STOPS_KEY = who => 'sp_sortopus_stops:' + (who || S.player || '');
function stopsOf(who){ let o = null; try{ o = JSON.parse(localStorage.getItem(STOPS_KEY(who)) || 'null'); }catch(e){}
  if(!o){ o = {best: {}, all: (progressOf(who || S.player).unlocked || 0) > 0}; try{ localStorage.setItem(STOPS_KEY(who), JSON.stringify(o)); }catch(e){} } return o; }
function stopOpen(k){ const W = WS[k]; if(!W || W.soon) return false; const i = WS.order.indexOf(k), st = stopsOf(); return i <= 0 || st.all || (st.best[WS.order[i - 1]] || 0) >= 3; }
function stopStars(k, stars, who){ if(who){ const st = stopsOf(who); st.best[k] = Math.max(st.best[k] || 0, stars); try{ localStorage.setItem(STOPS_KEY(who), JSON.stringify(st)); }catch(e){} return null; }   /* 👥 player 2's journey too */
  const st = stopsOf(), was = stopOpen(WS.order[WS.order.indexOf(k) + 1]); st.best[k] = Math.max(st.best[k] || 0, stars); try{ localStorage.setItem(STOPS_KEY(), JSON.stringify(st)); }catch(e){}
  const nx = WS.order[WS.order.indexOf(k) + 1]; return nx && !was && stopOpen(nx) ? nx : null; }
function canPlay(i){ if(soonOf(i)) return false; const u = progressOf(S.player).unlocked || 0; return i === 5 ? u >= 5 : i <= u; }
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
  PICK.world = WS[ls.get('world')] && !WS[ls.get('world')].soon && stopOpen(ls.get('world')) ? ls.get('world') : 'sea';
  PICK.mode = MODES.some(m => m.k === ls.get('mode')) ? ls.get('mode') : 'colour'; PICK.size = MAP_SIZES.some(m => m.k === ls.get('size')) ? ls.get('size') : 'std';
  PICK.lvl = Number(ls.get('lvl')) || 0; if(!canPlay(PICK.lvl)) PICK.lvl = 0; PICK.lang = ls.get('lang') === 'th' ? 'th' : 'en'; PICK.hints = ls.get('hints') !== '0'; PICK.vs = ['hermy', 'together'].includes(ls.get('vs')) ? ls.get('vs') : 'solo';
  PICK.p2 = S.players.some(x => x.Name === ls.get('p2') && x.Name !== name) ? ls.get('p2') : null; PICK.duo = ['team', 'race'].includes(ls.get('duo')) ? ls.get('duo') : (parseInt(S.age, 10) && parseInt(S.age, 10) <= 5 ? 'team' : 'race');   /* 👥 sort-b4b: 🤝 team for 3–5, ⚔️ race for 6+ (pitch q4 ⭐) */
  if(MODE_LINK && MODES.some(m => m.k === MODE_LINK)){ PICK.mode = MODE_LINK; if(!modesOf(PICK.world).some(m => m.k === MODE_LINK)) PICK.world = Object.keys(MODES_BY).find(w => modesOf(w).some(m => m.k === MODE_LINK)); }
  fixMode();
  $('who-name').textContent = name; renderSetup(); showScreen('menu');
  if(MODE_LINK) startSetup(); else openCover();
  if(UI.guideOnce) UI.guideOnce(GAME_ID, [{icon: GAME_ICON, title: GAME_NAME, text: GAME_GOAL}], {btn: '.gf-cover:not(.gf-hide) .gf-help'});
}
function changePlayer(){ renderPlayers(); showScreen('player'); }
let Cover = null;
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  const CW = WS.get(PICK.world), CU = CW.ui || WS.sea.ui;
  if(Cover && (Cover.who !== S.player || Cover.world !== CW.k)){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: CW.story.en, me: S.player, players: S.players, avatarOf: myAvatar,
      seats: {min: 1, max: 2}, steps: GAME_STEPS, acts: [GAME_ID + '.catch', GAME_ID + '.leap', GAME_ID + '.cheer'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms', playText: '▶ ' + CU.start[0],
      onPlay: lineup => { Cover.hide(); const two = (lineup || []).filter(x => x && x.name && x.name !== S.player);   /* 👥 sort-b4b: a 2nd seat on the cover = 👥 Together with that kid */
        if(two.length){ PICK.vs = 'together'; PICK.p2 = two[0].name; ls.set('vs', 'together'); ls.set('p2', PICK.p2); renderSetup(); } showScreen('menu'); } }); Cover.who = S.player; Cover.world = CW.k; }
  Cover.show();
}
/* 🎨 dress the page as the picked stop (body.so-w-<stop> + the stop's own words: start button · size head · 🍾 fact badge · 🪵 Table chip) */
function skinWorld(k){
  const W = WS.get(k), U = W.ui || WS.sea.ui; document.body.className = document.body.className.replace(/\bso-w-\w+/g, '').trim() + ' so-w-' + W.k;
  $('map-head').textContent = U.size[0] + ' 3. ' + tr(U.size[1], U.size[2]);
  $('so-fact').querySelector('.b').textContent = U.fact;
  $('so-tchip').textContent = U.table + ' ' + tr('Put it on the ' + W.table.en + ' for now', 'วางบน' + W.table.th + 'ก่อนนะ');
  return U;
}
function card(cls, html, onclick, sound){ const b = document.createElement('button'); b.className = 'pick card ' + cls; b.setAttribute('data-sound', sound || 'pop'); b.innerHTML = html; if(onclick) b.onclick = onclick; return b; }
function renderSetup(){
  skinWorld(PICK.world);
  // 🧭 1. the Journey: 6 stops, 🌊 open, the rest closed doors with the friend waving (← 📅 unlock after 3 ⭐)
  const wb = $('world-list'); wb.innerHTML = '';
  if(!stopOpen(PICK.world)) PICK.world = 'sea';
  WS.order.forEach(k => { const w = WS[k], open = stopOpen(k), pv = WS[WS.order[WS.order.indexOf(k) - 1]] || WS.sea;
    const b = card('so-door map' + (open ? '' : ' locked lvl'), '<span class="fr">' + (open ? (w.friend.icon || '') : '🚪') + '</span><div class="big">' + w.icon + '</div><div class="nm">' + UI.esc(tr(w.en, w.th)) + '</div><div class="sub">' + (open ? UI.esc(tr('Stop ' + w.n, 'จุดที่ ' + w.n)) : UI.esc(tr(w.friend.en + ' waves', w.friend.th + ' โบกมือรอ')) + '<span class="need">⭐⭐⭐ ' + UI.esc(tr('at ' + pv.en, 'ที่' + pv.th)) + '</span>') + '</div>',
      () => { if(!open){ UISound.play('error'); UI.toast(tr('Get ⭐⭐⭐ at ' + pv.en + ' — then the Tidy Tub sails here! ⛵', 'ได้ ⭐⭐⭐ ที่' + pv.th + ' แล้วเรือทิดี้ทับจะแล่นมาที่นี่! ⛵')); return; } PICK.world = k; ls.set('world', k); fixMode(); renderSetup(); }, open ? 'pop' : 'none');
    b.dataset.k = k; wb.appendChild(b); });
  // 🎮 2. the sort rule (UI.modeGroups = the shared mode boxes)
  fixMode();
  UI.modeGroups($('mode-box'), MODE_GROUPS, modesOf(PICK.world).map(m => Object.assign({}, m, {on: m.k === PICK.mode})), {onPick: k => { PICK.mode = k; ls.set('mode', k); renderSetup(); return false; }});
  // 📦 3. crate size
  const mb = $('map-list'); mb.innerHTML = '';
  MAP_SIZES.forEach(m => { const L = levelFor(PICK.lvl, m.k);
    const zs = ((WS.get(PICK.world).ui || {}).sizes || {})[m.k] || [], mic = zs[0] || m.icon, mnm = zs[1] ? tr(zs[1], zs[2]) : tr(m.name, m.th);   /* 🎨 the stop's own crate: 🧺 laundry baskets · 🚚 delivery trucks */
    const b = card('map', '<div class="big">' + mic + '</div><div class="nm">' + UI.esc(mnm) + '</div><div class="sub">' + L.n + ' ' + tr('items', 'ชิ้น') + ' · ×' + m.mult + '</div>', () => { PICK.size = m.k; ls.set('size', m.k); markPicks(); });
    b.dataset.k = m.k; mb.appendChild(b); });
  // 🎚️ 4. levels = later hours of the stop's day (⏳)
  const lb = $('level-list'); lb.innerHTML = ''; const pr = progressOf(S.player), W = WS.get(PICK.world);
  if(!canPlay(PICK.lvl)) PICK.lvl = 0;   /* (a ⚡ 🌋 pick from 🧺 Match 3 → back to 🌱 on another rule) */
  LEVELS.forEach((L, i) => { const open = canPlay(i), done = (pr.unlocked || 0) > i, tm = (W.time || [])[i] || {};
    const b = card('lvl' + (open ? '' : ' locked') + (L.hardcore ? ' hardcore' : ''), '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + UI.esc(tr(L.name, L.th)) + '</div><div class="goal">' + UI.esc(tr(tm.en || '', tm.th)) + ' · ' + L.age + '</div><div class="sub">' + UI.esc(soonOf(i) ? tr('Coming soon', 'เร็ว ๆ นี้') : (SHELF_BLURB[shelfDrop()] || {})[L.k] ? tr(SHELF_BLURB[shelfDrop()][L.k][0], SHELF_BLURB[shelfDrop()][L.k][1]) : tr(L.blurb, L.thb)) + '</div>',
      () => { if(!open){ UISound.play('error'); UI.toast(soonOf(i) ? tr('This level comes soon! 🚧', 'ด่านนี้มาเร็ว ๆ นี้! 🚧') : tr('Clear the level before to unlock it 🔓', 'ผ่านด่านก่อนหน้าก่อนนะ 🔓')); return; } PICK.lvl = i; ls.set('lvl', i); renderSetup(); }, open ? 'pop' : 'none');
    b.dataset.i = i; lb.appendChild(b); });
  // 👥 5. who plays (sort-b4a): 🧑 just me · 🐚 race Hermy (belt rules — the 🗄️ shelves are his to skip) · 👥 together (next round)
  const hb = $('who-list'); hb.innerHTML = ''; const canHermy = !['cubby', 'tidy'].includes(shelfDrop()), HS = ['slow', 'easy', 'quick', 'fast', 'very fast', 'super fast'][PICK.lvl] || 'quick', HT = ['ช้า', 'สบาย ๆ', 'คล่อง', 'เร็ว', 'เร็วมาก', 'เร็วสุด ๆ'][PICK.lvl] || 'คล่อง';
  if(!canHermy && PICK.vs === 'hermy') PICK.vs = 'solo';
  [{k: 'solo', icon: '🧑', nm: ['Just me', 'เล่นคนเดียว'], sub: ['Sort at your own pace', 'แยกของตามจังหวะตัวเอง'], open: true},
   {k: 'hermy', icon: '🐚', nm: ['Race Hermy', 'แข่งกับเฮอร์มี่'], sub: canHermy ? [LEVELS[PICK.lvl].emoji + ' He\'s ' + HS + ' — grab first!', LEVELS[PICK.lvl].emoji + ' เขา' + HT + ' — คว้าก่อนนะ!'] : ['Hermy races on the belt, not the shelves', 'เฮอร์มี่แข่งได้แค่สายพาน ไม่ใช่ชั้นวาง'], open: canHermy},
   {k: 'together', icon: '👥', nm: ['Together', 'เล่นด้วยกัน'], sub: others().length ? (PICK.p2 ? ['With ' + PICK.p2 + ' · one screen', 'กับ' + PICK.p2 + ' · จอเดียวกัน'] : ['2 helpers · one screen', '2 คน · จอเดียวกัน']) : ['Add a 2nd player on the Dashboard', 'เพิ่มผู้เล่นคนที่ 2 ที่แดชบอร์ดก่อน'], open: others().length > 0}].forEach(w => {
    const b = card('who-card' + (w.open ? '' : ' lvl locked'), '<div class="big">' + w.icon + '</div><div class="nm">' + UI.esc(tr(w.nm[0], w.nm[1])) + '</div><div class="sub">' + UI.esc(tr(w.sub[0], w.sub[1])) + '</div>',
      () => { if(!w.open){ UISound.play('error'); UI.toast(tr(w.sub[0], w.sub[1])); return; } PICK.vs = w.k; ls.set('vs', w.k); if(w.k === 'together' && !PICK.p2 && others().length === 1){ PICK.p2 = others()[0].Name; ls.set('p2', PICK.p2); } renderDuo(); markPicks(); }, w.open ? 'pop' : 'none');
    b.dataset.k = w.k; hb.appendChild(b); });
  if(PICK.vs === 'together' && !others().length) PICK.vs = 'solo';
  renderDuo(); renderDaily(); renderMem();
  // ⚙️ 6. options: 🔤 sign language · 💡 helper hints
  const ob = $('opt-list'); ob.innerHTML = '';
  [['opt-lang', () => { PICK.lang = PICK.lang === 'th' ? 'en' : 'th'; ls.set('lang', PICK.lang); renderSetup(); }], ['opt-hints', () => { PICK.hints = !PICK.hints; ls.set('hints', PICK.hints ? 1 : 0); markPicks(); }]].forEach(([id, fn]) => {
    const b = document.createElement('button'); b.className = 'sp-btn sp-secondary chip'; b.id = id; b.setAttribute('data-sound', 'pop'); b.onclick = fn; ob.appendChild(b); });
  markPicks();
}
/* 👥 sort-b4b: who is player 2 (the family list) + 🤝 Team (one score, the stop sparkles together) or ⚔️ Race (points each) */
const others = () => (S.players || []).filter(p => p.Name !== S.player);
function renderDuo(){ const box = $('duo-box'); if(!box) return; box.classList.toggle('on', PICK.vs === 'together'); if(PICK.vs !== 'together'){ box.innerHTML = ''; return; }
  box.innerHTML = '<div class="dh">🧑 ' + UI.esc(tr('Player 2', 'ผู้เล่นคนที่ 2')) + '</div><div class="p2s"></div><div class="dh">' + UI.esc(tr('How?', 'เล่นแบบไหน?')) + '</div><div class="modes"></div>';
  const ps = box.querySelector('.p2s'); others().forEach(p => { const b = card('p2', '', () => { PICK.p2 = p.Name; ls.set('p2', p.Name); renderSetup(); }); const c = document.createElement('canvas'); c.width = 104; c.height = 122; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div>'); try { drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); } catch(e){} b.dataset.k = p.Name; ps.appendChild(b); });
  const ms = box.querySelector('.modes'); [{k: 'team', icon: '🤝', nm: ['Team', 'ทีมเดียวกัน'], sub: ['One score — the shop sparkles for you both', 'คะแนนรวมกัน — ร้านวิบวับให้ทั้งคู่']}, {k: 'race', icon: '⚔️', nm: ['Race', 'แข่งกัน'], sub: ['Points each — who sorts more?', 'คะแนนใครคะแนนมัน — ใครเก็บได้มากกว่า?']}].forEach(m => {
    const b = card('mcard', '<div class="big">' + m.icon + '</div><div class="nm">' + UI.esc(tr(m.nm[0], m.nm[1])) + '</div><div class="sub">' + UI.esc(tr(m.sub[0], m.sub[1])) + '</div>', () => { PICK.duo = m.k; ls.set('duo', m.k); markPicks(); }); b.dataset.k = m.k; ms.appendChild(b); }); }
/* ================= 🍾 sort-b4c — the Daily Sort bottle · 🗄️ Memory Shelf · 🎉 Grand Reopening ================= */
const QS0 = new URLSearchParams(location.search);
function todayStr(){ const q = QS0.get('date'); if(/^\d{4}-\d\d-\d\d$/.test(q || '')) return q; const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const DAILY_KEY = who => 'sp_sortopus_daily:' + (who || S.player || '');
function dailyOf(who){ try{ return JSON.parse(localStorage.getItem(DAILY_KEY(who)) || '{}') || {}; }catch(e){ return {}; } }
function dailyStamp(who, date, rec){ const o = dailyOf(who); if(o[date]) return false; o[date] = rec; const keep = ENG.week(todayStr()).concat(Object.keys(o).sort().slice(-30)); Object.keys(o).forEach(k => { if(!keep.includes(k)) delete o[k]; }); try{ localStorage.setItem(DAILY_KEY(who), JSON.stringify(o)); }catch(e){} return true; }
function ageOf(name){ const p = (S.players || []).find(x => x.Name === name); return p ? p.Age : ''; }
function dailyFor(name){ return ENG.daily ? ENG.daily({date: todayStr(), age: ageOf(name || S.player), worlds: WS.order.map(k => WS[k])}) : null; }
const SEA_SOUV = {icon: '🐚', en: 'Hermy\'s spare shell', th: 'เปลือกหอยสำรองของเฮอร์มี่'};
const souvOf = k => (WS[k] || {}).souvenir || (k === 'sea' ? SEA_SOUV : {icon: '🎁', en: 'a gift', th: 'ของขวัญ'});
const friendName = W => W.friend.short ? tr(W.friend.short[0], W.friend.short[1]) : tr(W.friend.en.split(' ')[0], W.friend.th.split(' ')[0]);
/* a glass bottle in SVG: cork · green-blue glass · the rolled note inside with its stars (done) · sand inside (missed) · empty (future) */
function bottleSVG(o){ o = o || {}; const st = o.stars || 0, note = o.state === 'today' || o.state === 'done', gold = '#E9B92E';
  const star = (cx, cy, r) => { let d = ''; for(let k = 0; k < 10; k++){ const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; d += (k ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return '<path d="' + d + 'Z" fill="' + gold + '" stroke="#8A6A12" stroke-width=".8"/>'; };
  let in_ = ''; if(note){ in_ = '<rect x="12" y="38" width="16" height="30" rx="4" fill="#FFF4D6" stroke="#C9A66B" stroke-width="1.4"/><path d="M12 47 H28" stroke="#C8323C" stroke-width="2"/>';
    if(o.state === 'done') for(let i = 0; i < 3; i++) in_ += i < st ? star(20, 53 + i * 6.5, 3.2) : '<circle cx="20" cy="' + (53 + i * 6.5) + '" r="1.6" fill="#D9C9A6"/>'; else in_ += '<text x="20" y="62" font-size="11" text-anchor="middle" font-weight="900" fill="#8A6448">?</text>'; }
  else if(o.state === 'missed') in_ = '<path d="M7 66 Q20 60 33 66 L33 70 Q33 75 28 75 L12 75 Q7 75 7 70Z" fill="#E6C890"/>';
  const glass = o.state === 'future' ? 'rgba(200,230,226,.35)' : 'rgba(150,215,205,.6)';
  return '<svg viewBox="0 0 40 80" aria-hidden="true"><rect x="15" y="1" width="10" height="9" rx="2.5" fill="' + (o.state === 'future' ? '#D9C3A0' : '#B98A5A') + '" stroke="#6B4C37" stroke-width="1.4"/>' +
    '<path d="M16.5 10 V19 C16.5 25 6 28 6 38 V70 Q6 77 13 77 H27 Q34 77 34 70 V38 C34 28 23.5 25 23.5 19 V10 Z" fill="' + glass + '" stroke="#2B5D5A" stroke-width="2"/>' + in_ +
    '<path d="M10 40 V66" stroke="rgba(255,255,255,.75)" stroke-width="2.4" stroke-linecap="round"/><path d="M18 13 V20" stroke="rgba(255,255,255,.7)" stroke-width="1.6" stroke-linecap="round"/></svg>'; }
function renderDaily(){ const box = $('so-daily'); if(!box || !ENG.daily) return; const d = dailyFor(); if(!d){ box.innerHTML = ''; return; }
  const W = WS[d.world], L = LEVELS[d.lvl], sg = WS.SIGN[d.rule] || {icon: '🧺', en: d.rule, th: d.rule}, mine = dailyOf(), rec = mine[d.date], loc = PICK.lang === 'th' ? 'th-TH' : 'en-GB';
  const dt = s => new Date(s + 'T12:00:00'), when = dt(d.date).toLocaleDateString(loc, {weekday: 'short', day: 'numeric', month: 'short'});
  const shelf = ENG.week(d.date).map(day => { const r = mine[day], today = day === d.date;
    return '<div class="dl-b' + (today ? ' today' : '') + '">' + bottleSVG({state: r ? 'done' : today ? 'today' : 'missed', stars: r ? r.stars : 0}) + UI.esc(today ? tr('Today', 'วันนี้') : dt(day).toLocaleDateString(loc, {weekday: 'short'})) + '</div>'; }).join('');
  const fam = (S.players || []).map(p => { const r = dailyOf(p.Name)[d.date]; return UI.esc(p.Name) + ' ' + (r ? (r.stars ? '⭐'.repeat(r.stars) : '🫧') : '🍾'); }).join(' · ');
  const age = parseInt(S.age, 10);
  box.innerHTML = '<div class="dl-top"><div class="dl-big">' + bottleSVG({state: rec ? 'done' : 'today', stars: rec ? rec.stars : 0}) + '</div><div class="dl-tx"><div class="dl-h">🍾 ' + UI.esc(tr('Today\'s bottle', 'ขวดของวันนี้')) + ' · ' + UI.esc(when) + '</div>' +
    '<div class="dl-m">' + (W.friend.icon || '') + ' ' + UI.esc(friendName(W)) + ': “' + UI.esc(tr('Help me today — ' + sg.en + '!', 'ช่วยฉันหน่อยนะ — ' + sg.th + '!')) + '” ' + sg.icon + '<div class="dl-at">📍 ' + W.icon + ' ' + UI.esc(tr(W.en, W.th)) + '</div></div>' +
    '<div class="dl-s">' + L.emoji + ' ' + UI.esc(tr(L.name, L.th)) + (age ? ' · ' + UI.esc(tr('for ' + age + ' yrs', 'สำหรับ ' + age + ' ขวบ')) : '') + ' · ' + UI.esc(tr('the same bottle for the whole family · your first try counts', 'ขวดเดียวกันทั้งครอบครัว · ครั้งแรกนับคะแนน')) + '</div></div></div>' +
    '<div class="dl-shelf">' + shelf + '</div><div class="dl-row"><div class="dl-fam">👪 ' + fam + '</div><button class="sp-btn ' + (rec ? 'sp-secondary' : 'sp-primary') + '" id="btn-daily" data-sound="pop">' +
    UI.esc(rec ? tr('🔁 Practice again', '🔁 ฝึกอีกครั้ง') : tr('▶ Open the bottle', '▶ เปิดขวด')) + '</button></div>';
  $('btn-daily').onclick = () => startDaily(); }
function startDaily(){ const d = dailyFor(); if(!d) return; startGame(d.lvl, {daily: d}); }
/* 🗄️ the Memory Shelf: one souvenir per stop with ⭐⭐⭐ · all 6 → 🎉 Grand Reopening */
const allShine = who => WS.order.every(k => (stopsOf(who).best[k] || 0) >= 3);
function renderMem(){ const box = $('so-mem'); if(!box) return; const st = stopsOf(), n = WS.order.filter(k => (st.best[k] || 0) >= 3).length, all = n === WS.order.length;
  box.innerHTML = '<div class="mh"><span>🗄️ ' + UI.esc(tr('Memory Shelf', 'ชั้นความทรงจำ')) + ' · ' + n + ' / ' + WS.order.length + '</span>' + (all ? '<button class="sp-btn sp-primary" id="btn-reopen" data-sound="pop">🎉 ' + UI.esc(ls.get('reopened') ? tr('Watch the Reopening', 'ดูวันเปิดร้านอีกครั้ง') : tr('Grand Reopening!', 'เปิดร้านใหม่!')) + '</button>' : '<span style="font-weight:700;font-size:.72rem;opacity:.8">' + UI.esc(tr('⭐⭐⭐ a stop → its friend\'s souvenir', '⭐⭐⭐ แต่ละจุด → ได้ของที่ระลึกจากเพื่อน')) + '</span>') + '</div><div class="ms">' +
    WS.order.map(k => { const on = (st.best[k] || 0) >= 3, sv = souvOf(k); return '<div class="mc ' + (on ? 'on' : 'off') + '" title="' + UI.esc(tr(sv.en, sv.th)) + '"><span class="ic">' + sv.icon + '</span><span class="tg">' + WS[k].icon + (on ? '⭐' : '🔒') + '</span></div>'; }).join('') + '</div>';
  const b = $('btn-reopen'); if(b) b.onclick = () => startReopen(); }
const STAND_COL = {sea: '#9FE6F5', laundry: '#F7C6D9', market: '#FFE08A', toys: '#C9B6F2', home: '#BFE3B4', space: '#B8C6E8'};
function startReopen(){ UISound.need && UISound.need(['wood', 'metal', 'stone', 'card', 'body', 'win']); lookShut(); hideResult(); stopMood(); if(Cover) Cover.hide(); if(SCENE) SCENE.stop(); G = null; ls.set('reopened', 1);
  ['so-race', 'so-duo', 'so-tw'].forEach(id => $(id).classList.remove('on', 'warn')); $('so-hintb').classList.add('hidden'); $('so-sign').classList.add('hidden'); $('so-tchip').classList.add('hidden');
  skinWorld('sea'); showScreen('play'); BAR.fit(); BAR.level('🎉 ' + tr('Grand Reopening', 'วันเปิดร้านใหม่'), ''); const my = (REO.my = (REO.my || 0) + 1);
  REO.on = true; GameComic._reset(); GameComic._feed({type: 'reopen', stops: WS.order.slice(), friends: WS.order.map(k => WS[k].friend.icon)}, null);   /* 💥📣 the 4-panel strip + the crowd */
  needScene(F => { if(REO.my !== my || G) return; F.sleep(false); calloutSetup();
    soBanner(tr('🎉 The Tide Pool Shop opens again — all your friends are coming!', '🎉 ร้านแอ่งน้ำทะเลเปิดอีกครั้ง — เพื่อน ๆ มากันครบเลย!'), {icon: '🐙'});
    F.reopen({stops: WS.order.map(k => ({k, friendIcon: WS[k].friend.icon, col: STAND_COL[k]})), on: (type, d) => { if(REO.my !== my || G) return; GameComic._feed(Object.assign({type, stop: type === 'souv' ? WS.order[(d || {}).i] : null}, d || {}), null);   /* 💥📣 souv {i} · star · done */
      if(type === 'souv'){ const k = WS.order[d.i], W = WS[k], sv = souvOf(k); if(k === 'space') UISound.did('put', 'metal', {or: 'pop'}); else if(k === 'laundry') UISound.did('put', 'soft', {or: 'pop'}); else if(k === 'sea') UISound.did('put', 'stone', {size: .3, or: 'pop'}); else UISound.did('put', 'wood', {size: .4, or: 'pop'}); sayNow(W.friend.icon + ' ' + friendName(W) + ': ' + tr((sv.en.startsWith(friendName(W) + '\'s ') ? 'My ' + sv.en.slice(friendName(W).length + 3) : sv.en) + ' — for your Memory Shelf!', sv.th + ' — ไว้บนชั้นความทรงจำนะ!')); }
      if(type === 'star'){ UISound.did('cut', 'paper', {or: 'whoosh'}); UISound.did('star', {delay: .4}); sayNow(tr('✂️ Snip, snip, the shop is open! ⭐', '✂️ ฉับ! ⭐ ร้านเปิดแล้ว!')); }
      if(type === 'done') setTimeout(() => { if(REO.my !== my || G) return; SoVoice.talk(tr(REO_END, ''), 2); GF.result({wrap: $('result'), card: $('result-card'), comic: true, win: true, icon: '🎉', title: tr('The Tide Pool Shop is open again!', 'ร้านแอ่งน้ำทะเลเปิดอีกครั้งแล้ว!'),
        sub: tr(REO_END, 'เพื่อน ๆ มาครบทุกคน — ชั้นความทรงจำเต็มแล้ว ขอบคุณนะผู้ช่วยซอร์โทปัส! 🐙'), steps: GAME_STEPS,
        stats: WS.order.map(k => { const W = WS[k], sv = souvOf(k); return [sv.icon, tr(sv.en, sv.th) + ' · ' + W.friend.icon + ' ' + friendName(W)]; }), buddy: {name: S.player, av: myAvatar()},
        levels: () => backToMenu(), again: () => startReopen(), againText: tr('🔁 Watch again', '🔁 ดูอีกครั้ง')}); }, 600); }}); });
}
const REO = {my: 0}, REO_END = 'Every friend came — your Memory Shelf is full. Thank you, Sortopus helper! 🐙';
function markPicks(){
  document.querySelectorAll('#world-list .so-door').forEach(b => gfPick(b, b.dataset.k === PICK.world));
  document.querySelectorAll('#map-list .map').forEach(b => gfPick(b, b.dataset.k === PICK.size));
  document.querySelectorAll('#level-list .lvl').forEach(b => gfPick(b, Number(b.dataset.i) === PICK.lvl));
  document.querySelectorAll('#who-list .who-card').forEach(b => gfPick(b, b.dataset.k === PICK.vs));
  document.querySelectorAll('#duo-box .p2').forEach(b => gfPick(b, b.dataset.k === PICK.p2)); document.querySelectorAll('#duo-box .mcard').forEach(b => gfPick(b, b.dataset.k === PICK.duo));
  $('opt-lang').textContent = '🔤 ' + (PICK.lang === 'th' ? 'ภาษาไทย' : 'English'); $('opt-hints').textContent = '💡 ' + tr('Helper hints', 'ตัวช่วย') + ': ' + (PICK.hints ? tr('On', 'เปิด') : tr('Off', 'ปิด'));
  const L = levelFor(PICK.lvl, PICK.size), Md = fixMode();
  const U = WS.get(PICK.world).ui || WS.sea.ui;
  $('btn-start').textContent = '▶ ' + tr(U.start[0], U.start[1]) + ' · ' + Md.icon + ' ' + Md.name + ' · ' + L.emoji + ' ' + tr(L.name, L.th) + ' · ' + L.n + (PICK.vs === 'hermy' ? ' · 🐚 ' + tr('vs Hermy', 'แข่งเฮอร์มี่') : PICK.vs === 'together' && PICK.p2 ? ' · ' + (PICK.duo === 'race' ? '⚔️ ' : '🤝 ') + tr('with ' + PICK.p2, 'กับ' + PICK.p2) : '');
}
function startSetup(){ if(!canPlay(PICK.lvl)){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; }
  if(PICK.vs === 'together' && !PICK.p2){ UISound.play('error'); UI.toast(tr('👥 Pick player 2 first', '👥 เลือกผู้เล่นคนที่ 2 ก่อนนะ')); const b = $('duo-box'); if(b && b.scrollIntoView) b.scrollIntoView({block: 'center', behavior: 'smooth'}); return; }
  startGame(PICK.lvl); }

/* ================= ⑤ PLAY SCREEN — the shared bar + the 🌊 3D beach (SortopusScene) ================= */
const BAR = UI.gameBar($('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, levelId: 'hud-level',
  levels: () => leavePlay(), playing: () => !!(G && !G.M.over), onLeave: () => stopMood(),
  pause: {pause: () => setPaused(true, 'bar'), resume: () => setPaused(false, 'bar')}, pauseButton: true, onFit: () => { if(SCENE) SCENE.fit(); }});
function setPaused(on, why){ if(!G) return; if(on && why !== 'flip') SoVoice.hush();   /* 🗣️ so-vo1 */ G.pz[why] = on; G.paused = Object.values(G.pz).some(Boolean); if(SCENE) SCENE.pause(G.paused); if(G.mood && G.mood.pause) G.mood.pause(G.paused); }
function needScene(go){
  if(SCENE) return go(SCENE);
  UI.loading(GAME_ID);
  SortopusScene.mount($('so-mount'), {player: S.player, look: myAvatar(), scoreEl: () => document.querySelector('#gbar .gb-score') || $('gbar')}).then(F => { UI.loaded(); if(!F){ UI.toast('📡 The 3D beach did not load — check the internet, then tap ▶ again', 'err'); showScreen('menu'); return; }
    SCENE = F; go(F); });
}
/* the sign above the targets (← ❓): 🌱 🐣 = picture only · 🔦 = picture + word */
function signSet(){
  const M = G.M, sg = WS.SIGN[M.rule], el = $('so-sign'), words = !M.L.guided && M.L.k !== 'junior', wv = M.wave && M.wave.of > 1 ? ' · ' + (M.wave.i + 1) + '/' + M.wave.of : '';
  el.classList.toggle('hid', !!M.hidden); el.classList.remove('flip');
  if(M.hidden){ el.querySelector('.ic').textContent = '❓'; el.querySelector('.w').textContent = tr('Find the hidden rule!', 'หากฎที่ซ่อนอยู่!') + wv; el.classList.remove('pic'); return; }   /* 💀 look at the examples in the ❓ crates */
  el.querySelector('.ic').textContent = sg.icon; el.querySelector('.w').textContent = tr(sg.en, sg.th) + wv; el.classList.toggle('pic', !words);
}

/* ================= ⑥ BEATS — every act = 3–5 beats, one contact (pitch §6). 3D: the kid's ThreeChibi + Sortopus in SortopusScene (peer · nod · jump · juggle · stamp);
   2D (cover / Gameroom card): AvatarActs 🎭 BLOCK sortopus. The game scores on CONTACT = the drop landing (engine 'place'). ================= */

/* ================= the round ================= */
let SEED = 0;
function lookShut(){ $('so-look').classList.remove('on'); $('so-dim').classList.remove('on'); if(SCENE && SCENE.lookUid && SCENE.lookUid()) SCENE.look(null); }
function snd(code, old, o){ if(UISound.sfx) return UISound.sfx(code, Object.assign({or: old}, o)); if(old) UISound.play(old); return false; }   // 🔊 tu-2d: the old sound plays while a real one is not there yet
UISound.need && UISound.need(['body', 'win']);
// 🔊 snd-7: a carrot is soft, a pot rings, a book is paper. mat = the kind of the thing in your hand, how = 'pick' or 'put'
const SO_MAT = {block: 'wood', puzzle: 'wood', cup: 'wood', kitchen: 'metal', tool: 'metal', wear: 'metal', laundry: 'metal', fuel: 'metal', cargo: 'metal', car: 'plastic', toy: 'plastic', care: 'plastic', clean: 'plastic', trash: 'plastic', paper: 'paper', school: 'paper', drink: 'paper', shell: 'stone', science: 'stone'},
  SO_ID = {can: 'metal', bottle: 'glass', mug: 'glass', bowl: 'glass', peel: 'soft', snackbag: 'paper', ball: 'soft', swimring: 'soft', plantpod: 'soft'};
function thingSnd(how, it, v){ const t = it && it.traits, m = it && (SO_ID[it.id] || t && SO_MAT[t.kind]) || 'soft', o = {size: .3, v: v || 1, or: how === 'pick' ? 'tap' : 'pop'}, up = how === 'pick';
  if(m === 'wood') up ? UISound.did('pick', 'wood', o) : UISound.did('put', 'wood', o); else if(m === 'metal') up ? UISound.did('pick', 'metal', o) : UISound.did('put', 'metal', o);
  else if(m === 'plastic') up ? UISound.did('pick', 'plastic', o) : UISound.did('put', 'plastic', o); else if(m === 'paper') up ? UISound.did('pick', 'paper', o) : UISound.did('put', 'paper', o);
  else if(m === 'glass') up ? UISound.did('pick', 'glass', o) : UISound.did('put', 'glass', o); else if(m === 'stone') up ? UISound.did('pick', 'stone', o) : UISound.did('put', 'stone', o);
  else up ? UISound.did('pick', 'soft', o) : UISound.did('put', 'soft', o); }
// 🔊 tu-2d: every world tidies with its own material: a bubble in the sea, cloth in the laundry, a squeaky toy, a tin in the market, a hatch in space (its pack loads with the first item)
const PUT_PACK = {sea: () => UISound.need(['toon', 'stone', 'card']), toys: () => UISound.need(['toon', 'wood', 'card']), market: () => UISound.need(['metal', 'card', 'page', 'desk', 'stone']), home: () => UISound.need(['wood', 'metal', 'card', 'page', 'stone', 'beast', 'desk']), space: () => UISound.need(['space', 'metal', 'toy', 'stone'])};
const soPack = () => { const k = G && G.W ? G.W.k : ''; if(PUT_PACK[k] && UISound.need && !putSnd[k]){ putSnd[k] = 1; PUT_PACK[k](); } };
function putSnd(it){ const k = G && G.W ? G.W.k : ''; soPack();
  if(k === 'sea') snd('bubble.pop', 'pop', {v: .7}); else if(k === 'laundry') snd('cloth', 'pop', {v: .7}); else if(it && it.id === 'duck') snd('squeak', 'pop', {v: .4}); else if(k === 'space') snd('hatch', 'pop', {v: .4}); else thingSnd('put', it); }
function startGame(lvl, o){
  lookShut(); hideResult(); if(Cover) Cover.hide(); $('so-tw').classList.remove('on', 'warn'); $('so-sign').classList.remove('hidden'); $('so-tchip').classList.remove('hidden'); REO.my++;
  const D = o && o.daily, wk = D ? D.world : PICK.world, rule = D ? D.rule : PICK.mode, size = D ? D.size : PICK.size, vsPick = D ? 'solo' : PICK.vs;   /* 🍾 sort-b4c: the daily bottle picks the stop + rule + level */
  const L = levelFor(lvl, size), W = WS.get(wk); skinWorld(W.k);
  const catalog = IT && IT.list ? IT.list(W.k).concat(...(W.join || []).map(w => IT.list(w))) : null;   /* sort-b3: 🏠 borrows the 🛒 market's daily things (world.join) */
  const seed = D ? D.seed : Number(new URLSearchParams(location.search).get('seed')) || ((Date.now() >>> 0) ^ 0x5eed) + (SEED++);
  /* 🌊 sort-b3h: a round = waves (🔀 Mix · 🌋 flip · 💀 hidden) — one engine round per wave, totals carried over */
  const waves = ENG.plan ? ENG.plan({world: W, rule, lvl, size, seed}) : [{rule}], all = waves.reduce((a, w) => a + (w.n || 0), 0);
  const wave0 = waves[0], M = ENG.round({world: W, rule: wave0.rule, n: wave0.n, hidden: wave0.hidden, wave: waves.length > 1 || wave0.hidden ? {i: 0, of: waves.length, all} : null, lvl, size, seed, catalog});
  const vs = vsPick === 'hermy' && ENG.race && ENG.canRace(M) ? 'hermy' : vsPick === 'together' && PICK.p2 && ENG.duo ? 'together' : 'solo'; if(vs === 'hermy') ENG.race(M);   /* 🐚 sort-b4a */
  if(vs === 'together') ENG.duo(M, {mode: PICK.duo});   /* 👥 sort-b4b */
  G = {lvl, M, L, W, pz: {}, paused: false, idle: 0, done: false, ended: false, seen: seenFacts(), my: (G && G.my || 0) + 1, waves, wi: 0, all, done0: 0, seed, catalog, vs, hmDone0: 0, p2: vs === 'together' ? PICK.p2 : null, daily: D || null, size, found: 0, shelves: 0};
  $('so-race').classList.toggle('on', vs === 'hermy'); $('so-duo').classList.toggle('on', vs === 'together'); duoChip();
  REO.on = false; GameComic._reset(); GameComic._feed({type: 'start', world: W.k, rule: M.rule, drop: M.drop, lvl, vs, waves: waves.length, hidden: !!M.hidden, daily: !!D});   /* 💥📣 */
  $('so-hintb').classList.toggle('hidden', !(M.L.hints > 0)); hintBtn(); ['miss', 'lives', 'c:moves'].forEach(k => { try{ BAR.hide(k); }catch(e){} });
  showScreen('play'); BAR.fit();
  const tm = (W.time || [])[lvl] || {};
  BAR.level((D ? '🍾 ' : '') + L.emoji + ' ' + tr(L.name, L.th) + ' · ' + tr(tm.en || '', tm.th), L.hardcore ? 'hc' : ''); hud(); signSet();
  const my = G.my; SoVoice.meet(['sortopus', SoVoice.KEY[(W.friend.short || W.friend.en.split(' '))[0]]].concat(vs === 'hermy' && W.k !== 'sea' ? ['hermy'] : []));   /* 🗣️ so-vo1 */
  needScene(F => { if(!G || G.my !== my) return;
    F.fit(); F.play({M, world: W, lvl, lang: PICK.lang, duo: duoOpts(), on: (type, d, pi) => onScene(type, d, my, pi)}); F.sleep(false); duoChip();
    if(vs === 'together') setTimeout(() => { if(G && G.my === my) soBanner(SCENE.duo && SCENE.duo() && SCENE.duo().mouse ? tr('👥 Take turns — one thing each!', '👥 ผลัดกันนะ — คนละชิ้น!') : tr('👥 Left side ' + S.player + ' · right side ' + G.p2 + ' — sort together!', '👥 ซ้าย ' + S.player + ' · ขวา ' + G.p2 + ' — ช่วยกันแยกนะ!'), {icon: '🐙'}); }, 2600);
    G.mood = startMood(); calloutSetup();
    const GUIDE = {peg: ['👆 Hang each sock next to its twin!', '👆 แขวนถุงเท้าคู่กับตัวที่เหมือนกัน!'], lineup: ['👆 Small on the small step, big on the big step!', '👆 ของเล็กวางขั้นเล็ก ของใหญ่วางขั้นใหญ่!'],
      shelf: ['👆 Put each thing on the shelf with the same picture!', '👆 วางของบนชั้นที่มีรูปเหมือนกัน!'], cubby: ['👆 Put 3 of the same thing in one cubby!', '👆 วางของเหมือนกัน 3 ชิ้นในช่องเดียว!'], tidy: ['👆 Move each thing to the row with its label!', '👆 ย้ายของไปแถวที่มีป้ายเหมือนกัน!'], bin: ['👆 Drag each thing to the place with the same picture!', '👆 ลากของไปที่ที่มีรูปเหมือนกัน!']}[M.drop] || [];
    if(D) soBanner(tr('🍾 ' + friendName(W) + ': Help me today — ' + WS.SIGN[M.rule].en + '!', '🍾 ขวดจาก' + friendName(W) + ': ' + WS.SIGN[M.rule].th + '!'), {icon: WS.SIGN[M.rule].icon});
    else if(M.hidden && M.drop === 'tidy') soBanner(tr('💀 The row signs are hidden — look at the 2 things on each row!', '💀 ป้ายแถวถูกซ่อน — ดูของ 2 ชิ้นที่อยู่ในแต่ละแถว!'), {icon: '❓'});   /* sort-b3r */
    else if(M.hidden) soBanner(tr('💀 The sign is hidden — look in the ❓ crates and find the rule!', '💀 ป้ายถูกซ่อน — ดูของในลัง ❓ แล้วหากฎให้เจอ!'), {icon: '❓'});
    else if(M.L.rowCheck && (M.drop === 'tidy' || M.drop === 'lineup')) soBanner(M.drop === 'tidy' ? tr('⚡ Fill each row — it is checked when it holds its things!', '⚡ เติมแต่ละแถว — ตรวจเมื่อของครบแถว!') : tr('⚡ Fill all the steps — they are checked when full!', '⚡ วางให้ครบทุกขั้น — ตรวจเมื่อเต็ม!'), {icon: WS.SIGN[M.rule].icon});   /* sort-b3r */
    else if(M.movesMax) soBanner(tr('💀 Watch your moves! Only ' + M.movesMax + ' moves — 3 glass doors!', '💀 ย้ายได้แค่ ' + M.movesMax + ' ครั้ง — ประตูกระจก 3 บาน!'), {icon: '✋'});
    else soBanner(L.guided ? tr(GUIDE[0], GUIDE[1]) : tr(WS.SIGN[M.rule].en + '!', WS.SIGN[M.rule].th + '!'), {icon: WS.SIGN[M.rule].icon});
  });
}
/* 🔀 🌋 the next wave: the sign wiggles 3 · 2 · 1 (the game waits), 💀 tells which rule it was, then the stop is re-set for the new rule */
function nextWave(){
  const old = G.M, my = G.my, w = G.waves[G.wi + 1]; G.flipping = true; setPaused(true, 'flip');
  GameComic._feed({type: 'wave', rule: w.rule, hidden: !!w.hidden, i: G.wi + 1, of: G.waves.length}); if(old.hidden) GameComic._feed({type: 'found', rule: old.rule});   /* 💥📣 */
  if(old.hidden){ const sg = WS.SIGN[old.rule]; say(tr('You found it: ' + sg.icon + ' ' + sg.en + '!', 'เจอแล้ว: ' + sg.icon + ' ' + sg.th + '!'), 'good'); }
  const el = $('so-sign'), cd = el.querySelector('.cd'); el.classList.add('flip'); el.querySelector('.w').textContent = w.hidden ? tr('The hidden rule changes…', 'กฎที่ซ่อนกำลังเปลี่ยน…') : tr('The sign flips…', 'ป้ายกำลังพลิก…');
  if(!w.hidden){ el.querySelector('.ic').textContent = WS.SIGN[w.rule].icon; }
  let n = 3; cd.textContent = n; UISound.play('tap');
  const step = () => { if(!G || G.my !== my) return; n--; if(n > 0){ cd.textContent = n; UISound.play('tap'); setTimeout(step, 700); return; }
    G.done0 += old.sorted; G.wi++; if(old.hidden) G.found++; if(old.drop === 'cubby' || old.drop === 'tidy') G.shelves++;   /* 📊 sort-b4c feats */
    const M = ENG.round({world: G.W, rule: w.rule, n: w.n, hidden: w.hidden, wave: {i: w.i, of: w.of, all: G.all}, lvl: G.lvl, size: G.size, seed: G.seed + 101 * G.wi, catalog: G.catalog, carry: old});
    if(old.bot) ENG.race(M, {carry: old});   /* 🐚 his score rides on to the next sign */
    if(old.p2) ENG.duo(M, {carry: old});   /* 👥 both helpers' points ride on */
    G.M = M; G.ended = false; G.flipping = false; signSet(); hintBtn(); hud();
    SCENE.play({M, world: G.W, lvl: G.lvl, lang: PICK.lang, duo: duoOpts(), on: (type, d, pi) => onScene(type, d, my, pi)}); setPaused(false, 'flip'); UISound.did('put', 'wood', {size: .6, or: 'whoosh'});
    if(!w.hidden) soBanner(tr(WS.SIGN[w.rule].en + '!', WS.SIGN[w.rule].th + '!'), {icon: WS.SIGN[w.rule].icon}); };
  setTimeout(step, 700);
}
/* 💡 ⚡ one hint a round: Sortopus points at the next thing + its place for 4 s */
function hintBtn(){ const M = G && G.M, b = $('so-hintb'); if(!M) return; b.textContent = '💡 ' + (M.hints || 0); b.classList.toggle('used', !(M.hints > 0)); }
function useHint(){ if(!G || G.M.over || G.paused) return; const h = ENG.useHint(G.M); if(!h){ UISound.play('error'); return; } UISound.play('pop'); G.hintT = 4; drain(); hintBtn(); SCENE && SCENE.hint(h, 'point'); }
/* 👥 sort-b4b: what the 3D table needs for Together (helper 2's avatar · start with turns when there is no touch screen) */
function duoOpts(){ if(!G || G.vs !== 'together') return null; const D = SCENE && SCENE.duo && SCENE.duo(); let coarse = false; try { coarse = matchMedia('(any-pointer: coarse)').matches; } catch(e){}
  return {look2: myAvatar(G.p2), name2: G.p2, mouse: D ? D.mouse : !coarse, turn: D ? D.turn : 0}; }
function duoChip(){ const el = $('so-duo'); if(!el || !G || G.vs !== 'together' || !G.M.p2) return; const M = G.M, b = M.p2, race = b.mode === 'race', C = SCENE && SCENE.colours ? SCENE.colours() : ['#FF2E93', '#6A2CFF'], D = SCENE && SCENE.duo && SCENE.duo();
  el.classList.toggle('team', !race); const ps = [[el.querySelector('.p1'), S.player, race ? M.score : M.mine || 0, C[0]], [el.querySelector('.p2'), G.p2, race ? b.score : b.mine || 0, C[1]]];
  ps.forEach(([e, nm, v, c], pi) => { e.querySelector('i').textContent = (nm || '?').slice(0, 1).toUpperCase(); e.querySelector('i').style.background = c; e.style.color = c; e.querySelector('.nm').textContent = nm || ''; e.querySelector('b').textContent = v;
    e.classList.toggle('turn', !!(D && D.mouse && D.turn === pi && !M.over)); e.querySelector('.tt').textContent = tr('turn', 'ตา'); });
  el.querySelector('.mid').textContent = '🤝 ' + M.score; const tot = M.score + b.score; el.querySelector('.bar').style.background = C[1]; const f = el.querySelector('.f'); f.style.background = C[0]; f.style.height = Math.round((tot ? M.score / tot : 0.5) * 100) + '%'; }
function onScene(type, d, my, pi){
  if(!G || G.my !== my) return null; const M = G.M;
  if(type === 'tick'){
    if(G.paused || M.over){ if(M.over && !G.ended){ G.ended = true; if(M.cleared && G.wi < G.waves.length - 1) setTimeout(() => { if(G && G.M === M) nextWave(); }, 1100); else setTimeout(() => { if(G && G.M === M) finishGame(); }, 1300); } return; }
    ENG.tick(M, d); if(M.bot) ENG.botTick(M, d); G.idle += d; if(G.hintT > 0) G.hintT -= d; if(window.SO_AUTO) autoStep(d);
    drain(); hintTick(); hud(); moodTick(); return; }
  if(type === 'poke'){ G.idle = 0; return; }
  if(type === 'look'){ G.idle = 0; lookCard(d); return; }
  if(type === 'take'){ const ok = ENG.as ? ENG.as(M, pi ? 'p2' : null, () => ENG.take(M, d)) : ENG.take(M, d); drain(); duoChip(); return ok; }   /* 👥 helper 2's finger = their own hand */
  if(type === 'put'){ G.idle = 0; const r = ENG.as ? ENG.as(M, pi ? 'p2' : null, () => ENG.put(M, d.uid, d.to)) : ENG.put(M, d.uid, d.to); drain(); duoChip(); return r; }
  if(type === 'turn'){ duoChip(); UISound.play('tap'); return null; }
  return null;
}
/* 💥📣 sort-b4d: hooks for 💥 ComicKit + 📣 CheerSquad (we only feed — they draw). listen(fn) → fn(mode, e, M) for EVERY engine event (e.type, e.uid, e.i, e.t, e.by 'p2'|'hermy')
   + page events start · wave · found · end · reopen · souv · star · done. mode() = 'solo' | 'hermy' | 'together' | 'daily' | 'reopen' | null. hold(on) = quiet pause. */
window.GameComic = (function(){ const L = [], LOG = []; let held = false;
  const mode = () => REO.on ? 'reopen' : !G ? null : G.daily ? 'daily' : G.vs;
  return {listen(fn){ L.push(fn); return () => { const i = L.indexOf(fn); if(i >= 0) L.splice(i, 1); }; },
    _feed(e, st){ const m = mode(); LOG.push(Object.assign({mode: m}, e)); if(LOG.length > 600) LOG.shift(); L.slice().forEach(f => { try{ f(m, e, st === undefined ? (G && G.M) : st); }catch(x){} }); },
    _reset(){ LOG.length = 0; }, log(){ return LOG.slice(); }, mode,
    hold(on){ held = !!on; setPaused(held, 'comic'); }, held: () => held,
    area(){ return $('stage'); }, screen(kind, i){ return window.SOS && SOS.screenOf ? SOS.screenOf(kind, i) : null; }, item(uid){ return window.SOS && SOS.itemScreen ? SOS.itemScreen(uid) : null; },
    keep(){ return ['so-sign', 'so-race', 'so-duo', 'so-hintb', 'so-tw', 'so-look'].map(id => $(id)).filter(e => e && e.offsetParent && e.getBoundingClientRect().width).map(e => e.getBoundingClientRect()); },   /* never cover these */
    context(){ if(!G) return null; const M = G.M, W = G.W; return {world: W.k, friend: W.friend, rule: M.rule, drop: M.drop, lvl: G.lvl, level: M.L.k, hidden: !!M.hidden, wave: G.wi, waves: G.waves.length, vs: G.vs, p1: S.player, p2: G.p2, duo: M.p2 ? M.p2.mode : null, daily: G.daily ? G.daily.date : null}; }}; })();
/* engine events → sounds · 3D fx · callouts · ♻️ fact card */
function drain(){
  const M = G.M, ev = M.ev.splice(0); window.SO_EV = (window.SO_EV || []).concat(ev).slice(-400); ev.forEach(e => GameComic._feed(e, M));   /* 💥📣 sort-b4d */
  ev.forEach(e => { const it = M.items[e.uid] || {};
    if(e.type === 'take'){ soPack(); thingSnd('pick', it, .8); SCENE && SCENE.fx('take', e); }
    if(e.type === 'table'){ thingSnd('put', it, .8); SCENE && SCENE.fx('table', e); }
    if(e.type === 'place'){ putSnd(it); SCENE && SCENE.fx('place', e); if(G.mood && G.mood.lift && e.streak && e.streak % 5 === 0) G.mood.lift();
      if(M.rule === 'trash' && it.fact && !G.seen[it.id]){ G.seen[it.id] = 1; factCard(it); saveSeen(G.seen); }
      else if(Math.random() < 0.18) say(tr(['Home!', 'Yes!', 'Tidy!'][Math.floor(Math.random() * 3)], ['กลับบ้านแล้ว!', 'ใช่เลย!', 'เรียบร้อย!'][Math.floor(Math.random() * 3)]), 'small'); }
    if(e.type === 'check'){ UISound.play(e.out ? 'error' : 'tap'); const lu = M.drop === 'lineup', n = e.out; say(tr((lu ? 'Line-up check! ' : 'Let’s check this row! ') + (n ? n + (n === 1 ? ' goes' : ' go') + ' back to the Table 🪵' : 'Everything is right! 🌈'), (lu ? 'ตรวจขั้นบันได! ' : 'ตรวจแถว! ') + (n ? n + ' ชิ้นกลับไปที่โต๊ะ 🪵' : 'ถูกหมดเลย! 🌈')), 'big'); }   /* ⚡🌋 sort-b3r */
    if(e.type === 'float' && e.check){ SCENE && SCENE.fx('float', e); }
    if(e.type === 'float' && !e.check){ UISound.play('bump'); SCENE && SCENE.fx('float', e); const sg = $('so-sign'); sg.classList.remove('wig'); void sg.offsetWidth; sg.classList.add('wig'); say(tr('Oops — look at the picture!', 'อุ๊ย — ดูรูปอีกทีนะ!'), 'small'); }
    if(e.type === 'streak'){ SCENE && SCENE.fx('streak', e); say(tr(e.n + ' in a row! Watch me juggle! 🐙', 'ถูก ' + e.n + ' ครั้งติด! 🐙 โยนของเล่น!'), 'good'); }
    if(e.type === 'set'){ snd('star.steel', 'success', {v: .8}); SCENE && SCENE.fx('set', e); const f = G.W.friend.short || [G.W.friend.en, G.W.friend.th];
      say(M.drop === 'tidy' ? tr('A whole row is tidy! 🌈', 'จัดครบหนึ่งแถวแล้ว! 🌈') : M.drop === 'cubby' ? (e.streak >= 3 ? tr(e.streak + ' matches in a row! Watch me juggle! 🐙', 'จับคู่ติดกัน ' + e.streak + ' ครั้ง! 🐙 โยนของเล่น!') : tr('3 the same! ' + f[0] + ' packs them 🧺', 'ครบ 3 ชิ้น! ' + f[1] + 'เก็บใส่ตะกร้า 🧺')) : M.drop === 'peg' ? tr('A pair! ' + f[0] + ' folds it 🧦', 'ได้คู่แล้ว! ' + f[1] + 'พับเก็บ 🧦') : tr('Lined up! ' + f[0] + ' puts it on the shelf 📏', 'เรียงครบ! ' + f[1] + 'เอาขึ้นชั้น 📏'), 'good'); }
    if(e.type === 'up'){ UISound.did('swing', 'air', {size: .4, or: 'whoosh'}); SCENE && SCENE.fx('up', e); say(tr('The back row comes forward 🔦', 'แถวหลังเลื่อนขึ้นมาแล้ว 🔦'), 'small'); }
    if(e.type === 'open'){ UISound.did('put', 'glass', {size: .6}); UISound.did('good', {delay: .15, or: 'success'}); SCENE && SCENE.fx('open', e); say(tr('The glass door opens! 🚪', 'ประตูกระจกเปิดแล้ว! 🚪'), 'good'); }
    if(e.type === 'full'){ UISound.play('bump'); if(M.drop === 'cubby') SCENE && SCENE.fx('full', e); say(M.drop === 'tidy' ? tr('That cubby is full — try the next one in the row', 'ช่องนี้เต็มแล้ว — ลองช่องถัดไปในแถว') : M.drop === 'cubby' ? (M.targets[e.i] && M.targets[e.i].glass && M.sets < M.targets[e.i].glass ? tr('The glass door opens after ' + M.targets[e.i].glass + ' matches 🚪', 'ประตูกระจกจะเปิดเมื่อจับครบ ' + M.targets[e.i].glass + ' ชุด 🚪') : tr('That cubby is full — 3 spots only', 'ช่องนี้เต็มแล้ว — ใส่ได้ 3 ชิ้น')) : M.drop === 'lineup' ? tr('That step has one — wait on the 🪵 Table', 'ขั้นนี้มีแล้ว — วางบนโต๊ะก่อนนะ') : tr('Full — try another spot', 'เต็มแล้ว — ลองที่อื่น'), 'small'); }
    if(e.type === 'win'){ snd('win.steel', 'success'); SCENE && SCENE.fx('win', e); }
    /* 🐚 sort-b4a: Hermy's moves (his own sounds + a few words, never the kid's oops) */
    if(e.type === 'botTake'){ thingSnd('pick', it, .4); SCENE && SCENE.fx('botTake', e); }
    if(e.type === 'botPlace'){ thingSnd('put', it, .5); SCENE && SCENE.fx('botPlace', e); G.hmN = (G.hmN || 0) + 1; if(G.hmN === 1) say(tr('Hermy got one, quick! 🐚', 'เฮอร์มี่ได้ไปหนึ่งชิ้น! เร็วเข้า! 🐚'), 'small'); }
    if(e.type === 'botOops'){ UISound.play('bump'); SCENE && SCENE.fx('botOops', e); if(Math.random() < 0.6) say(tr('Hermy: Oops, I picked the wrong place! 🫣', 'เฮอร์มี่: อุ๊ย ผิดที่! 🫣'), 'small'); }
    if(e.type === 'botMiss'){ SCENE && SCENE.fx('botMiss', e); say(tr('Too quick for Hermy! 🏃', 'เร็วกว่าเฮอร์มี่อีก! 🏃'), 'small'); }
    if(e.type === 'slip' && e.max){ say(tr('Slip ' + e.n + ' of ' + e.max + '!', 'พลาด ' + e.n + ' จาก ' + e.max + ' ครั้ง!'), e.n >= e.max - 1 ? 'big' : 'small'); }   /* 💀 */
    if(e.type === 'warn' || e.type === 'twist' || e.type === 'dodge') twistShow(e);   /* 🌪️ sort-b3t */
    if(e.type === 'lose'){ UISound.did('lose', {or: 'error'}); say(e.why === 'moves' ? tr('Out of moves — the shop closes for now 💀', 'ย้ายครบแล้ว — ร้านปิดก่อนนะ 💀') : tr('3 slips — the shop closes for now 💀', 'พลาด 3 ครั้ง — ร้านปิดก่อนนะ 💀'), 'big'); }
  });
}
/* 🌪️ sort-b3t: the stop's trouble (Worlds twist rows, words from the stop's story): ⚠️ warn chip pulses → what happened (2.4 s) · beat it = 🎉 */
function twistSnd(e, key){   /* 🔊 snd-7: the trouble you see */
  if(e.kind === 'dark') UISound.did('down', {or: 'bump'}); else if(key === 'wave' || key === 'surge' || key === 'rain') UISound.did('splash', 'water', {size: e.big ? .9 : .5, or: 'whoosh'});
  else if(key === 'puppy') UISound.sfx('dog', {v: .6, or: 'whoosh'}); else if(key === 'customer' || key === 'rushhour' || key === 'visitors') UISound.sfx('type.bell', {v: .7, or: 'whoosh'}); else UISound.did('throw', 'air', {size: .8, or: 'whoosh'}); }
function twistShow(e){ const T0 = G.W.twist || {}, tw = ((G.M.drop === 'cubby' || G.M.drop === 'tidy') && T0.shelf ? T0.shelf : T0)[e.big ? 'big' : 'small'] || {},   /* 🗄️ sort-b4f: shelf words */ el = $('so-tw'); if(!el) return;
  const words = e.type === 'warn' ? tw.warn : e.type === 'dodge' ? ['All home before it hit! 🎉', 'เก็บครบก่อนเลย! 🎉'] : (e.uids && !e.uids.length ? ['Phew — nothing to take!', 'เฮ้อ — ไม่มีอะไรหลุด!'] : tw.en);
  el.querySelector('.ic').textContent = tw.icon || '🌪️'; el.querySelector('.w').textContent = words ? tr(words[0], words[1]) : '';
  el.classList.toggle('big', !!e.big); el.classList.toggle('warn', e.type === 'warn'); el.classList.add('on'); clearTimeout(G.twT);
  if(words) SoVoice.talk(tr(words[0], words[1]), e.type === 'warn' ? 1 : 0);   /* 🗣️ so-vo1 */
  if(e.type === 'warn'){ UISound.play(e.big ? 'error' : 'tap'); SCENE && SCENE.fx('warn', e); return; }
  if(e.type === 'twist'){ twistSnd(e, tw.key); SCENE && SCENE.fx('twist', e); if(e.big) say(tr(tw.en[0], tw.en[1]), 'big'); }
  if(e.type === 'dodge'){ UISound.play('success'); say(tr(words[0], words[1]), 'good'); }
  G.twT = setTimeout(() => el.classList.remove('on', 'warn'), e.kind === 'dark' || e.kind === 'rush' ? Math.max(2400, (e.sec || 0) * 1000) : 2400); }
/* 💡 help by level (pitch §4): 🌱 the item glows + 👆 + its target glows · 🐣 the target glows after 3 s · 🔦 Sortopus points after 5 s · 🪵 suggest the Table after 5 s (🌱 🐣) */
function hintTick(){
  const M = G.M, L = M.L; let h = PICK.hints ? ENG.hint(M) : null; if(!SCENE) return;
  if(G.hintT > 0 && !M.hand) return;   /* ⚡ the 💡 button's hint stays up for 4 s */
  let kind = null;
  if(h && L.help === 'glow') kind = 'glow'; else if(h && L.help === 'late' && G.idle > 3) kind = 'target'; else if(h && L.help === 'point' && G.idle > 5) kind = 'point';
  if(M.hand && h) h = Object.assign({}, h, {uid: M.hand, i: ENG.rightOf(M, M.hand)});
  SCENE.hint(kind ? h : null, kind);
  $('so-tchip').classList.toggle('on', !!(PICK.hints && (L.k === 'basic' || L.k === 'junior') && G.idle > 5 && M.table.some(u => u == null) && !M.hand));
}
/* 🔍 the look-closer card: name (TH + EN) · its traits as stickers · one short fact (🧊 card(id).fact) */
const LOOK_TAGS = [['colour', 'COL_NAME'], ['shape', 'SHAPE_NAME'], ['pattern', 'PATTERN_NAME'], ['season', 'SEASON_NAME'], ['trash', null], ['wash', 'WASH_NAME'], ['size', 'SIZE_NAME'], ['room', 'ROOM_NAME'], ['weight', 'WEIGHT_NAME']];   /* + 🏠 🚀 sort-b3 */
function lookCard(d){ const el = $('so-look'), dm = $('so-dim'); if(!d.on){ el.classList.remove('on'); dm.classList.remove('on'); setPaused(false, 'look'); return; }
  if(d.r) dm.style.background = 'radial-gradient(circle at ' + Math.round(d.x) + 'px ' + Math.round(d.y) + 'px, rgba(16,20,42,0) 0, rgba(16,20,42,0) ' + Math.round(d.r) + 'px, rgba(16,20,42,.55) ' + Math.round(d.r * 1.6) + 'px)'; dm.classList.add('on'); if(d.refit) return;
  const it = G.M.items[d.uid]; if(!it) return; const c = (IT && IT.card && IT.card(it.id)) || {}, nm = c.name || {en: it.en, th: it.th}, t = Object.assign({}, it.traits);
  if(G.W.k === 'laundry' && ENG.washOf && (t.kind && ['top', 'coat', 'pants', 'shorts', 'dress', 'skirt', 'towel', 'scarf'].includes(t.kind))) t.wash = t.wash || ENG.washOf(t);
  el.querySelector('.nm').textContent = tr(nm.en, nm.th); el.querySelector('.nm2').textContent = PICK.lang === 'th' ? (nm.en || '') : (nm.th || '');
  const tags = el.querySelector('.tags'); tags.innerHTML = '';
  const keys = ['colour', 'shape'].concat(G.W.rules || []);   /* only what this stop sorts by (+ colour · shape) */
  LOOK_TAGS.forEach(([k, map]) => { const v = t[k]; if(v == null || k === 'size' || !keys.includes(k) || !IT || !IT.sticker) return; let cv = null; try { const sc = IT.sticker(k, v, {px: 96}); if(sc && sc.width){ cv = document.createElement('canvas'); cv.width = sc.width; cv.height = sc.height; cv.getContext('2d').drawImage(sc, 0, 0); } } catch(e){} if(!cv) return;
    const w = k === 'trash' ? (WS.BINS[v] ? [WS.BINS[v].en, WS.BINS[v].th] : [v]) : ((WS[map] || {})[v] || [v]); const b = document.createElement('div'); b.className = 'tag'; b.appendChild(cv);
    b.insertAdjacentHTML('beforeend', '<span>' + UI.esc(tr(w[0], w[1])) + '</span>'); tags.appendChild(b); });
  const f = c.fact || it.fact; el.querySelector('.fx').textContent = f ? '💡 ' + tr(f.en, f.th) : '';
  $('so-look-go').textContent = '✋ ' + tr('Sort it', 'เอาไปเก็บ'); el.classList.add('on'); setPaused(true, 'look'); }
function factCard(it){ SoVoice.talk(tr(it.fact.en, it.fact.th), 1); const el = $('so-fact'); el.querySelector('.tx').textContent = tr(it.fact.en, it.fact.th); el.classList.add('on'); clearTimeout(G.factT); G.factT = setTimeout(() => el.classList.remove('on'), 4200); }
const SEEN_KEY = () => 'sp_sortopus_facts:' + S.player;
function seenFacts(){ try{ return JSON.parse(localStorage.getItem(SEEN_KEY()) || '{}'); }catch(e){ return {}; } }
function saveSeen(o){ try{ localStorage.setItem(SEEN_KEY(), JSON.stringify(o)); }catch(e){} }
/* 🧪 tests: the careful auto-player moves through the SAME take / put path as a finger */
function autoStep(dt){ G.autoT = (G.autoT || 0) - dt; if(G.autoT > 0) return; G.autoT = 0.35; const M = G.M;
  const who = G.vs === 'together' && M.p2 ? ((G.autoP = !G.autoP) ? 'p2' : null) : null;   /* 👥 the two helpers take turns */
  (ENG.as || ((m, w, f) => f()))(M, who, () => { if(M.hand){ ENG.put(M, M.hand, {kind: 'back'}); return; } const h = ENG.hint(M); if(!h) return; if(ENG.take(M, h.uid)) ENG.put(M, h.uid, h.i < 0 ? {kind: M.items[h.uid].from.kind === 'table' ? 'back' : 'table'} : {kind: 'target', i: h.i}); }); drain(); duoChip(); }
function hud(){
  const M = G.M, cb = M.drop === 'cubby'; BAR.count('sorted', cb ? '🧺' : '📦', (G.done0 || 0) + M.sorted + '/' + (G.all || M.total), cb ? tr('Things packed', 'ของที่เก็บแล้ว') : tr('Things home', 'ของที่กลับบ้าน'));
  if(!M.L.guided){ BAR.score(M.score); }
  if(M.L.par) BAR.time(Math.floor(M.t));
  $('so-sign').classList.toggle('dark', M.darkT > 0);   /* 🌪️ 💡 🌙 the sign goes dark with the places */
  if(M.bot){ const rc = $('so-race'), me = M.score, hm = M.bot.score, f = me + hm ? me / (me + hm) : 0.5; rc.querySelector('.me b').textContent = me; rc.querySelector('.hm b').textContent = hm; rc.querySelector('.f').style.height = Math.round(f * 100) + '%';
    rc.classList.toggle('lead-me', me > hm); rc.classList.toggle('lead-hm', hm > me); }   /* 🐚 the tug bar: your colour grows down from the top */
  if(M.p2) duoChip();
  if(M.movesMax){ const left = M.movesMax - M.moves; BAR.count('moves', '✋', left, tr('Moves left', 'ย้ายได้อีก'), left <= 5); }   /* 💀 🧺 sort-b3r: a move limit (no slips on Match 3) */
  else if(M.L.slipsMax) BAR.lives(M.L.slipsMax - M.slips, M.L.slipsMax - M.slips <= 1);   /* 💀 3 slips */
  else if(M.L.slip) BAR.miss(M.slips);
}
function soBanner(text, o){ SoVoice.talk(text, 1); if(!(window.UI && UI.banner)) return null; const r = UI.banner(text, o), sg = $('so-sign'), lane = document.getElementById('ui-lane');   /* 📱 sort-b4e: never over the sign */
  try{ if(lane && sg && sg.offsetParent && !sg.classList.contains('hidden')){ const a = sg.getBoundingClientRect(), b = lane.getBoundingClientRect(); if(b.bottom > a.top && b.top < a.bottom) lane.style.top = Math.round(a.bottom + 6) + 'px'; } }catch(e){}
  return r; }
function sayNow(text){ SoVoice.talk(text, 2); say(text, 'good'); }   /* 🗣️ so-vo1: 🎉 one friend after the other */
function say(text, rank){ SoVoice.talk(text, rank === 'big' ? 1 : 0); try{ if(UI.callout) UI.callout(text, {who: 'me', rank: rank || 'small'}); }catch(e){} }
function startMood(){ try{ if(!(window.UISound && UISound.mood)) return null; const known = UISound.MOODS && Object.prototype.hasOwnProperty.call(UISound.MOODS, GAME_ID);
  return UISound.mood(known ? GAME_ID : {fam: MOOD_FAMILY, id: GAME_ID}); }catch(e){ return null; } }
function moodTick(){ const M = G.M; if(G.mood && G.mood.tension) G.mood.tension(M.sorted / M.total); }
function stopMood(){ if(G && G.mood && G.mood.stop){ try{ G.mood.stop(); }catch(e){} G.mood = null; } }
function calloutSetup(){ try{ if(!(UI.callout && UI.callout.setup)) return; const box = () => $('stage').getBoundingClientRect();
  UI.callout.setup({keep: () => [], inside: () => false, at: () => { const r = box(); return {x: r.left + r.width * 0.5, y: r.top + r.height * 0.32}; }, side: () => 0, crowd: () => null, me: S.player}); }catch(e){} }

/* ================= ⑦ END + SAVE — the shared 🏁 card (the stop sparkles + the friend thanks you + ink-stamp ⭐ ← 📅), saveLevelResult (+ pending queue) ================= */
function leavePlay(){
  if(!G || G.M.over){ backToMenu(); return; }
  setPaused(true, 'leave');
  UI.confirm({icon: '◀', title: tr('Leave the shop?', 'ออกจากร้าน?'), body: tr('The things you sorted are saved.', 'ของที่แยกแล้วจะถูกบันทึกไว้'), okText: tr('Leave', 'ออก'), cancelText: tr('Keep sorting', 'แยกต่อ')}).then(ok => { if(!G) return; setPaused(false, 'leave'); if(ok){ finishGame(true); backToMenu(); } });
}
function backToMenu(){ $('so-sign').classList.remove('hidden'); $('so-tchip').classList.remove('hidden'); REO.my++; REO.on = false; lookShut(); stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} if(SCENE) SCENE.stop(); G = null; hideResult(); renderSetup(); showScreen('menu'); }
function pauseGame(){ setPaused(true, 'lock'); }
function finishGame(quiet){
  if(!G || G.done) return; G.done = true; const thisGame = G, M = G.M, L = G.L, W = G.W, secs = Math.max(1, Math.round(M.t)), cleared = M.cleared && G.wi >= G.waves.length - 1;
  const stars = cleared ? ENG.stars(M) : 0, firstClear = cleared && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl, sortedAll = (G.done0 || 0) + M.sorted, totalAll = G.all || M.total;
  const D = G.daily, wasAll = allShine(), opened = cleared && !quiet && !D ? stopStars(W.k, stars) : null, nowAll = !wasAll && allShine();   /* 🧭 ⭐⭐⭐ opens the next stop (🍾 a daily bottle doesn't walk the journey) · 🎉 the last ⭐⭐⭐ = the Grand Reopening */
  const dFirst = D && !quiet ? dailyStamp(S.player, D.date, {stars, score: M.score, sorted: sortedAll, cleared}) : false;   /* 🍾 the first try is the one that counts */
  const found = (G.found || 0) + (cleared && M.hidden ? 1 : 0), shelves = (G.shelves || 0) + (cleared && (M.drop === 'cubby' || M.drop === 'tidy') ? 1 : 0);
  stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){}
  const rr = M.bot && ENG.raceResult ? ENG.raceResult(M) : null; if(rr && SCENE) SCENE.fx('raceEnd', {win: rr.win});   /* 🐚 he claps (you won) · spins his shell (he won) */
  const dr = M.p2 && ENG.duoResult ? ENG.duoResult(M) : null;   /* 👥 sort-b4b: both helpers' results are saved (feats 'together' counted from b4c's FEAT_DEFS) */
  const stats = {sorted: dr ? dr.n1 : sortedAll, bestStreak: M.best, trashSaved: M.trash, tableUses: M.tableUses, worldsClean: cleared ? 1 : 0, games: 1, hermyWins: rr && rr.win === 'me' && cleared && G.lvl >= 2 ? 1 : 0, together: dr ? 1 : 0, rulesFound: found, shelvesDone: shelves, dailies: dFirst && cleared ? 1 : 0};
  const lockOk = !D || G.lvl <= (progressOf(S.player).unlocked || 0);   /* 🍾 a daily above your level doesn't unlock levels */
  if(sortedAll > 0) saveWin(G.lvl, {timeSec: secs, stars, score: M.score, theme: L.theme, cleared: cleared && lockOk, stats});
  if(dr && sortedAll > 0 && G.p2){ const b = M.p2, race = dr.mode === 'race';
    saveWin(G.lvl, {timeSec: secs, stars, score: race ? b.score : M.score, theme: L.theme, cleared, stats: {sorted: dr.n2, bestStreak: race ? b.best : M.best, trashSaved: race ? b.trash : M.trash, tableUses: race ? b.tableUses : M.tableUses, worldsClean: cleared ? 1 : 0, games: 1, hermyWins: 0, together: 1, rulesFound: found, shelvesDone: shelves, dailies: 0}}, 0, G.p2);
    if(cleared && !quiet) stopStars(W.k, stars, G.p2); }
  GameComic._feed({type: 'end', cleared, stars, quiet: !!quiet, found: cleared && M.hidden ? M.rule : null, race: rr, duo: dr, opened, reopenReady: nowAll, daily: D ? {date: D.date, first: dFirst} : null, sorted: sortedAll, best: M.best, slips: M.slips, trash: M.trash});   /* 💥📣 */
  if(quiet) return;
  const hasNext = cleared && !D && G.lvl < LEVELS.length - 1 && !soonOf(G.lvl + 1), rows = [['📦', sortedAll + ' ' + tr('things home', 'ชิ้นกลับบ้าน')], ['🔥', tr('best streak ', 'ถูกติดกัน ') + M.best]];
  if(M.L.slip) rows.push(['💥', M.slips + ' ' + tr('slips', 'ครั้งที่พลาด') + (M.L.slipsMax ? ' / ' + M.L.slipsMax : '')]);
  else if(M.L.k !== 'basic' && M.drop !== 'cubby') rows.push(['🫧', M.floats + ' ' + tr('float-backs', 'ครั้งที่ลอยกลับ')]);
  if(G.waves.length > 1) rows.push(['🔀', tr(G.waves.length + ' signs: ', 'ป้าย ' + G.waves.length + ' แบบ: ') + G.waves.map(w => WS.SIGN[w.rule].icon).join(' ')]);
  if(dr){ const a = S.player, b2 = G.p2; rows.unshift(dr.mode === 'race' ? ['⚔️', tr('Race: ' + a + ' ' + dr.p1 + ' · ' + b2 + ' ' + dr.p2 + (dr.win === 'tie' ? ' — a tie! 🤝' : ' — ' + (dr.win === 'p1' ? a : b2) + ' wins! 🏆'), 'แข่ง: ' + a + ' ' + dr.p1 + ' · ' + b2 + ' ' + dr.p2 + (dr.win === 'tie' ? ' — เสมอ! 🤝' : ' — ' + (dr.win === 'p1' ? a : b2) + ' ชนะ! 🏆'))]
    : ['🤝', tr('Team: ' + a + ' ' + dr.n1 + ' + ' + b2 + ' ' + dr.n2 + ' things home', 'ทีม: ' + a + ' ' + dr.n1 + ' + ' + b2 + ' ' + dr.n2 + ' ชิ้นกลับบ้าน')]); }
  if(rr) rows.unshift(['🐚', tr('Race: you ' + rr.me + ' · Hermy ' + rr.hermy + (rr.win === 'me' ? ' — you win! 🏆' : rr.win === 'tie' ? ' — a tie! 🤝' : ' — Hermy wins!'), 'แข่ง: คุณ ' + rr.me + ' · เฮอร์มี่ ' + rr.hermy + (rr.win === 'me' ? ' — คุณชนะ! 🏆' : rr.win === 'tie' ? ' — เสมอ! 🤝' : ' — เฮอร์มี่ชนะ!'))]);
  if(D) rows.unshift(['🍾', dFirst ? tr('Today\'s bottle: first try ' + (stars ? '⭐'.repeat(stars) : '🫧') + ' — stamped on your bottle shelf', 'ขวดวันนี้: ครั้งแรก ' + (stars ? '⭐'.repeat(stars) : '🫧') + ' — ประทับบนชั้นขวดแล้ว') : tr('Practice round — your first try stays ' + (((dailyOf()[D.date] || {}).stars) ? '⭐'.repeat(dailyOf()[D.date].stars) : '🫧'), 'รอบฝึก — ครั้งแรกยังนับ ' + (((dailyOf()[D.date] || {}).stars) ? '⭐'.repeat(dailyOf()[D.date].stars) : '🫧'))]);
  if(nowAll) rows.unshift(['🎉', tr('All 6 stops shine ⭐⭐⭐ — the Grand Reopening is ready!', 'ครบ 6 จุด ⭐⭐⭐ — พร้อมเปิดร้านใหม่แล้ว!')]);
  if(opened) rows.unshift(['⛵', tr('New stop open: ' + WS[opened].icon + ' ' + WS[opened].en + '!', 'จุดใหม่เปิดแล้ว: ' + WS[opened].icon + ' ' + WS[opened].th + '!')]);
  if(M.drop === 'cubby') rows.push(['✋', M.moves + (M.movesMax ? ' / ' + M.movesMax : '') + ' ' + tr('shelf moves', 'ครั้งที่ย้ายของ') + (M.L.k !== 'basic' ? ' · ⭐⭐⭐ ≤ ' + M.par : '')]);
  if(M.tableUses) rows.push(['🪵', M.tableUses + ' ' + tr('on the Table', 'วางบนโต๊ะ')]);
  if(M.sets) rows.push([M.drop === 'peg' ? '🧦' : M.drop === 'cubby' ? '🧺' : M.drop === 'tidy' ? '🌈' : '📏', M.sets + ' ' + tr(M.drop === 'peg' ? 'pairs folded' : M.drop === 'cubby' ? 'matches packed' : M.drop === 'tidy' ? 'rows tidy' : 'line-ups done', M.drop === 'peg' ? 'คู่ที่พับแล้ว' : M.drop === 'cubby' ? 'ชุดที่เก็บแล้ว' : M.drop === 'tidy' ? 'แถวที่จัดแล้ว' : 'ชุดที่เรียงครบ')]);
  if(M.rule === 'trash') rows.push(['♻️', tr('you kept ' + M.trash + ' things out of the sea', 'เก็บขยะออกจากทะเล ' + M.trash + ' ชิ้น')]);
  rows.push(['⏱', secs + ' s']);
  setTimeout(() => {
    if(G !== thisGame) return;
    const sub = cleared && dr ? (dr.mode === 'race' ? (dr.win === 'tie' ? tr('It is a tie — a high-five for both of you! 🐙', 'เสมอกัน — ซอร์โทปัสไฮไฟว์ให้ทั้งคู่! 🐙') : tr((dr.win === 'p1' ? S.player : G.p2) + ' sorted more this time! 🏆', 'รอบนี้' + (dr.win === 'p1' ? S.player : G.p2) + 'เก็บได้มากกว่า! 🏆')) : tr('Four arms for you, four for you — great teamwork! 🐙', 'แขนสี่ข้างให้เธอ สี่ข้างให้เธอ — ช่วยกันเก่งมาก! 🐙')) : cleared && rr ? (rr.win === 'me' ? tr('Hermy: You beat me! I clap my claws for you 👏🐚', 'คุณชนะเฮอร์มี่! เขาปรบก้ามให้ 👏🐚') : rr.win === 'tie' ? tr('Hermy: It is a tie! Shall we race again tomorrow? 🤝', 'เสมอกัน! เฮอร์มี่ถาม: พรุ่งนี้อีกไหม? 🤝') : tr('Hermy: I win this time! Do you want a rematch? 🐚', 'รอบนี้เฮอร์มี่ชนะ — แข่งใหม่ไหม? 🐚')) : cleared ? (W.thanks ? tr(W.thanks[0], W.thanks[1]) : tr(W.friend.en + ' says thank you! 🐚', W.friend.th + ' ขอบคุณนะ! 🐚')) : (M.L.slipsMax && M.slips >= M.L.slipsMax ? tr('3 slips — try again! ', 'พลาด 3 ครั้ง — ลองใหม่นะ! ') : '') + tr('You sorted ' + sortedAll + ' of ' + totalAll, 'แยกได้ ' + sortedAll + ' จาก ' + totalAll);
    if(cleared) SoVoice.talk(sub, 2);   /* 🗣️ so-vo1: the friend says thank you */
    GF.result({wrap: $('result'), card: $('result-card'), comic: true, win: cleared, icon: cleared ? '🐙' : GAME_ICON,
      title: cleared && G.daily ? tr('🍾 Today\'s bottle is done!', '🍾 ขวดของวันนี้เสร็จแล้ว!') : cleared ? tr((W.done || ['The shop is tidy!'])[0], (W.done || [0, 'ร้านเรียบร้อยแล้ว!'])[1]) : tr('Back soon!', 'กลับมาใหม่นะ!'),
      sub, stars: cleared ? stars : null,
      steps: GAME_STEPS, misses: M.floats, first: firstClear, score: M.score, stats: rows,
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()},
      levels: () => backToMenu(), again: () => startGame(G.lvl, G.daily ? {daily: G.daily} : null),
      next: nowAll ? () => startReopen() : hasNext ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null,
      nextText: nowAll ? tr('🎉 Grand Reopening ▶', '🎉 เปิดร้านใหม่ ▶') : tr('Later in the day ▶', 'ช่วงต่อไปของวัน ▶')});
  }, 200);
}
const PENDING_KEY = 'sp_' + GAME_ID + '_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function saveWin(lvlIdx, extra, tries, who){
  tries = tries || 0; const name = who || S.player, mine = name === S.player;   /* 👥 who = player 2 (their own note line) */
  const p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: [], best: []}); if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best; S.progress[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending();
      const put = () => { const n2 = $('save-note'); if(!n2) return; if(mine){ n2.innerHTML = saveText(res) + (n2.dataset.p2 || ''); return; } n2.dataset.p2 = '<br>🧑 ' + UI.esc(name) + ': ' + saveText(res); n2.innerHTML += n2.dataset.p2; }; if(!$('save-note')) setTimeout(put, mine ? 1500 : 1700); else put();
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(lvlIdx, extra, tries + 1, who), 1200); return; }
      writePending(readPending().concat([{name, lvl: lvlIdx, extra}]));
      const put = () => { const n2 = $('save-note'); if(n2) n2.innerHTML = '⚠️ Could not save yet — it will be sent again next time.'; }; if(!$('save-note')) setTimeout(put, 1500); else put();
    }).saveLevelResult(GAME_ID, name, lvlIdx, extra);
}
function saveText(res){
  let h = res.newBadge ? '🏅 New badge: ' + UI.esc(res.newBadge) : res.newHighScore && !res.firstTime ? '🎉 New high score!' : res.best && res.best.score ? 'Your best: 🏆 ' + Number(res.best.score).toLocaleString() : '✅ Score saved';
  const fe = res.feats; if(fe){ (fe.newTitles || []).forEach(t => { h += '<br>🏷️ New title: ' + t.icon + ' ' + UI.esc(t.name); }); (fe.newBadges || []).forEach(b => { h += '<br>' + b.medal + ' ' + b.icon + ' ' + UI.esc(b.name) + ' · ' + b.tierName; }); }
  return h;
}
function hideResult(){ SoVoice.hush(); $('result').classList.add('hidden'); }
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
