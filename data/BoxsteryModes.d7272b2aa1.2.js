
const BXM = {lineup: [], run: null, home: '', box0: null, daily: null, saved: null};
function bxModesInit(){
  MODE_GROUPS.unshift({k: 'daily', icon: '📬', en: 'Tock\'s morning parcel', th: 'พัสดุยามเช้าของท็อก', c: '#8E2E1E'});
  MODE_GROUPS.push({k: 'bench', icon: '🪝', en: 'Pass & Play', th: 'ผลัดกันเล่นเครื่องเดียว', c: '#2E6F6A'});
  MODES.unshift({k: 'daily', g: 'daily', icon: '📬', name: 'Daily parcel', type: 'Same box for the family', sub: 'One box a day · your own level · 🔥 streak'});
  MODES.push({k: 'team', g: 'bench', icon: '🤝', name: 'Team box', type: 'One box, take turns', sub: 'Each friend opens one lock, then passes'},
             {k: 'race', g: 'bench', icon: '🏁', name: 'Same-box race', type: 'Same box, one after another', sub: 'Fastest at the bench wins'});
  Object.assign(window.MODE_TYPE, {daily: 'Same box for the family', team: 'One box, take turns', race: 'Same box, one after another'});
  const sf = window.saveFiles; if(sf) window.saveFiles = function(){ return BXM.run ? null : sf.apply(this, arguments); };   // ⏩ saves = solo only
  const oe = window.onEvent; if(oe) window.onEvent = function(e){ oe.apply(this, arguments); if(e && e.type === 'open') modesOpened(e); };
  const bm = window.backToMenu; if(bm) window.backToMenu = function(){ modesEnd(); return bm.apply(this, arguments); };
}
function modesDaily(){ return BXM.daily || (S && S.boxDaily) || null; }
function modesTop(name){ let t = 0; for(let i = 0; i < LEVELS.length; i++){ const u = (S.progress[name] || {}).unlocked || 0; if(i === 5 ? u >= 5 : i <= u) t = i; } return t; }
function modesClock(s){ s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function modesPass(k){ return k === 'team' || k === 'race'; }
function modesLineup(lineup){
  BXM.lineup = (lineup || []).filter(s => s && s.name && s.where !== 'device').map(s => s.name).filter((n, i, a) => a.indexOf(n) === i).slice(0, 4);
  if(BXM.lineup.length < 2) BXM.lineup = [];
  if(BXM.lineup.length && !modesPass(PICK.mode)){ PICK.mode = 'team'; PICK.lvl = Math.min.apply(null, BXM.lineup.map(modesTop)); }
  if(!BXM.lineup.length && modesPass(PICK.mode)) PICK.mode = 'solo';
}
function modesSeasonOf(k){ return BOXES.find(b => b.k === k) || BOXES[0]; }
function modesStamps(D, me){ const rows = Object.keys((D && D.board) || {}).map(n => Object.assign({n}, D.board[n])).sort((a, b) => b.lvl - a.lvl || a.secs - b.secs);
  if(!rows.length) return '<div class="md-stamps"><span class="md-stamp">📮 No postmarks yet today — be the first!</span></div>';
  return '<div class="md-stamps">' + rows.map(r => '<span class="md-stamp' + (r.n === me ? ' me' : '') + '">📮 ' + UI.esc(r.n) + ' · ' + LEVELS[r.lvl].emoji + ' ' + modesClock(r.secs) + (r.streak > 1 ? ' · 🔥' + r.streak : '') + '</span>').join('') + '</div>'; }
function modesSetup(){
  const daily = PICK.mode === 'daily', pass = modesPass(PICK.mode), show = (id, on) => { const el = $(id); if(el) el.style.display = on ? '' : 'none'; };
  show('box-head', !daily); show('box-list', !daily); show('level-head', !daily); show('level-list', !daily);
  const mb = $('mode-box'), at = g => mb.querySelector('.ui-mgroup.g-' + g) || mb;   /* the parcel sits right under its 📬 box, the hooks under the 🪝 box (both near the top) */
  let pc = $('md-parcel'); if(!pc){ pc = document.createElement('div'); pc.id = 'md-parcel'; } at('daily').after(pc);
  let bc = $('md-bench'); if(!bc){ bc = document.createElement('div'); bc.id = 'md-bench'; } at('bench').after(bc);
  pc.innerHTML = ''; bc.innerHTML = '';
  if(daily){ const D = modesDaily(), lv = modesTop(S.player), L = LEVELS[lv], B = D ? modesSeasonOf(D.box) : null, mine = D && D.board && D.board[S.player], st = D && D.streaks && D.streaks[S.player];
    const dt = D ? new Date(D.date + 'T12:00:00Z') : null, mon = dt ? dt.toLocaleString('en', {month: 'short', timeZone: 'UTC'}).toUpperCase() : '';
    pc.innerHTML = D ? '<div class="md-parcel"><div class="pm">' + mon + '<b>' + dt.getUTCDate() + '</b>' + (B.icon) + '</div><div class="tx"><div class="h">📬 Tock\'s morning parcel</div>'
      + '<div class="s">' + B.icon + ' ' + B.name + ' · ' + B.sub.split(' · ')[0] + '</div><div class="s">Your level: ' + L.emoji + ' ' + L.name + ' · ' + L.locks + ' locks</div>'
      + '<div class="th" lang="th">ทุกคนในบ้านได้กล่องเดียวกัน · เปิดได้วันละครั้ง</div>'
      + '<div class="st">' + (mine ? '✅ Opened today in ' + modesClock(mine.secs) + ' — play again for practice' : '🎀 Not opened yet today') + (st ? ' · 🔥 ' + st + ' day' + (st > 1 ? 's' : '') : '') + '</div></div></div>'
      + modesStamps(D, S.player)
      : '<div class="md-parcel"><div class="pm">📬</div><div class="tx"><div class="h">The parcel is on its way…</div><div class="s">Connect to the internet to get today\'s box.</div></div></div>'; }
  if(pass){ const n = BXM.lineup.length;
    bc.innerHTML = n ? '<div class="md-hooks">' + BXM.lineup.map((nm, i) => '<span class="md-tag' + (i === 0 ? ' on' : '') + '">' + UI.esc(nm) + '<small>' + LEVELS[modesTop(nm)].emoji + ' top</small></span>').join('') + '</div>'
      + '<div class="md-note">' + (PICK.mode === 'team' ? '🤝 One box · each friend opens ONE lock, then passes the phone' : '🏁 The same box for everyone · time + 10 s a wrong move + 15 s a hint') + '</div>'
      : '<div class="md-note">🪝 Hang 2–4 name tags on Tock\'s bench first <button class="sp-btn sp-secondary chip" data-sound="pop" id="md-add">👥 Add players</button></div>';
    const ad = $('md-add'); if(ad) ad.onclick = () => { if(window.Cover) openCover(); }; }
}
function modesStartText(){ const b = $('btn-start'); if(!b) return;
  if(PICK.mode === 'daily'){ const D = modesDaily(), L = LEVELS[modesTop(S.player)]; b.textContent = D ? '📬 Open today\'s parcel · ' + L.emoji + ' ' + L.name + ' · ' + L.locks + ' locks' : '📬 The parcel is on its way…'; }
  else if(modesPass(PICK.mode)){ const L = LEVELS[PICK.lvl]; b.textContent = BXM.lineup.length ? (PICK.mode === 'team' ? '🤝 Open it together' : '🏁 Start the race') + ' · ' + L.emoji + ' ' + L.name + ' · ' + BXM.lineup.length + ' players' : '👥 Add 2–4 players first'; } }
function modesStart(){
  if(PICK.mode === 'daily'){ const D = modesDaily(); if(!D){ UISound.play('error'); UI.toast('📬 No parcel yet — check the internet and come back!'); return true; }
    BXM.home = S.player; BXM.box0 = PICK.box; PICK.box = D.box; BXM.run = {kind: 'daily', seed: D.seed, date: D.date}; startGame(modesTop(S.player)); return true; }
  if(modesPass(PICK.mode)){ if(BXM.lineup.length < 2){ UISound.play('error'); UI.toast('🪝 Add 2–4 players on the cover first'); if(window.Cover) openCover(); return true; }
    BXM.home = S.player; const seed = ((Date.now() >>> 0) ^ 0x5eed) >>> 0, order = BXM.lineup.slice();
    if(PICK.mode === 'team'){ BXM.run = {kind: 'team', seed, order, who: 0, opened: {}}; S.player = order[0]; startGame(PICK.lvl); setTimeout(() => { if(G && BXM.run) say('🪝 ' + order[0] + ' first — open ONE lock, then pass!', 'good'); }, 1200); }
    else { BXM.run = {kind: 'race', seed, order, i: 0, res: []}; S.player = order[0]; modesPassCard(order[0], () => startGame(PICK.lvl)); }
    return true; }
  return false;
}
const MIX_DAY = '2027-01-08';   /* 🎚️ pb-mix1: the 📬 Daily gets the new mix on ONE day for every kid (an old copy of the app and a new one open the same box until then) */
function modeMix(){ const R = BXM.run; return R && R.kind === 'daily' && String(R.date || '') < MIX_DAY ? 1 : 2; }
function modeSeed(){ return BXM.run ? BXM.run.seed : 0; }
function modesOwnSave(){ return !!(BXM.run && modesPass(BXM.run.kind)); }
function modesEnd(){ if(BXM.home) S.player = BXM.home; if(BXM.box0) PICK.box = BXM.box0; BXM.run = null; BXM.home = ''; BXM.box0 = null; const p = $('md-pass'); if(p) p.classList.add('hidden'); }
/* ---------- 🪝 the pass card: brass tags on Tock's bench hooks, the next kid's tag lit ---------- */
function modesPassCard(name, go, extra){
  let el = $('md-pass'); if(!el){ el = document.createElement('div'); el.id = 'md-pass'; el.className = 'hidden'; document.body.appendChild(el); }
  const R = BXM.run, order = R ? R.order : [name];
  el.innerHTML = '<div class="in"><div class="md-hooks">' + order.map(n => '<span class="md-tag' + (n === name ? ' on' : '') + '">' + UI.esc(n) + '</span>').join('') + '</div>'
    + '<canvas width="144" height="168"></canvas><h2>' + UI.esc(name) + '\'s turn at the bench!</h2><p class="th" lang="th">ถึงตา ' + UI.esc(name) + ' แล้ว!</p>'
    + (extra || '') + (R && R.kind === 'race' ? '<div class="cover">🧺 Tock\'s cloth is over the box — no peeking!</div>' : '')
    + '<button class="btn sp-btn sp-primary go" data-sound="pop">🪝 I\'m at the bench</button></div>';
  try{ drawPreviewCanvas(el.querySelector('canvas'), myAvatar(name), {name, t: 1}); }catch(e){}
  el.classList.remove('hidden'); if(G) setPaused(true, 'pass');
  el.querySelector('.go').onclick = () => { el.classList.add('hidden'); if(G) setPaused(false, 'pass'); go(); };
}
/* ---------- 🤝 Team box: each kid opens ONE lock, then the next kid's tag lights ---------- */
function modesOpened(e){ const R = BXM.run; if(!R || R.kind !== 'team' || !G) return; const me = R.order[R.who]; R.opened[me] = (R.opened[me] || 0) + 1;
  if(e.next < 0 || G.M.over) return; R.who = (R.who + 1) % R.order.length; const nx = R.order[R.who];
  setTimeout(() => { if(!G || BXM.run !== R || G.M.over) return; modesPassCard(nx, () => { S.player = nx; try{ W.chibiAt(myAvatar(nx)); }catch(x){} say('🔓 ' + G.M.active + ' of ' + G.M.locks.length + ' open — your lock, ' + nx + '!', 'good'); }); }, 1300); }
function modesSaveFor(name, lvl, extra){ const was = S.player; S.player = name; try{ saveWin(lvl, extra); }finally{ S.player = was; } }
/* ---------- 🏁 finish: daily → the board · team → every kid's row · race → next kid or the podium ---------- */
function modesFinish(g, info){
  const R = BXM.run; if(!R) return false; const M = g.M, L = g.L, base = {theme: L.theme, seed: M.seed, box: L.box};
  if(info.quiet){ if(R.kind !== 'daily') modesEnd(); return false; }
  if(R.kind === 'daily'){ BXM.saved = null; if(M.cleared) google.script.run.withSuccessHandler(r => { if(r && r.daily){ BXM.daily = r.daily; S.boxDaily = r.daily; } BXM.saved = r || {}; modesResult(); try{ if(r && r.feats) UI.feats && UI.feats(r.feats); }catch(e){} })
      .withFailureHandler(() => { BXM.saved = {fail: true}; modesResult(); }).saveBoxDaily(S.player, {date: R.date, secs: info.secs, wrong: M.wrong, hints: M.hints, lvl: g.lvl, cleared: true});
    return false; }
  if(R.kind === 'team'){ R.order.forEach(n => modesSaveFor(n, g.lvl, Object.assign({timeSec: info.secs, stars: info.stars, score: info.score, cleared: M.cleared, stats: {locksOpened: R.opened[n] || 0, boxesOpened: M.cleared ? 1 : 0, teamBoxes: M.cleared ? 1 : 0, stepsDone: 0, games: 1}}, base)));
    S.player = BXM.home; return false; }
  if(R.kind === 'race'){ const me = R.order[R.i], pen = info.secs + 10 * M.wrong + 15 * M.hints;
    R.res.push({n: me, secs: info.secs, pen, wrong: M.wrong, hints: M.hints, cleared: M.cleared, opened: info.opened, stars: info.stars, score: info.score, steps: info.steps});
    if(R.i < R.order.length - 1){ R.i++; const nx = R.order[R.i], sofar = '<div class="md-rows">' + R.res.map(r => '<div class="md-row"><span>' + UI.esc(r.n) + '</span><span>' + (r.cleared ? '⏱ ' + modesClock(r.pen) : '🔓 ' + r.opened + ' locks') + '</span></div>').join('') + '</div>';
      setTimeout(() => { if(BXM.run !== R) return; G = null; S.player = nx; modesPassCard(nx, () => startGame(g.lvl), sofar); }, 900); return true; }
    const rank = R.res.slice().sort((a, b) => (b.cleared - a.cleared) || (a.cleared ? a.pen - b.pen : b.opened - a.opened)), win = rank[0];
    R.res.forEach(r => modesSaveFor(r.n, g.lvl, Object.assign({timeSec: r.secs, stars: r.stars, score: r.score, cleared: r.cleared, stats: {locksOpened: r.opened, boxesOpened: r.cleared ? 1 : 0, raceWins: r === win && r.cleared ? 1 : 0, stepsDone: r.steps, games: 1}}, base)));
    S.player = BXM.home; const medal = ['🥇', '🥈', '🥉', '🎖️'];
    setTimeout(() => { if(G !== g) return; GF.result({wrap: $('result'), card: $('result-card'), win: !!win.cleared, icon: '🏁', title: win.cleared ? '🏁 ' + win.n + ' was fastest at the bench!' : 'Nobody opened it — what a box!',
      sub: 'Same box for everyone · time + 10 s a wrong move + 15 s a hint', steps: GAME_STEPS, stats: rank.map((r, i) => [medal[i], r.n + ' · ' + (r.cleared ? modesClock(r.pen) : r.opened + ' locks')]),
      save: 'Saving everyone\'s score…', buddy: {name: win.n, av: myAvatar(win.n)},
      levels: () => backToMenu(), again: () => { hideResult(); rollPick(); BXM.run = {kind: 'race', seed: ((Date.now() >>> 0) ^ 0x5eed) >>> 0, order: R.order, i: 0, res: []}; S.player = R.order[0]; modesPassCard(R.order[0], () => startGame(g.lvl)); }, next: null}); }, 200);
    return true; }
  return false;
}
function modesResult(){ const R = BXM.run, card = $('result-card'), row = card && card.querySelector('.gf-r-btns'); if(!R || !row) return; let box = card.querySelector('.md-res');
  if(!box){ box = document.createElement('div'); box.className = 'md-res'; (card.querySelector('#bx-diary') || row).before(box); }
  if(R.kind === 'daily'){ const s = BXM.saved, D = modesDaily();
    box.innerHTML = '<div class="md-h">📬 Today\'s postmarks</div>' + modesStamps(D, S.player)
      + (s ? (s.first ? '<div class="md-h">✅ Your postmark is on the board' + (D && D.streaks && D.streaks[S.player] > 1 ? ' · 🔥 ' + D.streaks[S.player] + ' days' : '') + '</div>' : s.late ? '<div class="md-h">🌙 That was yesterday\'s parcel — practice!</div>' : s.fail ? '<div class="md-h">⚠️ Could not post it yet</div>' : s.bad ? '' : '<div class="md-h">🔁 Practice — today\'s first time is on the board</div>') : ''); }
  if(R.kind === 'team'){ box.innerHTML = '<div class="md-h">🤝 Locks each friend opened</div><div class="md-hooks">' + R.order.map(n => '<span class="md-tag">' + UI.esc(n) + '<small>🔓 ' + (R.opened[n] || 0) + '</small></span>').join('') + '</div>'; }
}
window.BXM = BXM;
