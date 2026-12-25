
(function(){
'use strict';
if(window.PULNK) return;
const VS = window.PultrickVS, K = VS._, PV = window.PultrickVersus, T = PV.tug, Q = PV.race, RV = PV.RIVALS, el = id => document.getElementById(id), esc = s => UI.esc(s), RN = K.RN, READ = 4.5, LOST = 10, BOTS = ['dot', 'crab', 'archie'];
let X = null, wired = false, moving = false, lostAt = 0;
const live = () => !!(X && X.V && VS.V === X.V), linked = () => !!(window.Link && X && !X.solo && Link.status() !== 'idle' && Link.status() !== 'closed');
const send = (k, d, o) => { if(!X || X.solo) return; d.id = X.id; try{ Link.send(k, d, Object.assign({sure: true}, o)); }catch(e){} };
const seatOf = (ls, name) => X ? X.seats.findIndex(s => s.ls === ls && (name == null || s.name === name)) : -1, nameAt = ls => ((Link.players() || []).find(p => p.seat === ls) || {}).name, here = i => !X.away[i], other = () => 1 - X.me;
const store = (k, v) => { try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; };
const kind = k => { const key = 'sp_pultrick_room'; if(k){ store(key, k); label(); } const v = store(key); return GAMES[v] ? v : 'tug'; };
const label = () => { try{ if(Link.isHost()) Link.setLabel(ROOM().label()); }catch(e){} };

/* ---------- 💾 my own book: it comes from the server first, only then may this page add to it ---------- */
const READY = {}, JOBS = [];
function fetchBook(){ const n = S.player; if(READY[n]) return; try{ google.script.run.withSuccessHandler(r => { if(r && r.data) try{ localStorage.setItem(bookKey(n), JSON.stringify(mergeBook(book(n), {jobs: r.data.jobs, school: r.data.school, vs: r.data.vs, at: r.at}))); }catch(e){} READY[n] = true; JOBS.splice(0).forEach(f => f()); }).withFailureHandler(() => {}).loadGameFile(n, GAME_ID, 1); }catch(e){} }
const keep = f => { if(READY[S.player]) f(); else { JOBS.push(f); fetchBook(); } };
const knows = list => { const d = book().school; return list.every(n => d[n]); };

/* ---------- the room on the cover ---------- */
const GAMES = {tug: ['🪢', 'Tug of War', 'ชักเย่อ', '2 kids'], race: ['🏁', 'Rig Race', 'แข่งรอก', '2 to 4 kids'], team: ['🤝', 'Team Pull', 'ช่วยกันดึง', '2 kids']};
/* 🤝 its screen is its own part, asked for early, so nobody waits at the start */
const crew = f => { const go = ok => { if(ok && !window.PULTM) PULTM_MAKE(); if(f) f(!!window.PULTM); }; if(window.PULTM) go(true); else GameParts.need('Pultrick_team', go); };
const lifts = () => PultrickTeam.LIFTS, topLift = () => PULTM.openTo(PULTM.stars(S.player)); let LIFT = null;
let R_ = null;
function ROOM(){ return R_ = R_ || {game: 'Pultrick', title: '🪝 Pultrick', page: 'pultrick', kind: 'pultrick', seats: 4, min: 2, url: WEBAPP_URL + '?page=pultrick', bot: false, name: () => S.player, av: () => myAvatar(), drawAvatar: (cv, p) => drawPreviewCanvas(cv, myAvatar(p.name), {name: p.name, t: 1}),
  label: () => '🪝 Pultrick · ' + GAMES[kind()][0] + ' ' + GAMES[kind()][1], how: 'Gameroom → 🪝 Pultrick → 📱 Own devices → 🔗 Join · or scan', picks,
  canStart: () => kind() !== 'race' && (Link.players() || []).filter(p => p.name && p.on && !p.screen).length > 2 ? GAMES[kind()][0] + ' ' + GAMES[kind()][1] + ' is for 2. Pick 🏁 Rig Race for everyone! เล่นได้ 2 คน' : '', onStart: go}; }
function picks(box){ box.classList.add('pul-pk'); box.innerHTML = Object.keys(GAMES).map(k => '<button data-k="' + k + '" data-sound="pop" class="' + (kind() === k ? 'on' : '') + '"><i>' + GAMES[k][0] + '</i><b>' + GAMES[k][1] + '</b><small>' + GAMES[k][2] + ' · ' + GAMES[k][3] + '</small></button>').join(''); box.querySelectorAll('button').forEach(b => { b.onclick = () => { kind(b.dataset.k); picks(box); }; }); if(kind() === 'team') crew(ok => { if(ok && kind() === 'team' && !box.querySelector('.pul-lf')) liftRow(box); }); }
/* 🤝 the six loads, small: the host's own stars say how far they are open */
function liftRow(box){ const top = topLift(), st = PULTM.stars(S.player), d = document.createElement('div'); if(LIFT == null || LIFT > top) LIFT = top; d.className = 'pul-lf'; lifts().forEach((l, i) => { const b = document.createElement('button'); b.dataset.l = l.id; b.disabled = i > top; b.className = i === LIFT ? 'on' : ''; b.setAttribute('data-sound', 'pop'); b.setAttribute('aria-label', l.name); b.innerHTML = '<i>' + (i > top ? '🔒' : l.icon) + '</i><small>' + (st[l.id] ? '⭐' + st[l.id] : i > top ? '' : l.kg + ' kg') + '</small>'; b.onclick = () => { LIFT = i; picks(box); }; d.appendChild(b); }); const n = document.createElement('div'); n.className = 'pul-ln'; n.textContent = lifts()[LIFT].name + ' · ' + lifts()[LIFT].th; box.append(d, n); }

/* ---------- start ---------- */
function go(){ if(!Link.isHost()) return; if(kind() === 'team' && !window.PULTM){ crew(ok => { if(ok) go(); else UI.toast('🤝 Team Pull did not load. Check the internet, then try again'); }); return; } const all = (Link.players() || []).filter(p => p.name && p.on && !p.screen && p.seat !== Link.seat()).sort((a, b) => a.seat - b.seat).slice(0, 3), k = kind(); if(!all.length){ K.snd('error'); UI.toast('📡 Wait for a friend to join · รอเพื่อนก่อนนะ'); return; } if(ROOM().canStart()){ K.snd('error'); UI.toast(ROOM().canStart()); return; }
  const id = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), cfg = {id, kind: k, team: k === 'team' ? teamCfg() : null, seed: 'own' + id, seats: [{name: S.player, ls: Link.seat()}].concat(all.map(p => ({name: p.name, ls: p.seat})))};
  start(cfg, 0, true); X.seats.forEach((s, i) => { if(i) sendGo(i); }); }
function sendGo(i){ const v = X.V; send('pugo', {cfg: X.cfg, you: i, sc: X.sc, away: X.away, on: X.on, st: X.kind === 'team' ? teamState() : X.kind === 'tug' ? {i: v.i, x: v.x, won: v.won, hand: v.hand, phase: v.phase, over: !!v.over} : null}, {to: X.seats[i].ls}); }
const who = i => ({name: X.seats[i].name, av: myAvatar(X.seats[i].name)}), man = n => ({name: n, short: n, th: n});
function start(cfg, me, boss, back){ bank(); fetchBook(); lostAt = 0; X = {id: cfg.id, cfg, kind: cfg.kind, me, boss, solo: false, seats: cfg.seats, away: back && back.away || {}, sc: back && back.sc || cfg.seats.map(() => ({n: 0, k: 'go', t: 0, lv: '', rd: 0})), on: !!(back && back.on), back: back || null, rig: [null, null], vote: [0, 0], keep: {}, run: {}, V: null, done: false, saved: false, flagT: 0};
  const f = me ? 0 : 1, n = cfg.seats.length, t = cfg.team; moving = true; try{ VS.open(cfg.kind, null, cfg.seed, {net: HOOK, lift: t && lifts().find(l => l.id === t.id), side: t ? me ^ t.flip : 0, easy: t && t.easy, who: who(f), label: n > 2 ? n + ' kids' : cfg.seats[f].name}); }finally{ moving = false; } }

/* ---------- 🤖 a friend is gone: a rival takes over · back: the seat is theirs ---------- */
const botOf = i => X.kind !== 'race' ? 'dot' : BOTS[X.seats.map((s, j) => j).filter(j => j !== X.me).indexOf(i)] || 'dot';
function cast(){ if(!live()) return; const v = X.V; if(X.kind === 'team'){ const gone = !here(other()); v.dot = K.actor(gone ? K.dot() : who(other())); v.fn = gone ? RV.dot : man(X.seats[other()].name); v.rdy = [0, 0]; if(v.phase !== 'cart' && v.phase !== 'over') PULTM.belt(); return; } if(X.kind === 'tug'){ const gone = !here(other()); v.dot = K.actor(gone ? K.dot() : who(other())); v.fn = gone ? RV.dot : man(X.seats[other()].name); if(v.P) v.P.names = ['You', v.fn.short]; if(v.phase === 'wait' || v.phase === 'why') K.tugBelt(); return; }
  v.foes.forEach(f => { const gone = !here(f.i), b = botOf(f.i); f.name = gone ? RV[b].short + ' 🤝' : X.seats[f.i].name; f.face = gone ? b : who(f.i); f.A = gone && b !== 'dot' ? null : K.actor(gone ? K.dot() : who(f.i)); f.id = gone && b !== 'dot' ? b : 's' + f.i; }); K.raceTop(); if(v.phase === 'go') K.raceBelt(); }
function gone(i){ if(!here(i)) return; X.away[i] = 1; X.keep[i] = Object.assign({at: Date.now()}, X.sc[i]); if(!live() || X.done) return; const b = RV[botOf(i)]; UI.toast('📶 ' + X.seats[i].name + ' stepped out. ' + b.name + ' helps! · ' + b.th + ' มาช่วยแทน'); cast(); if(X.boss){ board(); if(X.kind === 'tug'){ show(); next(); } } }
function back(i){ if(here(i)) return; delete X.away[i]; delete X.run[i]; const k = X.keep[i]; if(k && X.kind === 'race'){ X.sc[i] = {n: k.n, k: k.k, t: k.t + (X.on ? (Date.now() - k.at) / 1000 : 0), lv: k.lv, rd: k.rd}; } if(X.kind === 'tug' && live() && X.V.phase === 'why') X.vote[1] = 1; if(live() && !X.done){ UI.toast('👋 ' + X.seats[i].name + ' is back! กลับมาแล้ว'); cast(); board(); } }
/* the host is gone for good: my match goes on here, I am my own boss now */
function solo(){ if(!X || X.solo) return; X.boss = true; X.solo = true; const v = X.V; if(v && v.P) v.P.guest = false; X.seats.forEach((s, i) => { if(i !== X.me) gone(i); }); if(X.kind === 'race' && X.sc[X.me]) X.sig = ''; }

/* ================= what PultrickVersusUI asks of a linked match ================= */
const HOOK = {
  get easy(){ return !knows([7]); },
  start(v){ X.V = v; Object.defineProperty(v, 'guest', {get: () => !READY[S.player]});   /* no race pace into a book that has not come yet */ if(X.kind === 'team') teamOpen(v); else if(X.kind === 'tug') tugOpen(v); else raceOpen(v); },
  tick(dt){ if(!live()) return; if(!X.solo && !X.boss){ const off = Link.status() === 'reconnecting'; lostAt = off ? lostAt + dt : 0; if(lostAt > LOST){ solo(); try{ Link.leave(); }catch(e){} } } if(X.kind === 'team') teamTick(dt); else if(X.kind === 'tug') tugTick(dt); else raceTick(dt); },
  belt(a, box){ return X.kind === 'tug' ? tugBelt(a) : raceBelt(a, box); },
  left(){ if(moving) return; bank(); const on = linked(); X = null; if(on) try{ Link.leave(); }catch(e){} },
  end(){ if(X.kind === 'team') teamEnd(); else if(X.kind === 'tug') tugEnd(); else raceEnd(); },
  ready, tap, lifted, foe, alone, ask, wheel, pull, hold: dt => X.kind === 'team' ? teamHold(dt) : hold(dt)
};
const wait = (a, html, fn, id) => { const b = K.btn('bigb tall', html, fn || null, id || 'own-wait'); b.disabled = !fn; a.appendChild(b); return true; };
const fr = () => esc(X.V.fn.short);

/* ================= 🪢 TUG: both build in secret at the same time ================= */
function tugOpen(v){ const b = X.back && X.back.st; if(b){ v.i = b.i; v.x = v.xs = -b.x; v.won = b.won.map(w => w ? -w : w); v.hand = b.hand.slice().reverse(); } else if(X.me) v.hand.reverse(); if(!here(other())) cast(); if(b && b.phase !== 'build' && b.phase !== 'wait'){ v.phase = 'wait'; X.late = 1; v.left = 0; K.say(['Welcome back! You pull again on the <b>next card</b>.', 'ยินดีต้อนรับกลับมา ตาหน้าได้ดึงแน่นอน']); K.tugTop(); K.tugBelt(); } else build(); }
function build(){ X.rig = [null, null]; X.vote = [0, 0]; X.late = 0; X.last = null; X.held = 0; K.tugBuild(); }
/* my rig is done: it goes to the boss, the friend only hears "ready" */
function ready(rig){ const v = X.V; if(v.phase !== 'build') return; X.rig[0] = rig; v.phase = 'wait'; K.snd('pop'); K.say(X.rig[1] || X.rdy === v.i ? ['Rigs up! Get your hands on the rope…', 'พร้อมแล้ว จับเชือกไว้'] : ['Your rig is under the sailcloth. <b>' + fr() + '</b> is still building.', 'ซ่อนรอกไว้ใต้ผ้าใบแล้ว ' + fr() + ' ยังสร้างอยู่']); K.tugTop(); K.tugBelt(); if(X.boss) send('purdy', {i: v.i}); else send('purig', {i: v.i, rig}); show(); }
const botRig = () => { const v = X.V, p = T.foePick(v.R, 'dot', v.i, v.hand[1]); return {r: p.r, card: p.card}; };
function show(){ const v = X.V; if(!X.boss || !live() || v.phase !== 'wait' || !X.rig[0]) return; if(!X.rig[1]){ if(here(other())) return; X.rig[1] = botRig(); } send('pushow', {i: v.i, x: v.x, rigs: X.rig}); reveal(X.rig[0], X.rig[1]); }
function reveal(me, fo){ const v = X.V; v.block = me.r > 1 ? me.r : me.block == null ? 1 : me.block; v.post = T.ROAD[v.i].wheels - v.block; K.tugShow(me, fo); v.P.guest = !X.boss; X.flagT = 0; }
function tap(l){ if(l) send('putap', {i: X.V.i, b: l[0], g: l[1]}); }
function onTap(d){ const v = X.V; if(!v.P || d.i !== v.i || (v.phase !== 'pull' && v.phase !== 'show')) return; if(v.P.mark(1, d.b, d.g)){ K.play(v.dot, 'pull'); if(d.g === 'great' && v.fp) K.shout('Great!', v.fp[0], v.fp[1], {px: 18, col: '#BFE3F5', s: 0.5, up: 22}); } }
/* the pull is over: only the boss may say so. The other phone waits a moment for the word */
function hold(dt){ const v = X.V, P = v.P; if(X.boss){ send('puend', {i: v.i, x0: P.x0, x: P.x, ko: P.ko, rigs: [P.me, P.foe]}); return false; } if(X.last && X.last.i === v.i){ P.x = -X.last.x; P.ko = X.last.ko; return false; } X.held += dt; return X.held < 6; }
function onEnd(d){ const v = X.V; X.last = d; if(d.i !== v.i || !v.P || v.phase === 'wait' || v.phase === 'build'){ v.i = d.i; X.held = 0; v.P = T.pull(d.i, -d.x0, d.rigs[1], d.rigs[0], v.R, null); v.P.guest = true; v.P.names = ['You', v.fn.short]; v.phase = 'pull'; v.lb = -1; } v.P.done = true; }
function tugTick(dt){ const v = X.V;
  if(v.phase === 'wait'){ v.left -= dt; if(v.ck && !X.late) v.ck.textContent = Math.max(0, Math.ceil(v.left)); if(X.boss && v.left < -6 && !X.rig[1]){ X.rig[1] = botRig(); show(); } return; }
  if(v.phase === 'pull' && v.P){ if(X.boss){ if((X.flagT += dt) > 0.2){ X.flagT = 0; send('puflag', {i: v.i, x: v.P.x, sl: v.P.slack}, {sure: false}); } if(!here(other())){ const b = Math.round(v.P.st / T.BEAT); if(b !== X.bb && v.P.phase() >= 0){ X.bb = b; const u = v.R.u(), g = u < 0.4 ? 'great' : u < 0.8 ? 'good' : u < 0.9 ? 'off' : ''; if(g && v.P.mark(1, b, g)) K.play(v.dot, 'pull'); } } } return; }
  if(v.phase === 'why' && X.boss && !v.over && (X.vote[0] || X.vote[1]) && (X.voteT = (X.voteT || 0) + dt) > 15){ X.vote = [1, 1]; next(); } }
function onFlag(d){ const v = X.V, P = v.P; if(!P || X.boss || d.i !== v.i || v.phase !== 'pull' || P.done) return; P.x += (-d.x - P.x) * 0.4; [0, 1].forEach(j => { if(P.slack[j] > 0) P.slack[j] = Math.max(0.001, P.slack[j] + (d.sl[1 - j] - P.slack[j]) * 0.4); }); }
/* read the why line, then on: when both have tapped (or 15 s after the first) */
function next(){ const v = X.V; if(!X.boss || !live() || v.phase !== 'why' || v.over || !X.vote[0] || !X.vote[1] && here(other())) return; X.voteT = 0; v.i++; send('pubuild', {i: v.i, x: v.x}); build(); }
function tugBelt(a){ const v = X.V; if(v.phase === 'wait') return wait(a, X.late ? '⏳ This pull is almost over<small style="display:block">ตานี้ใกล้จบแล้ว</small>' : '⏳ ' + fr() + ' is building<small style="display:block">' + fr() + ' กำลังสร้างรอก</small>'); if(v.phase !== 'why' || v.over) return false;
  if(X.vote[0]) return wait(a, '⏳ ' + fr() + ' is still reading<small style="display:block">รอ ' + fr() + ' แป๊บนึง</small>'); return wait(a, 'Next pull ▶ <small>ตาต่อไป</small>', () => { K.snd('pop'); X.vote[0] = 1; if(!X.boss) send('punext', {i: v.i}); K.tugBelt(); next(); }, 'vs-next'); }

/* ================= 🤝 TEAM PULL: one load, two phones. My phone owns my end, the boss owns the pile of wheels, the clock and the stars ================= */
function alone(){ return !X || X.solo || !here(other()); }
const lag = () => { let p = 0; try{ p = Link.ping(); if(p && typeof p === 'object') p = Object.values(p)[0]; }catch(e){} return Math.min(0.3, (Number(p) || 0) / 2000); };
/* the two kids change ends with every lift, so both learn the heavy end */
let flip = 0;
function teamCfg(){ const l = lifts()[LIFT == null || LIFT > topLift() ? topLift() : LIFT]; flip = X && X.kind === 'team' ? 1 - flip : flip; return {id: l.id, flip, easy: !PULTM.stars(S.player).sofa}; }
const teamState = () => { const v = X.V, P = v.P; return {phase: v.phase, r: v.r, got: X.got || 0, over: !!v.over, p: P && v.phase !== 'build' && v.phase !== 'oops' ? {t: P.t, y: P.y, good: P.good, seen: P.seen, done: P.done} : null}; };
function teamOpen(v){ Object.assign(X, {sent: 0, got: 0, held: 0, last: null, clk: 0}); if(!here(other())) cast(); if(X.back && X.back.st) teamSync(X.back.st); }
/* a phone that comes back: the same wheels, the same height, the same place in the song. Nobody loses what is up already */
function teamSync(st){ const v = X.V; if(!st.p){ if(v.phase === 'build' || v.phase === 'oops'){ v.r = st.r.slice(); v.rdy = [0, 0]; X.sent = st.got; v.phase = 'build'; PULTM.belt(); } return; }
  if(v.phase === 'build' || v.phase === 'oops'){ v.r = st.r.slice(); PULTM.hoist(); } const P = v.P; if(!P || v.phase !== 'pull') return; const mineY = P.y[v.side]; P.t = st.p.t + lag(); P.seen = Math.max(P.seen, st.p.seen); P.good = Math.max(P.good, st.p.good); [0, 1].forEach(j => P.mark(j, st.p.y[j])); if(mineY > st.p.y[v.side]) send('ptp', {j: v.side, y: mineY, b: null, h: ''}); if(st.p.done) X.last = st.p; }
/* wheels: mine show at once, the boss counts them, so the last wheel can never be taken twice */
function wheel(j, d){ if(alone()) return; if(X.boss) wheels(); else send('ptw', {j, d, n: ++X.sent}); }
const wheels = () => send('ptr', {r: X.V.r, rdy: X.V.rdy, n: X.got});
function onWheel(d){ const v = X.V; if(!X.boss || v.phase !== 'build' && v.phase !== 'oops') return; X.got = d.n; const j = 1 - v.side; if(d.j === j && (d.d > 0 ? PULTM.pile() > 0 : v.r[j] > 1)) PULTM.put(j, d.d > 0 ? 1 : -1); wheels(); }
function onWheels(d){ const v = X.V, me = v.side, o = 1 - me; if(X.boss || v.phase !== 'build') return; const was = v.r.slice(), fr = v.rdy[o]; if(d.r[o] !== was[o]) v.popW = [o, v.t]; v.r[o] = d.r[o]; if(d.n >= X.sent){ if(d.r[me] < was[me]){ K.snd('error'); K.shout('All wheels are taken! รอกหมดแล้ว', v.W / 2, v.H * 0.4, {px: 20, s: 1.4, col: '#FFC7A8'}); } v.r[me] = d.r[me]; v.rdy = d.rdy.slice(); } if(d.r[o] > was[o]) K.play(v.dot, 'place'); if(v.rdy[o] && !fr) heard(); PULTM.belt(); }
/* 👍 both ready → both phones hoist */
function ask(){ if(alone()) return false; const v = X.V; if(v.rdy[v.side]) return true; v.rdy[v.side] = 1; K.snd('pop'); if(X.boss){ wheels(); both(); } else send('ptk', {n: X.sent}); if(v.phase === 'build') PULTM.belt(); return true; }
function onReady(d){ const v = X.V; if(!X.boss || v.phase !== 'build' && v.phase !== 'oops') return; if(d.n !== X.got) return wheels(); v.rdy[1 - v.side] = 1; heard(); wheels(); if(v.phase === 'build'){ PULTM.belt(); both(); } }
function both(){ const v = X.V; if(!X.boss || !v.rdy[0] || !v.rdy[1]) return; send('ptgo', {r: v.r}); PULTM.hoist(); }
function onGo(d){ const v = X.V; if(X.boss || v.phase !== 'build' && v.phase !== 'oops') return; v.r = d.r.slice(); PULTM.hoist(); if(v.phase === 'pull') v.P.t += lag(); }
/* a pull of my own end · the friend's pull arrives with its height, so nothing has to be judged twice */
function pull(j, h){ if(!alone()) send('ptp', {j, y: X.V.P.y[j], b: X.V.P.taps[j], h}); }
function onPull(d){ const v = X.V; if(!v.P || v.phase !== 'pull' || d.j !== 1 - v.side) return; v.P.mark(d.j, d.y, d.b); if(d.h) PULTM.pulled(d.j, d.h); }
function teamTick(dt){ const v = X.V; if(X.boss && !alone() && v.phase === 'pull' && !v.P.done && (X.clk += dt) > 1){ X.clk = 0; send('pts', {t: v.P.t, y: v.P.y}, {sure: false}); } }
function onClock(d){ const v = X.V, P = v.P; if(X.boss || !P || v.phase !== 'pull' || P.done) return; const e = d.t + lag() - P.t; if(Math.abs(e) > 0.12) P.t += Math.abs(e) > 1 ? e : e * 0.5; P.mark(1 - v.side, d.y[1 - v.side]); }
function teamHold(dt){ const v = X.V, P = v.P; if(X.boss){ if(!X.solo) send('ptend', {t: P.t, good: P.good, seen: P.seen, y: P.y}); return false; } if(X.last){ Object.assign(P, {t: X.last.t, good: X.last.good, seen: X.last.seen}); return false; } X.held += dt; return X.held < 6; }
function onTop(d){ const v = X.V; if(X.boss || !v.P || v.phase !== 'pull') return; X.last = d; [0, 1].forEach(j => v.P.mark(j, v.lift.h)); }
function teamEnd(){ const v = X.V, host = linked() && Link.isHost(), i = lifts().indexOf(v.lift), nx = lifts()[i + 1]; if(host) LIFT = i; card(Object.assign(PULTM.words(), {next: host && nx ? () => { if(!linked()) return UI.toast('📡 The room is closed · ห้องปิดแล้ว'); LIFT = i + 1; go(); } : null, nextText: nx && nx.icon + ' Next lift ▶'})); }

/* ================= 🏁 RACE: everybody's own three jobs, one clock ================= */
function raceOpen(v){ const me = X.sc[X.me], b = X.back; Object.assign(v, {i: 0, phase: 'go', q: null, seq: [], dir: 'down', hook: 'low', h: 0, A: null, tries: 0, tq: 0, place: 0, count: 0, wait: 0, types: [1, 1, 1], quests: []}); X.lv = me.lv || (knows([1, 2, 3, 4, 5, 6]) ? 'tricky' : 'easy'); me.lv = X.lv; X.sig = ''; X.wall = 0; v.foes = X.seats.map((s, i) => ({i, id: 's' + i, name: s.name, face: who(i), A: K.actor(who(i)), fin: false})).filter(f => f.i !== X.me); cast();
  if(b && X.on){ jobs(); v.i = Math.min(me.n, RN - 1); v.clock = me.t; if(me.n >= RN){ v.phase = 'ok'; v.q = v.quests[v.i]; v.place = place(); v.wait = 1; K.raceBelt(); } else K.raceNext(); return; }
  K.say(['3 quick jobs each. Stop the load in the <b>green</b>. Pick your jobs, then tap ready!', 'คนละ 3 งานด่วน ให้หยุดในแถบเขียว เลือกความยาก แล้วกดพร้อม']); K.raceBelt(); }
/* the same level = the very same three jobs, so nobody gets the easier load */
function jobs(){ const v = X.V, R = PV.rng(X.cfg.seed + ':' + X.lv), used = {}; v.types = Q.LEVEL[X.lv === 'tricky' ? 'crab' : 'dot']; v.quests = v.types.map(ty => { let q = null; for(let i = 0; i < 12; i++){ q = Q.quest(PE, R, ty); if(!used[q.load]) break; } used[q.load] = 1; return q; }); }
const place = () => 1 + X.V.foes.filter(f => X.sc[f.i].n >= RN && X.sc[f.i].t < X.V.clock).length;
function lifted(){ const v = X.V; if(v.i === RN - 1){ v.place = place(); v.wait = 15; K.shout(v.place === 1 ? 'First! ที่หนึ่ง!' : 'Finished! ครบแล้ว!', v.W / 2, v.H * 0.4, {px: 26, s: 1.6}); } else v.wait = READ; }
function foe(f){ const s = X.sc[f.i]; return [Math.min(RN, s.n), s.k === 'oops', s.k === 'lift']; }
/* every change of my own state travels once */
function mine(){ const v = X.V, s = X.sc[X.me], n = v.i + (v.phase === 'ok' ? 1 : 0), sig = v.phase + n + X.lv + s.rd; if(sig === X.sig) return; X.sig = sig; Object.assign(s, {n, k: v.phase, t: v.clock, lv: X.lv}); if(X.boss) board(); else send('pust', {s}); }
function board(){ if(X.kind === 'race') send('pubd', {sc: X.sc, away: X.away}); else send('pubd', {away: X.away}); }
function onState(i, s){ if(i < 0 || !s || !here(i)) return; const o = X.sc[i]; o.n = Math.max(o.n, s.n | 0); o.k = s.k; o.t = Number(s.t) || 0; o.lv = s.lv; if(s.rd && !o.rd) hello(i); o.rd = s.rd ? 1 : 0; board(); }
function hello(i){ if(live() && !X.on){ K.shout(X.seats[i].name + ' is ready! พร้อมแล้ว', X.V.W / 2, X.V.H * 0.3, {px: 22, s: 1.3, col: '#BFE3F5'}); K.snd('pop'); } }
function onBoard(d){ if(d.sc) X.sc = d.sc.map((s, i) => { if(i === X.me) return X.sc[i]; if(s.rd && !X.sc[i].rd) hello(i); return s; }); const a = JSON.stringify(X.away); X.away = d.away || {}; delete X.away[X.me]; if(a !== JSON.stringify(X.away)) cast(); else if(live() && X.V.phase === 'go') K.raceBelt(); }
function on(){ if(X.on || !live()) return; X.on = true; jobs(); X.V.count = 3.001; X.V.tk = 4; }
/* a rival finishes the race for a friend who is away: their own jobs so far stay */
function botRace(dt){ X.seats.forEach((s, i) => { if(here(i) || i === X.me) return; const o = X.sc[i]; let r = X.run[i]; if(!r){ if(o.n >= RN) return; r = X.run[i] = {w: 0, n: o.n, t: o.t, l: Q.foeRun(X.V.R, botOf(i), Q.LEVEL[o.lv === 'tricky' ? 'crab' : 'dot'].slice(o.n), K.vsBook().pace)}; } r.w += dt; let n = r.n, k = 'rig', t = r.t;
    r.l.forEach((j, m) => { const w = r.w - READ * m; if(w >= j.end){ n++; t = r.t + j.end; k = 'ok'; } else if(w >= j.at) k = j.oops.some(z => w >= z && w < z + 1.8) ? 'oops' : w > j.end - 2.2 ? 'lift' : 'rig'; }); if(n !== o.n || k !== o.k){ o.n = n; o.k = k; o.t = t; board(); } }); }
function raceTick(dt){ const v = X.V;
  if(v.phase === 'go'){ if(X.boss && !X.on){ const all = X.sc.every((s, i) => s.rd || !here(i)), some = X.sc.some(s => s.rd); if(some) X.wall += dt; if(all || X.wall > 40){ send('purace', {}); on(); } }
    if(v.count > 0){ v.count -= dt; const n = Math.ceil(v.count); if(n !== v.tk){ v.tk = n; K.tone(n > 0 ? 440 : 880, 0.16, {type: 'triangle', gain: 0.3}); K.shout(n > 0 ? String(n) : 'Go! ไปเลย!', v.W / 2, v.H * 0.45, {px: n > 0 ? 60 : 38, s: 0.9}); if(n === 3) K.raceBelt(); } if(v.count <= 0){ v.count = 0; K.raceNext(); } } }
  else if(v.phase === 'ok' && !X.done){ if(!v.place){ v.wait -= dt; if(v.wait <= 0){ v.i++; K.raceNext(); } } else { v.place = place(); if(v.wait > 0){ v.wait -= dt; if(v.wait <= 0){ v.late = true; K.raceBelt(); } } if(v.foes.every(f => X.sc[f.i].n >= RN)) v.fin = (v.fin || 0) + dt; if(v.fin > 2.6) return raceEnd(); } }
  if(X.boss && X.on && v.phase !== 'go') botRace(dt); mine(); }
function raceBelt(a, box){ const v = X.V; a.innerHTML = ''; box.innerHTML = ''; box.className = 'tools';
  if(v.phase === 'go'){ const rd = X.sc[X.me].rd; box.classList.toggle('hidden', !!(rd || X.on)); if(X.on) return wait(a, '🏁 Hands on the wheels!<small style="display:block">เตรียมตัว</small>');
    if(rd){ const l = X.seats.filter((s, i) => i !== X.me && here(i) && !X.sc[i].rd).map(s => esc(s.name)); return wait(a, '✋ Ready!<small style="display:block">' + (l.length ? '⏳ waiting for ' + l.join(' + ') + ' · รอ ' + l.join(' + ') : 'here we go! ไปกันเลย') + '</small>'); }
    [['easy', '🌱', 'Easy jobs', 'งานง่าย'], ['tricky', '🔦', 'Tricky jobs', 'งานยากขึ้น']].forEach(([k, ic, en, th]) => { const b = K.btn('tool' + (X.lv === k ? ' on' : ''), '<span class="ei">' + ic + '</span><span>' + en + '<small>' + th + '</small></span>', () => { X.lv = k; K.snd('pop'); K.raceBelt(); }, 'own-' + k); box.appendChild(b); });
    return wait(a, '👍 I am ready!<small style="display:block">ฉันพร้อมแล้ว</small>', () => { X.sc[X.me].rd = 1; K.snd('pop'); K.raceBelt(); mine(); }, 'own-ready'); }
  box.classList.add('hidden'); if(!v.place) return wait(a, '▶ Next job…<small style="display:block">งานต่อไปกำลังมา</small>'); const l = v.foes.filter(f => X.sc[f.i].n < RN).map(f => esc(f.name));
  return wait(a, v.late || !l.length ? '🏁 See the result<small style="display:block">ดูผลเลย</small>' : '⏳ ' + l.join(' + ') + (l.length > 1 ? ' are' : ' is') + ' still lifting<small style="display:block">รอเพื่อนก่อนนะ</small>', v.late || !l.length ? () => { K.snd('pop'); raceEnd(); } : null, 'own-res'); }

/* ================= the result: each phone saves its own player ================= */
const names = () => X.seats.filter((s, i) => i !== X.me).map(s => s.name).join(' + ');
function sum(){ const v = X.V; if(X.kind === 'team') return Object.assign(PULTM.sum(), {win: 1}); if(X.kind === 'tug'){ const w = T.verdict(v.x); return {win: w, stars: w > 0 ? Math.abs(v.x) >= T.LINE ? 3 : 2 : w ? 1 : 2, score: Math.min(1000, Math.max(100, Math.round(500 + w * 100 + v.x * 200))), secs: Math.round(v.t)}; } const p = place(), s = Math.round(v.clock); return {win: p === 1 ? 1 : -1, p, stars: p === 1 ? 3 : p <= v.foes.length ? 2 : 1, score: Math.max(100, 1000 - (p - 1) * 200 - Math.min(300, s)), secs: s}; }
/* once a match: at the result card, or earlier when the next match starts before this kid looked */
function bank(){ if(!X || X.saved || !X.V || !(X.kind === 'team' ? X.V.over : X.kind === 'tug' ? X.V.over && X.V.phase === 'why' : X.V.place)) return; X.saved = true; const r = sum(), k = X.kind; saveWin(0, {timeSec: r.secs, stars: r.stars, score: r.score, theme: (k === 'team' ? '🤝 ' + X.V.lift.name : GAMES[k][0] + ' ' + GAMES[k][1]) + ' · with ' + names(), cleared: false, stats: k === 'team' ? {games: 1, team: r.stars > 1 ? 1 : 0} : {games: 1}}); if(k === 'team'){ const id = X.V.lift.id; keep(() => { const b = book(), vs = K.vsBook(); vs.team[id] = Math.max(vs.team[id] || 0, r.stars); b.vs = vs; saveBook(b); }); return; } if(r.win > 0) keep(() => { const b = book(), vs = K.vsBook(); vs[k].own = (vs[k].own || 0) + 1; b.vs = vs; saveBook(b); }); }
function room(){ moving = true; try{ backToMenu(); }finally{ moving = false; } X = null; openCover(); try{ if(Link.cover.show) Link.cover.show(Cover); }catch(e){} }
function card(o){ X.done = true; const on = linked(), h = on && Link.isHost(); if(o.win) K.snd('success'); GF.result(Object.assign({wrap: el('result'), card: el('result-card'), icon: GAMES[X.kind][0], steps: GAME_STEPS, first: false, save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()}, levelsText: on ? '📱 Back to the room' : '📌 Job Board', levels: () => linked() ? room() : backToMenu(), againText: h ? '🔄 Play again' : '🙋 Ask to play again',
    again: on ? () => { if(!linked()) return UI.toast('📡 The room is closed · ห้องปิดแล้ว'); if(Link.isHost()) return go(); send('puask', {}); K.snd('pop'); UI.toast('🙋 ' + X.seats[0].name + ' can start the next one · บอกเพื่อนแล้ว'); } : null}, o)); bank(); }
function tugEnd(){ const v = X.V, r = sum(), cm = Math.round(Math.abs(v.x) * 100), n = v.fn.name; if(r.win) K.real('crowd.cheer', '', {v: 0.6}); card({win: r.win > 0 ? true : r.win < 0 ? false : null, title: r.win > 0 ? 'You win the tug!' : r.win < 0 ? n + ' wins this one' : 'A draw! What a pull', sub: r.win > 0 ? 'The flag ended ' + cm + ' cm on your side. ชนะแล้ว!' : r.win < 0 ? 'Look at the card first: short = few ropes, long = many. การ์ดสั้นใช้เชือกน้อย การ์ดยาวใช้เชือกเยอะ' : 'Less than a hand apart. เสมอกัน!', stars: r.stars, score: r.score, misses: v.won.filter(x => x < 0).length, stats: [['🏅', v.won.filter(x => x > 0).length + ' of ' + v.won.length + ' pulls'], ['🚩', (v.x < 0 ? '−' : '+') + cm + ' cm']]}); }
function raceEnd(){ if(X.done) return; const v = X.V, r = sum(), mm = s => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0'), l = v.foes.map(f => ({n: f.name, s: X.sc[f.i]})).concat({n: 'You', s: {n: RN, t: v.clock}}).sort((a, b) => b.s.n - a.s.n || a.s.t - b.s.t), top = l[0]; v.place = r.p; v.over = true;
  card({win: r.p === 1, title: r.p === 1 ? 'First! You win the race!' : 'You finish number ' + r.p, sub: r.p === 1 ? 'All three loads are up. ยกครบ 3 งานก่อนใคร!' : top.n + ' was ' + Math.max(1, Math.round(v.clock - top.s.t)) + ' s faster. Rope ÷ ropes = how high: try that first! เชือก ÷ จำนวนเส้น = ความสูง', stars: r.stars, score: r.score, misses: r.p === 1 ? 0 : 1, stats: l.map((x, i) => [['🥇', '🥈', '🥉', '4️⃣'][i], x.n + ' ' + (x.s.n >= RN ? mm(x.s.t) : '⬆️ ' + x.s.n + ' of 3')])}); }

/* ---------- the wires ---------- */
function wire(){ fetchBook(); crew(); if(wired || !window.Link) return; wired = true; const my = (k, f, any) => Link.on(k, (d, seat) => { if(d && X && d.id === X.id && live() && (any || !X.done)) f(d, seat); });
  Link.on('pugo', d => { if(Link.isHost() || !d || !d.cfg) return; if(X && X.id === d.cfg.id && live()){ X.away = d.away || {}; X.sig = ''; cast(); if(X.kind === 'team' && d.st) teamSync(d.st); return; } if(d.st && d.st.over) return; if(d.cfg.kind === 'team'){ if(window.PULTM) start(d.cfg, d.you, false, d); else crew(ok => { if(!ok) return UI.toast('🤝 Team Pull did not load. Check the internet'); start(d.cfg, d.you, false, d); send('pthi', {}); }); return; } start(d.cfg, d.you, false, d.on || d.st && (d.st.i || d.st.phase !== 'build') ? d : {away: d.away}); });
  my('pthi', () => { if(X.boss) sendGo(other()); }); my('ptw', onWheel); my('ptr', onWheels); my('ptk', onReady); my('ptgo', onGo); my('ptp', onPull); my('pts', onClock); my('ptend', onTop);
  my('purig', d => { const v = X.V; if(!X.boss || d.i !== v.i || !d.rig || X.rig[1]) return; X.rig[1] = {r: Math.max(1, Math.min(T.ROAD[v.i].wheels, d.rig.r | 0)), card: v.hand[1].includes(d.rig.card) ? d.rig.card : null}; heard(); show(); });
  my('purdy', d => { X.rdy = d.i; if(d.i === X.V.i) heard(); });
  my('pushow', d => { const v = X.V; if(X.boss) return; if(d.i !== v.i){ v.i = d.i; } v.x = -d.x; v.phase = 'wait'; X.late = 0; X.held = 0; reveal(d.rigs[1], d.rigs[0]); });
  my('putap', onTap); my('puflag', onFlag); my('puend', d => { if(!X.boss) onEnd(d); });
  my('punext', d => { if(X.boss && d.i === X.V.i){ X.vote[1] = 1; next(); } }); my('pubuild', d => { if(X.boss) return; X.V.i = d.i; X.V.x = -d.x; build(); });
  my('pust', (d, seat) => { if(X.boss) onState(seatOf(seat), d.s); }, true); my('pubd', d => { if(!X.boss) onBoard(d); }, true); my('purace', on);
  Link.on('puask', (d, seat) => { if(!Link.isHost() || !X || !X.done) return; K.snd('pop'); UI.toast('🙋 ' + (nameAt(seat) || 'Your friend') + ' wants to play again! อยากเล่นอีก'); });
  Link.on('leave', e => { const i = seatOf(e.seat); if(X && X.boss && !X.solo && i > 0) gone(i); });
  const home = e => { const i = seatOf(e.seat, nameAt(e.seat)); if(!X || !X.boss || X.solo || i < 1 || X.done || !live()) return; back(i); sendGo(i); }; Link.on('rejoin', home); Link.on('join', home);
  Link.on('hostleft', () => { if(X && !X.boss && live() && !X.done) solo(); });
  setInterval(() => { if(document.hidden && live()) K.catchUp(performance.now()); }, 400);
  addEventListener('pagehide', () => { try{ if(Link.status() !== 'idle') Link.leave(); }catch(e){} }); }
function heard(){ const v = X.V; if(v.phase === 'build'){ K.shout(v.fn.short + ' is ready! พร้อมแล้ว', v.W / 2, v.H * 0.72, {px: 22, s: 1.4, col: '#BFE3F5'}); K.snd('pop'); } }
GameParts.css('Pultrick_link', `
.pul-pk{display:flex !important;gap:8px;margin-top:7px;width:100%} .pul-pk button{flex:1 1 0;min-width:0;min-height:62px;padding:4px 5px 6px;border-radius:12px;border:3px solid #5E3B21;background:linear-gradient(180deg,#C08A55,#9A6738);color:#FFF3D6;font-family:SPThai,Fredoka,sans-serif;cursor:pointer;display:grid;grid-template-columns:auto 1fr;column-gap:6px;align-items:center;text-align:left;line-height:1.15}
.pul-pk i{font-style:normal;font-size:1.4rem;grid-row:1/3} .pul-pk b{font-size:.92rem} .pul-pk small{font-size:.7rem;font-weight:700;color:#FFE9C4} .pul-pk .on{background:linear-gradient(180deg,#FFE9BE,#F0C26A);color:#4A2D17;border-color:#FFD979;box-shadow:0 0 0 3px #B8431F} .pul-pk .on small{color:#7A4C2A}
.pul-pk{flex-wrap:wrap} .pul-pk>button{flex:1 1 30%;grid-template-columns:1fr;justify-items:center;text-align:center;row-gap:1px} .pul-pk>button i{grid-row:auto} .pul-lf{flex:1 0 100%;display:grid;grid-template-columns:repeat(6,1fr);gap:5px} .pul-ln{flex:1 0 100%;margin-top:-3px;font:700 .82rem SPThai,Fredoka,sans-serif;color:#FFE9C4;text-align:center} .pul-lf button{min-height:48px;padding:2px;display:block;text-align:center;border-width:2px} .pul-lf i{display:block;font-size:1.25rem} .pul-lf small{display:block;min-height:1em;white-space:nowrap} .pul-lf button:disabled{opacity:.55}
@media (max-height:700px){ .pul-pk{gap:5px;margin-top:4px} .pul-pk>button{min-height:44px;padding:1px 3px 3px;row-gap:0} .pul-pk>button i{font-size:1.05rem;line-height:1.1} .pul-pk>button b{font-size:.78rem;line-height:1.05} .pul-pk>button small{display:none} .pul-lf button{min-height:36px} .pul-lf i{font-size:1.1rem} .pul-lf small{display:none} .pul-ln{font-size:.76rem;margin-top:-2px} }
@media (orientation:landscape) and (max-height:520px){ .gf-cover .lkc-card:has(.pul-pk){flex-shrink:0} .pul-pk>button{min-height:32px} .pul-pk>button i{display:none} .pul-lf{gap:3px} .pul-lf button{min-width:0;min-height:28px;padding:0;border-width:1px} .pul-lf i{font-size:.95rem} .pul-ln{display:none} }
.bigb.tall:disabled{opacity:1;filter:none;background:linear-gradient(180deg,#E9D6AE,#C9A973);color:#4A2D17}
`);
window.PULNK = {ROOM, wire, kind, go, get X(){ return X; }};
GameParts.loaded('Pultrick_link', 'pul-r11b');
})();
