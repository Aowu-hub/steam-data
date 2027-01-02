
window.BO3School = (function(){
'use strict';
const LESSONS = [
  {id: 'run', name: 'Run', game: 'street', need: 4, text: 'Run through the gates'},
  {id: 'trick', name: 'Trick', game: 'street', need: 3, text: 'Go close, then tap Trick'},
  {id: 'jump', name: 'Jump shot', game: 'street', need: 2, text: 'Tap Jump, then tap Shoot'},
  {id: 'pass', name: 'Pass', game: 'futsal', need: 3, text: 'Tap Pass to a friend'},
  {id: 'curve', name: 'Curve ball', game: 'futsal', feel: 1, need: 3, text: 'Hold Pass, slide your thumb, let go'},
  {id: 'high', name: 'High pass', game: 'futsal', feel: 1, need: 2, text: 'Hold Pass until it says High!'},
  {id: 'tome', name: 'To me!', game: 'futsal', need: 2, text: 'Run free, then tap To me!'},
  {id: 'switch', name: 'Switch', game: 'futsal', need: 3, text: 'Tap Switch to be the nearest one'},
  {id: 'tackle', name: 'Tackle', game: 'street', need: 2, text: 'Go close, then tap Tackle'},
  {id: 'shoot', name: 'Slow shot', game: 'pens', need: 2, text: 'Hold, aim, let go on the ring'},
  {id: 'tricks', name: 'Trick shot', game: 'futsal', feel: 1, need: 2, text: 'Trick a rival, then hold Shoot'},
  {id: 'attack', name: 'Attack!', game: 'futsal', feel: 1, call: 1, need: 2, text: 'Call Attack! Then hold Pass'},
  {id: 'getback', name: 'Get it back!', game: 'futsal', feel: 1, call: 2, need: 2, text: 'Call Get it back! Friends help'},
  {id: 'openup', name: 'Open up!', game: 'futsal', feel: 1, call: 3, need: 2, text: 'Call Open up! Then tap Pass'},
  {id: 'save', name: 'Save', game: 'pens', need: 2, text: 'Push where the kicker looks'}];
/* the four gates of the run, in pitch metres (x = up the pitch, y = to the side), and where the rivals wait in the passing lesson */
const GATES = [[2, -2.6], [4.6, 2.4], [7.2, -2.2], [9.4, 1.6]], GATE_R = 0.95, WAIT = [[13, -6.5], [15, -2.4], [15, 2.4], [13, 6.5]], NEAR = 3, AHEAD = [[8, -1.6], [7.5, 4.6], [-4, -5], [-4, 5]], POST = [[1, -6], [8, -3.4], [8, 3.4], [1, 6]];   /* where your friends stand in the lesson Switch */
function make(BO, id, api){ api = api || {}; const L = LESSONS.find(l => l.id === id) || LESSONS[0], S = {id: L.id, L, need: L.need, n: 0, done: false, want: L.id === 'save' ? 1 : 0, gates: L.id === 'run' ? GATES : null};
  let loose = 0, held = false, passer = -1, again = 0, spot = null, told = 0, bent = -9, goal = -1, shot = 0; const OURS = L.id === 'curve' || L.id === 'high', HIS = L.id === 'tackle' || L.id === 'switch' || L.id === 'getback', CALL = L.call || 0; let sent = -9, took = false;
  const me = M => M.players[M.ctrls[0].pi], foe = M => M.players.find(p => p.side === 1 && !p.gk), call = (k, q) => { if(api[k]) return api[k](q); };
  const one = () => { if(S.done) return; S.n++; if(S.n >= S.need) S.done = true; call('tick', S.n); };
  /* back to the middle with the ball at the kid's feet. Also after a goal, so the rival never takes a kick-off in a lesson */
  /* our keeper has the ball for a goal kick and waits as long as you like */
  function keeperBall(M){ const k = M.players.find(p => p.side === 0 && p.gk), x = -M.S.Lh + 3, y = 1.2, b = M.ball; b.owner = -1; b.x = x; b.y = y; b.z = b.vx = b.vy = b.vz = 0; b.shot = null; M.phase = 'restart'; M.phaseT = 0; M.rs = {kind: 'goalkick', side: 0, x, y, taker: k.i, ask: true, wait: 1e9}; }
  /* the rival has the ball at his feet and only shields it, so there is somebody to take it from */
  function carry(M, f, x, y, v, dt){ const p = me(M), b = M.ball; f.drillRole = 'wallman'; stand(M, f, x, y, dt, v); const a = Math.hypot(p.x - f.x, p.y - f.y) || 1; f.fx = (p.x - f.x) / a; f.fy = (p.y - f.y) / a; b.owner = f.i; b.x = f.x + f.fx * 0.4; b.y = f.y + f.fy * 0.4; b.z = b.vx = b.vy = b.vz = 0; b.last = f.i; b.lastSide = 1; b.shot = null; }
  function reset(M){ BO.kickoffSetup(M, 0); if(L.id === 'tome') keeperBall(M); shot = 0; goal = -1; M.score[0] = M.score[1] = 0; loose = again = 0; sent = -9; took = false; passer = -1; spot = null; call('cut'); }
  /* a rival who only stands there: he looks at the ball, never tackles, and walks to a new place at a walking pace */
  function stand(M, f, x, y, dt, v){ v = (v || 3) * dt; const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy), k = d > v ? v / d : 1, b = M.ball, a = Math.hypot(b.x - f.x, b.y - f.y) || 1; f.x += dx * k; f.y += dy * k; f.vx = f.vy = 0; f.cd = 9; f.fx = (b.x - f.x) / a; f.fy = (b.y - f.y) / a; }
  S.begin = M => { if(L.game === 'pens') return; if(L.game === 'street'){ const f = foe(M); f.x = 4; f.y = 0; } if(L.id === 'tome') keeperBall(M); };
  S.step = (M, dt) => { if(L.game === 'pens') return; const p = me(M), b = M.ball, own = b.owner === p.i; if(again > 0 && (again -= dt) <= 0){ reset(M); return; } if(M.phase === 'goal'){ if(M.phaseT > 1.3) reset(M); return; }
    if(L.game === 'street' && M.phase === 'kickoff' && M.phaseT > 0.4 && own){ M.phase = 'play'; M.rs = null; }   /* a kick-off waits for the first step, a lesson does not */
    if((OURS || HIS || CALL || L.id === 'tricks') && M.phase === 'kickoff' && M.phaseT > 0.3){ M.phase = 'play'; M.rs = null; if(OURS){ let i = 0; for(const q of M.players) if(q.side === 0 && !q.gk && q.i !== p.i){ const a = AHEAD[i++ % 4]; q.x = p.x + a[0]; q.y = a[1]; } call('cut'); } if(L.id === 'tricks') p.x = 4; if(CALL === 1){ p.x = 8; p.y = S.n % 2 ? -4 : 4; } if(CALL === 3) p.x = -3; if(CALL){ let i = 0; for(const q of M.players) if(q.side === 0 && !q.gk && q.i !== p.i){ q.x = (CALL === 1 ? [3, 4, -4] : CALL === 3 ? [5, 5, -9] : [-9, -6, -9])[i]; q.y = [-5, 5, 0][i++]; } call('cut'); } if(!HIS){ b.x = p.x + 0.4; b.y = p.y; b.owner = p.i; b.last = p.i; b.lastSide = 0; } }
    if(L.game === 'futsal'){ let i = 0; for(const f of M.players) if(f.side === 1 && !f.gk){ const w = (CALL === 1 ? [[-6, -7], [-9, -3], [-9, 3], [-6, 7]] : CALL === 3 ? [[1.5, -2.6], [1.5, 2.6], [-6.5, 0], [13, 6]] : WAIT)[i++ % 4]; if((L.id === 'switch' || CALL === 2 || L.id === 'tricks') && i === 1) continue; f.x = w[0]; f.y = w[1]; f.vx = f.vy = 0; f.cd = 9; } }
    if(L.id === 'tricks'){ stand(M, foe(M), 9, 0, dt); const c = M.ctrls[0]; /* no hurry here: he stays fooled for three seconds */ if(c.trk && c.trk.hit && !shot){ c.trk.since = c.trk.since || M.t; if(M.t - c.trk.since < 3) c.trk.t = M.t - 0.3; } }
    if(L.game === 'street'){ const f = foe(M); if(L.id === 'tackle'){ if(again <= 0 && !S.done && M.phase === 'play') carry(M, f, [4, 6][S.n % 2], [0, -2.2][S.n % 2], 2, dt); else f.cd = 9; } else if(L.id === 'trick'){ /* he waits in your way, and when you are past he walks to a new place ahead of you */ if(!spot) spot = [4, 0]; const d = Math.hypot(p.x - f.x, p.y - f.y); if(S.moved || d > 6.5 || p.x > f.x + 1.6 && d > 2){ S.moved = false; const s = p.x > 4.5 ? -1 : 1; spot = [Math.max(-8, Math.min(9, p.x + s * 4.5)), Math.max(-3, Math.min(3, p.y * 0.5))]; } stand(M, f, spot[0], spot[1], dt); } else { f.x = M.S.Lh - 1; f.y = M.S.Wh - 1; f.vx = f.vy = 0; f.cd = 9; } }
    if(M.phase !== 'play') return;
    if(L.id === 'switch'){ const c = M.ctrls[0], f = foe(M), us = M.players.filter(q => q.side === 0 && !q.gk); c.swT = M.t; us.forEach((q, i) => { if(q.i !== c.pi){ q.drillRole = 'wallman'; stand(M, q, POST[i][0], POST[i][1], dt, 4); } else q.drillRole = null; });
      /* he runs to the friend who is furthest from you */ if(goal < 0) goal = us.map((q, i) => [q.i === c.pi ? -1 : Math.hypot(p.x - POST[i][0], p.y - POST[i][1]), i]).sort((a, z) => z[0] - a[0])[0][1]; const g = POST[goal]; carry(M, f, g[0] + 1.7, g[1] * 0.8, 7, dt); S.there = Math.hypot(f.x - g[0] - 1.7, f.y - g[1] * 0.8) < 2; return; }
    if(OURS){ let i = 0; for(const q of M.players) if(q.side === 0 && !q.gk){ if(q.i === p.i || !own || again > 0) q.drillRole = null; else { const a = AHEAD[i++ % 4]; q.drillRole = 'wallman'; stand(M, q, p.x + a[0], a[1], dt, 7); } } }   /* two friends in front of you, so every ball has somebody to go to */
    /* 📣 your friends wait for your call, then they do it. The rival only shields the ball until a friend takes it */
    if(CALL){ const on = M.feel.call[0], us = M.players.filter(q => q.side === 0 && !q.gk && q.i !== p.i); if(on && on.n === CALL) sent = M.t; const go = M.t - sent < 4 || again > 0; us.forEach((q, i) => { q.drillRole = go ? null : 'wallman'; });
      if(CALL === 2){ const f = foe(M), h = b.owner >= 0 && M.players[b.owner]; if(again <= 0 && !S.done && !(took && h && h.side === 0)){ took = true; carry(M, f, 1, [3, -3][S.n % 2], 3, dt); } else f.cd = 9; } }
    if(HIS) return; const o = b.owner >= 0 ? M.players[b.owner] : null;
    if(o && o.side === 1){ loose += dt; if(loose > 0.5) reset(M); return; } loose = o ? 0 : loose + dt; if(loose > 5){ reset(M); return; }
    if(L.id === 'run' && own && !S.done){ const g = GATES[S.n]; if(g && Math.hypot(p.x - g[0], p.y - g[1]) < GATE_R) one(); }
    if((L.id === 'pass' || CALL === 3) && passer >= 0 && o && o.side === 0 && o.i !== passer){ passer = -1; one(); if(CALL) again = 1.4; } };
  S.event = (e, M) => { const p = M.players[e.by], us = p && p.side === 0;
    if(L.id === 'trick' && e.k === 'trick' && us){ const f = foe(M); if(Math.hypot(p.x - f.x, p.y - f.y) < NEAR){ S.moved = true; one(); } else if(!told++) call('nudge', 'Go closer first'); }
    else if(L.id === 'jump' && e.k === 'shot' && us){ if(call('air')) one(); else call('nudge', 'Tap Jump first'); again = 1.7; }
    else if(OURS && us && (e.k === 'bend' && e.pass || e.k === 'highpass')){ if(L.id === 'high' ? e.k === 'highpass' : e.k === 'bend' || e.curve) bent = M.t; }
    else if(OURS && us && e.k === 'pass'){ if(again > 0) return; if(M.t - bent < 0.05){ one(); again = 2.3; } else { again = 2.3; call('nudge', L.id === 'high' ? 'Hold Pass a little longer' : e.to < 0 ? 'Push the stick to a friend' : 'Slide your thumb while you hold'); } }
    else if(CALL && e.k === 'teamcall' && e.side === 0 && e.n !== CALL) call('nudge', 'Hold Call, slide to ' + L.name);
    else if(CALL === 1 && us && e.k === 'highpass'){ if(again > 0) return; if(M.t - sent < 4){ one(); again = 4.5; } else { again = 2.3; call('nudge', 'First call Attack!'); } }
    else if(CALL === 1 && us && e.k === 'pass'){ if(!(again > 0)){ again = 2; call('nudge', 'Hold Pass a little longer'); } }
    else if(CALL === 2 && e.k === 'tackle' && e.ok && us){ if(again > 0) return; if(M.t - sent < 4){ one(); again = 1.8; } else { again = 1.2; call('nudge', 'Let your friends do it. Tap Call'); } }
    else if(CALL === 3 && e.k === 'pass' && us){ if(M.t - sent < 4) passer = p.i; else { again = 1.8; call('nudge', 'First call Open up!'); } }
    else if(L.id === 'tome' && e.k === 'askball' && us){ one(); again = 2.6; }
    else if(L.id === 'switch' && e.k === 'switch' && e.side === 0){ if(S.there && goal >= 0){ goal = -1; S.there = false; one(); } }
    else if(L.id === 'tackle' && e.k === 'tackle' && us){ if(e.ok){ if(!(again > 0)){ one(); again = 1.5; } } else if(e.miss && again <= 0) call('nudge', 'Go closer first'); }
    else if(L.id === 'tricks' && us && e.k === 'slowopen') shot = M.sl && M.sl.trk ? 2 : 1;
    else if(L.id === 'tricks' && us && (e.k === 'slowhit' || e.k === 'shot')){ if(again > 0) return; if(shot === 2) one(); else call('nudge', 'Do a trick near a rival first'); again = 1.8; }
    else if(L.id === 'pass' && e.k === 'pass' && us) passer = p.i;
    else if(L.id === 'shoot'){ if(e.k === 'slowhit') held = true; else if(e.k === 'pengoal' && e.side === 0){ if(held) one(); else call('nudge', 'Hold the ball button longer'); } else if(e.k === 'pen') held = false; }
    else if(L.id === 'save' && e.k === 'save' && e.pen && e.side === 0) one(); };
  /* which button glows: 'stick' | 'hit' | 'trk' | 'jmp' | 'pas' | 'cal' | '' */
  S.hint = M => { if(S.done) return ''; const p = me(M), own = M.ball.owner === p.i; if(L.id === 'run') return 'stick'; if(L.id === 'trick'){ const f = foe(M); return own && Math.hypot(p.x - f.x, p.y - f.y) < NEAR - 0.4 ? 'trk' : 'stick'; }
    if(L.id === 'jump') return call('lifted') ? 'hit' : own ? 'jmp' : 'stick'; if(OURS) return own ? 'pas' : ''; if(CALL){ if(again > 0) return ''; if(!M.feel.call[0] && M.t - sent > 1) return M.phase === 'play' ? 'cal' : ''; return CALL !== 2 && own && M.t - sent < 4 ? 'pas' : ''; } if(L.id === 'tome') return M.phase === 'restart' && M.phaseT > 0.8 ? 'pas' : ''; if(L.id === 'switch') return S.there ? 'pas' : ''; if(L.id === 'tackle' || L.id === 'tricks'){ const f = foe(M), c = M.ctrls[0]; if(c.trk && c.trk.hit && M.t - c.trk.t < 1.2) return 'hit'; if(again > 0) return ''; return Math.hypot(p.x - f.x, p.y - f.y) < (HIS ? 1.4 : 2.1) ? HIS ? 'hit' : 'trk' : 'stick'; }
    if(L.id === 'pass') return own || M.phase === 'kickoff' || M.phase === 'restart' ? 'pas' : ''; if(L.id === 'shoot') return M.pens && M.pens.step === 'set' && M.pens.runAt == null ? 'hit' : ''; return call('looking') ? 'stick' : ''; };
  return S; }
return {LESSONS, GATES, GATE_R, make};
})();
