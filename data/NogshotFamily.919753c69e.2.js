
(function(){
const MAX = 4, COL = ['#FFFFFF', '#FFB13D', '#7FD3FF', '#FF8AD8'];   /* = NogshotField BALLC, the colour of each seat's ball */
const esc = t => UI.esc(t), pics = {};
/* a round face cut from the kid's own Avatar picture; c = the ball colour as a ring */
function pic(name){ const av = myAvatar(name), k = name + JSON.stringify(av || 0); if(pics[k]) return pics[k]; const c = document.createElement('canvas'); c.width = 144; c.height = 168; try { drawPreviewCanvas(c, av, {name, t: 1}); return pics[k] = c.toDataURL('image/png'); } catch(e){ return ''; } }
const face = (name, col) => '<span class="nf-f" style="--c:' + (col || '#fff') + '"><img alt="" draggable="false" src="' + pic(name) + '"></span>';
const ways = () => !PICK.mode || PICK.mode === 'hole' || PICK.mode === 'cup' || PICK.mode === 'disc' || PICK.mode === 'soccer';
function names(){ const out = [S.player || 'You']; (LINEUP || []).forEach(s => { const n = s && (s.name || s); if(n && !out.includes(n) && out.length < MAX) out.push(n); }); return out; }
const many = () => ways() && names().length > 1;
function set(list){ LINEUP = list.map(name => ({name})); if(list.length >= MAX && PICK.bot){ PICK.bot = 0; ls.set('bot', 0); } }
const hKey = n => 'sp_' + GAME_ID + '_hand:' + n;
function hand(n){ if(n === S.player) return PICK.hand; try { return localStorage.getItem(hKey(n)) === 'left' ? 'left' : 'right'; } catch(e){ return 'right'; } }
function setHand(n, h){ if(n === S.player) PICK.hand = h; try { localStorage.setItem(hKey(n), h); } catch(e){} }
function players(list, run, bot){ const fam = list.length > 1, a = list.map((name, i) => ({name, em: fam ? face(name, COL[i]) : '🧒', bot: false, look: myAvatar(name), hand: hand(name), bag: houseBag(name)}));
  if(bot && a.length < MAX) a.push({name: BOT.name, em: BOT.em, bot: true, look: BOT.look, seed: BOT.seed + run, hand: 'right'}); return a; }

/* ---------- 👥 who plays (in its own sheet on the start screen) ---------- */
function box(el){ if(!ways()) return false; const on = names(), all = S.players.map(p => p.Name).filter(n => n !== S.player), full = on.length >= MAX; el.innerHTML = '';
  const grid = document.createElement('div'); grid.className = 'nf-pick';
  const tile = (name, i, lock) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nf-t' + (i >= 0 ? ' on' : ''); b.dataset.n = name; b.style.setProperty('--b', COL[i] || '#fff'); b.setAttribute('data-sound', 'none'); b.setAttribute('aria-pressed', i >= 0);
    b.innerHTML = (i >= 0 ? '<span class="no">' + (i + 1) + '</span>' : '') + face(name, i >= 0 ? COL[i] : 'rgba(255,255,255,.22)') + '<span class="nm">' + esc(name) + '</span>';
    b.onclick = () => { if(lock){ UISound.play('tap'); return; } if(i < 0 && full){ UISound.play('error'); UI.toast('4 players is a full tee. Tap someone to swap them out.'); return; } UISound.play('pop'); set(i >= 0 ? on.filter(n => n !== name) : on.concat(name)); renderSetup(); }; grid.appendChild(b); };
  tile(S.player, 0, true); all.forEach(n => tile(n, on.indexOf(n)));
  if(PICK.mode !== 'cup'){ const b = document.createElement('button'), yes = !!PICK.bot && !full; b.type = 'button'; b.className = 'nf-t bot-t' + (yes ? ' on' : ''); b.style.setProperty('--b', COL[on.length] || '#fff'); b.setAttribute('data-sound', 'none'); b.setAttribute('aria-pressed', yes); b.innerHTML = (yes ? '<span class="no">' + (on.length + 1) + '</span>' : '') + '<span class="bot">🤖</span><span class="nm">Robo-Caddie</span>';
    b.onclick = () => { if(full){ UISound.play('error'); UI.toast('All 4 places are taken by the family.'); return; } UISound.play('pop'); PICK.bot = yes ? 0 : 1; ls.set('bot', PICK.bot); renderSetup(); }; grid.appendChild(b); }
  el.appendChild(grid);
  const note = document.createElement('div'); note.className = 'nf-note'; note.textContent = on.length > 1 ? 'Take turns on this device. Everyone tees off, then the ball farthest from the flag plays next.' : 'Tap who else is playing, up to 4 on this device.'; el.appendChild(note);
  if(on.length > 1){ const h = document.createElement('div'); h.className = 'nf-h'; on.forEach((n, i) => { const r = document.createElement('div'); r.className = 'nf-hr'; r.innerHTML = '<span class="nf-ball" style="--c:' + COL[i] + '"></span><span class="nm">' + esc(n) + '</span>';
      const sg = document.createElement('div'); sg.className = 'nf-sg'; sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', n + ' swings'); [['left', 'Left hand'], ['right', 'Right hand']].forEach(([k, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.h = k; b.className = hand(n) === k ? 'on' : ''; b.textContent = t; b.setAttribute('data-sound', 'pop'); b.setAttribute('aria-pressed', hand(n) === k); b.onclick = () => { setHand(n, k); if(n === S.player) ls.set('hand', k); renderSetup(); }; sg.appendChild(b); });
      r.appendChild(sg); h.appendChild(r); }); el.appendChild(h); }
  if(on.length < 2 && window.ownRoom){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf-own'; b.setAttribute('data-sound', 'pop'); b.innerHTML = '<b>Everyone on their own phone</b><small>' + (PICK.mode === 'cup' ? 'One Tournament for all of you, 2 to 4 phones' : 'Play the same hole at the same time, 2 to 4 phones') + '</small>'; b.onclick = () => ownRoom(PICK.mode); el.appendChild(b); }   /* 📱 nog-own1 */
  return true; }
const bot = () => PICK.bot && PICK.mode !== 'cup' && names().length < MAX, seats = () => ways() ? names().length + (bot() ? 1 : 0) : 1;   /* 🏆 the Tournament brings its own rivals */
const tag = () => many() ? ' · 👥 ' + names().length + (bot() ? ' + 🤖' : '') : PICK.bot && !['daily', 'swipe', 'cup'].includes(PICK.mode) ? ' · 🤖' : '';

/* ---------- 🔁 pass the device ---------- */
let holder = '', passN = 0;
function passOff(){ passN++; document.querySelectorAll('.nf-pass').forEach(e => e.remove()); }
function pass(p){ if(p.bot || !p.name || p.name === holder) return null; holder = p.name; if(window.NOG_AUTO && !window.NOG_PASS) return null; passOff(); const my = passN, k = p.seat | 0, m = Math.round(G && G.hole && p.ball ? G.hole.toCup(p.ball) : 0), way = G && G.way, unit = !way ? 'Stroke' : way.k === 'kick' ? 'Kick' : 'Throw';
  return new Promise(res => { const e = document.createElement('div'); e.className = 'nf-pass'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Pass to ' + p.name); e.setAttribute('data-sound', 'pop');
    e.innerHTML = '<div class="nf-pc">' + face(p.name, COL[k]) + '<h2>Pass to ' + esc(p.name) + '</h2><p>' + unit + ' <b>' + (p.strokes + 1) + '</b> · <b>' + m + ' m</b> to the ' + (way ? (way.k === 'kick' ? 'barrel' : 'basket') : 'flag') + '</p><button class="nf-go" type="button" data-sound="none">I’m ready!</button></div>';
    const t0 = performance.now(); e.addEventListener('click', () => { if(my !== passN || performance.now() - t0 < 400) return; UISound.play('pop'); passOff(); res(true); }); ($('ng-mount') || document.body).appendChild(e); }); }   /* leaving the hole takes the card away; its promise is then simply dropped with the old round */

/* where the others stand while one plays: by their own ball when it is far away, else as a little crowd behind the player's back (never on the line, in water or in a tree). x = the field's own tools */
function park(q, now, x){ const {H, E, tdir, gw, GH, ballV, trees} = x, at = x.A.position; if(!now || !now.A) return;
  const nb = ballV(now), t = tdir(E.dirTo(now.ball, H.cup)), sg = now.A.left ? 1 : -1, bx = -t.z * sg, bz = t.x * sg, near = q.done ? H.toCup(now.ball) < 16 : !q.strokes || Math.hypot(q.ball.x - now.ball.x, q.ball.y - now.ball.y) < 9, slot = (q.seat - now.seat + 4) % 4 - 1, gr = (H.green && H.green.r) || 6;
  const o = near ? nb : q.done ? {x: H.cup.y, z: -H.cup.x} : ballV(q), side = near ? 3.3 : q.done ? gr + 1.4 : 1.7, along = near ? [-1.9, 1.35, 2.7][slot] : q.done ? slot * 1.4 - 1 : -0.6;
  const good = (px, pz) => { const s = H.surf(-pz, px); return s !== 'water' && s !== 'deep' && !(trees || []).some(r => Math.hypot(-pz - r.x, px - r.y) < (r.r || 1) + 0.5); };
  let px = 0, pz = 0; for(const [k, m] of [[1, 0], [0.75, 0], [1.35, 0], [1, -2.4], [-1, 0], [-1.35, -1.5]]){ px = o.x + bx * side * k + t.x * (along + m); pz = o.z + bz * side * k + t.z * (along + m); if(good(px, pz)) break; }
  at.set(px, 0, pz); at.y = gw(at) + GH; const l = near || !q.done ? nb : o; x.A.rotation.y = Math.atan2(l.x - px, l.z - pz); }

/* ---------- in play ---------- */
const start = () => { passOff(); holder = S.player; };
function bar(ps, now){ return ps.map((p, i) => { const s = document.createElement('span'); s.innerHTML = p.bot ? p.em : face(p.name, COL[i]); return {k: 'p' + i, name: p.name + (p.done ? ' ✅' : ''), av: s.firstElementChild || p.em, score: String(p.strokes || 0), on: now === p, bot: !!p.bot, col: COL[i]}; }); }
const stats = n => Array.from({length: n}, () => ({perfects: 0, longPutt: 0, pshots: 0, backG: 0, apples: 0, shoo: 0, deeds: null}));
function add(f, p){ if(!f) return; ['perfects', 'pshots', 'backG', 'apples'].forEach(k => { f[k] += p[k] || 0; }); f.longPutt = Math.max(f.longPutt, p.longPutt || 0); f.deeds = NogMap.add(f.deeds, p.deeds); }
const sum = (c, n) => c.s.slice(0, n).reduce((a, b) => a + (b || 0), 0);
/* ⛳ the honour: fewest strokes on the last hole tees off first, a tie keeps the order it had */
function honour(){ const i = G.i - 1; if(i < 0) return; const old = G.players.map((p, k) => p.hon == null ? k : p.hon); G.players.map((p, k) => k).sort((a, b) => G.card[a].s[i] - G.card[b].s[i] || old[a] - old[b]).forEach((k, r) => { G.players[k].hon = r; }); }
/* places: same strokes = same place (1 · 1 · 3) */
function ranks(tot){ return tot.map(t => 1 + tot.filter(x => x < t).length); }
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function lead(done){ const tot = G.card.map(c => sum(c, done)), min = Math.min(...tot), top = G.players.filter((p, k) => tot[k] === min).map(p => p.name), rest = tot.filter(t => t > min); return {tot, min, top, by: rest.length ? Math.min(...rest) - min : 0, now: (top.length === tot.length ? 'All level' : top.length > 1 ? list(top) + ' share the lead' : top[0] + ' leads')}; }
function say(done){ const L = lead(done), tee = G.card.map((c, k) => k).sort((a, b) => G.card[a].s[done - 1] - G.card[b].s[done - 1] || (G.players[a].hon == null ? a : G.players[a].hon) - (G.players[b].hon == null ? b : G.players[b].hon))[0];
  return (L.by ? (L.top.length > 1 ? 'Close at the top! ' : 'Only ' + L.by + (L.by === 1 ? ' stroke' : ' strokes') + ' ahead! ') : 'Nobody is ahead yet! ') + G.players[tee].name + ' tees off first.'; }

/* ---------- 🏁 the family result + a save for every kid ---------- */
/* one kid's stars + save (the family result and own phones share it) */
function saveKid(game, p, c, f, secs, done){ const L = game.L, holes = game.list, n = holes.length, par = ENG.roundPar(holes), way = game.way, loop = game.kind === '9' && !way, pk = c.pk.some(Boolean), t = sum(c, n), out = {t, st: 0, pk};
  if(!way) out.st = Math.min(3, (n > 1 ? ENG.roundStars(t, par, n, true) : ENG.stars(t, par, !pk)) + (f.apples ? 1 : 0)); const st = out.st;
  if(p.bot) return out;
  if(way){ const q = holes.map((h, i) => ({s: c.s[i], par: h.par, curl: (c.cu && c.cu[i]) || 0})); saveWay(p.name, {way: way.k === 'disc' ? 'disc' : 'kick', holes: n, strokes: t, par, aces: q.filter(x => x.s === 1).length, curls: q.reduce((a, x) => a + x.curl, 0)}, done); return out; }
  /* a level opens the next one only for a kid who already has this level open (a small sister can join a Hard hole without jumping there) */
  const open = (progressOf(p.name).unlocked || 0) >= game.lvl, cleared = st >= 2 && open, pts = c.s.reduce((a, s, i) => a + ENG.score(s, holes[i].par, L.k), 0);
  if(p.name === S.player){ game.my = {n: t, st, pts, cleared}; game.firstClear = cleared && (progressOf(p.name).unlocked || 0) <= game.lvl; }
  const common = {perfects: f.perfects, longPutt: f.longPutt, powerShots: f.pshots, backspinGreens: f.backG, swipeShoos: f.shoo, deeds: f.deeds};
  saveWin(p.name, game.lvl, {timeSec: secs, stars: st, score: pts, cleared, theme: n > 1 ? (loop ? '🏆 ' + loopName(roundW()) : wIcon(roundW(), '⚡') + ' 3 holes') + ' · par ' + par + ' · ' + t + ' strokes' : '⛳ Par ' + par + ' · ' + game.hole.len + ' m',
    stats: ENG.feats(n > 1 ? Object.assign({holes: holes.map((h, i) => ({strokes: c.s[i], par: h.par})), loop: loop && !pk}, common) : Object.assign({strokes: t, par}, common))}, 0, done);
  return out; }
/* what a save brought: 🏅 badge · titles · feat medals */
function gotOf(res){ const f = res && res.feats || {}; return res ? [].concat(res.newBadge ? ['🏅 ' + esc(res.newBadge)] : [], (f.newTitles || []).map(t => t.icon + ' ' + esc(t.name)), (f.newBadges || []).map(b => b.medal + ' ' + esc(b.name))) : []; }
/* one line of the places: {name, col, bot, place, top, sub, st (null = no stars), n, unit} */
const rankRow = o => '<div class="nf-r' + (o.top ? ' top' : '') + '" data-n="' + esc(o.name) + '"><span class="pl">' + o.place + '</span>' + (o.bot ? '<span class="bot" style="font-size:1.8rem">🤖</span>' : face(o.name, o.col)) + '<span class="nm"><b>' + esc(o.name) + '</b><small>' + o.sub + (o.st == null ? '' : ' <span class="nf-st" aria-label="' + o.st + ' stars">' + '★'.repeat(o.st) + '<i>' + '★'.repeat(3 - o.st) + '</i></span>') + '</small></span><span class="n">' + o.n + '<small>' + o.unit + (o.n === 1 ? '' : 's') + '</small></span></div>';
const parWord = (t, par) => t === par ? 'Level par' : t < par ? (par - t) + ' under par' : (t - par) + ' over par';
function finish(game, secs){ const L = G.L, holes = G.list, n = holes.length, par = ENG.roundPar(holes), tot = G.card.map(c => sum(c, n)), rk = ranks(tot), ps = G.players, way = G.way, disc = way && way.k === 'disc', loop = G.kind === '9' && !way, unit = !way ? 'stroke' : disc ? 'throw' : 'kick';
  const kids = ps.map((p, k) => k).filter(k => !ps[k].bot), win = ps.filter((p, k) => rk[k] === 1), wk = kids.slice().sort((a, b) => tot[a] - tot[b])[0], rows = [], news = []; let left = kids.length, bad = 0;
  const said = () => { const e = $('save-note'); if(!e){ setTimeout(said, 300); return; } if(left > 0 || G !== game) return; e.innerHTML = (bad ? '⚠️ Could not save yet. It will be sent again next time.' : '✅ Saved for ' + esc(list(kids.map(k => ps[k].name)))) + news.map(t => '<br>' + t).join(''); };
  const done = name => (res, ok) => { left--; if(ok === false) bad++; else if(res){ const got = gotOf(res); if(got.length) news.push('<b>' + esc(name) + '</b> ' + got.slice(0, 2).join(' · ') + (got.length > 2 ? ' · +' + (got.length - 2) : '')); } said(); };
  ps.forEach((p, k) => { rows[k] = saveKid(game, p, G.card[k], G.fam[k] || stats(1)[0], secs, done(p.name)); });
  const title = win.length === ps.length ? 'Everyone ties!' : win.length > 1 ? list(win.map(p => p.name)) + ' tie!' : win[0].name + ' wins!';
  const order = ps.map((p, k) => k).sort((a, b) => tot[a] - tot[b] || a - b), gap = order.length > 1 ? tot[order[1]] - tot[order[0]] : 0;
  const card = '<div class="nf-rank">' + order.map(k => { const p = ps[k], r = rows[k]; return rankRow({name: p.name, col: COL[k], bot: p.bot, place: rk[k], top: rk[k] === 1, sub: r.pk ? 'Noggy helped' : n === 1 ? esc(ENG.sticker(tot[k], par).name) : parWord(tot[k], par), st: way || p.bot ? null : r.st, n: tot[k], unit}); }).join('') + '</div>' + (n > 1 ? '<div class="sc-wrap nf-sc">' + roundTable(holes, G.card, ps, n, -1) + '</div>' : '');
  const nextL = G.lvl + 1, hasNext = !way && game.my && game.my.cleared && LEVELS[nextL] && LEVELS[nextL].live;
  setTimeout(() => { if(G !== game) return;
    GF.result({wrap: $('result'), card: $('result-card'), win: true, icon: way ? (disc ? '🥧' : '🎀') : '🏆', title, sub: (win.length === 1 && gap ? 'By ' + gap + ' ' + unit + (gap === 1 ? '' : 's') + ' on ' : 'On ') + (n > 1 ? (way ? way.sizeName(G.kind) : loop ? 'the ' + loopName(roundW()) : '3 holes') : way ? 'one hole' : 'a ' + G.hole.len + ' m hole') + ' · par ' + par, stars: null, score: null,
      steps: GAME_STEPS, misses: 0, first: !!game.firstClear, stats: [], save: 'Saving everyone’s score…', buddy: {name: ps[wk].name, av: myAvatar(ps[wk].name)}, levels: () => backToMenu(), again: () => startGame(G.lvl), againText: way ? (disc ? '🥏 Throw again' : '⚽ Kick again') : n > 1 ? '⛳ Play again' : '⛳ New hole',
      next: hasNext ? () => { hideResult(); PICK.lvl = nextL; ls.set('lvl', nextL); startGame(nextL); } : null, nextText: 'Next level ▶'});
    const rc = $('result-card'), h = rc && (rc.querySelector('.gf-r-top') || rc.querySelector('h2,h3')); if(rc && !rc.querySelector('.nf-rank')) (h || rc.firstChild).insertAdjacentHTML('afterend', card); said();
  }, 200); }
/* the cover's own 👥 line follows the picker, so coming back to the cover shows the same family */
function cover(C){ if(!C || !C.add) return; const want = names(); C.lineup.slice().reverse().forEach(s => { if(s.seat > 0 && !want.includes(s.name)) C.remove(s.seat); }); want.forEach(n => { if(!C.lineup.some(s => s.name === n)) C.add({name: n, where: 'here'}); }); }
window.NogFam = {MAX, COL, names, ways, many, seats, set, players, hand, face, box, tag, start, park, pass, passOff, bar, stats, add, honour, ranks, lead, say, finish, cover, sum, list, saveKid, gotOf, rankRow, parWord};
})();
