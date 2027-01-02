
(function(){
const GAME_ID = 'avatarealm', NAME = 'AvataRealm', WEBAPP_URL = SP_TV[0], CURRENT_PLAYER = SP_TV[1], MODE = SP_TV[2]; window.SP_PAGE = SP_TV[3];
const SESSION_START = Number(SP_TV[4]) || null, DURATION_MIN = Number(SP_TV[5]) || null, $ = id => document.getElementById(id);
const LEVELS = ['🌱 Basic', '🐣 Junior', '🔦 Intermediate', '🔥 Hard', '🌋 Extreme', '💀 Hardcore'], PAR = [240, 300, 360, 480, 600, 720], STAND = 6;
UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true}); AR.use({flow: Iso.flow});
if(UI.GAME_HELP) UI.GAME_HELP[GAME_ID + '3d'] = ['Knock down the red Robot Tower at the other end of the war table. Keep your own Egg Fort standing.',
  '🖱️ Mouse: click a fighter to pick it and read its card. Drag a box to pick many. Right click = go there, attack or hide. Middle button, WASD or arrow keys look around, the wheel zooms.',
  '👆 Touch: tap a fighter or draw a box. Then tap the ground, a red fighter or a hiding place. Two fingers move and zoom the map.',
  '🏡 Build: press Build (or B), pick a house and put it where it turns green. Each Cottage gives 8 more army room. Tap your own house to train there. Put down the Flag and new fighters meet there.',
  'The faces on the left pick one kind of fighter. Tap the same face again to see where they are.',
  '🐾 Wild camps: creatures sleep beside a nest of gold. Walk up with your hero and friends to win coins and bricks, and your hero grows stronger. From Intermediate on, clouds hide the land until a friend walks there, and an Outpost fits where a camp was: 10 more army room and a second home.',
  'Every kind has one skill: tap its button, or press 1 to 0. On hills your archers reach further. Friends hidden in bushes jump out and make rivals dizzy.'];
/* ⌨️ ui-key4: the keys of this player. The help and the numbers on the buttons follow them */
const KEYS = AR3Keys.make(CURRENT_PLAYER), HELP0 = UI.GAME_HELP && UI.GAME_HELP[GAME_ID + '3d'].slice(); KEYS.changed = () => { if(HELP0) UI.GAME_HELP[GAME_ID + '3d'] = KEYS.help(HELP0); if(HANDS) HANDS.signs(); };
if(HELP0) UI.GAME_HELP[GAME_ID + '3d'] = KEYS.help(HELP0);
const S = {data: {}, lv: Math.max(0, Math.min(5, parseInt(MODE, 10) || 0)), unlocked: 0, M: null, B: null, over: false, pz: {}, time: 0, ready: false};
const paused = () => Object.values(S.pz).some(Boolean) || !S.ready, setPause = (on, why) => { S.pz[why] = on; $('rest').classList.toggle('hidden', !Object.values(S.pz).some(Boolean)); document.body.classList.toggle('a3-play', !Object.values(S.pz).some(Boolean) && !S.over); };
const query = () => (CURRENT_PLAYER ? '&player=' + encodeURIComponent(CURRENT_PLAYER) : '') + (SESSION_START ? '&sessionStart=' + SESSION_START : '') + (DURATION_MIN ? '&durationMin=' + DURATION_MIN : '');
const toTable = () => UI.go(WEBAPP_URL + '?page=avatarealm&mode=table' + query(), GAME_ID, 'Rolling out the war table');
const BAR = UI.gameBar($('gbar'), {game: GAME_ID + '3d', keys: KEYS, icon: '⚔️', name: NAME + ' 3D', levels: toTable, levelsAsk: true, fallback: WEBAPP_URL + '?page=avatarealm' + query(), playing: () => !!(S.M && !S.over), pause: {pause: () => setPause(true, 'bar'), resume: () => setPause(false, 'bar')}, pauseButton: true, onFit: () => {}});

/* 🧑 the kid's own Avatar leads the army: ask the server, keep the last answer for a slow net (same as Avateer av-own1) */
const AV_KEY = 'sp_av:' + CURRENT_PLAYER;
function baseAv(){ let av = null; try { const s = JSON.parse(localStorage.getItem(AV_KEY) || 'null'); if(s && typeof s === 'object') av = s; } catch(e){} av = av || (S.data.avatars || {})[CURRENT_PLAYER] || defaultAvatar(CURRENT_PLAYER || 'Hero'); return typeof fixAv === 'function' ? fixAv(av) || av : av; }
const ask = (fn, args, ms) => new Promise(res => { let t = setTimeout(() => res(null), ms); const end = v => { clearTimeout(t); res(v); }; try { const r = google.script.run.withSuccessHandler(end).withFailureHandler(() => end(null)); r[fn].apply(r, args); } catch(e){ end(null); } });
const pullAvatar = async () => { if(!CURRENT_PLAYER) return; const av = await ask('getMyAvatar', [CURRENT_PLAYER], 5000); if(av && typeof av === 'object') try { localStorage.setItem(AV_KEY, JSON.stringify(av)); if(av.b3 === 'fem' || av.b3 === 'masc'){ localStorage.setItem('sp_b3:' + CURRENT_PLAYER, av.b3); localStorage.setItem('sp_s3:' + CURRENT_PLAYER, av.s3 || ''); } } catch(e){} };
const TKEY = 'sp_ar3d_taught:' + CURRENT_PLAYER, taught = () => { try { return !!localStorage.getItem(TKEY); } catch(e){ return false; } };

let K, SC, SH, HANDS, cam, V, MK, U3, C, WORLD;
async function boot(){
  const got = Promise.all([ask('getLevelGameData', [GAME_ID, CURRENT_PLAYER], 9000).then(d => { S.data = d || {}; }), pullAvatar()]);
  K = await ThreeKit.boot({canvas: $('cv'), root: $('stage'), store: 'avatarealm3d', kind: ['⚔️', 'Unrolling the war map', 'bob'], kindKey: 'avatarealm3d', player: CURRENT_PLAYER, page: 'AvataRealm3D', meter: false, props: ['ar', 'yd', 'rf', 'fl']});
  await got; try { if(S.data.settings && UISound.applySettings) UISound.applySettings(S.data.settings); } catch(e){}
  S.unlocked = ((S.data.progress || {})[CURRENT_PLAYER] || {}).unlocked | 0; S.lv = Math.min(S.lv, Math.min(5, S.unlocked));
  const {T, scene} = K; K.preset('softcel', 'high'); C = {x: 0, z: 0, d: 17, tx: 0, tz: 0, td: 17}; cam = new T.PerspectiveCamera(34, 1, 0.3, 260);
  const CH = ThreeCreature.make(K, ThreeChibi.make(K)), PR = ThreeProps.make(K), LD = ThreeLand.make(K), SE = ThreeSea.make(K), breath = () => new Promise(r => setTimeout(r));
  S.B = ARField.map.build(1); SC = AR3Scene(K, S.B, {PR, LD, SE}); await breath();
  U3 = AR3Units(K, CH, PR, {av: baseAv(), name: CURRENT_PLAYER}); for(const r of Object.keys(U3.ROLE)){ U3.bake(r); await breath(); } for(const r of Object.keys(U3.BEAST)){ U3.bakeBeast(r); await breath(); }
  MK = MarkKit.three(T, scene); V = VfxKit.three(K, {clock: () => S.time}); const UN = {near: K.isPhone ? 17 : 21, max: K.isPhone ? 16 : 26};
  const X = {K, KEYS, SC, MK, V, U3, PR, cam, C, UN, root: $('stage'), cv: $('cv'), time: () => S.time, paused, name: CURRENT_PLAYER || 'Hero', cost: r => AR.ROLES[r].cost, on: {win: finish, taught: () => { try { localStorage.setItem(TKEY, '1'); } catch(e){} }, gone: id => HANDS.gone(id), built: b => HANDS.built(b), camp: e => HANDS.say(S.M.g.canPost(0, e.id) === 'locked' ? 'Camp cleared! The gold is yours' : 'Camp cleared! An Outpost fits here'), heroup: e => HANDS.say('Your hero is level ' + e.lv + '. Stronger!'), move: e => HANDS.say(e.team ? 'Red moved to its Outpost. Find it!' : 'The Egg Fort fell! Your Outpost is home now'), step: () => HANDS.stage(), raid: b => HANDS.say(b.slot === 'house' ? 'Your Egg Fort is under attack!' : 'Red is attacking your village!'), count: (eco, n) => { BAR.count('c', '🪙', Math.floor(eco.c), 'Coins'); BAR.count('b', '🧱', Math.floor(eco.b), 'Bricks'); BAR.count('u', '🧍', S.M.rooms.used(S.M.teams[0]) + '/' + S.M.teams[0].cap, 'Army room'); }}};
  WORLD = X.world = AR3World(X); SH = X.show = AR3Show(X); HANDS = AR3Controls(X);
  const LK = ThreeLooks.make(K); K.resize(); newMatch(); U3.warm(true); LK.use('sharp'); try { K.warm([cam]); } catch(e){ console.warn('⚔️ warm', e.message); } U3.warm(false);
  K.SH.fit = {follow: new T.Vector3(), r: 16}; K.SH.fitDirty = true; S.ready = true; try { UI.loaded && UI.loaded(); } catch(e){}
  let last = performance.now(), slow = 0; K.loop(() => { const n = performance.now(), dt = Math.min(0.05, (n - last) / 1000); last = n; if(!S.still) frame(dt); });
  window.AR3D = {S, K, SC, SH, WORLD, HANDS, C, cam, U3, frame, newMatch, finish, info: () => { const r = K.renderer.info.render; return {calls: r.calls, tris: r.triangles, units: S.M.units.filter(u => !u.dead).length, t: +S.M.t.toFixed(1)}; }}; window.READY = true; }

function newMatch(){ if(S.M){ S.B = ARField.map.build(1); } S.M = ARField.map.match(S.B, {level: S.lv, first: !taught() && !S.lv, seed: 1 + Math.floor(Math.random() * 9973)}); S.over = false; setPause(false, 'over'); S.t0 = S.M.units.filter(u => !u.team && u.role !== 'worker').length;
  SC.town(S.M, S.B); K.SH.fitDirty = true; SH.start(S.M, S.B); WORLD.start(S.M); BAR.level(LEVELS[S.lv]); BAR.fit(); HANDS.start(S.M, S.B, !taught() && S.lv < 2); SH.step(0); SH.view(0.016); }
/* one picture: engine → people → marks → sea → camera */
function frame(dt){ if(!S.M) return; const go = !paused() && !(window.ThreeLoad && ThreeLoad.on);   /* the battle waits until the loading screen is gone */ if(go){ S.time += dt; HANDS.keys(dt); SH.step(dt); } HANDS.place(dt); K.SH.fit.follow.set(C.x, 1, C.z - C.d * 0.12); K.SH.fit.r = Math.max(9, Math.min(40, C.d * ($('stage').clientHeight > $('stage').clientWidth ? 0.8 : 0.95))); SC.grove.tick(cam.position); const L = SH.view(go ? dt : 0); HANDS.marks(L); WORLD.frame(go ? dt : 0.016); if(go){ MK.step(dt); V.frame && V.frame(); } SC.sea.step && SC.sea.step(S.time, cam); K.LAST = {cam}; K.render(cam); WORLD.fogDraw(); }

/* ================= 🏁 the end ================= */
function finish(team){ if(S.over) return; S.over = true; document.body.classList.remove('a3-play'); const M = S.M, win = team === 0, T0 = M.teams[0], sec = Math.round(M.t), left = M.units.filter(u => !u.dead && !u.team && u.role !== 'worker').length, par = PAR[S.lv], fast = sec <= par, stars = win ? 1 + (left >= STAND ? 1 : 0) + (fast ? 1 : 0) : 0, score = win ? stars * 100 * 2 : 0;
  HANDS.end(team); const x = team ? SC.a1[0] : SC.a0[0], z = team ? SC.a1[1] : SC.a0[1]; if(!(SH.FX && SH.FX.win(team, [x, SC.hAt(x, z), z], M.blds.filter(b => b.team === team && b.hp > 0).slice(0, 6).map(b => { const o = SC.BM.get(b.id); return o ? [o.o.position.x, o.o.position.y + o.top, o.o.position.z] : [x, 2, z]; })))) for(let i = 0; i < 6; i++) V.play('firework', [x + Math.cos(i) * 2.4, 3.4, z + Math.sin(i) * 2], {u: 1.2, col: SC.TC[team], delay: i * 0.3});
  const G0 = M.g.stat[0], lv = S.lv, next = win && lv < 5, go = l => { card.close && card.close(); document.querySelectorAll('.gf-result').forEach(e => e.remove()); S.lv = l; newMatch(); }; let card = {};
  setTimeout(() => { card = GF.result({game: GAME_ID, win, icon: win ? '🏆' : '🏚️', title: win ? 'The war map is yours!' : 'Your Egg Fort fell', sub: win ? 'Raptor Ridge wins · ' + LEVELS[lv] : 'Tip: ' + tip(M), stars: win ? stars : null, score: win ? score : undefined,
      stats: [['⏱', GF.fmt(sec)], ['🧍', left + ' still standing'], ['👥', (T0.trained | 0) + ' trained'], ['🫥', G0.spring + ' surprises']], save: CURRENT_PLAYER ? 'Saving your result…' : null, buddy: {name: CURRENT_PLAYER || 'You', av: baseAv()},
      rewards: win ? [{icon: '⭐', text: 'Win'}, {icon: left >= STAND ? '⭐' : '☆', text: STAND + ' friends standing'}, {icon: fast ? '⭐' : '☆', text: 'Under ' + GF.fmt(par)}] : [], levels: toTable, again: () => go(lv), next: next ? () => go(lv + 1) : null}) || {}; S.card = card;
    if(!CURRENT_PLAYER) return; const st = {games: 1, wins: win ? 1 : 0, units: T0.trained | 0, buildings: T0.built | 0, counterHits: T0.counterHits | 0}; if(win){ st.winsRaptor = 1; st.topRaptor = lv + 1; S.unlocked = Math.max(S.unlocked, lv + 1); }
    /* no timeSec: best times stay with the flat battle, the two are not the same race */
    const send = n => { try { google.script.run.withSuccessHandler(r => { if(r && r.unlocked != null) S.unlocked = Math.max(S.unlocked, r.unlocked | 0); card.saved && card.saved(true, r && r.newBadge ? '🏅 ' + r.newBadge : ''); }).withFailureHandler(() => n ? card.saved && card.saved(false, '') : setTimeout(() => send(1), 1500)).saveLevelResult(GAME_ID, CURRENT_PLAYER, lv, {stars, score, cleared: win, theme: '🦖 Jungle · 3D · 🦖 vs 🤖', stats: st}); } catch(e){ card.saved && card.saved(false, ''); } }; send(0); }, 1600); }
function tip(M){ const g = M.g.stat[0]; return !M.youMoved ? 'pick your fighters and send them out early.' : !g.spring ? 'hide 5 friends under the bridge and surprise them.' : !g.climb ? 'send an archer up a lookout tree.' : 'train new fighters while the others fight.'; }

document.addEventListener('visibilitychange', () => { if(S.M && !S.over) setPause(document.hidden, 'away'); });
$('oops-back').onclick = toTable; $('oops-again').onclick = () => UI.go(WEBAPP_URL + '?page=avatarealm&view=3d&mode=' + S.lv + query(), GAME_ID, 'Unrolling the war map');
boot().catch(e => { window.ERR = e.message + '\n' + e.stack; console.error('⚔️ 3D battle', e); $('oops').classList.remove('hidden'); try { UI.loaded && UI.loaded(); } catch(x){} });
})();
