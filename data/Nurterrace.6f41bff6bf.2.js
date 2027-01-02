
/* ================= ① config + boot ================= */
const GAME_ID = 'nurterrace', GAME_NAME = 'Nurterrace', GAME_ICON = '🪴', GAME_VERSION = '0.5';
const GAME_GOAL = 'A little friend is waiting in your garden!';
const GAME_STEPS = ['learn', 'understand', 'adapt'];
if(window.UI && UI.KINDS && !UI.KINDS[GAME_ID]) UI.KINDS[GAME_ID] = [GAME_ICON, 'Opening the garden gate', 'a-bounce'];
if(window.UI && UI.GAME_HELP) UI.GAME_HELP[GAME_ID] = ['Watch your pet. Its body tells you what it wants: food, play, a wash or a cuddle.',
  'Tap the button that fits. A wrong guess is fine, it shows you more.',
  'The basket holds every tool. You can stroke your pet at any time.'];
const WEBAPP_URL = SP_TV[0];
const CURRENT_PLAYER = SP_TV[1]; window.SP_PAGE = SP_TV[2];
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true});
const SESSION_START = Number(SP_TV[3]) || null;
const DURATION_MIN = Number(SP_TV[4]) || null;
const HOUSE = {players: [], settings: {}, avatars: {}, player: ''};
window.HOUSE_PLAYER = () => HOUSE.player || CURRENT_PLAYER;
const byId = id => document.getElementById(id);
const ART = ['garden', 'garden_things', 'keeper', 'face', 'care', 'food', 'sleep', 'bugs'].map(k => 'NurterraceArt_' + k);
function myAvatar(name){ const a = HOUSE.avatars[name || HOUSE.player]; return a ? fixAv(a) : defaultAvatar(name || HOUSE.player || GAME_ID); }
// one pet in the memory: the cover and the garden use the same puppet. kind = 'cat' … 'owl' (NurterraceKinds), look = 'baby', 'young_a' … 'adult_b'. Its own garden, food, bed and tools come with it (pet.things)
const KINDS = window.NurterraceKinds; let PET = null, PETIS = '', THINGS = {}; const artPic = k => { const i = new Image; i.src = window.NurterraceArt[k]; return i.decode().then(() => i); };
const thingsOf = kind => { const Q = KINDS[kind]; if(THINGS.kind !== kind){ const q = THINGS = {kind, all: artReady(Q.art).then(ok => { if(!ok) throw new Error('no things of ' + kind); return Promise.all(Q.pics.map(k => artPic(k).then(i => [k, i]))); }).then(Object.fromEntries)}; q.all.catch(() => { if(THINGS === q) THINGS = {}; }); } return THINGS.all; };
const thePet = (look, kind) => { if(!look || !kind) [kind, look] = (PETIS || 'cat baby').split(' '); const is = kind + ' ' + look; if(!PET || PETIS !== is){ PETIS = is; const c = PET = Promise.all([thingsOf(kind), artReady(NurterracePet.FILES(kind, look)).then(ok => { if(!ok) throw new Error('no pictures of ' + is); return NurterracePet.load(kind, look); })]).then(([things, q]) => { q.things = things; return q; }); c.catch(() => { if(PET === c) PET = null; }); } return PET; };
const keepPet = c => { PET = Promise.resolve(c); PETIS = c.kind + ' ' + c.st.look; const C = window.NurterraceCover; if(C){ C.pet = c; const G = c.things && c.things[KINDS[c.kind].garden]; C.garden = G || C.base; } };
const artFor = av => NurterraceKid.needsLash(av) ? ART.concat(['NurterraceArt_lash']) : ART;   // the eyes with lashes load only for an avatar that has them
// some picture files have a second or third part, because one file stays under 298 KB: 'cat_teen_b' + 'cat_teen_b_2'. They always come together
const PLUS = {cat_adult_a: 1, cat_adult_b_tail: 1, cat_teen_b: 1, food: 1, otter_care: 1, owl_adult_b: 1, owl_face_baby: 1, penguin_adult_b: 1, penguin_teen_a: 1, wear: 1};
const withPlus = list => list.flatMap(n => [n, ...Array.from({length: PLUS[n.replace('NurterraceArt_', '')] || 0}, (_, i) => n + '_' + (i + 2))]), artHere = list => withPlus(list).every(n => GameParts.has(n));
const artReady = list => new Promise(done => GameParts.need(withPlus(list), ok => done(ok && artHere(list))));
function renderPlayers(){
  const box = byId('player-list'); box.innerHTML = '';
  if(!HOUSE.players.length){ box.innerHTML = '<p>No players yet. Add one on the Dashboard first.</p>'; return; }
  HOUSE.players.forEach(p => { const b = document.createElement('button'); b.className = 'pk'; b.setAttribute('data-sound', 'pop');
    const c = document.createElement('canvas'); c.width = 168; c.height = 200; b.appendChild(c); b.insertAdjacentHTML('beforeend', '<div>' + UI.esc(p.Name) + '</div>');
    drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); b.onclick = () => choosePlayer(p.Name); box.appendChild(b); });
}
function choosePlayer(name){
  UI.rememberTheme(name, UI.applyTheme(UI.themeFor(HOUSE.settings, name), {kitOnly: true}));
  HOUSE.player = name; NUR.N.langFor(name); NUR.N.names(...HOUSE.players.map(p => p.Name)); byId('scr-player').classList.add('hidden'); byId('back-btn').classList.add('hidden'); openCover();
}
function changePlayer(){ renderPlayers(); byId('scr-player').classList.remove('hidden'); byId('back-btn').classList.remove('hidden'); }
function sessionQuery(){ let q = ''; if(HOUSE.player || CURRENT_PLAYER) q += '&player=' + encodeURIComponent(HOUSE.player || CURRENT_PLAYER); if(SESSION_START) q += '&sessionStart=' + SESSION_START; if(DURATION_MIN) q += '&durationMin=' + DURATION_MIN; return q; }
function goGameroom(){ UI.back(WEBAPP_URL + '?page=gameroom' + sessionQuery(), 'rooms'); }

/* ================= ② cover ================= */
let Cover = null;
function openCover(){
  if(Cover && Cover.who !== HOUSE.player){ Cover.destroy(); Cover = null; }
  if(!Cover){ Cover = GF.cover(document.body, {game: GAME_ID, title: GAME_NAME, icon: GAME_ICON, version: GAME_VERSION, story: GAME_GOAL, me: HOUSE.player, players: HOUSE.players, avatarOf: myAvatar,
      seats: {min: 1, max: 1}, steps: GAME_STEPS, lang: NurterraceThai.lang, logo: {place: 'centre', size: 0.42, min: 280, max: 560, tall: 0.36, freeMin: 300}, backTo: WEBAPP_URL + '?page=gameroom' + sessionQuery(), backKind: 'rooms', onPlay: startGame}); Cover.who = HOUSE.player;
    if(Cover.el){ const r = Cover.el.querySelector('.gf-help'); if(r) r.closest('.gf-row').insertAdjacentHTML('afterend', NUR.N.switches()); NurterraceThai.watch(Cover.el); } }
  Cover.show();
}
// ▶ Play (also the door the shared tests use). Nothing of the garden is shown before every picture is there.
async function startGame(){
  UI.loading(GAME_ID);
  const av = myAvatar(), ok = await artReady(artFor(av)); let up = false;
  if(ok) try{ up = await NUR.enter(av); }catch(e){ console.error('nurterrace: ' + (e && e.message)); }
  UI.loaded();
  if(up){ if(Cover) Cover.hide(); return; }
  UI.toast(NurterraceThai.say('📡 The garden pictures did not load. Check the internet, then tap ▶ Play again'), 'err');
}

/* ================= the garden ================= */
const NUR = (() => {
'use strict';
const A0 = () => window.NurterraceArt, {WEAR, SOFT} = NurterraceKid;
const box = byId('nur'), cv = byId('nur-c'), g = cv.getContext('2d'), say = byId('nur-say'), rowEl = byId('nur-row'), trayEl = byId('nur-tray');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), {sin, cos, abs, PI, hypot} = Math, INK = '#33164f';
// small drawn signs in front of the words (a name of a painted picture works too)
const sign = d => '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#4a2b14" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">' + d + '</g></svg>';
const SIGN = {
  gate: sign('<path fill="#8ed04b" d="M16 29V14M16 20C8 20 5 15 5 9c7 0 11 4 11 11zM16 16c0-7 4-11 11-11 0 7-4 11-11 11z"/>'),
  wear: sign('<path fill="#f2c063" d="M3 21c4-3 22-3 26 0-4 4-22 4-26 0zM9 19c0-12 14-12 14 0"/><path stroke="#4e9a4a" d="M9.500 16.500c4 1.500 9 1.500 13 0"/>'),
  paw: sign('<path fill="#ff9fc8" d="M16 16c5 0 8 5 7 8-1 4-5 2-7 2s-6 2-7-2c-1-3 2-8 7-8z"/><circle cx="6.500" cy="14" r="2.800" fill="#ff9fc8"/><circle cx="12.500" cy="8.500" r="3" fill="#ff9fc8"/><circle cx="19.500" cy="8.500" r="3" fill="#ff9fc8"/><circle cx="25.500" cy="14" r="2.800" fill="#ff9fc8"/>'),
  heart: sign('<path fill="#ff5c93" d="M16 27C4 19 4 8 11 7c3 0 5 3 5 5 0-2 2-5 5-5 7 1 7 12-5 20z"/>'),
  hand: sign('<path fill="#ffe3bd" d="M10 18V9a2.300 2.300 0 0 1 4.600 0v6V6.500a2.300 2.300 0 0 1 4.600 0V15V8a2.300 2.300 0 0 1 4.600 0v12c0 6-4 9-8 9s-6-2-8-5l-3.500-6c-1-2 1.700-3.700 3.400-2z"/>'),
  eye: sign('<path fill="#fff" d="M3 16c6-11 20-11 26 0-6 11-20 11-26 0z"/><circle cx="16" cy="16" r="5" fill="#4e9a4a"/><circle cx="16" cy="16" r="1.600" fill="#4a2b14"/>'),
  moon: sign('<path fill="#ffe08a" d="M21 4a12.500 12.500 0 1 0 7 17A11 11 0 0 1 21 4z"/>'),
  sun: sign('<circle cx="16" cy="16" r="6.500" fill="#ffd54a"/><path d="M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M7 25l2-2M23 9l2-2"/>'),
  star: sign('<path fill="#ffd54a" d="M16 4l3.700 7.700 8.300 1.100-6.100 5.800 1.500 8.300L16 22.900 8.600 26.900l1.500-8.300L4 12.800l8.300-1.100z"/>'),
  drop: sign('<path fill="#8fd6ff" d="M16 4c8 9 9 13 9 16a9 9 0 0 1-18 0c0-3 1-7 9-16z"/>'),
  drop_r: sign('<path fill="#f0506a" d="M16 4c8 9 9 13 9 16a9 9 0 0 1-18 0c0-3 1-7 9-16z"/>'), drop_y: sign('<path fill="#ffc928" d="M16 4c8 9 9 13 9 16a9 9 0 0 1-18 0c0-3 1-7 9-16z"/>'), drop_b: sign('<path fill="#4a8cf0" d="M16 4c8 9 9 13 9 16a9 9 0 0 1-18 0c0-3 1-7 9-16z"/>'),
  left: sign('<path fill="#ffd54a" d="M4 16L15 5v6h13v10H15v6z"/>'), right: sign('<path fill="#ffd54a" d="M28 16L17 5v6H4v10h13v6z"/>'),
  jump: sign('<path fill="#8ed04b" d="M16 3l9 9h-5v8h-8v-8H7z"/><path d="M7 27c5-3 13-3 18 0"/>'),
  turn: sign('<path stroke-width="4" d="M25 12A10.500 10.500 0 1 0 26 19"/><path fill="#ffd54a" d="M28 4v10H18z"/>'),
  wiggle: sign('<path stroke-width="4" stroke="#e0662c" d="M4 20c3-10 6-10 9 0s6 10 9 0 4-8 6-10"/>'),
  again: sign('<path stroke-width="4" d="M25 12A10.500 10.500 0 1 0 26 19"/><path fill="#8ed04b" d="M28 4v10H18z"/>'),
  egg: sign('<path fill="#ffb3d2" d="M16 4c6 0 10 8 10 14a10 10 0 0 1-20 0C6 12 10 4 16 4z"/><path d="M7 18l4-3 4 4 4-4 3 3 3-2"/>'),
  sprout: sign('<path d="M16 28V13"/><path fill="#8ed04b" d="M16 16C8 16 5 11 5 6c7 0 11 4 11 10zM16 13c0-6 4-9 11-9 0 6-4 9-11 9z"/><path d="M8 28h16"/>'),
  pen: sign('<path fill="#ffd54a" d="M6 26l2-7L21 6l5 5-13 13z"/><path d="M18 9l5 5"/>'),
  book: sign('<path fill="#8ed04b" d="M5 7c5-2 9-1 11 2v18c-2-3-6-4-11-2z"/><path fill="#fff6df" d="M27 7c-5-2-9-1-11 2v18c2-3 6-4 11-2z"/><path d="M20 14l3-.5M20 19l3-.5"/>'),
  seed: sign('<path fill="#ffe3ad" d="M16 11c5 1 8 6 7 11-1 6-13 6-14 0-1-5 2-10 7-11z"/><path fill="#8ed04b" d="M16 11c-1-5-5-7-9-6 0 4 4 7 9 6zM16 11c1-4 4-6 8-5 0 4-3 6-8 5z"/><path d="M12.500 19.500h7M16 16v7"/>'),
  stone: sign('<ellipse cx="16" cy="25" rx="11" ry="4.500" fill="#b9b3a6"/><ellipse cx="16" cy="17.500" rx="8" ry="4" fill="#cfc8b8"/><ellipse cx="16" cy="10" rx="5" ry="4" fill="#e2dccb"/>'),
  ok: sign('<path stroke="#2f8a3a" stroke-width="5" d="M6 17l7 7L26 8"/>')};
let sayT = 0; const tell = (icon, text, sec) => { const pic = !SIGN[icon] && IM, k = icon + '|' + text; if(say._h !== k){ say._h = k; say.innerHTML = (pic ? '' : SIGN[icon] || SIGN.paw) + '<span>' + UI.esc(text) + '</span>'; if(pic){ const c = picCv(icon, 72); c.style.cssText = 'width:30px;height:30px;flex:none'; say.prepend(c); } say.insertAdjacentHTML('beforeend', (N.EAR || '').replace('<svg', '<svg class="ear"')); if(N.heard) N.heard(text); } say.classList.remove('off'); sayT = T + (sec || 5); };
const quiet = () => { sayT = 0; say.classList.add('off'); };
// a painted picture (or a sign put together from painted pictures) on its own small canvas: for lids, the bubble and the words
function picCv(k, n){ const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; signOn(x, k, n); return c; }
function signOn(x, k, n){ const put = (p, cx, cy, w, r = 0) => { const i = IM[p]; if(!i) return; const q = i.width > i.height ? w : w * i.width / i.height, h = q * i.height / i.width; x.save(); x.translate(cx * n, cy * n); x.rotate(r); x.drawImage(i, -q * n / 2, -h * n / 2, q * n, h * n); x.restore(); };
  if(IM['sign_' + k]) put('sign_' + k, .5, .5, .98);
  else if(k === 'tools') put('basket', .5, .5, .96);
  else put(k, .5, .5, .94); }

/* ---------- ③ the stage: one unit K = 1 avatar unit, the avatar with hat is about 92 units tall. W = where things stand (sideways the buttons keep their column), VW = the whole picture ---------- */
let W = 0, VW = 0, H = 0, D = 1, K = 2, Kb = 2, Z = 1, GY = 0, bg = null, bgOld = null, T = 0, last = 0, dt = 0, on = false, raf = 0, av = null, pet = null, IM = null, story = null, slow = .016, hold = false, X = null;
const sky = {y: 0, h: 1, tint: null, mix: 1};
function size(force){
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if(!w || !h) return false;
  if(w === VW && h === H && d === D && bg && !force) return true;
  const ow = W; VW = w; H = h; D = d; const up = H >= VW;
  const top = byId('gbar').getBoundingClientRect().bottom, r = rowEl.getBoundingClientRect(), b0 = box.getBoundingClientRect(); box.style.setProperty('--bar', Math.round(top - b0.top - (parseFloat(getComputedStyle(byId('gbar')).top) || 0)) + 'px');
  W = up ? VW : Math.round(r.left - b0.left - 2);
  const floor = up ? r.top - b0.top : H; N.top = up ? top + 90 : top + 6;
  Kb = Math.min(H < 480 ? (H - 34) * .84 / 92 : ((up ? floor + 24 : H) - top - (up ? 70 : 58)) * .8 / 92, W / 136); K = Kb * Z;
  GY = up ? floor - Math.max(20, 9 * Kb) : H - Math.max(18, H * .085);
  cv.width = Math.round(VW * D); cv.height = Math.round(H * D); if(ow){ A.x *= W / ow; P.x *= W / ow; }
  back(); N.sync(); SOFT.k = Math.min(7, Math.max(2, Math.ceil(Kb * D * 1.2))); NurterraceKid.warm(av, ''); NurterraceKid.warm(av, 'keeper'); return true;
}
// which part of a wide garden an upright phone shows: every garden has its best place (the owl's only on a phone)
const cropOf = () => { const q = KINDS[pet.kind]; return q.bird && VW >= H ? .5 : q.crop; };
// the painted garden with a few things standing in it, drawn once for every screen size and every time of the day
// many things can ask for a new garden picture in one moment (new light, pots away, a stone). It is painted once, right before the next picture (nur-q1)
let stale = false; const back = () => { if(bg) stale = true; else garden(); };
function garden(){ stale = false;
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const c = bg.getContext('2d'); c.scale(D, D); c.imageSmoothingQuality = 'high';
  const G = IM.garden, s = Math.max(VW / G.width, H / G.height); c.fillStyle = '#cfe9c4'; c.fillRect(0, 0, VW, H); sky.h = G.height * s; sky.y = (H - sky.h) * .82; N.gardenTo(c, (VW - G.width * s) * cropOf(), sky.y, G.width * s, sky.h); if(H > VW && H * D > G.height * 1.35) N.tallGarden().then(now => { if(now && bg && IM.garden === G) N.newGarden(); });
  if(N.ownGarden) N.ownGarden(c); const Y = GY - 24 * Kb, no = pet.kind !== 'cat' ? 'all' : N.bare || '', th = (n, x, y, w) => { if(no === 'all' || no.includes(n)) return; const i = IM[n], h = w * i.height / i.width; c.fillStyle = 'rgba(30,70,30,.22)'; c.beginPath(); c.ellipse(x, y - w * .03, w * .46, w * .09, 0, 0, 7); c.fill(); c.drawImage(i, x - w / 2, y - h, w, h); };
  th('lantern', W * (N.S && N.S.home ? .1 : .4), Y - 2 * Kb, 18 * Kb); th('moss_stool', W * .93 - 6 * Kb, Y, 17 * Kb); if(W > H) th('watering_can', W * .93 - 27 * Kb, Y - Kb, 14 * Kb); if(W > H * 1.3) th('basket', W * .055, Y + 2 * Kb, 13 * Kb);
  if(N.stone) N.stone(c, Y, N.bare || '');
  if(sky.tint){ c.globalCompositeOperation = 'multiply'; const L = c.createLinearGradient(0, 0, 0, H); sky.tint.forEach((q, i) => L.addColorStop(i / (sky.tint.length - 1), q)); c.fillStyle = L; c.fillRect(0, 0, VW, H); }
}
// another time of the day: the new light glides in over the old one
const light = (tint, now) => { if(String(tint) === String(sky.tint)) return; sky.tint = tint; if(!bg) return; bgOld = now ? null : bg; sky.mix = now ? 1 : 0; back(); };
const bare = v => { if((N.bare || '') === (v || '')) return; N.bare = v; if(bg) back(); };

/* the lids. row([{id, pic | svg, word, dis, hint}]) shows them, N.take() tells which one was tapped */
let rowKey = ''; function row(list){ const key = JSON.stringify(list); if(key === rowKey) return; rowKey = key; rowEl.replaceChildren(...list.map(lid)); }
function lid(o){ const b = document.createElement('button'); b.type = 'button'; b.className = 'lid' + (o.hint ? ' hint' : ''); b.dataset.id = o.id; b.dataset.sound = 'none'; b.disabled = !!o.dis; b.setAttribute('aria-label', o.say || o.word); const i = document.createElement('i'); if(o.svg) i.innerHTML = SIGN[o.svg]; else i.append(picCv(o.pic || o.id, 132)); const w = document.createElement('b'); w.textContent = o.word; b.append(i, w); return b; }
const lit = (id, v = true) => { const b = rowEl.querySelector('[data-id="' + id + '"]'); if(b) b.classList.toggle('lit', v); }, hint = id => rowEl.querySelectorAll('.lid').forEach(b => b.classList.toggle('hint', b.dataset.id === id));
let picked = ''; const take = () => { const v = picked; picked = ''; return v; };
function tray(list){ trayEl.classList.toggle('hidden', !list); if(list) trayEl.replaceChildren(...list.map(lid)); }
const press = e => { const b = e.target.closest('.lid'); if(!b || b.disabled || !on) return; UISound.did('pick', 'stone', {size: .2}); if(b.dataset.id === 'garden'){ tray(null); N.garden(); return; } if(b.dataset.id === 'tools'){ const open = trayEl.classList.contains('hidden'); tray(open && N.tools ? N.tools() : null); return; } tray(null); picked = b.dataset.id; if(picked === 'leave') N.leave = true; if(N.onPick) N.onPick(picked); };
rowEl.addEventListener('click', press); trayEl.addEventListener('click', press);

/* ---------- ④ the avatar: every pose field glides to its goal; the poses are the app's own rig ---------- */
const DEF = {armL: .15, armR: .15, legL: 0, legR: 0, elbowL: 0, elbowR: 0, kneeL: 0, kneeR: 0, footL: 0, footR: 0, bend: 0, rot: 0, dy: 0, sx: 1, sy: 1, reach: 1};
const A = {x: 0, dir: 1, cur: {...DEF}, goal: {}, rate: 12, walkT: 0, eyes: 'open', mouth: 'smile', side: -1, dressed: false, rub: 0, aim: null, poke: null, spot: null, step: 0, thr: 0};
const P = {x: 0, flip: 1, clock: 0, rate: 1, run: false, act: null, w: 0, lean: 0, zone: '', poke: null, hop: 0, look: null, mouth: '', love: 0, hold: 0, after: 0, t0: 0, lv: 0, away: 0, xa: null, xbr: 0, xsit: 0, nod: 0, tilt: 0, shake: 0, raise: 0, lift: '', dip: 0, munch: 0, nose: 0, air: 0, rot: 0, sink: 0, carry: false, hide: false, wing: 0, swim: 0, slide: 0, jug: 0, puff: 0, cheek: 0};
const STAND = {}, KNEEL = {legR: -1.45, kneeR: 1.45, legL: -.2, kneeL: 1.35, dy: 10, bend: .12, armL: .5}, CHEER = {armL: 2.9, armR: 2.9, dy: -5, sy: 1.05};
// hello wave: the arm on the cat's side goes up beside the head and swings from the elbow
const wavePose = t => { const s = sin(t * (calm ? 6 : 11)); return {armL: -2.05 - .08 * s, elbowL: -.72 - .42 * s, armR: .18, rot: .035 + .02 * s, bend: -.03, sy: 1.015}; };
const mixP = (a, b, q) => { const o = {}; for(const f in DEF) o[f] = (a[f] ?? DEF[f]) + ((b[f] ?? DEF[f]) - (a[f] ?? DEF[f])) * q; return o; };
const pose = (p, rate = 12) => { A.goal = p; A.rate = rate; };
// where the front hand is (same maths as the kit), and the arm that brings it to a point
const ss = v => { const u = cl((Math.max(0, v) - .6) / .8, 0, 1); return u * u * (3 - 2 * u); };
function hand(p, armR = p.armR, reach = p.reach){ let x = 10 - 20 * (1 - ss(armR)) + sin(armR) * 8 * reach, y = -42 + cos(armR) * 8 * reach; const a2 = armR + p.elbowR; x += sin(a2) * 8 * reach; y += cos(a2) * 8 * reach;
  const c = cos(p.bend), s = sin(p.bend), X = x * c - (y + 20) * s, Y = x * s + (y + 20) * c - 20, c2 = cos(p.rot), s2 = sin(p.rot); return [(X * c2 - Y * s2) * p.sx, (X * s2 + Y * c2) * p.sy + p.dy]; }
const handPx = () => { const h = hand(A.cur); return [A.x + h[0] * K * A.dir, GY + h[1] * K]; };
function reachTo(p, x, y, old){ p = {...DEF, ...p}; const tx = (x - A.x) / K * A.dir, ty = (y - GY) / K; let b = 1e9, ba = .8, br = 1;
  for(let a = -.3; a < 2.75; a += .05) for(let r = .75; r <= 2.15; r += .1){ const h = hand({...p, elbowR: 0}, a, r), d = hypot(h[0] - tx, h[1] - ty) + abs(r - 1) * 1.2 + (old == null ? 0 : abs(a - old) * 9); if(d < b){ b = d; ba = a; br = r; } }
  return {...p, armR: ba, elbowR: 0, reach: br}; }
// stroking: the arm is aimed once at the place, then slides to and fro along its own line, so the hand never jumps
function rubArm(b, x, y, a = 1){ const o = A.aim, s = sin(T * (calm ? 5 : 10.5)); A.rub = s * a; if(!o || T - o.t > .2 || hypot(o.x - x, o.y - y) > 2.5 * K || o.k !== K) A.aim = {x, y, k: K, p: reachTo(b, x, y, o && T - o.t <= .2 && hypot(o.x - x, o.y - y) < 14 * K ? o.p.armR : null)};
  A.aim.t = T; const p = A.aim.p; return {...b, armR: p.armR + .05 * cos(T * (calm ? 5 : 10.5)) * a, elbowR: 0, reach: Math.max(.88, p.reach) + .17 * s * a}; }
// where the avatar rubs by itself: the cheek of a big pet, the back of a baby
function rubSpot(r){ const n = pet.st.look === 'baby' ? 'body_c' : 'head_c', h = pet.R.by[n], l = A.side < 0, q = r || {part: n, x: h.x + h.w * (n === 'body_c' ? (l ? .36 : .64) : l ? .08 : .92), y: h.y + h.h * (n === 'body_c' ? .36 : .93)}, c = pet.at(q.part).transformPoint({x: q.x, y: q.y}); return [c.x / D, c.y / D]; }
// the avatar reaches to a point beside the pet
const reachAt = (x, y, back = 13) => { const ax = cl(x - back * K, 13 * K, Math.max(13 * K, P.x - petW() * .44)); A.x += cl(ax - A.x, -90 * K * dt, 90 * K * dt); A.dir = 1; pose(reachTo((GY - y) / K > 60 ? STAND : KNEEL, x, y), 18); };
const drawKid = only => { const walk = A.walkT > 0, p = A.cur; WEAR.on = A.dressed ? 'keeper' : ''; WEAR.handR = A.poke && T - A.poke.t < .34 ? 'point' : A.grip ? 'grip' : 'open'; WEAR.rub = !!A.rub;
  NurterraceKid.draw(g, {name: '', av: WEAR.dress(av), dir: A.dir, walkT: A.walkT}, A.x * D, GY * D, K * D, {t: T, still: false, pose: Object.assign(walk ? {} : {...p}, {eyes: A.eyes, mouth: A.mouth, handR: 'mitt', handL: 'mitt'})}, only); };

/* ---------- ⑤ the pet: extra moves on top of the puppet's own ---------- */
const SZ = () => pet.size, petK = () => SZ().fr * 82 * K / (SZ().top * pet.R.big), petW = () => petK() * pet.R.big * SZ().w, petH = () => SZ().fr * 82 * K;
const px = (part, x, y) => { const c = pet.at(part).transformPoint({x, y}); return [c.x / D, c.y / D]; };
const headPx = () => { const h = pet.R.by.head_c; return px('head_c', h.x + h.w / 2, h.y + h.h * .1); };
const mouthPx = (d = 100) => px('head_c', ...pet.mouthAt(d));
function petPose(q, t){ const B = q.A, bird = pet.bird, add = (n, v) => B[n] = (B[n] || 0) + v, foot = (n, v) => { if(bird && n.startsWith('foot')){ q.up[n] = (q.up[n] || 0) + abs(v) * 2; add(n, v * .4); } else add(n, v); }, arm = B.arm_l != null && !pet.R.by.leg_front_l ? 'arm_l' : 'leg_front_l', w = P.w; q.dx = 0; q.flip = P.flip;
  if(w > .01){ add('head_c', (P.lean * 7 + 1.2 * sin(t * 3) + 2.4 * A.rub) * w); q.br += (calm ? 0 : .006 * sin(t * 46)) * w; add('tail_c', 6 * sin(t * 2.4) * w); }   // it leans into the hand and purrs
  if(P.poke){ const u = (T - P.poke.t) / .6; if(u >= 1) P.poke = null; else { const k = sin(u * PI), z = sin(u * 28) * (1 - u), n = P.poke.part;
    switch(P.poke.zone){ case 'ears': add(n, 20 * z); add('head_c', -P.lean * 4 * k); break; case 'tail': add('tail_c', 24 * z); break; case 'paws': foot(n, -24 * k); break; case 'wings': add(n, (n.endsWith('_l') ? -1 : 1) * 34 * abs(z)); break; case 'body': q.dy -= 16 * abs(z); add('head_c', 5 * z); q.br -= .05 * k; break; default: add('head_c', -P.lean * 9 * k); q.dy -= 8 * k; } } }
  const gr = cl((P.lv - 6) / 5, 0, 1); if(gr > 0){ add('ear_l', 20 * gr); add('ear_r', -20 * gr); add('head_c', P.lean > 0 ? -7 * gr : 7 * gr); q.br -= .012 * gr; }   // too many taps: the ears go back
  if(P.hop > 0) q.dy -= 70 * abs(sin(P.hop * PI * 2));
  if(P.raise > 0) foot(bird ? 'foot_l' : arm, -34 * P.raise + 8 * sin(t * 16) * P.raise);
  if(bird){ const baby = pet.st.look === 'baby', v = P.wing * (baby ? 46 : 26) + (P.air > 0 ? 34 + 10 * sin(t * 30) : 0) + 16 * abs(sin(t * 30)) * P.shake; if(v > .5){ add('wing_l', -v); add('wing_r', v); } if(P.swim) q.rock += 4 * sin(t * 7); if(P.slide > 0){ q.rock -= 78 * P.slide; q.dy -= pet.size.w * .33 * P.slide; } }
  else { if(P.swim){ add('body_c', 2.6 * sin(t * 7)); add('tail_c', 16 * sin(t * 7 - .8)); add('leg_front_l', 22 * sin(t * 9)); add('leg_front_r', -22 * sin(t * 9)); } if(P.jug){ add(arm, (arm === 'arm_l' ? -12 : 62) * P.jug); add('head_c', 5 * P.jug); } if(P.dip > 0 && pet.kind === 'otter' && !pet.R.sits){ const k = pet.st.look === 'baby' ? 12 : 18; add('body_c', -k * P.dip); add('head_c', -k * P.dip); } }
  if(pet.kind === 'chipmunk') N.cheekNow(P.cheek); if(P.puff > 0) q.br += .03 * P.puff;
  if(P.xa) for(const n in P.xa) add(n, P.xa[n]); if(P.xbr) q.br += P.xbr; if(P.xsit) q.sit = Math.max(q.sit || 0, P.xsit); if(P.nod) add('head_c', -11 * P.nod); if(P.tilt) add('head_c', P.tilt);
  if(P.air > 0){ q.dy -= P.air / (petK() * pet.R.big); q.br += .035; if(!bird){ add('leg_front_l', 22); add('leg_front_r', 26); add('leg_back_l', -18); add('leg_back_r', -20); } }
  if(P.shake > 0){ add('head_c', 14 * sin(t * 42) * P.shake); add('tail_c', 20 * sin(t * 38) * P.shake); q.br += .03 * sin(t * 40) * P.shake; }
  if(P.dip > 0){ q.sit = Math.max(q.sit, .75 * P.dip); add('head_c', -4 * P.dip + (P.munch ? 2.4 * sin(t * 20) : 0) + (P.nose ? 1.6 * sin(t * 26) : 0)); } }
// many taps in a row: the FACE tells it, step by step. No counter, no warning
const STEPS = [[0, 'wide', 'open', [-10, 0]], [7, 'open', 'smile', [-2, 0]], [9.5, 'half', 'sad', [4, -16]], [12.5, 'half', 'sad', [7, -26]]];
function petFace(){ const s = pet.st; let m = 'Idle', e = 'Auto', o = 'Auto', b = null;
  if(P.run) m = 'Walk'; if(P.act) m = P.act;
  else if(P.away > T){ e = 'sleep'; o = 'sad'; b = [6, -26]; }
  else if(P.poke || P.lv > 6.5){ const f = STEPS.filter(x => P.lv >= x[0]).pop(); e = P.poke && P.poke.zone === 'cheeks' && P.lv < 7 ? 'happy' : f[1]; o = f[2]; b = f[3]; if(P.lv >= 7 && P.lv < 9.5) e = P.lean > 0 ? 'left' : 'right'; }
  else if(P.carry){ e = 'happy'; o = 'smile'; }
  else if(P.w > .25){ e = P.look && X && X.face ? P.look : 'happy'; o = P.zone === N.fav ? 'open' : 'smile'; }
  else if(P.munch){ e = P.look === 'sleep' ? 'sleep' : 'happy'; o = sin(P.clock * 20) > 0 ? 'eat' : 'smile'; }
  else if(P.look){ e = P.look; o = P.mouth || 'smile'; }
  s.move = m; s.eyes = e; s.mouth = o; s.brow = b; s.t0 = P.t0; s.wear = N.wearNow(); if(pet.kind === 'owl') s.wing = P.wing > .4 || P.air > 0 || /Happy|Play/.test(m) ? 'Open' : 'Folded'; }
// extra turns on top of the pet's own moves: ex({part: angle}); still() ends all of them
const ex = o => { P.xa = o; }, still = () => { P.xa = null; P.xbr = P.xsit = P.nod = P.tilt = P.shake = P.raise = P.hop = P.dip = P.munch = P.nose = P.air = P.rot = P.sink = P.wing = P.swim = P.slide = P.jug = P.puff = P.cheek = 0; P.look = null; P.mouth = ''; P.run = false; P.act = null; P.rate = 1; P.carry = false; };
// little things in the air
let bits = []; const pop = (k, x, y, c, s = 1, o = {}) => { if(bits.length < 80) bits.push({k, x, y, c, s, a: 0, l: 1.2, vx: (Math.random() - .5) * 36, vy: calm ? 20 : 55 + Math.random() * 30, gr: 0, r: Math.random() * 6, ...o}); };
const hearts = (n, x, y) => N.fx.hearts(n, x, y), splash = (x, y, n) => N.fx.splash(x, y, n), dust = (x, y, n = 6) => N.fx.puffs(x, y, n, '#fff3d6');   // painted in NurterraceFX
function drawBits(){ bits = bits.filter(b => (b.a += dt) < b.l); for(const b of bits){ const u = b.a / b.l; b.vy -= b.gr * dt; b.x += b.vx * dt; b.y -= b.vy * dt; g.save(); g.translate(b.x + (b.gr ? 0 : 4 * sin(b.a * 5 + b.r)), b.y); const s = b.s * Math.min(1, u * 6); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - u) * 2.5); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 3; g.fillStyle = b.c; g.beginPath(); if(N.fx.bit(b)){ g.restore(); continue; }
  if(b.k === 'z'){ g.strokeStyle = '#4b3a86'; g.lineWidth = 7; g.moveTo(-6, -7); g.lineTo(6, -7); g.lineTo(-6, 7); g.lineTo(6, 7); g.stroke(); g.strokeStyle = b.c; g.lineWidth = 3.4; g.stroke(); }
  else if(b.k === 'hair'){ g.rotate(b.r + b.a * 3); g.strokeStyle = INK; g.lineWidth = 4.5; g.arc(0, 0, 6, 0, 1.8); g.stroke(); g.strokeStyle = b.c; g.lineWidth = 2.2; g.stroke(); }
  else if(b.k === 'burr'){ g.rotate(b.a * 6); g.strokeStyle = INK; g.lineWidth = 2.4; for(let i = 0; i < 8; i++){ const a = i * .785; g.moveTo(0, 0); g.lineTo(cos(a) * 7, sin(a) * 7); } g.stroke(); g.beginPath(); g.arc(0, 0, 4.4, 0, 7); g.fill(); }
  else if(b.k === 'air'){ g.strokeStyle = 'rgba(255,255,255,.95)'; g.moveTo(-10, 0); g.quadraticCurveTo(-3, -5, 3, 0); g.quadraticCurveTo(8, 4, 12, 0); g.stroke(); }
  else if(b.k === 'chip'){ g.rotate(b.a * 7); g.strokeStyle = INK; g.moveTo(-5, -5); g.lineTo(5, -5); g.lineTo(0, 8); g.closePath(); g.stroke(); g.fill(); }
g.restore(); } }
// pictures on the stage. pic: x = middle, y = bottom · tool: x, y = the point ax, ay of the picture · soil: the soft shadow under a thing
const flat = () => g.setTransform(D, 0, 0, D, 0, 0);
const pic = (n, x, y, w, o = {}) => { const I = IM[n], h = w * I.height / I.width, i = NurterraceMip(I, w * D / I.width); flat(); g.imageSmoothingQuality = 'medium'; g.globalAlpha = o.a ?? 1; if(o.r || o.f){ g.translate(x, y - h / 2); g.rotate(o.r || 0); if(o.f) g.scale(-1, 1); g.drawImage(i, -w / 2, -h / 2, w, h); } else g.drawImage(i, x - w / 2, y - h, w, h); g.globalAlpha = 1; return h; };
const soil = (x, y, w) => { flat(); g.fillStyle = 'rgba(30,60,40,.22)'; g.beginPath(); g.ellipse(x, y, w * .46, w * .09, 0, 0, 7); g.fill(); };
// the cat at a given base (the glass of the bug search draws it a second time)
const petBase = () => { const r = P.rot || 0; let b = new DOMMatrix().scale(D).translate(P.x + (P.dx || 0), GY + (P.dy || 0) + P.sink * petH()); if(r) b = b.translate(0, -petH() * .45).rotate(r).translate(0, petH() * .45); return b.scale(petK()); };
const petDraw = base => { pet.st.bare = !!P.rot || P.sink > .01 || P.slide > .1 || !!P.noShade; const draw = () => pet.draw(g, P.clock, base || petBase()); if(N.fx) N.fx.petDraw(draw, base); else draw(); };

/* ---------- ⑥ small moves every story is made of, one step a frame ---------- */
function* wait(s){ const e = T + s; while(T < e) yield; }
function* act(sec, f){ const t0 = T; let u = 0; while(u < 1){ u = Math.min(1, (T - t0) / sec); f(u, T - t0, Math.min(1, u * 5, (1 - u) * 5)); yield; } }   // f(part done, seconds, soft start and end)
function* walkTo(x, v = 1){ const d = Math.sign(x - A.x); if(abs(x - A.x) < 4) return; A.dir = d; while((x - A.x) * d > 2){ A.x += d * Math.min(62 * K * v * dt, abs(x - A.x)); A.walkT += dt * v; yield; } A.walkT = 0; }
function* catTo(x, v = 1, brake){ const d = Math.sign(x - P.x); if(abs(x - P.x) < 4) return; P.flip = -d; P.run = true; P.rate = v; let n = 0; const sl = brake ? 11 * K : 0; while((x - P.x) * d > 2 + sl){ P.x += d * Math.min(58 * K * v * dt, abs(x - P.x)); if((n += dt) > .24){ n = 0; UISound.did('step', 'grass', {size: .05, often: true}); } yield; } P.run = false; P.rate = 1;
  if(sl){ const x0 = P.x; UISound.did('slide', 'soft', {size: .3}); dust(P.x - d * petW() * .3, GY - K, 5); yield* act(.34, u => { const e = 1 - (1 - u) ** 2; P.x = x0 + (x - x0) * e; P.rot = -d * 9 * sin(u * PI); P.xsit = .45 * sin(u * PI); }); P.rot = P.xsit = 0; P.x = x; } }
function* waveFor(sec){ const t0 = T; UISound.did('swing', 'air', {size: .2}); while(T < t0 + sec){ pose(wavePose(T - t0), 16); yield; } }
const catMax = () => W - petW() * .98, gap = () => petW() * .5 + 17 * K, home = () => W * (W < H ? .66 : .62);
const hop = () => { P.hop = .001; UISound.did('land', 'grass', {size: .15, delay: .25}); };
const leaves = () => { for(let i = 0; i < 16; i++) pop(i % 3 ? 'leaf' : 'star', A.x + (Math.random() - .5) * 34 * K, GY - Math.random() * 78 * K, ['#8ed04b', '#ff9fc8', '#ffd54a'][i % 3], 1.1, {vx: (Math.random() - .5) * 130, vy: 30 + Math.random() * 60, gr: 60}); };
// both come together for a care game: the cat at x, the avatar kneels at its left
function* meet(x, back = 1){ pose(STAND); if(A.x < 0) A.x = 0; A.grip = false; yield* wait(.15); const ax = Math.max(15 * K, x - petW() * .5 - back * 17 * K), go = walkTo(ax, 1.4), run = catTo(x, 1.5); let a = true, b = true; while(a || b){ if(a) a = !go.next().done; if(b) b = !run.next().done; yield; } P.flip = 1; A.side = -1; A.dir = 1; pose({...KNEEL, armR: .9}, 9); yield* wait(.2); }
function* cheer(icon, text, sec = 1.9){ quiet(); tell(icon, text, sec + 2); P.look = null; P.mouth = ''; P.act = 'Happy'; P.t0 = P.clock; A.eyes = 'happy'; A.mouth = 'open'; pose(CHEER, 14); UISound.did('land', 'grass', {size: .15}); N.cry('happy', .15); N.fx.cheer(/^(tub|drop|shower|mist_bottle|bubble_wand)$/.test(icon)); yield* wait(sec); P.act = null; A.eyes = 'open'; A.mouth = 'smile'; pose(STAND); }
// into the garden: own clothes, a spin, garden clothes. Short = a later visit of the same day
function* comeIn(short){ A.x = -30 * K; A.dir = 1; A.side = -1; A.dressed = false; pose(STAND); tell('gate', short ? 'Back in your garden!' : 'You come into your garden.'); yield* walkTo(W * .2, short ? 1.4 : 1);
  if(!short) tell('wear', 'Garden clothes on!'); yield* wait(.25); A.eyes = 'happy'; UISound.did('open', 'soft', {size: .6});
  for(let i = 0; i < 4; i++){ A.dir *= -1; if(i === 2){ A.dressed = true; leaves(); UISound.did('appear'); } yield* wait(.11); }
  A.dir = 1; pose(CHEER, 18); A.mouth = 'open'; yield* wait(short ? .4 : .75); A.eyes = 'open'; A.mouth = 'smile'; pose(STAND); }
function* hello(short){
  P.x = Math.min(catMax(), home() + 30 * K); P.flip = 1; P.look = 'left'; yield* comeIn(short); yield* meetUp(short); }
function* meetUp(short){ P.look = 'wide';
  tell('hand', 'Hello, ' + N.nm(N.kd().little) + '!'); A.mouth = 'open'; A.eyes = 'happy'; yield* waveFor(short ? 1 : 1.75); A.eyes = 'open';
  P.mouth = 'open'; hop(); N.cry('hello'); yield* wait(.6); tell('paw', N.Nm() + ' knows you!'); UISound.did('good'); pose(STAND); A.mouth = 'smile'; P.look = null; P.mouth = '';
  yield* catTo(Math.min(catMax(), Math.max(A.x + gap(), W * .42)), 1.5); yield* walkTo(P.x - gap() + 2 * K, 1.2); if(short) return;
  pose({...KNEEL, armR: 1.1}, 9); yield* wait(.35); A.eyes = 'happy'; hearts(5, ...headPx()); let n = 0;
  for(const e = T + 2; T < e;){ P.hold = T + .2; const [x, y] = rubSpot(null); pose(rubArm(KNEEL, x - 2 * K, y), 20); if((n -= dt) < 0){ n = .6; UISound.did('rub', 'soft', {size: .3, often: true}); } yield; }
  A.eyes = 'open'; A.rub = 0; }
// 👋: both stand apart, the avatar waves, the cat answers with its whole body
function* waving(){
  A.side = -1; pose(STAND); const ax = Math.min(W * .24, P.x - gap() - 2 * K); if(ax < 15 * K) yield* catTo(Math.min(catMax(), W * .24 + gap() + 2 * K), 1.3); yield* walkTo(Math.max(15 * K, Math.min(W * .24, P.x - gap() - 2 * K)), 1.3); A.dir = 1; P.flip = 1;
  tell('hand', 'Hello!', 3); A.mouth = 'open'; A.eyes = 'happy'; P.look = 'wide'; P.mouth = 'open'; yield* waveFor(.9);
  P.act = 'Happy'; P.t0 = P.clock; UISound.did('land', 'grass', {size: .15}); N.cry('hello'); hearts(3, ...headPx()); yield* waveFor(.9); pose(STAND); yield* wait(.5); P.act = null; P.look = null; P.mouth = ''; A.eyes = 'open'; A.mouth = 'smile'; }

/* ---------- ⑦ touch: one finger is enough. A care game (X) gets the finger first; else the cat itself is stroked or tapped while N.free ---------- */
let fin = null; const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, hit = (x, y) => on && pet && !P.hide ? pet.petPart(x * D, y * D) : null;
// a finger is wider than a small ear: the best place counts up to 12 px around it
const nearFav = (x, y) => { const h = hit(x, y); if(h && h.zone === N.fav) return h; for(let i = 0; i < 8; i++){ const q = hit(x + 12 * cos(i * PI / 4), y + 12 * sin(i * PI / 4)); if(q && q.zone === N.fav) return q; } return h; };
const nearKid = (x, y) => abs(x - A.x) < 15 * K && y > GY - 92 * K && y < GY + 6 * K;
cv.addEventListener('pointerdown', e => { if(!on || fin) return; tray(null); const [x, y] = pt(e); try{ cv.setPointerCapture(e.pointerId); }catch(er){} fin = {id: e.pointerId, x, y, x0: x, y0: y, d: 0, h: hit(x, y), t: T}; N.seen = T; N.sync(); if(X && X.down) X.down(x, y); });
cv.addEventListener('pointermove', e => { if(!fin || e.pointerId !== fin.id) return; const [x, y] = pt(e), far = hypot(x - fin.x, y - fin.y); fin.d += far; fin.x = x; fin.y = y; fin.v = (fin.v || 0) * .7 + far * 15; N.seen = T; N.sync(); if(X && X.move){ X.move(x, y, far); return; } if(!N.free || fin.d < 12) return;
  const h = nearFav(x, y); if(!h) return; fin.h = h; A.spot = {part: h.part, x: h.x, y: h.y}; stroke(h, x, y, far); });
function up(e){ if(!fin || e.pointerId !== fin.id) return; const f = fin; fin = null; N.seen = T; N.sync(); if(X && (X.up || X.down)){ if(X.up) X.up(f, e.type === 'pointerup'); return; } if(!N.free) return; P.after = T + .7; if(f.d >= 12 || e.type !== 'pointerup') return;
  if(N.tap && N.tap(f)) return; if(f.h) poke(f.h, f.x, f.y); else if(nearKid(f.x, f.y)){ picked = 'wave'; } }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function poke(h, x, y){ P.lean = h.lean; P.zone = h.zone; A.spot = {part: h.part, x: h.x, y: h.y}; A.poke = {x, y, t: T}; P.after = T + 1.6; N.touched = T; if(P.away > T) return; P.poke = {t: T, zone: h.zone, part: h.part}; P.lv = Math.min(15, P.lv + 1);
  UISound.did('pop', 'soft', {size: .25}); if(P.lv >= 14.5){ P.away = T + 2.6; P.poke = null; P.lv = 9; P.flip *= -1; N.cry('no'); tell('eye', 'It needs a little rest. Stroke it softly.', 4); return; }
  N.cry(P.lv < 7 ? 'happy' : 'no', .1);
  if(P.lv < 7) pop('heart', x, y - 14, '#ffa3c4', .9); tell(P.lv < 7 ? 'paw' : 'eye', P.lv < 7 ? {ears: 'Its ears wiggle!', tail: 'Swish! That is the tail.', paws: pet.bird ? 'A little foot!' : 'A soft paw!', wings: 'Flap, flap! That is a wing.', body: 'It is ticklish!'}[h.zone] || 'Boop!' : 'Look at its face. Is it still fun?', 2.5); }
let rubN = 0; function stroke(h, x, y, far){ P.lean += (h.lean - P.lean) * .25; P.zone = h.zone; P.love += far; N.touched = T; const fav = h.zone === N.fav; if(T > rubN){ rubN = T + .55; UISound.did('rub', 'soft', {size: .3, often: true}); }
  if(P.away > T){ P.away = 0; P.flip = 1; P.lv = 3; } P.lv = Math.max(0, P.lv - far / 60);
  if(P.love > (fav ? 42 : 85)){ P.love = 0; pop('heart', x + (Math.random() - .5) * 36, y - 22, fav ? '#ff5c93' : '#ffa3c4', fav ? 1.25 : .9); if(fav && T > (P.nice || 0)){ P.nice = T + 6; UISound.did('good'); } if(fav) N.cry('love'); if(N.onLove) N.onLove(fav); else tell('heart', fav ? 'You found the best place!' : 'It likes that. Where is the best place?', 2.5); } }
// the avatar's hand follows the finger; the avatar changes side when the finger is behind the cat. off = from the hand to the working end of a tool
function follow(){ A.rub = 0; const tool = X && X.tool, pk = !tool && A.poke && T - A.poke.t < .34 ? A.poke : null, rubbing = fin && (tool ? X.held : fin.d >= 12 && fin.h); if(!N.free && !tool) return; const f = rubbing ? fin : pk;
  if(!f){ if(!tool && P.after < T && !N.own) pose(P.lv > 9 ? STAND : A.spot && T - P.after < 6 ? {...KNEEL, armR: .8} : STAND, 7); else if(tool) pose({...KNEEL, armR: 1}, 7); return; }
  const off = (f.x - P.x) / petW(), [ux, uy] = tool ? X.off : [0, 0]; if(A.side < 0 && off > .04) A.side = 1; else if(A.side > 0 && off < -.14) A.side = -1;
  const lo = 13 * K, hi = W - 13 * K, want = cl(P.x + A.side * (petW() * .5 + 13 * K), lo, hi), stop = f.x + A.side * (33 + ux) * K, x = A.side < 0 ? Math.max(Math.min(want, P.x - petW() * .5), Math.min(stop, P.x - petW() * .5)) : Math.min(Math.max(want, P.x + petW() * .46), Math.max(stop, P.x + petW() * .46)), d = cl(x, lo, hi) - A.x;
  if(abs(d) > 1.5){ A.x += cl(d, -150 * K * dt, 150 * K * dt); if(abs(d) > 14 * K){ A.walkT += dt * 2; A.dir = Math.sign(d); return; } } A.walkT = 0; A.dir = -A.side;
  const c = cl((52 - (GY - f.y) / K) / 16, 0, 1), b = mixP({bend: .1}, KNEEL, c); A.eyes = 'happy';
  if(rubbing && !tool) return pose(rubArm(b, f.x + A.side * 2 * K, f.y, Math.max(.35, 1 - (fin.v || 0) / 500)), 20);
  const push = pk ? sin(cl((T - pk.t) / .34, 0, 1) * PI) * 5 * K : 0; pose(reachTo(b, f.x + A.side * (ux * K + (pk ? 5 * K - push : 2 * K)), f.y - uy * K), 20); }

/* ---------- what the other files share ---------- */
const N = {A, P, g, cv, calm, cl, INK, DEF, STAND, KNEEL, CHEER, sky, byId, UI, GAMES: {}, mods: [], free: false, own: false, fav: 'cheeks', leave: false, seen: 0, touched: -9, top: 120, night: null, bare: '', over: [],
  live: () => ({W, VW, H, D, K, Kb, GY, T, dt, fin, IM, bg, pet, X}), sync(){ for(const f of N.mods) f(); },
  start(k, o){ X = Object.assign({k, near: 1, t: T}, o); N.sync(); return X; }, end(){ if(X && X.stop) X.stop(); X = null; A.grip = false; A.rub = 0; A.thr = 0; A.walkT = 0; A.eyes = 'open'; A.mouth = 'smile'; P.noShade = false; P.hide = false; P.dx = P.dy = 0; still(); N.sync(); },
  tell, quiet, picCv, sign: k => SIGN[k], row, lit, hint, take, tray, light, pose, mixP, hand, handPx, reachTo, rubArm, rubSpot, reachAt, drawKid, petK, petW, petH, px, headPx, mouthPx, ex, still, pop, hearts, splash, dust, flat, pic, soil, petBase, petDraw,
  wait, act, walkTo, catTo, waveFor, catMax, gap, home, hop, meet, cheer, comeIn, hello, meetUp, waving, hit, wake(){ N.seen = T; }};
// kneeling beside the egg or the bed: the near arm lies over it, never behind it
N.armOver = () => { if(A.goal.legR < -1 && A.walkT === 0) drawKid(['armR']); }; N.setBare = bare; N.bare = ''; N.redraw = () => { if(bg) back(); }; N.kd = () => KINDS[pet ? pet.kind : N.S ? N.S.pet : 'cat']; N.setPet = q => { if(!q.things && pet && pet.kind === q.kind) q.things = pet.things; pet = q; if(q.kind === 'chipmunk') N.cheekParts(q); pet.hook = petPose; keepPet(q); if(N.voices) N.voices(); if(IM0 && IM.of !== q.things) IM = {...IM0, ...q.things, of: q.things, garden: q.things && q.things[KINDS[q.kind].garden] || IM0.garden}; N.sync(); };
// the garden of another pet: it glides in over the old one
// nur-u1: the same garden in two sizes. wide = the whole painting, always there; tall = only the part an upright screen shows, twice as fine, its own file, loaded for big upright screens and the wallpaper.
// gardenTo puts the whole painting in the box x y w h, with the fine part over it once it is there. tallGarden() answers true the first time the fine part of this garden has come, later false
let TALL = {};
N.gardenTo = (c, x, y, w, h) => { const G = IM.garden, q = KINDS[pet.kind], t = TALL.kind === pet.kind && TALL.img; c.drawImage(G, x, y, w, h); if(t){ const tw = h * t.width / t.height, l = x + (w - tw) * (q.bird ? .5 : q.crop); if(l < .6 && l + tw > c.canvas.width / c.getTransform().a - .6) c.drawImage(t, l, y, tw, h); } };   // never half a picture: only when it covers the whole width
N.tallGarden = () => { const kind = pet.kind, n = 'NurterraceArt_' + kind + '_tall'; if(TALL.kind === kind) return TALL.p.then(() => false); const q = TALL = {kind, img: null}; q.p = artReady([n]).then(ok => ok ? artPic('gardentall_' + kind) : null).then(i => { if(!i){ if(TALL === q) TALL = {}; return false; } q.img = i; return TALL === q; }).catch(() => { if(TALL === q) TALL = {}; return false; }); return q.p; };
N.newGarden = () => { if(!bg) return; bgOld = bg; sky.mix = 0; back(); }; N.playStory = it => { N.end(); N.free = false; story = it; }; N.restart = () => { N.end(); N.free = false; story = N.day(); }; N.held = false; N.hold = v => { hold = N.held = v; }; N.on = () => on; N.thePet = thePet; N.artReady = artReady; N.artHere = artHere;
 NurterraceTalk(N); NurterraceCare(N); NurterraceWays(N); NurterraceFur(N); NurterraceBird(N); NurterracePlay(N); NurterraceSeeds(N); NurterraceLife(N); NurterraceFinds(N); NurterraceDay(N); NurterraceIdle(N); NurterraceFX(N);

/* ---------- ⑧ one frame ---------- */
// the camera steps back for a big cat on an upright phone
const near = () => (W < H && pet ? pet.size.z || 1 : 1) * nearOf(), nearOf = () => X ? (typeof X.near === 'function' ? X.near() : X.near) : N.zoom ? N.zoom() : 1;
function step(){
  T += dt; Z += (near() - Z) * Math.min(1, dt * 5); K = Kb * Z; if(sky.mix < 1){ sky.mix = Math.min(1, sky.mix + dt / 2.5); if(sky.mix === 1) bgOld = null; } N.sync(); if(story && story.next().done) story = null; N.sync();
  const warm = (fin && fin.d >= 12 && fin.h && (N.free || X && X.held) || N.free && P.after > T && !P.poke && P.lv < 7 || P.hold > T) && !P.act; P.w += ((warm ? 1 : 0) - P.w) * Math.min(1, dt * 7); if(P.hop > 0){ P.hop += dt * 1.7; if(P.hop >= 1) P.hop = 0; } P.clock += dt * (P.run ? P.rate : 1);
  if(!P.poke && P.lv > 0) P.lv = Math.max(0, P.lv - dt * .55); if(P.away && P.away < T){ P.away = 0; P.flip = 1; }
  SOFT.now++; if(fin) fin.v = (fin.v || 0) * (1 - Math.min(1, dt * 6)); if(X && X.step) X.step(); follow(); if(N.free && !fin && P.after < T && !N.own) A.eyes = 'open'; if(A.walkT > 0 && T > A.step){ A.step = T + .29; UISound.did('step', 'grass', {size: .25, often: true}); }
  const q = Math.min(1, dt * A.rate); for(const f in DEF) A.cur[f] += ((A.goal[f] ?? DEF[f]) - A.cur[f]) * q; petFace(); if(sayT && T > sayT){ sayT = 0; say.classList.add('off'); } }
function paint(){
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const fresh = stale; if(stale) garden(); N.newBg = fresh; if(bgOld){ g.drawImage(bgOld, 0, 0); g.globalAlpha = sky.mix; } if((!N.dark || N.dark() < .995) && !(bgOld && sky.mix < .02)) g.drawImage(bg, 0, 0); g.globalAlpha = 1; for(const o of N.over) if(o.back) o.back();
  if(X && X.back) X.back(); drawKid(); if(X && X.mid) X.mid();
  if(X && X.pet) X.pet(); else if(!P.hide) petDraw(); N.dirt(); if(X && X.front) X.front();
  // the front arm lies over the cat, only while the hand is on it
  if(A.thr || abs(A.x - P.x) < petW() * .75 + 32 * K && A.walkT === 0 && !P.run && !(X && X.noArm) && (fin && (fin.d >= 12 && fin.h || X && X.tool && X.held) || A.poke && T - A.poke.t < .34 || P.hold > T)) drawKid(['armR']);
  if(X && X.hand) X.hand(); flat(); for(const o of N.over) if(o.top) o.top(); if(X && X.top) X.top(); flat(); drawBits(); }
function frame(ms){ raf = requestAnimationFrame(frame); if(N.lazy && ms / 1000 - last < .03) return; if(!on || hold || document.hidden || window.__stop){ last = ms / 1000; return; } if(!size()) return; const gone = ms / 1000 - last; if(gone < .2) slow += (gone - slow) * .05; SOFT.every = slow > .023 ? 2 : 1; dt = cl(gone, 0, .05); last = ms / 1000; step(); paint(); }

let bar = null, mood = null, IM0 = null;
const PICS = 'garden sign_feed sign_play sign_clean sign_cuddle sign_sleep lantern moss_stool watering_can basket brush toothbrush shampoo shower towel hair_dryer tub mouth vine_ball bowl bowl_front leaf_mat salmon chicken shrimp tuna egg cat_biscuits pate water_leaf biscuits_full biscuits_half biscuits_few milk chocolate onion bed bed_front blanket pillow toy_mouse mushroom_light magnifier boat boat_front fluff_bug fluff_bug_hop fluff_bug_wow leaf_bug leaf_bug_wow ladybird'.split(' ');
async function pictures(){ if(IM0) return; const A = A0(), o = {}; await Promise.all(PICS.map(k => { const i = o[k] = new Image; i.src = A[k]; return i.decode(); })); IM = IM0 = o; }
async function enter(a){
  av = a; await Promise.all([pictures(), NurterraceKid.load(A0(), av), N.load(HOUSE.player || CURRENT_PLAYER)]); N.setPet(await N.dressed(await thePet(N.look(), N.S.pet), N.S));
  UISound.world(['grass', 'soft', 'air', 'water', 'food', 'wood', 'stone'], ['step', 'land', 'rub', 'open', 'swing', 'pop', 'good', 'appear', 'eat', 'splash', 'pour', 'pick', 'put', 'hit', 'throw', 'slide', 'no', 'ok', 'ask', 'win', 'star', 'count', 'turn']);
  box.classList.remove('hidden'); document.body.classList.add('nur-on');
  if(!bar) bar = UI.gameBar(byId('gbar'), {game: GAME_ID, icon: GAME_ICON, name: GAME_NAME, fallback: WEBAPP_URL + '?page=gameroom' + sessionQuery(), playing: () => false, pause: {pause: () => { hold = N.muted = true; N.hush(); document.body.classList.remove('nur-on'); }, resume: () => { N.muted = false; hold = N.held; document.body.classList.add('nur-on'); }}});
  bg = bgOld = null; W = VW = 0; N.sync(); N.boot(); await new Promise(r => requestAnimationFrame(r)); if(!size()) { box.classList.add('hidden'); document.body.classList.remove('nur-on'); return false; }
  hold = false; N.names(...HOUSE.players.map(p => p.Name)); NurterraceThai.watch(box); N.voices(); N.faceDue(); fin = null; bits = []; N.fx.clear(); picked = ''; pet.hook = petPose; Z = near(); A.cur = {...DEF}; A.walkT = 0; P.after = P.hold = P.lv = P.away = 0; A.spot = A.poke = null; N.end(); N.free = false; story = N.day(); dt = 1 / 60; on = true; step(); paint(); if(!raf) raf = requestAnimationFrame(frame);
  try{ const known = UISound.MOODS && UISound.MOODS[GAME_ID]; mood = UISound.mood && UISound.mood(known ? GAME_ID : {fam: 'story', id: GAME_ID}); }catch(e){} return true; }
// a phone may empty hidden canvases while another app is open: make them new when the player comes back
const fresh = () => { if(on && !document.hidden){ bg = bgOld = null; N.night = null; NurterraceKid.fresh(); } }; document.addEventListener('visibilitychange', fresh); addEventListener('pageshow', e => { if(e.persisted) fresh(); });
return {enter, hold: v => { hold = v; }, get on(){ return on; }, get story(){ return story; }, get pet(){ return pet; }, get X(){ return X; }, get fin(){ return fin; }, N, A, P, px: () => ({W, VW, H, D, K, GY, T, petW: petW(), petH: petH()}), restart(){ N.restart(); }, adv(s){ const n = Math.round(s * 60); for(let i = 0; i < n; i++){ dt = 1 / 60; step(); if(i === n - 1 || i % 20 === 0) paint(); } }};
})();

/* ================= boot: the server and the first pictures together, then the cover ================= */
function boot(){
  UI.loading(GAME_ID); let mine = null;
  const first = Promise.resolve(NUR.N.peek(HOUSE.player || CURRENT_PLAYER)).then(q => { mine = q.s; thePet(q.look, q.pet).catch(() => {}); return artReady(ART.slice(0, 1)); }).then(ok => { if(!ok) return; const i = new Image; i.src = window.NurterraceArt.garden; return Promise.all([thePet().then(p => NUR.N.dressed(p, mine)), i.decode()]).then(r => { window.NurterraceCover = {base: i, garden: i, pet: r[0]}; keepPet(r[0]); }); }).catch(() => {});
  const wait = Promise.race([first, new Promise(r => setTimeout(r, 6000))]);   // slow internet: the cover opens with its drawn garden
  const go = f => wait.then(() => { UI.loaded(); f(); artReady(ART); });
  google.script.run.withSuccessHandler(d => { ['players', 'settings', 'avatars'].forEach(k => { if(d[k]) HOUSE[k] = d[k]; });
      UISound.applySettings(HOUSE.settings);
      const lockOn = !(HOUSE.settings.ScreenTimeLockEnabled === 'FALSE' || HOUSE.settings.ScreenTimeLockEnabled === false);
      UI.screenTimeLock({sessionStart: SESSION_START, durationMin: DURATION_MIN, enabled: lockOn, homeUrl: WEBAPP_URL + '?page=home', onLock: () => NUR.hold(true)});
      go(() => { if(CURRENT_PLAYER && HOUSE.players.some(p => p.Name === CURRENT_PLAYER)) choosePlayer(CURRENT_PLAYER); else changePlayer(); });
    }).withFailureHandler(() => go(() => { UI.toast('Could not load players. Check the connection', 'err'); changePlayer(); }))
    .getLevelGameData(GAME_ID, CURRENT_PLAYER);
}
boot();
