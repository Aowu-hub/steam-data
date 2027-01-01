
window.PyraDive3DPick = (function(){
'use strict';
const cl = (x, a, b) => x < a ? a : x > b ? b : x;
/* small drawings: n = the net, d = the ball at the end of its way */
const NET = '<path class="n" d="M21 18V7M17 7H25"/>', dot = (x, y) => '<circle class="d" cx="' + x + '" cy="' + y + '" r="3.2"/>';
const PIC = {
  line: NET + '<path d="M4 3L32 14"/>' + dot(36, 15.5), roll: NET + '<path d="M4 10Q20 -9 35 11"/>' + dot(36, 15), cross: '<path class="n" d="M2 9H40"/><path d="M6 18L30 3"/>' + dot(35, 1), tip: NET + '<path d="M9 9Q17 -5 24 4L27 11"/>' + dot(28, 15.5), wipe: NET + '<path d="M4 4L20 5L10 14"/>' + dot(7, 16.5), cut: '<path class="n" d="M2 9H40"/><path d="M8 18Q12 7 32 7"/>' + dot(37, 6),
  lp: '<path class="n" d="M2 2H40"/><path d="M21 17Q12 15 9 9"/>' + dot(7, 6), rp: '<path class="n" d="M2 2H40"/><path d="M21 17Q30 15 33 9"/>' + dot(35, 6), dump: NET + '<path d="M13 12Q17 -4 24 3L28 10"/>' + dot(29, 15), bl: '<path class="n" d="M2 2H40"/><path d="M21 5Q12 6 8 12"/>' + dot(6, 15.5), bc: '<path class="n" d="M2 2H40"/><path d="M21 5V11"/>' + dot(21, 15.5), br: '<path class="n" d="M2 2H40"/><path d="M21 5Q30 6 34 12"/>' + dot(36, 15.5)};
const CALL = {line: 'Line!', cross: 'Cross!', roll: 'Deep!', tip: 'Short!', cut: 'Cut!'};
/* a box drawn on the sand with fire light. hot = the one you picked */
function pane(T, hot){ const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), col = hot ? '255,196,60' : '255,240,200';
  g.fillStyle = 'rgba(' + col + ',' + (hot ? 0.66 : 0.34) + ')'; g.fillRect(5, 5, 118, 118); g.strokeStyle = 'rgba(90,24,14,.8)'; g.lineWidth = hot ? 11 : 9; g.strokeRect(7, 7, 114, 114); g.strokeStyle = 'rgba(' + col + ',1)'; g.lineWidth = hot ? 6 : 4; g.strokeRect(7, 7, 114, 114);
  /* stepped corners, like every stone of this game */
  for(const [x, y, a, b] of [[7, 7, 1, 1], [121, 7, -1, 1], [7, 121, 1, -1], [121, 121, -1, -1]]){ g.fillStyle = 'rgba(90,24,14,.85)'; g.fillRect(Math.min(x, x + a * 26), Math.min(y, y + b * 14), 26, 14); g.fillRect(Math.min(x, x + a * 14), Math.min(y, y + b * 26), 14, 26); g.fillStyle = hot ? '#FFF8D8' : 'rgb(255,214,120)'; g.fillRect(Math.min(x + a * 3, x + a * 22), Math.min(y + b * 3, y + b * 10), 19, 7); g.fillRect(Math.min(x + a * 3, x + a * 10), Math.min(y + b * 3, y + b * 22), 7, 19); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function make(o){ const {T, scene, cam, H, MK, PD, P3, root, did} = o, G = new T.Group(), sv = new T.Vector3(), a0 = new T.Vector3(); let B = [], tx = null, on = false, L = [], k = null, clock = 0, rect = null, sv0 = null, cur = null;
  G.visible = false; G.userData.noSolid = true; scene.add(G);
  const add = (c, h) => { const e = document.createElement('div'); e.className = c; if(h) e.innerHTML = h; H.append(e); return e; }, menu = add('menu'), tm = add('tm pstone ink', '<i></i>'), bar = tm.firstChild, hey = add('hey');
  const pass = MK && MK.line('dash', {col: '#FFB02E', w: 0.17, air: true, end: 'ring'}), to = MK && MK.ring('focus', {col: '#FF8A2A', r: 0.5, on: 'light'});
  const box = i => { if(!B[i]){ tx = tx || [pane(T, 0), pane(T, 1)]; const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: tx[0], transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4})); m.material.userData.look = false; m.userData.noSolid = true; m.userData.noInk = 1; m.renderOrder = 3; G.add(m); B[i] = m; } return B[i]; };
  const lay = (i, v, z, w, h, hot, op, puls) => { const m = box(i); m.visible = true; m.position.set(v, 0.05 + (hot ? 0.01 : 0), z); m.scale.set(w * (hot ? 1.04 : 1), 1, h * (hot ? 1.04 : 1)); if(m.material.map !== tx[+hot]){ m.material.map = tx[+hot]; m.material.needsUpdate = true; } m.material.opacity = op * (puls ? 0.7 + 0.3 * Math.sin(clock * 14) : 1); };
  const plan = M => { const P = M && M.phase === 'rally' && M.bt && M.bt.plan; return P && !P.over ? P : null; }, saving = M => { const P = plan(M); return P && P.save && M.players[P.p].team === 0 ? P : null; }, z = q => q.own ? q.u : -q.u;
  function light(M, n){ if(n === k) return; k = n; PD.choose(M, k); [...menu.children].forEach(e => e.classList.toggle('lit', e.dataset.k === k)); if(k){ did('tap', null, {size: 0.3}); try { navigator.vibrate && navigator.vibrate(8); } catch(e){} } }
  /* the line from the ball to where it goes: high for a set, a lob or a tip, nearly straight for a smash */
  function line(ball, q, h){ const P = [], x = q.v, zz = z(q); for(let i = 0; i <= 14; i++){ const u = i / 14; P.push(new T.Vector3(ball.x + (x - ball.x) * u, ball.y + ((q.hit || 0.1) - ball.y) * u + h * 4 * u * (1 - u), ball.z + (zz - ball.z) * u)); } pass.path(P); }
  return {
    get on(){ return on; },
    open(M, x, y){ L = PD.choices(M); if(!L.length) return false; on = true; k = null; cur = null; const r = root.getBoundingClientRect(), low = r.height <= 460 ? 48 : 54, rows = L.some(q => q.row) ? 2 : 1, h = rows * low + (rows - 1) * 4, left = cl(x - 124, 8, Math.max(8, r.width - 256)), top = cl(y - 30 - h, 78, r.height - h - 40);
      menu.innerHTML = ''; for(const q of L){ const e = document.createElement('div'); e.className = 'nd pstone' + (q.best && M.level < 2 ? ' best' : ''); e.dataset.k = q.k; e.style.gridColumn = q.col + 1; e.style.gridRow = q.row + 1; e.innerHTML = '<svg viewBox="0 0 42 19" aria-hidden="true">' + PIC[q.k] + '</svg>'; const s = document.createElement('span'); s.textContent = q.n; e.append(s); menu.append(e); }
      menu.style.left = left + 'px'; menu.style.top = top + 'px'; menu.style.setProperty('--ox', cl(x - left, 0, 248) + 'px'); menu.classList.add('on'); H.classList.add('pk'); rect = {l: left, t: top, h, low: low + 4}; return true; },
    /* nothing is picked until the finger comes near the stones; back down on the button = let the game pick */
    drag(M, x, y){ if(!on) return; const b = rect.t + rect.h; if(y > b + 12) return light(M, null); let n = null, bd = 1e9; for(const q of L){ const d = Math.hypot(x - rect.l - q.col * 84 - 40, (y - rect.t - q.row * rect.low - rect.low / 2) * 1.2); if(d < bd){ bd = d; n = q.k; } } light(M, n); },
    key(M, dx, dy){ if(!on) return; const c = cur || (cur = [1, 1]), at = L.find(q => q.k === k); if(at){ c[0] = at.col + dx; c[1] = at.row + dy; } else { c[0] = 1 + dx; c[1] = dy < 0 ? 0 : 1; } c[0] = cl(c[0], 0, 2); c[1] = cl(c[1], 0, 1); let n = null, bd = 1e9; for(const q of L){ const d = Math.hypot(q.col - c[0], q.row - c[1]); if(d < bd){ bd = d; n = q.k; } } light(M, n); },
    shut(){ on = false; k = null; menu.classList.remove('on'); H.classList.remove('pk'); },
    label(M){ const P = plan(M); if(!P || P.kind === 'recv') return ''; const q = PD.choiceOf(M); return q ? q.n : ''; },
    /* 🤿 which box is under a finger: the nearest one within a thumb's width */
    box(M, x, y, w, h){ const P = saving(M); if(!P) return -1; const S = P.save; let n = -1, bd = 70; for(let i = 0; i < 6; i++){ const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { sv.set(S.v0 + (i % 3 + a) * S.cw, 0.05, S.u0 + ((i > 2 ? 1 : 0) + b) * S.ch).project(cam); return [(sv.x * 0.5 + 0.5) * w, (0.5 - sv.y * 0.5) * h]; });
        const t0 = Math.min(q[0][1], q[1][1]), t1 = Math.max(q[2][1], q[3][1]), f = cl((y - t0) / Math.max(1, t1 - t0), 0, 1), l = q[0][0] + (q[3][0] - q[0][0]) * f, r = q[1][0] + (q[2][0] - q[1][0]) * f, d = Math.hypot(Math.max(l - x, 0, x - r), Math.max(t0 - y, 0, y - t1)); if(d < bd){ bd = d; n = i; } } return n; },
    saving: M => !!saving(M),
    /* the camera has to see every box */
    see(M, f){ const P = saving(M); if(P){ const S = P.save; for(const a of [0, 3]) for(const b of [0, 2]) f(S.v0 + a * S.cw, 0, S.u0 + b * S.ch); return true; } if(on) L.forEach(q => f(q.v, q.own ? 1.2 : 0, z(q))); return false; },
    step(M, rdt, pid, ball, at){ clock += rdt; const P = plan(M), us = P && M.players[P.p].team === 0, S = us && P.save, W = M.bt && M.bt.W; if(on && (!P || P.kind === 'recv' || !us || L !== P.ch)) this.shut();
      B.forEach(m => { m.visible = false; }); H.classList.toggle('sav', !!(S && W && W.kind === 'save')); G.visible = false; let tag = null, tp = null, ln = false;
      if(S && W && W.kind === 'save'){ G.visible = true; const pick = S.i != null ? S.i : S.sel != null ? S.sel : -1, help = M.level === 0 && S.i == null && W.u > 0.4 ? PD.saveBox(S, -P.pt.x, P.pt.y) : -1; for(let i = 0; i < 6; i++) lay(i, S.v0 + (i % 3 + 0.5) * S.cw, S.u0 + (i > 2 ? 1.5 : 0.5) * S.ch, S.cw * 0.96, S.ch * 0.96, i === pick, S.i != null && i !== pick ? 0.35 : 1, i === help); bar.style.transform = 'scaleX(' + cl(1 - (S.i != null ? S.t : W.u), 0, 1).toFixed(3) + ')'; }
      const Q = us && P.kind !== 'recv' && M.players[P.p].id === pid ? PD.choices(M) : [], c = Q.length ? PD.choiceOf(M) : null;
      if(Q.length && on){ G.visible = true; Q.forEach((q, i) => lay(i, q.v, z(q), q.own ? 1.5 : 1.9, q.own ? 1.3 : 1.5, q.k === k, q.k === k ? 1 : k ? 0.7 : 1)); }
      if(c && ball){ ln = true; const lob = P.kind === 'set' || c.k === 'roll' || c.k === 'tip'; a0.copy(ball); line(a0, {v: c.v, u: c.u, own: c.own, hit: c.own ? 2.6 : 0.1}, P.kind === 'set' ? c.own ? 1.9 : 0.9 : lob ? c.k === 'roll' ? 1.9 : 0.9 : 0.12); if(to && c.to != null){ const p = at(c.to); if(p) to.at(p.x, 0.05, p.z); } }
      if(pass){ pass.show(ln); to.show(ln && c.to != null); }
      /* the friend with the best chance calls: where the net is free, or the corner nobody watches */
      const best = Q.find(q => q.best); if(best && P.kind === 'set'){ tp = best.to; tag = 'Here!'; } else if(best && CALL[best.k]){ const f = M.players.filter(p => p.team === 0 && p.id !== P.p).sort((p, q) => Math.abs(p.y - P.pt.y) - Math.abs(q.y - P.pt.y))[0]; if(f){ tp = f.id; tag = CALL[best.k]; } } else if(us && P.kind === 'recv' && !P.save && !P.out && M.players.filter(p => p.team === 0).length > 1 && M.t - (sv0 && sv0.P === P ? sv0.t : (sv0 = {P, t: M.t}).t) < 0.8){ tp = P.p; tag = 'Mine!'; }
      let show = false; if(tag && !M.over){ const p = at(tp); if(p){ sv.copy(p); sv.y += 2.05; sv.project(cam); show = sv.z < 1 && Math.abs(sv.x) < 0.9 && Math.abs(sv.y) < 0.7; if(show){ if(hey.textContent !== tag) hey.textContent = tag; hey.style.transform = 'translate(' + ((sv.x * 0.5 + 0.5) * root.clientWidth).toFixed(0) + 'px,' + ((0.5 - sv.y * 0.5) * root.clientHeight).toFixed(0) + 'px) translate(-50%,-100%)'; } } } hey.classList.toggle('on', show); },
    hide(){ on = false; k = null; G.visible = false; menu.classList.remove('on'); H.classList.remove('pk'); hey.classList.remove('on'); H.classList.remove('sav'); if(pass){ pass.show(false); to.show(false); } } }; }
return {make};
})();
