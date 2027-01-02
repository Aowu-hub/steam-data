
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
const MODE_LINK = SP_TV[3];   // ✨ modes-3: ?mode=<id> (Code.gs MODES_) — opened once, after the player pick
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});   // loader + menus in the player's look before the server answers
const SESSION_START = Number(SP_TV[4]) || null;
const DURATION_MIN = Number(SP_TV[5]) || null;
const GAME_ID = 'double-up';
// 🎛️ p1b: the shared top bar (UiKit UI.gameBar) — ◀ where you came from · 🎚️ Levels · 🏠 | 🔢 Double Up · level | scoreboard | game buttons ❓ ⚙️
/* ⌨️ ui-key2: one list for keys and mouse buttons, each player can change it ("My keys" in ⚙️ and on the setup page) */
const KEYS = UI.keys.make({game: GAME_ID, player: CURRENT_PLAYER, cls: 'kk-oven', onChange: () => paintKeys(), list: [
  {id: 'left', name: 'Slide left', group: 'Slide the tray', keys: ['ArrowLeft', 'KeyA'], hold: 1}, {id: 'right', name: 'Slide right', group: 'Slide the tray', keys: ['ArrowRight', 'KeyD'], hold: 1},
  {id: 'up', name: 'Slide up', group: 'Slide the tray', keys: ['ArrowUp', 'KeyW'], hold: 1}, {id: 'down', name: 'Slide down', group: 'Slide the tray', keys: ['ArrowDown', 'KeyS'], hold: 1},
  {id: 'undo', name: 'Undo', group: 'More', keys: ['KeyU']}, {id: 'drag', name: 'Drag to slide', group: 'More', keys: ['Mouse0'], fixed: 1}]});
function paintKeys(){ const b = document.getElementById('undo-btn'), t = 'Undo (' + KEYS.label('undo') + ')'; if(b){ b.title = t; b.setAttribute('aria-label', t); } document.getElementById('keys-chip').classList.toggle('hidden', !UI.keys.has()); }
const BAR = UI.gameBar(document.getElementById('gbar'), {game: GAME_ID, icon: '🔢', name: 'Double Up', levelId: 'hud-level',
  keys: KEYS, levels: () => leavePlay(), playing: () => !!(G && !G.over), onLeave: () => { try{ clearInterval(timerId); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} },
  pause: {pause: () => { if(typeof pauseGame === 'function') pauseGame(); }, resume: () => { if(typeof resume === 'function') resume(); }},
  onFit: () => { if(G && typeof layout === 'function') layout(); },
  extras: [{id: 'undo-btn', icon: '↶', label: 'Undo (U)', onClick: () => undo(), keep: true},
    {id: 'voice-btn', icon: '🔈', label: 'Voice', onClick: () => toggleVoice()}]});
function paintVoice(){ BAR.extra('voice-btn', {icon: voiceOn ? '🔊' : '🔈', label: voiceOn ? 'Voice: on' : 'Voice: off'}); }
var NAV_INNER = {menu: ['◀ Double Up', () => openCover()]};   // 🧱 b3w2: the setup's top button goes back to the 🎬 cover
UI.navBar(document.getElementById('back-btn'), {onclick: false});
const $ = id => document.getElementById(id);
const pick = a => a[rnd(a.length)];
const randInt = (a, b) => a + rnd(b - a + 1);
function fmt(ms){ const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
let voiceOn = true;
function say(text){ try{ if(!voiceOn || !UISound.get().enabled || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 1; u.pitch = 1.2; u.volume = Math.max(0.2, UISound.get().volume); speechSynthesis.speak(u); }catch(e){} }
function shuffle(a){ for(let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ================= LEVELS · THEMES ================= */
// n × n board, goal tile, undo = how many (Infinity = as many as you like), rocks = tiles that never move.
// The 🏔️ Challenge is a bonus board, not a 7th level: its best is saved on the server as feats double-up.chTile / chScore (max),
// with a copy on this device (old device-only bests are sent to the server once).
const LEVELS = [
  {name: 'Basic', emoji: '🌱', n: 4, goal: 128, undo: Infinity, rocks: 0, blurb: 'Make 128 — undo as much as you like'},
  {name: 'Junior', emoji: '🐣', n: 4, goal: 512, undo: Infinity, rocks: 0, blurb: 'Make 512'},
  {name: 'Intermediate', emoji: '🔦', n: 4, goal: 1024, undo: 3, rocks: 0, blurb: 'Make 1024 — 3 undos'},
  {name: 'Hard', emoji: '⚡', n: 4, goal: 2048, undo: 1, rocks: 0, blurb: 'Make 2048 — 1 undo'},
  {name: 'Extreme', emoji: '🌋', n: 4, goal: 2048, undo: 0, rocks: 1, blurb: 'Make 2048 around a 🪨 rock — no undo'},
  {name: 'Hardcore', emoji: '💀', n: 4, goal: 4096, undo: 0, rocks: 0, hardcore: true, blurb: 'Make 4096 — no undo, ×3 points'}
];
const CHALLENGE = {name: 'Challenge', emoji: '🏔️', n: 3, goal: 1024, undo: 0, rocks: 0, challenge: true, blurb: 'Tiny 3 × 3 board — reach 1024 (2048 can\'t fit on 3 × 3!)'};
// Each theme: what each tile is (2, 4, 8 … 8192) + its name (said out loud) + tile colours.
const THEMES = {
  numbers: {name: 'Numbers', icon: '🔢', pics: null, names: null, bg: ['#FFF4E6', '#FFD9B0'], board: '#BBA38D',
    col: ['#EEE4DA', '#EDE0C8', '#F2B179', '#F59563', '#F67C5F', '#F65E3B', '#EDCF72', '#EDCC61', '#EDC850', '#EDC53F', '#EDC22E', '#7A5CFA', '#3D3A8C'], ink: ['#776E65', '#776E65']},
  animals: {name: 'Animal grow-up', icon: '🐣', pics: ['🥚', '🐣', '🐥', '🐔', '🐰', '🐱', '🐶', '🐷', '🐮', '🦁', '🐘', '🐳', '🦄'],
    names: ['egg', 'hatching chick', 'chick', 'hen', 'bunny', 'kitten', 'puppy', 'piggy', 'cow', 'lion', 'elephant', 'whale', 'unicorn'], bg: ['#E8FBE0', '#9FDB86'], board: '#6BAE5A',
    col: ['#FFF8E1', '#FFF1C1', '#FFE38A', '#FFD166', '#FFB4A2', '#F7A072', '#E5989B', '#F28482', '#B5838D', '#E9C46A', '#90BE6D', '#43AA8B', '#9B5DE5']},
  dino: {name: 'Dino', icon: '🦖', pics: ['🥚', '🦴', '🦎', '🐊', '🐢', '🐍', '🦕', '🦖', '🐉', '🌋', '☄️', '🌍', '👑'],
    names: ['dino egg', 'bone', 'lizard', 'crocodile', 'turtle', 'snake', 'long neck', 'T-rex', 'dragon', 'volcano', 'meteor', 'dino world', 'dino king'], bg: ['#F5E6CC', '#C79A5A'], board: '#8C6239',
    col: ['#F2E3C6', '#E9D5A8', '#C9D84A', '#A7C957', '#6A994E', '#7BC67E', '#5FB3B3', '#3E9B5A', '#D4A64A', '#E07A5F', '#BC4749', '#6D597A', '#3D405B']},
  space: {name: 'Space', icon: '🪐', pics: ['✨', '🌑', '🌙', '🌍', '🪐', '☀️', '⭐', '🌟', '💫', '☄️', '🌌', '🛸', '🚀'],
    names: ['stardust', 'tiny moon', 'moon', 'earth', 'planet', 'sun', 'star', 'shining star', 'star burst', 'comet', 'galaxy', 'flying saucer', 'super rocket'], bg: ['#1B1F4A', '#3C2A7A'], board: '#141634', dark: true,
    col: ['#3A3F7A', '#45508F', '#4F63A8', '#4A7BC0', '#5E8FD8', '#7A6CF0', '#9B5DE5', '#C77DFF', '#F15BB5', '#FF8FAB', '#FFB703', '#FB8500', '#E63946']},
  fantasy: {name: 'Fantasy gems', icon: '💎', pics: ['🔹', '🔷', '💠', '💎', '🔮', '🪄', '👑', '🏰', '🦄', '🐉', '🧞', '🌈', '✨'],
    names: ['tiny gem', 'blue gem', 'flower gem', 'diamond', 'crystal ball', 'magic wand', 'crown', 'castle', 'unicorn', 'dragon', 'genie', 'rainbow', 'pure magic'], bg: ['#FCE7FF', '#C9A7FF'], board: '#7B4FB8',
    col: ['#EADCFF', '#D9C2FF', '#C7A7FF', '#B38CFF', '#A06CF5', '#FF9ED2', '#FF7AD9', '#FFB86B', '#FFD36E', '#7DFFB2', '#7AE7FF', '#5B8CFF', '#3D3A8C']},
  sweets: {name: 'Sweets', icon: '🧁', pics: ['🍬', '🍭', '🍪', '🧁', '🍩', '🍰', '🍫', '🍦', '🍨', '🥧', '🎂', '🍯', '🏆'],
    names: ['sweetie', 'lollipop', 'cookie', 'cupcake', 'doughnut', 'cake slice', 'chocolate', 'ice cream', 'sundae', 'pie', 'birthday cake', 'honey pot', 'sweet trophy'], bg: ['#FFE8F0', '#FFB3CC'], board: '#D46A8C',
    col: ['#FFF0F5', '#FFE0EC', '#FFD1DF', '#FFC2D4', '#FFB3CC', '#FF9EBB', '#E07A9E', '#C9A27E', '#A67C52', '#FFD36E', '#FFB703', '#F28C28', '#E63946']}
};
const THEME_KEYS = Object.keys(THEMES);
Object.keys(THEMES).forEach(k => { const T = THEMES[k]; T.syms = T.pics ? T.pics.slice(0, 4) : ['2', '4', '8', '16']; });
/* 🧑‍🤝‍🧑 24r-c FAMILY FACES (✨ Polish chat, Aowu 2026-11-27 "go"; plan `24r Family Faces — plan.md` §3): the family's own avatars are the tiles.
   The ladder = the family in ONE order for the game (me first, then a new mix, 🤖 buddies fill to 3; K = 3–6 people): step s (2 = 1, 4 = 2 …)
   → person (s−1) % K, tier (s−1) / K = plain · ⭐ silver · 👑 gold · 🌈 rainbow. 👨‍👩‍👧 Family = rim colour + letter tag + number (★ ×1.25) ·
   🙂 Faces only = plain card, no number, tier marks only (★★ ×1.5). Moves play INSIDE the tile (they slide with it): merge = small · a new
   tier / a new best = pops out · the goal tile = that person's 🎭 Signature act · 4+ merges in one slide = 3 more faces "wow" · stuck = 😅 ·
   win = party · 💤 idle now and then. 🌱 Basic + reduced motion = calm (no idle, no wow). Pictures, moves + hidden list = FamFaces kit. */
Object.assign(THEMES, {
  family: {name: 'Family', icon: '👨‍👩‍👧', fam: 1, pics: null, names: null, bg: ['#FFF0F7', '#FFCFE4'], board: '#B04E86', col: ['#FFFFFF'], syms: ['😀', '😄', '😎']},
  faces: {name: 'Faces only', icon: '🙂', fam: 2, pics: null, names: null, bg: ['#F1EEF6', '#CFC6DE'], board: '#5B4B6B', col: ['#FFFFFF'], syms: ['😀', '😄', '😎']}
});
THEME_KEYS.push('family', 'faces');   // the 7th + 8th "what grows"
const FAM_TIER = [{m: '', bg: null}, {m: '⭐', bg: 'linear-gradient(145deg,#F4F7FB,#B9C6D6)'}, {m: '👑', bg: 'linear-gradient(145deg,#FFF3B0,#F2B705)'}, {m: '🌈', bg: 'linear-gradient(135deg,#FF7AA8,#FFC14D,#6EE7A8,#6EA8FF,#B98CFF)'}];
let FAMF = null, famIdleT = 0;
function famOk(T){ return !!(T && T.fam && window.FamFaces && window.Acting && FAMF); }
function famOpts(T){ return {fo: T.fam === 2, me: S.player, players: S.players, avatarOf: myAvatar}; }
function famCalm(){ return !!(G && G.lvl === 0) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function famK(){ const h = window.FamFaces ? FamFaces.hidden() : []; return Math.max(3, Math.min(6, (S.players || []).filter(p => p && p.Name && h.indexOf(p.Name) < 0).length)); }
function famStep(v){ const s = lg(v), K = FAMF ? FAMF.who.length : 3; return {k: (s - 1) % K, tier: Math.min(3, Math.floor((s - 1) / K))}; }
function famWho(v){ const w = FAMF && FAMF.who[famStep(v).k]; return w ? w.name : ''; }
function famTxt(v){ const f = famStep(v); return (FAM_TIER[f.tier].m ? FAM_TIER[f.tier].m + ' ' : '') + famWho(v); }   // words for banners / the result card
function famPicOf(v, T){ if(!famOk(T)) return T.syms[Math.min(2, lg(v) - 1)] || '🙂'; const f = famStep(v), m = FAM_TIER[f.tier].m;
  return '<span class="dufp"><img alt="' + UI.esc(famWho(v)) + '" src="' + FAMF.url(f.k) + '">' + (m ? '<b>' + m + '</b>' : '') + '</span>'; }
function famTile(t, T){ const f = famStep(t.v), tr = FAM_TIER[f.tier], rim = T.fam === 2 ? '#CFC6DE' : FamFaces.RIM[f.k % 6];
  const bg = tr.bg || (T.fam === 2 ? 'linear-gradient(145deg,#FFFFFF,#E4DEEE)' : 'linear-gradient(145deg,#FFFDF9,' + rim + '40)');
  return {bg, ink: '#fff', html: '<div class="in dufam t' + f.tier + '"><img class="face" alt="' + UI.esc(famWho(t.v)) + '" src="' + FAMF.url(f.k) + '">' + (tr.m ? '<span class="tier" style="font-size:' + Math.round(CELL * 0.26) + 'px">' + tr.m + '</span>' : '')
    + (T.fam === 1 ? '<span class="num" style="font-size:' + Math.max(10, Math.round(CELL * 0.2)) + 'px">' + t.v + '</span>' : '') + '</div>'}; }
function famChips(T){ const u = window.FamFaces && window.Acting ? FamFaces.chips(3, famOpts(T)) : []; return (u.length ? u.map(x => '<img class="famp" alt="" src="' + x + '">').join('') : T.syms.join('')) + '<b class="mult">' + (T.fam === 2 ? '★★' : '★') + '</b>'; }
function famMult(){ if(G && G.race) return 1;   /* 🏁 lk-mr2 */ const T = G && THEMES[G.theme]; return T && T.fam && window.FamFaces ? FamFaces.MULT[G.theme] || 1 : 1; }
function famClear(){ clearInterval(famIdleT); famIdleT = 0; if(FAMF) FAMF.clear(); }
function famStart(){ famClear(); if(FAMF) FAMF.stop(); FAMF = null; const T = THEMES[G.theme]; if(!T.fam || !window.FamFaces || !window.Acting) return;
  try{ FAMF = FamFaces.make(famK(), Object.assign(famOpts(T), {calm: famCalm()})); }catch(e){ FAMF = null; return; }
  FAMF.bake(); if(!famCalm()) famIdleT = setInterval(famIdle, 4200); }
function famPlayOn(id, v, pool, o){ const el = G && G.els[id], h = el && el.querySelector('.in'); if(!h || !FAMF) return false; return FAMF.playEl(h, CELL / 2, CELL / 2, CELL * 0.88, famStep(v).k, pool, Object.assign({hide: true, fade: true}, o)); }
// 🎉 after a slide: the merged faces move (bigger for a new tier / a new best, the 🎭 Signature act for the goal tile)
function famMoved(res, best0){ if(!G || !famOk(THEMES[G.theme]) || !res.merges.length) return; const g = G, ms = res.merges.slice();
  setTimeout(() => { if(G !== g || !FAMF) return;
    ms.forEach(m => { const f = famStep(m.v), newTier = f.k === 0 && lg(m.v) > 1;
      if(m.v >= G.L.goal) famPlayOn(m.id, m.v, [Acting.sig(FAMF.who[f.k].av)], {pop: true, ms: 1200});
      else if(m.v > best0 || newTier) famPlayOn(m.id, m.v, 'big', {pop: true, ms: 900});
      else famPlayOn(m.id, m.v, 'small', {ms: 550}); });
    if(ms.length >= 4 && !famCalm()){ const ids = new Set(ms.map(m => String(m.id))); Object.keys(G.els).filter(id => !ids.has(id)).slice(0, 3).forEach((id, j) => famPlayOn(id, +G.els[id].dataset.v, 'amazed', {ms: 650, delay: 80 + j * 70})); }
  }, 130); }
function famIdle(){ if(!G || G.over || G.busy || G.paused || !FAMF || FAMF.liveEl.length || $('scr-play').classList.contains('hidden')) return; const ids = Object.keys(G.els); if(!ids.length) return; const id = ids[Math.floor(Math.random() * ids.length)]; famPlayOn(id, +G.els[id].dataset.v, 'idle', {ms: 900}); }
function famEnd(cleared){ if(!G || !famOk(THEMES[G.theme])) return; clearInterval(famIdleT); famIdleT = 0; const ids = Object.keys(G.els).sort((a, b) => G.els[b].dataset.v - G.els[a].dataset.v).slice(0, cleared ? (famCalm() ? 4 : 10) : 3);
  ids.forEach((id, j) => famPlayOn(id, +G.els[id].dataset.v, cleared ? (j ? 'party' : 'win') : 'oops', {ms: cleared ? 1100 : 800, delay: j * 70, pop: cleared && j === 0})); }
// 👁️ who is in the game (setup page, family pictures only): tap a face to hide it on this device (one list for every family-faces game)
function renderFamWho(){ const box = $('fam-who'); if(!box) return; const T = THEMES[theme];
  if(!T || !T.fam || !window.FamFaces){ box.innerHTML = ''; box.classList.add('hidden'); return; }
  const h = FamFaces.hidden(), names = (S.players || []).map(p => p.Name).filter(Boolean); box.classList.remove('hidden');
  box.innerHTML = '<span class="fw-lab">👁️ Faces in the game · tap to hide</span>' + names.map(n => '<button class="chip fw' + (h.indexOf(n) < 0 ? ' in' : ' off') + '" data-sound="pop" data-fam-name="' + UI.esc(n) + '">' + (h.indexOf(n) < 0 ? '🙂 ' : '🙈 ') + UI.esc(n) + '</button>').join('');
  box.querySelectorAll('[data-fam-name]').forEach(b => b.onclick = () => { FamFaces.toggle(b.dataset.famName); renderMenu(); }); }
const AGE_START = {'4-5': 0, '6-7': 1, '8-9': 2, '10+': 3};
const PRAISE = ['Double star', 'Tile master', 'Super slider', 'Brilliant', 'Amazing'];
const TIPS = [
  'Tip: keep your biggest tile in a corner — and keep sliding towards that corner.',
  'Tip: try to use only 3 directions (for example ← ↓ →) and save the 4th for emergencies.',
  'Tip: keep the row with your biggest tile full, so it never moves away from the corner.',
  'Tip: join the small tiles early, before the board fills up.'
];
const DIRS = {left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1]};

let S = {players: [], progress: {}, settings: {}, avatars: {}, challenge: {}, player: '', age: ''};
let G = null, theme = 'animals', timerId = 0, lockHandle = null;
window.feedbackContext = () => ({page: 'Double Up', game: GAME_ID, level: G ? G.L.name + ' · ' + THEMES[G.theme].name : ''});
function prefKey(){ return 'sp_doubleup_prefs:' + S.player; }
function loadPrefs(){ try{ const p = JSON.parse(localStorage.getItem(prefKey()) || '{}'); if(THEMES[p.theme]) theme = p.theme; if(p.voice === false) voiceOn = false; }catch(e){} }
function savePrefs(){ try{ localStorage.setItem(prefKey(), JSON.stringify({theme, voice: voiceOn})); }catch(e){} }
function chKey(){ return 'sp_doubleup_challenge:' + S.player; }
function chLocal(){ try{ return JSON.parse(localStorage.getItem(chKey()) || 'null'); }catch(e){ return null; } }
function chBetter(a, b){ return !b || (a && (a.tile > b.tile || (a.tile === b.tile && a.score > b.score))); }
// Best of the server (S.challenge) and this device.
function chBest(name){ name = name || S.player; const sv = (S.challenge || {})[name] || null, lo = name === S.player ? chLocal() : null; if(!sv) return lo; if(!lo) return sv; return {tile: Math.max(sv.tile, lo.tile), score: Math.max(sv.score, lo.score)}; }
function chSend(rec, tries){
  tries = tries || 0; const name = S.player;
  google.script.run.withSuccessHandler(() => { const sv = S.challenge[name] || {tile: 0, score: 0}; S.challenge[name] = {tile: Math.max(sv.tile, rec.tile), score: Math.max(sv.score, rec.score)}; })
    .withFailureHandler(() => { if(tries < 1) setTimeout(() => chSend(rec, tries + 1), 1200); })
    .saveFeats(name, GAME_ID, {chTile: rec.tile, chScore: rec.score});
}
// A best that only lives on this device (from before the server save) goes to the server once.
function chMigrate(){ const lo = chLocal(), sv = (S.challenge || {})[S.player]; if(lo && (!sv || lo.tile > sv.tile || lo.score > sv.score)) chSend(lo); }
function chFamily(){ let top = null; Object.keys(S.challenge || {}).forEach(n => { const r = S.challenge[n]; if(!top || r.tile > top.tile || (r.tile === top.tile && r.score > top.score)) top = Object.assign({name: n}, r); }); return top; }
function myAvatar(name){ return (S.avatars && S.avatars[name]) || defaultAvatar(name); }
const lg = v => Math.round(Math.log2(v));   // 2 → 1, 4 → 2 …

/* ================= ENGINE (pure) ================= */
// Board: c[y * n + x] = null | ROCK | tile {id, v}. A slide returns {moved, gained, merges: [tile], best}.
const ROCK = 'rock';
let NEXT_ID = 1;
function emptyCells(B){ const out = []; B.c.forEach((t, i) => { if(!t) out.push(i); }); return out; }
function addRandom(B){ const e = emptyCells(B); if(!e.length) return null; const i = pick(e), t = {id: NEXT_ID++, v: Math.random() < 0.9 ? 2 : 4, isNew: true}; B.c[i] = t; return t; }
function newBoard(L){ const B = {n: L.n, c: new Array(L.n * L.n).fill(null)}; for(let k = 0; k < L.rocks; k++){ const e = emptyCells(B).filter(i => { const x = i % L.n, y = (i / L.n) | 0; return x > 0 && y > 0 && x < L.n - 1 && y < L.n - 1; }); B.c[pick(e.length ? e : emptyCells(B))] = ROCK; } addRandom(B); addRandom(B); return B; }
function cloneB(B){ return {n: B.n, c: B.c.map(t => t && t !== ROCK ? {id: t.id, v: t.v} : t)}; }
// The lines to walk for a direction: each line starts at the wall the tiles slide towards.
function lines(n, dir){
  const out = [];
  for(let a = 0; a < n; a++){ const line = [];
    for(let b = 0; b < n; b++){ let x, y;
      if(dir === 'left'){ x = b; y = a; } else if(dir === 'right'){ x = n - 1 - b; y = a; } else if(dir === 'up'){ x = a; y = b; } else { x = a; y = n - 1 - b; }
      line.push(y * n + x); }
    out.push(line); }
  return out;
}
function slide(B, dir){
  const n = B.n, res = {moved: false, gained: 0, merges: [], best: 0};
  lines(n, dir).forEach(line => {
    // a rock splits the line into parts that slide on their own
    let part = [];
    const flush = () => {
      const tiles = part.map(i => B.c[i]).filter(Boolean), out = [];
      for(let k = 0; k < tiles.length; k++){
        const t = tiles[k], nx = tiles[k + 1];
        if(nx && nx.v === t.v){ const m = {id: NEXT_ID++, v: t.v * 2, from: [t.id, nx.id], merged: true}; out.push(m); res.gained += m.v; res.merges.push(m); res.best = Math.max(res.best, m.v); k++; }
        else out.push(t);
      }
      part.forEach((i, k) => { const before = B.c[i], after = out[k] || null; if((before && before.id) !== (after && after.id)) res.moved = true; B.c[i] = after; });
      part = [];
    };
    line.forEach(i => { if(B.c[i] === ROCK){ flush(); } else part.push(i); });
    flush();
  });
  return res;
}
function canMove(B){
  const n = B.n; if(B.c.some(t => !t)) return true;
  for(let y = 0; y < n; y++) for(let x = 0; x < n; x++){ const t = B.c[y * n + x]; if(t === ROCK) continue;
    const r = x < n - 1 ? B.c[y * n + x + 1] : null, d = y < n - 1 ? B.c[(y + 1) * n + x] : null;
    if(r && r !== ROCK && r.v === t.v) return true; if(d && d !== ROCK && d.v === t.v) return true; }
  return false;
}
function maxTile(B){ return Math.max(0, ...B.c.filter(t => t && t !== ROCK).map(t => t.v)); }

/* ================= MENUS ================= */
function showScreen(name){
  ['player', 'menu', 'play'].forEach(s => $('scr-' + s).classList.toggle('hidden', s !== name));
  $('back-btn').classList.toggle('hidden', name === 'play'); UI.navScreen($('back-btn'), name, NAV_INNER);   // 🧭 p1b window.scrollTo(0, 0);
}
function progressOf(name){ return S.progress[name] || {unlocked: 0, tokens: [], best: []}; }
function canPlay(i){ const p = progressOf(S.player); if(i === 5) return p.unlocked >= 5; if(i === 4) return p.unlocked >= 4; return i <= Math.max(p.unlocked, AGE_START[S.age] || 0); }
function renderPlayers(){
  const box = $('player-list'); box.innerHTML = '';
  if(!S.players.length){ box.innerHTML = '<div class="empty">No players yet — add one on the Dashboard first.</div>'; return; }
  S.players.forEach(p => { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 144; c.height = 168; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<div class="nm">' + UI.esc(p.Name) + '</div><div class="sub">' + UI.esc(p.Age ? p.Age + ' yrs' : '') + '</div>');
    try { drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); } catch(e){}
    b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function choosePlayer(name){
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(S.settings, name), {kitOnly: true}));
  const p = S.players.find(x => x.Name === name); S.player = name; S.age = p ? p.Age : ''; KEYS.player(name); paintKeys();
  loadPrefs(); $('who-name').textContent = name; if(window.Cheer){ Cheer.chip($('cheer-chip'), name); Cheer.langChip($('cheer-lang'), name); } /* 📣 cs-4a */ renderMenu(); showScreen('menu'); openCover(); if(RACE) RACE.door();   /* 🏁 lk-mr2: a ?link= QR */
  chMigrate();
}
function changePlayer(){ renderPlayers(); showScreen('player'); }

// Theme row: built once per menu visit, a tap only moves the highlight (no page jump).
function renderMenu(){
  $('theme-list').innerHTML = THEME_KEYS.map(k => '<button class="chip' + (k === theme ? ' on' : '') + '" data-sound="pop" data-theme-key="' + k + '"><span class="ic">' + (THEMES[k].fam ? famChips(THEMES[k]) : THEMES[k].syms.slice(0, 4).join('')) + '</span>' + THEMES[k].name + '</button>').join('');
  $('theme-list').querySelectorAll('[data-theme-key]').forEach(b => b.onclick = () => { theme = b.dataset.themeKey; savePrefs(); $('theme-list').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); renderFamWho(); renderLevels(); });
  renderFamWho(); renderLevels();
}

function bestHtml(p, i){ const b = (p.best || [])[i]; if(!b || !b.score) return '<div class="best none">No score yet</div>'; return '<div class="best"><span>🏆 ' + Number(b.score).toLocaleString() + '</span>' + (b.timeSec ? '<span>⏱ ' + fmt(b.timeSec * 1000) + '</span>' : '') + '<span>' + '⭐'.repeat(b.stars || 0) + '</span></div>'; }

function picOf(v, T){ T = T || THEMES[theme]; if(T.fam) return famPicOf(v, T); return T.pics ? T.pics[Math.min(T.pics.length - 1, lg(v) - 1)] : String(v); }
function famChain(L, T){ const u = window.FamFaces && window.Acting ? FamFaces.chips(3, famOpts(T)) : []; if(!u.length) return '2→4→8…' + L.goal;   // 🧑‍🤝‍🧑 24r-c: who comes first
  return u.map(x => '<img class="famp" alt="" src="' + x + '" style="width:1.3em;height:1.3em;vertical-align:middle">').join('→') + '… ' + L.goal; }
function renderLevels(){
  const box = $('level-list'); box.innerHTML = '';   /* 🧱 b3w2: 🏆 leaders live on the cover */
  const p = progressOf(S.player), rec = AGE_START[S.age], T = THEMES[theme];
  const card = (L, i, open, done, best) => {
    const b = document.createElement('button');
    b.className = 'pick lvl' + (open ? '' : ' locked') + (i === rec && open ? ' recommended' : '') + (L.hardcore ? ' hardcore' : '') + (L.challenge ? ' challenge' : ''); b.setAttribute('data-sound', open ? 'pop' : 'none');
    const chain = T.fam ? famChain(L, T) : T.pics ? [2, 4, 8].map(v => picOf(v, T)).join('→') + '…' + picOf(L.goal, T) : '2→4→8…' + L.goal;
    b.innerHTML = '<span class="num">' + (L.challenge ? '★' : i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
      '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div><div class="chain">' + chain + '</div>' +
      '<div class="learn">' + L.n + ' × ' + L.n + ' · make ' + L.goal + (L.rocks ? ' · 🪨' : '') + '</div>' +
      '<div class="lives">' + (L.undo === Infinity ? '↶ undo any time' : L.undo ? '↶ ×' + L.undo : 'no undo') + (L.hardcore ? ' · ×3' : '') + '</div>' +
      '<div class="sub">' + (!open && (L.hardcore || L.challenge) ? '🔒 Beat Extreme to open' : L.blurb) + '</div>' + best;
    return b;
  };
  LEVELS.forEach((L, i) => {
    const open = canPlay(i), b = card(L, i, open, p.unlocked > i, bestHtml(p, i));
    b.onclick = () => { if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open 💀 Hardcore' : i === 4 ? 'Pass Hard to unlock Extreme!' : 'Pass the level before to unlock it'); return; } chooseLevel(i); };   /* 🧱 b3w2: a tap picks */
    b.dataset.i = i; box.appendChild(b);
  });
  const cb = chBest(), chOpen = p.unlocked >= 5, fam = chFamily();
  const famHtml = fam && fam.name !== S.player ? '<div class="best fam"><span>👑 family best: ' + UI.esc(fam.name) + ' ' + picOf(fam.tile, T) + ' ' + fam.tile + '</span></div>' : '';
  const b = card(CHALLENGE, -1, chOpen, cb && cb.tile >= CHALLENGE.goal, (cb ? '<div class="best"><span>🏆 ' + Number(cb.score).toLocaleString() + '</span><span>best ' + picOf(cb.tile, T) + ' ' + cb.tile + '</span></div>' : '<div class="best none">No score yet</div>') + famHtml);
  b.id = 'challenge-card';
  b.onclick = () => { if(!chOpen){ UISound.play('error'); UI.toast('Beat Extreme to open the 🏔️ Challenge'); return; } chooseLevel('challenge'); };   /* 🧱 b3w2: a tap picks */
  b.dataset.i = 'challenge';
  box.appendChild(b);
  { let i = -1; try{ const v = localStorage.getItem(setupKey('lv')); i = v === 'challenge' ? v : Number(v); }catch(e){} const rec0 = AGE_START[S.age];
    chosenLevel = (i === 'challenge' && progressOf(S.player).unlocked >= 5) || (i >= 0 && canPlay(i)) ? i : (canPlay(rec0) ? rec0 : Math.max(0, [0, 1, 2, 3, 4, 5].filter(canPlay).pop() || 0)); } markPicks();   /* 🧱 b3w2 */
}
/* 🧱 b3w2 (Game Baseline): ONE setup page — 🎨 pictures → 🎚️ level → ⚙️ options → ▶ Start; the level is remembered per player */
let chosenLevel = 0;
const setupKey = k => 'sp_' + GAME_ID.replace(/-/g, '') + '_' + k + ':' + (S.player || '');
function chooseLevel(i, quiet){
  chosenLevel = i; try{ localStorage.setItem(setupKey('lv'), String(i)); }catch(e){}
  markPicks(); if(!quiet){ const w = (window.UI && UI.nextStep ? UI.nextStep($('opt-head')) : $('opt-head')); if(w && w.scrollIntoView) w.scrollIntoView({behavior: 'smooth', block: 'center'}); }
}
function markPicks(){
  document.querySelectorAll('#level-list .lvl').forEach(b => { const on = String(b.dataset.i) === String(chosenLevel); b.classList.toggle('sel', on); if(window.GF && GF.pick) GF.pick(b, on); });
  const L = chosenLevel === 'challenge' ? CHALLENGE : LEVELS[chosenLevel], T = THEMES[theme], st = $('btn-start');
  if(st && L) st.textContent = '🥖 Into the oven · ' + L.emoji + ' ' + L.name + (T ? ' · ' + (T.icon ? T.icon + ' ' : '') + T.name : '');
}
function startSetup(){ if(!(chosenLevel === 'challenge' ? progressOf(S.player).unlocked >= 5 : canPlay(chosenLevel))){ UISound.play('error'); UI.toast('Pick a level that is open 🔓'); return; } startGame(chosenLevel); }
// 🎬 the cover (GameFrame): who's here + champions + how to play; ▶ Play opens the setup page
let DoubleCover = null;
const DOUBLE_VERSION = '2.1';   /* 🧱 b3w2: shown on the cover footer — bump with each round */
function openCover(){
  if(!window.GF){ showScreen('menu'); return; }
  if(DoubleCover && DoubleCover.who !== S.player){ DoubleCover.destroy(); DoubleCover = null; }
  if(!DoubleCover){ DoubleCover = GF.cover(document.body, {game: GAME_ID, title: 'Double Up', icon: '🔀', version: DOUBLE_VERSION, me: S.player, players: S.players, avatarOf: myAvatar, seats: {min: 1, max: 4}, own: C => { if(RACE) RACE.own(C); },   /* 🏁 lk-mr2 */
      acts: ['beat.jump', 'beat.bow'], backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms',
      onPlay: () => { DoubleCover.hide(); showScreen('menu'); } }); DoubleCover.who = S.player; }
  DoubleCover.show();
}

/* ================= GAME ================= */
if(window.matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 || 'ontouchstart' in window) document.body.classList.add('touch');
let CELL = 80, GAP = 10;
/* 🏁 lk-mr2: the race's own five trays (in one minute the usual goals make no difference). Each tray has its own chance: the same slides bring the same new tiles on every phone */
const RACE_TRAYS = [{n: 5, rocks: 0, goal: 2048, blurb: 'Big 5 × 5 tray'}, {n: 4, rocks: 0, goal: 2048, blurb: '4 × 4 tray'}, {n: 4, rocks: 1, goal: 2048, blurb: '4 × 4 with a 🪨 rock'}, {n: 4, rocks: 2, goal: 2048, blurb: '4 × 4 with two 🪨 rocks'}, {n: 3, rocks: 0, goal: 1024, blurb: 'Tiny 3 × 3 tray'}];
const RACE_LEVELS = RACE_TRAYS.map((t, i) => Object.assign({}, LEVELS[i], t, {undo: 0, hardcore: false}));
function raceTray(k){ G.bi = k; G.bm = 0; G.dice = MinuteRace.dice((G.race.seed + k * 7919) >>> 0); G.B = G.dice(() => newBoard(G.L)); }
const trayTxt = B => B.c.map(t => !t ? '0' : t === ROCK ? 'r' : lg(t.v).toString(36)).join('');
function raceBack(b){ const x = b.x || []; G.score = b.p; G.best = Math.max(G.best, b.n); G.moves = x[0] || 0; G.merges = x[3] || 0; raceTray(x[1] || 0); if(!x[4] || x[4].length !== G.B.c.length) return;   // back after a reload: the same tray, the same next tiles
  G.bm = x[2] || 0; G.dice(() => { for(let i = 0; i < G.bm * 2; i++) Math.random(); }); G.B.c = [...x[4]].map(c => c === '0' ? null : c === 'r' ? ROCK : {id: NEXT_ID++, v: Math.pow(2, parseInt(c, 36))}); if(!canMove(G.B)) raceTray(G.bi + 1); }
function raceFull(){ const g0 = G; setTimeout(() => { if(G !== g0 || G.over) return; raceTray(G.bi + 1); layout(); hud(); RACE.tell(); }, 900); showBanner('🥖 The tray is full. Here comes a fresh one!', 'gold'); }
function startGame(lvl, R){ if(FXB){ FXB.clear(); setTimeout(FXB.warm, 60); } setTimeout(cheerMount, 0); /* 📣 cs-4a */
  hideResult(); if(DoubleCover) DoubleCover.hide();   /* 🧱 b3w2 */ clearInterval(timerId);
  const L = R ? RACE_LEVELS[lvl] : lvl === 'challenge' ? CHALLENGE : LEVELS[lvl], T = THEMES[theme];   // 🏁 lk-mr2: R = a race
  G = {race: R || null, bi: 0, bm: 0, dice: null, lvl, L, theme, B: newBoard(L), score: 0, moves: 0, merges: 0, undos: L.undo, undosUsed: 0, hist: [], best: 0, won: false, over: false, busy: false,
    t0: performance.now(), paused: false, pausedAt: 0, pausedTotal: 0, els: {}};
  if(R) raceTray(0);
  G.best = maxTile(G.B); if(R){ G.won = G.busy = true; if(R.back) raceBack(R.back); }   // 🏁 no goal, locked until the bell
  famStart();   // 🧑‍🤝‍🧑 24r-c: the faces for this game (a new mix, fresh avatars)
  const sp = $('scr-play'); sp.style.setProperty('--t1', T.bg[0]); sp.style.setProperty('--t2', T.bg[1]); sp.style.setProperty('--board', T.board); sp.classList.toggle('dark', !!T.dark);
  BAR.level(L.emoji + ' ' + L.name + ' · ' + T.icon, L.hardcore ? 'hc' : L.challenge ? 'ch' : '');
  $('undo-btn').classList.toggle('hidden', !L.undo); paintVoice();
  showScreen('play'); renderLadder(); layout(); hud(); requestAnimationFrame(() => { if(G) layout(); });
  timerId = setInterval(hud, R ? 200 : 1000); if(R) return;
  BAR.hide('time');
  const gname = T.names ? T.names[lg(L.goal) - 1] : '';
  showBanner('🎯 Make ' + (T.pics ? picOf(L.goal, T) + ' ' : '') + L.goal + '!', L.hardcore ? 'bad' : 'gold');
  say('Slide the tiles. Make ' + (gname ? 'the ' + gname + ', ' : '') + L.goal + '!');
}
/* 🎨 gs-st4 START (bakery) — 🥐 the bakery table round the tray: one still canvas, drawn again only on a new size */
const BAKERY = {key: ''};
function storyCanvas(id, box, W, H){
  let cv = $(id); if(!cv){ cv = document.createElement('canvas'); cv.id = id; cv.className = 'story-bg'; cv.setAttribute('aria-hidden', 'true'); box.insertBefore(cv, box.firstChild); }
  const d = Math.min(2, window.devicePixelRatio || 1), g = cv.getContext('2d'); cv.width = W * d; cv.height = H * d; g.scale(d, d); g.lineJoin = g.lineCap = 'round';
  let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* 📏 fit-1: where a painted thing stands → the cheer squad keeps off it (CheerSquad freeZones reads cv._deco) */
  cv._deco = []; let bb = null; const mark = (x, y, w, h) => { cv._deco.push([x, y, w, h]); }, seen = (x, y, w, h) => { if(!bb) return; const m = g.getTransform(); [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([p, q]) => { const X = (m.a * p + m.c * q + m.e) / d, Y = (m.b * p + m.d * q + m.f) / d; bb[0] = Math.min(bb[0], X); bb[1] = Math.min(bb[1], Y); bb[2] = Math.max(bb[2], X); bb[3] = Math.max(bb[3], Y); }); };
  const disc = (x, y, r, c) => { seen(x - r, y - r, r * 2, r * 2); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, rr = (x, y, w, h, r, c) => { seen(x, y, w, h); g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
  const line = (pts, c, w) => { pts.forEach(p => seen(p[0], p[1], 0, 0)); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }, poly = (pts, c) => { pts.forEach(p => seen(p[0], p[1], 0, 0)); g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
  const planks = (y0, h, a, b) => { for(let y = y0, k = 0; y < H; y += h, k++){ const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, y, W, h); for(let i = 0; i < 5; i++){ const yy = y + 6 + R() * (h - 12), x = R() * W * .8, w = 80 + R() * W * .4; g.strokeStyle = 'rgba(60,25,5,' + (.06 + R() * .08) + ')'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w * .3, yy - 4, x + w * .6, yy + 5, x + w, yy); g.stroke(); } g.fillStyle = 'rgba(40,15,0,.32)'; g.fillRect(0, y + h - 2, W, 2); g.fillStyle = 'rgba(255,235,200,.16)'; g.fillRect(0, y, W, 1.4); } };
  const at = (x, y, k, a, f) => { const top = !bb; if(top) bb = [1e9, 1e9, -1e9, -1e9]; g.save(); g.translate(x, y); g.rotate(a || 0); g.scale(k, k); f(); g.restore(); if(top){ const b = bb; bb = null; if(b[2] - b[0] > 26 && b[3] - b[1] > 26) mark(b[0], b[1], b[2] - b[0], b[3] - b[1]); } };
  return {g, R, disc, rr, line, poly, planks, at, mark};
}
function paintBakery(){
  const box = $('scr-play'), W = box.clientWidth, H = box.clientHeight; if(!W || !H) return; const O = box.getBoundingClientRect(), b = $('board').getBoundingClientRect(), a = $('arena').getBoundingClientRect(), bx = b.left - O.left, by = b.top - O.top, bb = by + b.height, top = a.top - O.top;
  const key = [W, H, bx, by, b.width].map(Math.round).join(); if(key === BAKERY.key && $('bakery')) return; BAKERY.key = key;
  const {g, R, disc, rr, line, poly, planks, at} = storyCanvas('bakery', box, W, H), side = bx - 12, k = Math.max(.5, Math.min(1.45, Math.min(side / 170, H / 620)));
  planks(0, 58, '#DDA972', '#CC935B');
  // flour: a soft cloud under the tray, dustings and specks
  const dust = (x, y, r, o) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,252,242,' + o + ')'); q.addColorStop(1, 'rgba(255,252,242,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  dust(W / 2, by + b.height / 2, b.width * .78, .75); for(let i = 0; i < 9; i++) dust(R() * W, top + R() * (H - top), 40 + R() * 90, .3); for(let i = 0; i < 150; i++) disc(R() * W, R() * H, .6 + R() * 1.5, 'rgba(255,253,246,.7)');
  const sh = (rx, ry, y) => { g.fillStyle = 'rgba(80,38,8,.24)'; g.beginPath(); g.ellipse(3, y, rx, ry, 0, 0, 7); g.fill(); };
  // — baking things, seen from above —
  const pin = (x, y, q, r) => at(x, y, q, r, () => { rr(-78, -8, 160, 26, 13, 'rgba(80,38,8,.24)'); rr(-84, -6, 168, 12, 6, '#A8602C'); const c = g.createLinearGradient(0, -15, 0, 15); c.addColorStop(0, '#F2CC94'); c.addColorStop(.5, '#E0AE6C'); c.addColorStop(1, '#BC8444'); rr(-56, -15, 112, 30, 8, c); rr(-52, -11, 104, 4, 2, 'rgba(255,255,255,.4)'); disc(20, 4, 9, 'rgba(255,252,242,.6)'); disc(32, -2, 6, 'rgba(255,252,242,.5)'); });
  const bowl = (x, y, q) => at(x, y, q, 0, () => { sh(46, 44, 6); disc(0, 0, 44, '#4E8FBF'); disc(0, 0, 39, '#E9F4FA'); disc(0, 1, 34, '#F6E2B0'); g.strokeStyle = 'rgba(206,160,84,.7)'; g.lineWidth = 3; for(let i = 0; i < 3; i++){ g.beginPath(); g.arc(0, 1, 9 + i * 8, i, i + 4.4); g.stroke(); }
    g.save(); g.rotate(-.7); rr(6, -4, 58, 8, 4, '#A8602C'); g.strokeStyle = '#9AA3AD'; g.lineWidth = 2.2; [5, 10, 15].forEach(h => { g.beginPath(); g.ellipse(-10, 0, 20, h, 0, 0, 7); g.stroke(); }); g.restore(); });
  const eggs = (x, y, q, r) => at(x, y, q, r, () => { rr(-46, -26, 96, 60, 10, 'rgba(80,38,8,.24)'); rr(-48, -31, 96, 62, 10, '#A9B7A0'); for(let i = 0; i < 6; i++){ const ex = -31 + (i % 3) * 31, ey = i < 3 ? -14 : 14; disc(ex, ey, 13, '#8D9C84'); if(i !== 4){ g.fillStyle = i % 2 ? '#FFF3E2' : '#EFC59C'; g.beginPath(); g.ellipse(ex, ey, 9.5, 11, .3, 0, 7); g.fill(); disc(ex - 3, ey - 4, 2.6, 'rgba(255,255,255,.75)'); } } });
  const flour = (x, y, q, r) => at(x, y, q, r, () => { sh(38, 12, 50); poly([[-34, -48], [34, -48], [38, 50], [-38, 50]], '#F7EFDD'); poly([[-34, -48], [34, -48], [35, -34], [-35, -34]], '#E3D3B2'); for(let i = -3; i < 4; i++) line([[i * 10, -47], [i * 10, -36]], 'rgba(150,115,70,.4)', 1.5); rr(-27, -20, 54, 48, 8, '#D9534A'); g.fillStyle = '#FFF9EA'; g.font = '700 15px Fredoka,sans-serif'; g.textAlign = 'center'; g.fillText('FLOUR', 0, -2); line([[0, 22], [0, 6]], '#FFF9EA', 2); [-1, 1].forEach(d => [7, 12, 17].forEach(p => { g.fillStyle = '#FFE09A'; g.beginPath(); g.ellipse(d * 5, p, 5, 2.4, d * -.7, 0, 7); g.fill(); })); });
  const dough = (x, y, q) => at(x, y, q, 0, () => { sh(38, 26, 9); const c = g.createRadialGradient(-10, -10, 4, 0, 0, 38); c.addColorStop(0, '#FFF4D8'); c.addColorStop(1, '#EBCB93'); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 38, 28, .1, 0, 7); g.fill(); g.strokeStyle = 'rgba(176,122,60,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(-4, 4, 15, .3, 2.2); g.stroke(); });
  const cookies = (x, y, q, r) => at(x, y, q, r, () => { rr(-49, -34, 104, 78, 8, 'rgba(80,38,8,.24)'); rr(-52, -39, 104, 78, 8, '#8E959E'); rr(-47, -34, 94, 68, 5, '#C3C9D0'); for(let i = 0; i < 6; i++){ const cx = -30 + (i % 3) * 30, cy = i < 3 ? -16 : 16; if(i === 5){ disc(cx, cy, 11, 'rgba(110,118,128,.25)'); continue; } disc(cx, cy + 1.5, 13, '#A8682E'); disc(cx, cy, 12.5, '#DDA05A'); if(i % 2){ disc(cx, cy, 8.5, '#FFB3C6'); [0, 1, 2, 3].forEach(p => rr(cx - 5 + p * 3, cy - 3 + (p % 2) * 5, 3, 1.6, .8, ['#fff', '#6EC6F0', '#FFE066', '#fff'][p])); } else [[-4, -3], [4, -1], [-1, 5], [5, 6]].forEach(p => disc(cx + p[0], cy + p[1], 2.1, '#5A2E12')); } });
  const card = (x, y, q, r) => at(x, y, q, r, () => { rr(-44, -52, 94, 112, 4, 'rgba(80,38,8,.22)'); rr(-47, -56, 94, 112, 4, '#FFFBEF'); rr(-47, -56, 94, 20, 4, '#F0A83C'); g.fillStyle = '#5A3010'; g.font = '700 13px Fredoka,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RECIPE', 0, -45); [['2', '2', '4'], ['4', '4', '8'], ['8', '8', '16']].forEach((v, i) => { const y0 = -20 + i * 27; [-33, -8, 24].forEach((x0, j) => { rr(x0 - 10, y0 - 10, 20, 20, 5, ['#F3E3C3', '#F3E3C3', '#F7B46A'][j]); g.fillStyle = '#5A3010'; g.font = '700 12px Fredoka,sans-serif'; g.fillText(v[j], x0, y0 + 1); }); g.fillText('+', -20.5, y0); g.fillText('=', 8, y0); }); });
  const cutter = (x, y, q, r) => at(x, y, q, r, () => { const st = o => { g.beginPath(); for(let i = 0; i < 10; i++){ const a0 = i * .6283 - 1.57, d = i % 2 ? 9 : 19; g.lineTo(Math.cos(a0) * d + o, Math.sin(a0) * d + o); } g.closePath(); g.stroke(); }; g.lineWidth = 4; g.strokeStyle = 'rgba(80,38,8,.25)'; st(3); g.strokeStyle = '#AEB6BF'; st(0); });
  const oven = (x, w) => { const q = g.createLinearGradient(x ? W : 0, 0, x ? W - w : w, 0); q.addColorStop(0, 'rgba(255,140,40,.55)'); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(x ? W - w : 0, 0, w, H); };
  oven(1, Math.min(W * .3, 330)); const m = side / 2;
  if(side > 110){   // wide: the crowd stands in the middle, things above and below it
    const lo = H * .86, hi = top + Math.min(100, H * .15);
    if(H > 480){ card(m * .72, hi + 24 * k, k, -.07); pin(W - m, hi, k, -.16); } if(side > 230 && H > 480) cutter(m * 1.4, hi + 8, k, .3), cutter(W - m * 1.5, hi + 62 * k, k * .8, -.2);
    if(H > 480){ const big = side > 280, q = big ? k * .88 : k * .84; flour(m * (big ? .36 : .5), lo - 12 * k, q, -.04); dough(m * (big ? 1.62 : 1.42), lo + 22 * k, q); if(big) bowl(m, lo + 2 * k, q); cookies(W - m * (side > 230 ? 1.3 : 1), lo, k, .06); if(side > 262) eggs(W - m * .52, lo + 14 * k, k * .82, -.12); }
    else { cookies(m, lo - 4, k * .95, -.08); pin(W - m * .8, lo + 4, k * .95, -.16); }
  } else {   // upright phone or tablet: the strips above and below the tray
    const u = Math.min(1.5, W / 400), ga = by - top, gb = H - bb;
    if(ga > 60){ pin(W * .17, top + ga * .5, u * .72, -.35); eggs(W * .85, top + ga * .5, u * .66, .14); }
    if(gb > 150){ cookies(W * .15, bb + gb * .34, u * .72, -.12); bowl(W * .86, bb + gb * .34, u * .74); if(gb > 230){ flour(W * .13, bb + gb * .72, u * .7, -.06); dough(W * .87, bb + gb * .72, u * .75); } }
  }
}
/* 🎨 gs-st4 END */
function layout(){
  if(!G) return;
  const ar = $('arena'), n = G.B.n, side = getComputedStyle($('pad-side')).display !== 'none' ? $('pad-side').offsetWidth + 20 : 0;
  const room = Math.min(ar.clientWidth - 20 - side, ar.clientHeight - 12, 620);
  GAP = Math.max(6, Math.round(room * 0.025)); CELL = Math.floor((room - GAP * (n + 1)) / n);
  const b = $('board'), size = CELL * n + GAP * (n + 1); b.style.width = b.style.height = size + 'px';
  b.innerHTML = ''; G.els = {};
  for(let i = 0; i < n * n; i++){ const s = document.createElement('div'); s.className = G.B.c[i] === ROCK ? 'rock' : 'slot'; place(s, i); if(G.B.c[i] === ROCK) s.innerHTML = '<span style="font-size:' + Math.round(CELL * 0.55) + 'px">🪨</span>'; b.appendChild(s); }
  render(true); paintBakery();   /* 🎨 gs-st4 */
}
window.addEventListener('resize', () => { if(G) layout(); });
if(window.ResizeObserver){ let lastWH = ''; new ResizeObserver(() => { const r = $('scr-play').getBoundingClientRect(), wh = Math.round(r.width) + 'x' + Math.round(r.height); if(wh === lastWH) return; lastWH = wh; if(G && !$('scr-play').classList.contains('hidden')) layout(); }).observe($('scr-play')); }   /* 📱 ls-1: iPhone sideways first open — follow the play screen, only when its size really changed */
function xy(i){ const n = G.B.n; return [GAP + (i % n) * (CELL + GAP), GAP + ((i / n) | 0) * (CELL + GAP)]; }
function place(el, i){ const [x, y] = xy(i); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = el.style.height = CELL + 'px'; }
function tileHtml(t){
  const T = THEMES[G.theme], k = lg(t.v) - 1, col = T.col[Math.min(T.col.length - 1, k)];
  if(famOk(T)) return famTile(t, T);   // 🧑‍🤝‍🧑 24r-c
  const fs = T.pics ? Math.round(CELL * 0.6) : Math.round(CELL * (t.v < 100 ? 0.48 : t.v < 1000 ? 0.4 : 0.32));
  const ink = T.pics ? '#fff' : (k < 2 ? '#776E65' : '#fff');
  return {bg: col, ink, html: '<div class="in"><span class="pic" style="font-size:' + fs + 'px">' + picOf(t.v, T) + '</span>' + (T.pics ? '<span class="num" style="font-size:' + Math.max(10, Math.round(CELL * 0.2)) + 'px">' + t.v + '</span>' : '') + '</div>'};
}
// Tiles are DOM elements keyed by id: slide = move with transform, merge = the two old ones slide in and a new one pops.
function render(instant, moved){
  const b = $('board'), seen = new Set();
  G.B.c.forEach((t, i) => {
    if(!t || t === ROCK) return; seen.add(t.id);
    let el = G.els[t.id];
    const [x, y] = xy(i);
    if(!el){
      el = document.createElement('div'); el.className = 'tile'; el.dataset.v = t.v; const h = tileHtml(t); el.style.background = h.bg; el.style.color = h.ink; el.innerHTML = h.html;
      el.style.width = el.style.height = CELL + 'px'; el.style.left = '0'; el.style.top = '0';
      if(t.merged && !instant){ el.classList.add('merged'); (t.from || []).forEach(fid => { const old = G.els[fid]; if(old){ old.style.transform = 'translate(' + x + 'px,' + y + 'px)'; old.style.zIndex = 1; setTimeout(() => old.remove(), 120); delete G.els[fid]; } }); }
      else if(t.isNew && !instant) el.classList.add('new');
      if(t.v >= 512) el.classList.add('big');
      el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; el.style.zIndex = 2;
      if(t.merged && !instant) el.style.transitionDelay = '0s';
      b.appendChild(el); G.els[t.id] = el;
      delete t.isNew; delete t.merged; delete t.from;
    } else el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  });
  Object.keys(G.els).forEach(id => { if(!seen.has(Number(id))){ const el = G.els[id]; setTimeout(() => el.remove(), 130); delete G.els[id]; } });
}
const FXB = window.VfxKit ? VfxKit.board({stage: () => $('scr-play'), board: () => $('board'), calm: famCalm}) : null, vfx = () => !!(FXB && FXB.on());   /* 🎇 vfx-3: the shared effects over the board. No WebGL → vfx() is false and the old bits play */
/* the bigger the new tile, the bigger the moment: a ring + drops → a glow with sparks → a star is born. A new best flies up to the ladder. */
function vfxMerge(res, newBest, dir){ const T = THEMES[G.theme], pos = {}; G.B.c.forEach((t, i) => { if(t && t !== ROCK) pos[t.id] = i; });
  res.merges.forEach(m => { const i = pos[m.id]; if(i == null) return; const [x, y] = xy(i), p = [x + CELL / 2, y + CELL / 2], k = lg(m.v) - 1, col = T.fam ? '#FFC845' : k < 2 ? '#F2A65A' : T.col[Math.min(T.col.length - 1, k)], best = newBest && m.v === res.best;
    FXB.play('merge', p, {u: CELL * Math.min(1, 0.72 + k * 0.05), col, delay: 0.09, k: Math.min(2, 0.6 + k * 0.16)});
    if(m.v >= 32) FXB.play('pop', p, {u: CELL * 0.9, col, delay: 0.1, bits: true}); if(best && m.v >= 16) FXB.play('born', p, {u: CELL * (m.v >= 64 ? 0.95 : 0.7), col, delay: 0.1});
    if(best && m.v >= 256) FXB.play('boom', p, {u: CELL * 0.6, col, delay: 0.12}); if(best) FXB.fly(p, $('ladder').querySelector('.top'), {u: CELL * 0.6, col, n: m.v >= 16 ? 3 : 1, delay: 0.22}); });
  const D = {left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1]}[dir]; FXB.kick(CELL * Math.min(0.09, 0.018 + res.merges.length * 0.01 + (newBest && res.best >= 32 ? 0.035 : 0)), D, 0.08); }
/* 🎨 gs-st4 START (sound) 🔊 */
function snd(code, old, o){ if(UISound.sfx) UISound.sfx(code, Object.assign({or: old}, o)); else if(old) UISound.play(old); }   // the old sound plays while a real one is not there yet
UISound.need && UISound.need(['body', 'win']);
/* 🎨 gs-st4 END */
function move(dir){
  if(!G || G.over || G.paused || G.busy) return;
  const before = cloneB(G.B), res = slide(G.B, dir);
  if(!res.moved){ UISound.did('land', 'soft', {size: .1, v: .5, or: 'tap'}); return; }
  if(G.L.undo){ G.hist.push({B: before, score: G.score, best: G.best}); if(G.hist.length > 30) G.hist.shift(); }
  G.moves++; G.score += Math.round(res.gained * famMult()); G.merges += res.merges.length;   // 🧑‍🤝‍🧑 24r-c ★ ×1.25 / ×1.5
  const added = G.race ? G.dice(() => addRandom(G.B)) : addRandom(G.B), g0 = G; G.bm++;   // 🏁 lk-mr2
  G.busy = true; setTimeout(() => { if(G === g0) G.busy = false; }, 90);
  render(false, true);
  const T = THEMES[G.theme], V = vfx(), up = res.best > G.best; famMoved(res, G.best);   // 🧑‍🤝‍🧑 24r-c
  snd('cloth', res.merges.length ? '' : 'tap', {v: .45});   /* 🔊 gs-st4: the tiles slide over the floury tray */
  if(res.merges.length){ if(up && res.best >= 16) snd('star.steel', res.best >= 64 ? 'success' : 'pop', {v: .8}); else UISound.did('land', 'soft', {size: Math.min(.7, lg(res.merges[0].v) * .08), v: .8, delay: .09, or: 'pop'}); /* 🔊 snd-7: dough on dough */ res.merges.forEach(m => { const el = G.els[m.id]; if(el && m.v >= 32 && !V) setTimeout(() => sparkle(el), 120); }); }
  if(res.best > G.best){ G.best = res.best; renderLadder(true); if(res.best >= 16) cheerSay(res.best >= 64 ? 'big' : 'goal', 'tile'); /* 📣 cs-4a */
    if(res.best >= 16){ const nm = T.names ? T.names[lg(res.best) - 1] : ''; showBanner('✨ New: ' + (T.fam ? famTxt(res.best) : picOf(res.best) + (nm ? ' ' + nm : '')) + ' (' + res.best + ')!', 'gold'); say((T.fam ? famWho(res.best) + '! ' : nm ? 'A ' + nm + '! ' : '') + res.best + '!'); } }
  if(V && res.merges.length) vfxMerge(res, up, dir);
  hud();
  if(!G.won && G.best >= G.L.goal){ G.won = true; setTimeout(() => finishGame('goal'), 450); return; }
  if(G.race){ RACE.tell(); if(!canMove(G.B)) raceFull(); return; }   // 🏁 lk-mr2
  if(!canMove(G.B)) setTimeout(() => finishGame('stuck'), 500);
}
function undo(){
  if(!G || G.over || !G.hist.length || G.undos <= 0) return;
  const h = G.hist.pop(); G.B = h.B; G.score = h.score; G.best = h.best; G.undos--; G.undosUsed++;
  UISound.play('pop'); layout(); renderLadder(); hud();
}
function renderLadder(bump){
  const T = THEMES[G.theme], top = lg(Math.max(G.L.goal, 2)), parts = [];
  for(let k = 1; k <= top; k++){ const v = Math.pow(2, k); parts.push('<span class="' + (v <= G.best ? 'got' : '') + (v === G.best ? ' top' : '') + (v === G.L.goal ? ' goal' : '') + '" title="' + v + '">' + (T.pics || T.fam ? picOf(v, T) : (v === G.L.goal || v === G.best ? v : '·')) + '</span>'); if(k < top) parts.push('<i>›</i>'); }
  $('ladder').innerHTML = parts.join(''); $('goal-txt').textContent = '🎯';
  if(T.fam) $('ladder').querySelectorAll('span[title]').forEach(sp => sp.classList.toggle('next', +sp.title === G.best * 2));   // 🧑‍🤝‍🧑 24r-c: who comes next
  if(bump){ const el = $('ladder').querySelector('.top'); if(el) el.scrollIntoView({block: 'nearest', inline: 'center'}); }
}
// swipes on the whole play screen, arrow keys, on-screen arrows
let sw = null;
$('scr-play').addEventListener('pointerdown', e => { if(e.target.closest('button') || (e.pointerType === 'mouse' && e.button)) return; sw = {x: e.clientX, y: e.clientY}; });
$('scr-play').addEventListener('pointerup', e => { if(!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if(Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });
$('scr-play').addEventListener('pointercancel', () => { sw = null; });
document.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => move(b.dataset.dir)));
/* ⌨️ ui-key2: KEYS (the list) is above BAR. A held key slides again after 0.3 s, by our own clock */
const SLIDE = {}; function slideKey(a, down){ clearTimeout(SLIDE[a]); if(!down) return; move(a); const again = () => { move(a); SLIDE[a] = setTimeout(again, 140); }; SLIDE[a] = setTimeout(again, 300); }
KEYS.bind({el: $('scr-play'), live: () => !!G && !G.over && !$('scr-play').classList.contains('hidden') && $('result').classList.contains('hidden'), on: (a, down) => { if(a === 'undo'){ if(down) undo(); } else if(a !== 'drag') slideKey(a, down); }});
document.addEventListener('keydown', e => { if(e.code === 'KeyZ' && (e.ctrlKey || e.metaKey) && !KEYS.isOpen() && G && !G.over && !$('scr-play').classList.contains('hidden') && $('result').classList.contains('hidden')){ undo(); e.preventDefault(); } });   /* Ctrl+Z stays for everybody, on any keyboard language */
paintKeys();
function elapsed(){ return G ? performance.now() - G.t0 - G.pausedTotal - (G.paused ? performance.now() - G.pausedAt : 0) : 0; }
function hud(){
  if(!G) return;
  if(G.race){ const l = Math.ceil(RACE.left()); BAR.score(G.merges ? G.best : 0); BAR.time(fmt(l * 1000), l <= 10); BAR.hide('c:moves'); return; }   // 🏁 lk-mr2: the biggest tile is what counts
  BAR.score(G.score.toLocaleString()); BAR.count('moves', '👆', G.moves, 'Moves');
  const u = $('undo-btn'); u.textContent = '↶' + (G.L.undo === Infinity ? '' : ' ' + G.undos); u.disabled = !G.hist.length || G.undos <= 0;
  if(lockHandle){ const l = lockHandle.remainingMs(); BAR.left(l, l < 120000); }
}
function toggleVoice(){ voiceOn = !voiceOn; savePrefs(); paintVoice(); if(!voiceOn) try{ speechSynthesis.cancel(); }catch(e){} }
function pauseGame(){ if(G && G.race) return;   /* 🏁 a race never stops */ if(G && !G.paused && !G.over){ G.paused = true; G.pausedAt = performance.now(); } }
function resume(){ if(G && G.paused && !G.over){ G.pausedTotal += performance.now() - G.pausedAt; G.paused = false; } }
function leavePlay(){
  if(G && G.race) return RACE.ask();   // 🏁 lk-mr2
  if(!G || G.over){ backToMenu(); return; }
  pauseGame();
  UI.confirm({icon: '◀', title: 'Leave this game?', body: 'This game will not be saved.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(ok) backToMenu(); else resume(); });
}
function backToMenu(){ famClear(); if(window.Cheer) Cheer.unmount(); clearInterval(timerId); try{ speechSynthesis.cancel(); }catch(e){} G = null; hideResult(); renderMenu(); showScreen('menu'); }

/* ================= FINISH ================= */
function finishGame(why){
  if(!G || G.over || G.race) return;
  G.over = true; clearInterval(timerId);
  const g = G, L = g.L, secs = Math.max(1, Math.round(elapsed() / 1000)), cleared = why === 'goal', T = THEMES[g.theme];
  if(L.hardcore) g.score *= 3;
  const stars = !cleared ? 0 : g.undosUsed === 0 ? 3 : g.undosUsed <= 3 ? 2 : 1;
  const stats = {merges: g.merges, bestTile: g.best, rounds: 1};
  if(L.challenge){
    // 🏔️ Challenge: kept on this device (best tile + score); not a level, so not sent as a level result.
    const cb = chLocal(); if(!cb || g.best > cb.tile || (g.best === cb.tile && g.score > cb.score)) try{ localStorage.setItem(chKey(), JSON.stringify({tile: g.best, score: g.score, at: Date.now()})); }catch(e){}
    if(g.score > 0) chSend({tile: g.best, score: g.score});
  } else if(g.score > 0) saveWin(S.player, g.lvl, {timeSec: secs, stars, score: g.score, theme: g.theme, cleared, stats});
  const nm = T.names ? T.names[lg(g.best) - 1] : T.fam ? famTxt(g.best) : '', pt = v => T.fam ? (famTxt(v) || '🙂') : picOf(v, T);   // 🧑‍🤝‍🧑 24r-c: words, not pictures, on the card
  cheerEnd(cleared); /* 📣 cs-4a */ famEnd(cleared); if(cleared && vfx()) FXB.win(T.fam ? null : T.col.slice(3), CELL * 0.7);
  if(cleared){ const pr = pick(PRAISE); party('🎉 ' + pr + ', ' + S.player + '!'); say(pr + ', ' + S.player + '! You made ' + L.goal + '!'); confetti(T.fam || !T.pics ? ['🔀', '⭐', '🎉', '👑', '🌈'] : ['🔀', '⭐', '🎉', picOf(L.goal, T), picOf(L.goal / 2, T)], 40); UISound.did('win', {or: 'success'}); }
  else { snd('soft.string', 'pop'); say('No more moves! Your best was ' + (nm ? 'the ' + nm + ', ' : '') + g.best + '.'); }
  setTimeout(() => {
    if(G !== g) return;
    const next = cleared && !L.challenge && g.lvl < 5, cb = L.challenge ? chBest() : null;
    GF.result({wrap: $('result'), card: $('result-card'), win: cleared, icon: cleared ? (T.fam ? FAM_TIER[famStep(g.best).tier].m || '🎉' : picOf(g.best, T)) : '🔀', title: cleared ? (L.challenge ? 'Challenge beaten!' : stars === 3 ? 'Perfect double up!' : 'Level passed!') : 'No more moves!',   /* 🧱 b3w2: the shared 🏁 card */
      sub: (!cleared ? '🎯 Make ' + L.goal + ' to pass. ' + pick(TIPS) : stars < 3 && !L.challenge ? '⭐⭐⭐ = no undo. ' + pick(TIPS) : '') + (L.challenge || g.score > 0 ? '' : ' Not saved — join some tiles to get a score.'),
      stars: cleared && !L.challenge ? stars : null, score: g.score,
      best: L.challenge ? 'Your best challenge: ' + (cb ? pt(cb.tile) + ' ' + cb.tile + ' · 🏆 ' + Number(cb.score).toLocaleString() : '—') + ' (saved for your family)' : null,
      stats: [[T.pics ? picOf(g.best, T) : T.fam ? (FAM_TIER[famStep(g.best).tier].m || '🙂') : '⭐', 'best ' + g.best + (nm ? ' (' + nm + ')' : '')], ['👆', g.moves + ' slides'], ['⏱', fmt(secs * 1000)]].concat(L.undo ? [['↶', g.undosUsed + ' undo']] : [], L.hardcore ? [['💀', '×3']] : []),
      save: !L.challenge && g.score > 0 ? 'Saving your score…' : null, buddy: {name: S.player, av: myAvatar(S.player)}, confetti: false,
      levels: () => backToMenu(), levelsText: '🎚️ Levels', again: () => startGame(g.lvl), againText: '🔁 Play again',
      next: next ? () => { const p = progressOf(S.player); p.unlocked = Math.max(p.unlocked, g.lvl + 1); S.progress[S.player] = p; startGame(g.lvl + 1); } : null, nextText: g.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next level ▶'});
    [['btn-levels', 'b-menu'], ['btn-again', 'b-again'], ['btn-next', 'b-next']].forEach(([x, y]) => { const e = $(x); if(e) e.id = y; });   // the old ids (tests, cheer)
    cheerFaces();   /* 📣 cs-4a: the crowd's faces on the card */
  }, cleared ? 1700 : 1000);
}
function party(text){ const p = document.createElement('div'); p.className = 'praise'; p.textContent = text; document.body.appendChild(p); setTimeout(() => p.remove(), 1600); }
function sparkle(el){ if(!el) return; const r = el.getBoundingClientRect(); for(let k = 0; k < 7; k++){ const s = document.createElement('div'); s.className = 'spark'; s.textContent = pick(['✨', '⭐', '💫']); const a = Math.random() * 6.28, d = 40 + Math.random() * 40; s.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px;--dx:' + Math.cos(a) * d + 'px;--dy:' + Math.sin(a) * d + 'px'; document.body.appendChild(s); setTimeout(() => s.remove(), 850); } }
let bannerTimer = 0;
function showBanner(text, kind){ const b = $('banner'); b.textContent = text; b.classList.toggle('gold', kind === 'gold'); b.classList.toggle('bad', kind === 'bad'); b.classList.add('on'); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.remove('on'), 2000); }


/* ================= SAVE ================= */
const PENDING_KEY = 'sp_doubleup_pending';
function readPending(){ try{ return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); }catch(e){ return []; } }
function writePending(list){ try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20))); }catch(e){} }
function flushPending(){ const list = readPending(); if(!list.length) return; writePending([]); list.forEach(w => google.script.run.withFailureHandler(() => writePending(readPending().concat([w]))).saveLevelResult(GAME_ID, w.name, w.lvl, w.extra)); }
function putNote(html){ const put = () => { const n = $('save-note'); if(n) n.innerHTML = html; return !!n; }; if(!put()) setTimeout(put, 1900); }
function saveWin(name, lvlIdx, extra, tries){
  tries = tries || 0;
  const p = S.progress[name] || (S.progress[name] = {unlocked: 0, tokens: [], best: []});
  if(extra.cleared) p.unlocked = Math.max(p.unlocked, lvlIdx + 1);
  google.script.run.withSuccessHandler(res => {
      const best = (p.best || []).slice(); if(res.best) best[lvlIdx] = res.best;
      S.progress[name] = {unlocked: res.unlocked, tokens: res.tokens, best}; flushPending(); putNote(saveText(res));
    }).withFailureHandler(err => {
      if(tries < 1){ setTimeout(() => saveWin(name, lvlIdx, extra, tries + 1), 1200); return; }
      writePending(readPending().concat([{name, lvl: lvlIdx, extra}])); putNote('⚠️ Could not save yet — it will be sent again next time.');
    }).saveLevelResult(GAME_ID, name, lvlIdx, extra);
}
function saveText(res){
  let h = res.newBadge ? '<span class="new-badge">🏅 New badge: ' + UI.esc(res.newBadge) + '</span>' : res.newHighScore && !res.firstTime ? '🎉 New high score!' : res.best && res.best.score ? 'Your best: 🏆 ' + Number(res.best.score).toLocaleString() : '✅ Score saved';
  const fe = res.feats; if(fe){ (fe.newTitles || []).forEach(t => { h += '<br><span class="title-new">🏷️ New title: ' + t.icon + ' ' + UI.esc(t.name) + '</span>'; }); (fe.newBadges || []).forEach(b => { h += '<br><span class="feat-new">' + b.medal + ' ' + b.icon + ' ' + UI.esc(b.name) + ' · ' + b.tierName + '</span>'; }); }
  return h;
}
function countUp(el, to, ms){ if(!el) return; const t0 = performance.now(); (function tick(now){ const p = Math.max(0, Math.min(1, (now - t0) / ms)); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString(); if(p < 1) requestAnimationFrame(tick); })(t0); }
/* 📣 CHEERSQUAD (cs-4a) START — the crowd beside the board (CheerSquad.html, 📣 Cheer chat). Don't remove: the Cheer chat re-applies it. */
// solo: you = side 0, the 😈 rival = side 1. Fans stand only where the bar, goals, board and controls leave room.
function cheerTaken(){ return Array.from(document.querySelectorAll('#gbar, #mr-strip, .top-btn, .goalrow, #board, #pad-side, #pad')); }
function cheerMount(){
  if(!window.Cheer || !G) return; Cheer.unmount(); const box = $('scr-play');
  Cheer.mount(box, {game: 'doubleup', players: [{name: S.player, side: 0, human: true}, {name: 'Rival', side: 1, human: false}], me: {name: S.player}, family: (S.players || []).map(p => p.Name), avatars: S.avatars || {}, mode: 'overlay',
    zones: () => Cheer.freeZones(box, cheerTaken), avoid: cheerTaken,
    clear: b => { const B = box.getBoundingClientRect(), F = $('board').getBoundingClientRect(), l = F.left - B.left, t = F.top - B.top; return !(b.r > l - 3 && b.l < l + F.width + 3 && b.b > t - 3 && b.t < t + F.height + 3); }});
}
// small wins get a 1.2 s breather so a cascade isn't a wall of cheers; big ones and the ends always play
function cheerSay(kind, why){ if(!kind || !window.Cheer || !Cheer.active() || !G) return; const now = performance.now();
  if(kind === 'goal' && (G.cheerAt || 0) > now - 1200) return; if(kind === 'big' && (G.cheerBig || 0) > now - 900) return;
  if(kind === 'goal') G.cheerAt = now; if(kind === 'big') G.cheerBig = now; Cheer.react(kind, {side: 0}); }
function cheerEnd(cleared){ if(window.Cheer && Cheer.active()) Cheer.react(cleared ? 'win' : 'lose', {side: 0}); }
function cheerFaces(){ setTimeout(() => { const card = $('result-card'); if(!card || !window.Cheer || !Cheer.active() || card.querySelector('.cs-faces') || $('result').classList.contains('hidden')) return;
  const c = Cheer.faces(5, {h: 54}); if(!c) return; const cap = document.createElement('div'); cap.className = 'cs-faces-cap'; cap.textContent = '📣 Your cheer squad';
  const at = card.querySelector('.res-btns'); if(!at) return; at.parentNode.insertBefore(c, at); at.parentNode.insertBefore(cap, at); }, 900); }
/* 📣 CHEERSQUAD END */
function showResult(html){ $('result-card').innerHTML = html; $('result').classList.remove('hidden'); cheerFaces(); /* 📣 cs-4a */ }
function hideResult(){ $('result').classList.add('hidden'); }
function confetti(list, count){ for(let i = 0; i < (count || 24); i++){ const e = document.createElement('div'); e.className = 'confetti'; e.textContent = pick(list); e.style.left = Math.random() * 100 + 'vw'; e.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; e.style.animationDelay = (Math.random() * .5) + 's'; document.body.appendChild(e); setTimeout(() => e.remove(), 3800); } }
function sessionQuery(){ let q = ''; if(S.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(S.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goGameroom(){ UI.back(WEBAPP_URL + '?page=gameroom' + sessionQuery(), 'rooms'); }   // 🧭 p1b: ◀ = where you came from (Gameroom if we don't know)

/* ================= BOOT ================= */
/* ================= 🏁 ONE-MINUTE RACE (lk-mr2, 📡 Multiplayer chat) — the same puzzle for 2 to 4 own phones; the room, the clock and the result card live in MinuteRace.html ================= */
const RACE = window.MinuteRace ? MinuteRace.game({game: 'DoubleUp', key: GAME_ID, title: '🔀 Double Up', page: 'doubleup', url: WEBAPP_URL + '?page=doubleup', levels: RACE_LEVELS, first: () => AGE_START[S.age] || 0,
  player: () => S.player, av: n => myAvatar(n), cover: () => DoubleCover, open: () => openCover(), menu: () => { if(G) backToMenu(); },
  tip: 'Same tiles for everyone. Make the biggest tile!', tip2: 'A full tray brings a fresh one.', unit: () => 'tile', tie: 'the higher score wins',
  look: {bg: 'linear-gradient(#7A3E1D,#C97B3C 60%,#F2C57C)', card: '#FFF8EA', ink: '#5A2E12', hot: '#FFE066', on: '#FFF8EA'},
  prep: (set, X) => startGame(Number(set.lv) || 0, X), go: () => { if(G){ G.t0 = performance.now(); G.busy = false; } },
  stop: () => { if(!G) return; hud(); G.over = true; clearInterval(timerId); cheerEnd(G.merges > 0); },
  count: () => ({n: G.merges ? G.best : 0, p: G.score, x: [G.moves, G.bi, G.bm, G.merges, trayTxt(G.B)]}), note: r => r.p.toLocaleString() + ' points · ' + (r.x[0] || 0) + (r.x[0] === 1 ? ' slide' : ' slides') + (r.x[1] ? ' · ' + (r.x[1] + 1) + ' trays' : ''),
  save: () => { if(G.merges) google.script.run.withFailureHandler(() => {}).saveFeats(S.player, GAME_ID, {merges: G.merges, rounds: 1}); }}) : null;
function boot(){
  UI.loading(GAME_ID);
  google.script.run.withSuccessHandler(d => {
      UI.loaded();
      S.players = d.players || []; S.progress = d.progress || {}; S.settings = d.settings || {}; S.avatars = d.avatars || {}; S.challenge = d.challenge || {};
      UISound.applySettings(S.settings);
      const lockOn = !(S.settings.ScreenTimeLockEnabled === 'FALSE' || S.settings.ScreenTimeLockEnabled === false);
      lockHandle = UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: pauseGame});
      flushPending();
      if(CURRENT_PLAYER && S.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else { renderPlayers(); showScreen('player'); }
    }).withFailureHandler(() => { UI.loaded(); UI.toast('Could not load players — check the connection', 'err'); renderPlayers(); showScreen('player'); })
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();

/* ✨ MODE SPOTLIGHT (modes-3): ?mode=<id> opens this game straight in that mode after the player pick · "✨ Also try" on the start page · started modes → UI.modeTried */
const MS_GAME = 'double-up';
function msOpen(id){
  if(id !== 'challenge') return; const c = document.getElementById('challenge-card'); if(c){ if(c.scrollIntoView) c.scrollIntoView({block: 'center'}); c.click(); }
}
function msNow(){ return ''; }
function msWrap(fn, idOf){ const f = window[fn]; if(typeof f !== 'function') return; window[fn] = function(){ try{ const id = idOf.apply(this, arguments); if(id && UI.modeTried) UI.modeTried(S.player || CURRENT_PLAYER, MS_GAME, id); }catch(e){} return f.apply(this, arguments); }; }
function msAfter(fn, after){ const f = window[fn]; if(typeof f !== 'function') return; window[fn] = function(){ const r = f.apply(this, arguments); try{ after.apply(this, arguments); }catch(e){} return r; }; }
msWrap('startGame', x => x === 'challenge' ? 'challenge' : '');
msAfter('choosePlayer', name => {
  if(!window.UI || !UI.modeLink) return;
  const id = UI.modeLink(MODE_LINK); if(id) msOpen(id);
  UI.alsoTry({game: MS_GAME, player: name, current: msNow, at: () => document.querySelector('#scr-menu .title'), open: msOpen});
});
/* ✨ END MODE SPOTLIGHT */
