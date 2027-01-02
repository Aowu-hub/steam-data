
/* 📏 s-bo play#1 */

/* ================= 🔊 a few soccer sounds (own little synth, follows the sound switch) ================= */
let AC = null;
function ac(){ /* 🔊 bo-10 bus */ try{ if(UISound.ctx && UISound.out){ if(!UISound.isOn()) return null; const c = UISound.ctx(); if(c && c.state === 'suspended') c.resume(); return c || null; } }catch(e){} try{ if(!UISound.get().enabled) return null; if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === 'suspended') AC.resume(); return AC; }catch(e){ return null; } }
function snd(code, old, o){ if(UISound.sfx) return UISound.sfx(code, Object.assign({or: old}, o)); if(old) UISound.play(old); return false; }   // 🔊 tu-2b: the old sound plays while a real one is not there yet
UISound.need && UISound.need(['sport', 'body', 'crowd', 'metal']); function did(...a){ return UISound.did ? UISound.did(...a) : false; }   // 🧠 snd-7
// 🔊 tu-2b: a real ball, whistle and crowd; "ooh" (tricks, cards) = people clap (snd-7: the code-made one was a hiss)
function realSfx(kind, v){
  if(kind === 'kick') return snd('ball.kick', '', {v: .25 + v * .55, rate: .96 + Math.random() * .08}); if(kind === 'thud') return snd('body.hit', '', {v: v * .7});
  if(kind === 'whistle') return snd('whistle', '', {v: v * .7}); if(kind === 'roar') return snd('crowd.cheer', '', {v: v * .9}); if(kind === 'ooh') return did('clap', {v: v * .7}); return false;
}
function sfx(kind, vol){
  const a = ac(); if(!a || !FX) return; if(realSfx(kind, vol == null ? 1 : vol)) return; const t = a.currentTime, g = a.createGain(); /* 🔊 bo-10 out */ g.connect((window.UISound && UISound.out && UISound.ctx && UISound.ctx() === a && UISound.out()) || a.destination); vol = (vol == null ? 1 : vol) * 0.35;
  if(kind === 'kick' || kind === 'thud'){ const o = a.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(kind === 'kick' ? 170 : 110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15); o.connect(g); o.start(t); o.stop(t + 0.16); return; }
  if(kind === 'whistle'){ const o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(); o.type = 'sine'; o.frequency.value = 2650; l.frequency.value = 38; lg.gain.value = 120; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.35, t + 0.02); g.gain.setValueAtTime(vol * 0.35, t + 0.32); g.gain.linearRampToValueAtTime(0.0001, t + 0.4); o.connect(g); o.start(t); l.start(t); o.stop(t + 0.42); l.stop(t + 0.42); return; }
  if(kind === 'roar' || kind === 'ooh'){ const n = a.createBufferSource(), len = kind === 'roar' ? 2.2 : 0.9, buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = kind === 'roar' ? 900 : 500; f.Q.value = 0.7; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * (kind === 'roar' ? 0.9 : 0.5), t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + len); n.connect(f); f.connect(g); n.start(t); return; }
}

/* ================= MATCH ================= */
function kitAv(av, side, gk){ const a = JSON.parse(JSON.stringify(fixAv(av))), K = !gk && side === 0 ? myKit() : null; a.outfit = 0; a.outfitColor = K ? K.c : gk ? KEEPER_KIT[side] : TEAM_KIT[side]; a.oc2 = 0; a.eq = {}; return a; }   // 👕 team kit: same shirt for the whole team (the kit line comes in R4); no ride-ons / held things on the pitch
/* 📏 s-bo play#2 */
function viewMode(){
  const sides = new Set(G.humans.map(h => h.side)), want = SET.view || 'auto';
  if(want === 'side' || want === 'top') return {mode: want, side: 0};
  if(want === 'behind') return {mode: 'behind', side: G.humans[0].side};
  return sides.size === 1 ? {mode: 'behind', side: [...sides][0]} : {mode: 'side', side: 0};
}

/* ---------- 📷 camera: one real perspective camera (behind your team · side · top) that follows the ball ---------- */
function isTouch(){ return ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0; }
function phoneUpright(){ return isTouch() && innerHeight > innerWidth && innerWidth < 600; }
function padBox(w, h){
  const box = {l: 0, r: 0, t: 0, b: 0}; if(!isTouch() || !G) return box;
  const two = touchCtrls().length > 1, short = h < 520 && w > h;
  if(two){ const sw = Math.min(150, h * 0.3) + 20; box.l = sw; box.r = sw; }
  else if(short){ box.l = Math.min(118, h * 0.27) + 12; box.r = Math.min(124, h * 0.29) + 10; }   /* 📱 bo-3d: smaller pads on phones held sideways */
  else box.b = Math.min(170, Math.max(120, Math.min(w, h) * 0.2));
  return box;
}
/* 🐢 bo-lag3 (Aowu 2026-12-08 "7v7 + 11v11 still lagging"): measured on Aowu's Intel laptop (UHD, D3D11) — the players cost ≈ 0.4 ms (no atlas needed); the frame is the
   graphics card FILLING pixels (sky · stands · stripes · mowing · lines, all full-screen layers): 2048×1306 px = 30–36 ms, 1280×816 = 18 ms. So the pitch canvas now
   draws at a RENDER SCALE: ≤ 2.4 M pixels to start, and when frames come slower than ~48 a second it steps down (×0.8, never below 0.55) — a little softer, smooth.
   The scale is kept per device ('blasoff.rs') and tried 0.1 higher each match, so a faster day climbs back to sharp. G.rsW = the watcher (G.rsLog = its steps). */
const RS_KEY = 'blasoff.rs', RS_MIN = 0.5, RS_PX = 1.6e6, RS_SLOW = 21;   /* bo-lag5: cap 2.4 → 1.6 M px and the scale works ON TOP of the cap (bo-lag3's ×0.8 step was swallowed by the cap on a dpr-2 screen: Aowu 12-11 panel = scale 0.8, still 2078×1155, 32 fps) */
function rsLoad(){ try{ const v = +localStorage.getItem(RS_KEY); return v > 0 && v < 1 ? Math.min(1, +(v + 0.1).toFixed(2)) : 1; }catch(e){ return 1; } }
function rsSave(v){ try{ v >= 1 ? localStorage.removeItem(RS_KEY) : localStorage.setItem(RS_KEY, String(v)); }catch(e){} }
function rsApply(){   // the pitch canvas size for the CSS size × device pixels × render scale (the CSS size never changes: the canvas stretches to fill #stage)
  const cv = $('pitch'), st = $('stage'), w = st.clientWidth, h = st.clientHeight, d0 = Math.min(2, window.devicePixelRatio || 1);
  if(G && G.rs == null) G.rs = rsLoad();
  const dpr = Math.max(0.4, Math.min(d0, Math.sqrt(RS_PX / Math.max(1, w * h))) * (G ? G.rs : 1));
  const cw = Math.max(10, Math.round(w * dpr)), ch = Math.max(10, Math.round(h * dpr)); if(cv.width !== cw || cv.height !== ch){ cv.width = cw; cv.height = ch; }
  if(G) G.dpr = dpr; return dpr;
}
function rsWatch(now, halted){   // median frame gap of 90 frames; slower than RS_SLOW ms → one step down (a step that didn't help is undone)
  const R = G.rsW || (G.rsW = {last: 0, gaps: [], hold: now + 2500}), gap = now - R.last; R.last = now;
  if(halted || document.hidden || now < R.hold || !(gap > 0 && gap < 250)) return;
  R.gaps.push(gap); if(R.gaps.length < 90) return;
  const med = R.gaps.sort((a, b) => a - b)[45]; R.gaps = [];
  const L = G.rsLog || (G.rsLog = []);
  if(R.from && med > R.from.med * 0.92){ G.rs = R.from.rs; R.stop = true; R.from = null; rsSave(G.rs); rsApply(); L.push([Math.round(med), G.rs, 'back']); return; }   // the last step didn't help (slow for another reason) → undo it, stop
  R.from = null;
  if(med > RS_SLOW && !R.stop && G.rs > RS_MIN + 0.005){ R.from = {med, rs: G.rs}; G.rs = Math.max(RS_MIN, +(G.rs * 0.8).toFixed(2)); rsSave(G.rs); rsApply(); R.hold = now + 1200; L.push([Math.round(med), G.rs]); }
  else if(med <= RS_SLOW) rsSave(G.rs);
}
/* 🐢 bo-lag4: the SPEED CHECK — press ` (the key left of 1) in a match → a small panel: frames a second · slowest frame · render scale + canvas size ·
   the graphics chip (SwiftShader / "Basic Render" = Chrome draws WITHOUT the graphics card → turn on Chrome ⚙️ System → "Use graphics acceleration") · draw ms · bakes.
   Kept in localStorage 'blasoff.speed' (the last panel) so a chat can read it. */
const SPD = {on: false, el: null, gaps: [], draw: [], at: 0, gpu: null};
function spdGpu(){ if(SPD.gpu != null) return SPD.gpu; try{ const gl = document.createElement('canvas').getContext('webgl'), d = gl && gl.getExtension('WEBGL_debug_renderer_info'); SPD.gpu = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)).replace(/^ANGLE \(|\)$/g, '').slice(0, 70) : gl ? 'webgl' : 'no webgl'; }catch(e){ SPD.gpu = '?'; } return SPD.gpu; }
function spdTick(now, gap, drawMs){
  if(!SPD.on) return; if(gap > 0 && gap < 1000) SPD.gaps.push(gap); SPD.draw.push(drawMs); if(now - SPD.at < 500) return; SPD.at = now;
  if(!SPD.el){ SPD.el = document.createElement('div'); SPD.el.id = 'bo-speed'; SPD.el.style.cssText = 'position:absolute;left:8px;top:58px;z-index:50;background:rgba(8,16,40,0.82);color:#fff;font:600 12px/1.35 monospace;padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre'; $('stage').appendChild(SPD.el); }
  const g = SPD.gaps.slice(-120), d = SPD.draw.slice(-120), av = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), cv = $('pitch'), bm = window.BoMotion && BoMotion.stats ? BoMotion.stats() : {};
  const txt = '🐢 speed check (` hides)\nfps ' + (1000 / Math.max(1, av(g))).toFixed(0) + ' · slowest ' + Math.round(Math.max(0, ...g)) + ' ms\ndraw ' + av(d).toFixed(1) + ' ms · bakes ' + (bm.bakes || 0) + '\nscale ' + (G.rs || 1) + (G.fxLite ? ' · light effects' : '') + ' · ' + cv.width + '×' + cv.height + ' · dpr ' + (window.devicePixelRatio || 1) + '\n' + spdGpu();
  SPD.el.textContent = txt; SPD.gaps = g; SPD.draw = d; try{ localStorage.setItem('blasoff.speed', new Date().toISOString().slice(0, 16) + ' ' + txt.replace(/\n/g, ' | ')); }catch(e){}
}
window.addEventListener('keydown', e => { if(e.key !== '`' || !G) return; SPD.on = !SPD.on; if(SPD.el) SPD.el.style.display = SPD.on ? '' : 'none'; SPD.gaps = []; SPD.draw = []; SPD.at = 0; });
function resize(){
  const st = $('stage'), w = st.clientWidth, h = st.clientHeight, dpr = rsApply();
  if(G){ G.W = w; G.H = h; G.dpr = dpr; G.box = padBox(w, h); G.cam = null; st.style.setProperty('--padh', G.box.b + 'px'); st.style.setProperty('--pads', Math.max(G.box.l + 48, G.box.r) + 'px'); }
  const pl = phoneLand(); st.classList.toggle('pl', pl);
  if(G && G.barPL !== pl){ G.barPL = pl; BAR.hide('round', pl); BAR.hide('star', pl); barLevel(); }   /* 📱 Aowu 18:12: phone sideways = ONE top row (no 🔁 half chip, no 🔥 meter — the Shoot button burns when it's full) */
}
function barLevel(){ if(!G || !G.lvFull) return; const L = G.L; BAR.level(phoneLand() ? G.lvShort : G.lvFull, L && L.hardcore ? 'hc' : ''); }   /* 📱 Aowu 16:28: sideways phone = short level chip ("🎉 7v7 · 🐣") so the score stays in the ONE top row */
/* 📏 s-bo play#3 */
window.addEventListener('resize', () => { if(G){ resize(); buildPads(); checkTurn(); } });
(function(){   // 📱 ls-1b OWN SIDEWAYS GUARD (pattern from the ✨ polish chat): iPhone sideways can skip the last 'resize' → watch the play screen itself
  if(!window.ResizeObserver) return;
  const box = id => { const e = document.getElementById(id); return e ? e.clientWidth + 'x' + e.clientHeight : '-'; };
  const watch = (scr, boxes, ok, run) => { let last = null, n = 0, t0 = 0, later = 0;
    const check = () => { const s = document.getElementById(scr);
      if(!s || s.classList.contains('hidden') || !ok()){ last = null; return; }          // only while that screen is open
      const k = [scr].concat(boxes).map(box).join('|'); if(k === last) return;                          // same size → nothing (no loops)
      const now = Date.now(); if(now - t0 > 1000){ t0 = now; n = 0; }
      if(++n > 4){ if(!later) later = setTimeout(() => { later = 0; check(); }, 1000); return; }   // safety net: ≤ 4 runs a second
      last = k; const R = window.LS1B_RUNS || (window.LS1B_RUNS = {}); R[scr] = (R[scr] || 0) + 1;
      try{ run(); }catch(e){ if(window.console) console.warn('ls-1b', scr, e); } };
    const ro = new ResizeObserver(check); [scr].concat(boxes).forEach(id => { const e = document.getElementById(id); if(e) ro.observe(e); }); };
  watch('scr-play', [], () => !!G, () => { resize(); buildPads(); checkTurn(); });
})();   // 📱 ls-1b END
/* 📏 s-bo play#4 */
const PL_FAR = 0.55;   /* 📱 Aowu 16:27: on a sideways phone the 📷 above camera comes ~1.8× closer (players were 11–25 px tall; the side camera: half the distance, below) */
function slowZoom(dt){ const on = G.M.sl && FX && V && V.H >= 0 ? 1 : 0; G.slz = (G.slz || 0) + (on - (G.slz || 0)) * Math.min(1, dt * (on ? 7 : 4)); return G.slz < 0.004 ? 0 : G.slz; }   /* 🥁 bo3-1: the camera leans in while time is slow */
function updateCam(dt){
  const M = G.M, Sz = G.Sz, b = M.ball, vm = G.view, d = BO.dirOf(vm.side, M), k = Sz.cam * (G.W && G.H > G.W ? 1.25 : 1) * (phoneLand() ? (vm.mode === 'top' ? PL_FAR : 0.88) : 1) * (G.zoom ? (Sz.cam > 1.5 ? 0.55 : 0.75) : 1) * (1 - 0.3 * slowZoom(dt));
  let wx = b.x + b.vx * 0.3, wy = b.y;
  if(M.phase === 'pens' && M.pens){ wx = d * 0 + BO.dirOf(M.pens.turn, G.M) * (Sz.Lh - Sz.spot * 0.6); wy = 0; }
  const c = G.cam || (G.cam = {x: wx, y: wy});
  const s = Math.min(1, dt * 3.2); c.x += (wx - c.x) * s; c.y += (wy - c.y) * s;
  let eye, look;
  if(vm.mode === 'behind'){
    const tx = lim(c.x, -Sz.Lh + 5 * k, Sz.Lh - 7 * k), ty = lim(c.y * 0.72, -Sz.Wh * 0.5, Sz.Wh * 0.5);
    const up = d * (V && V.H < 520 ? 4.5 : 2.2) * k * (G.slz || 0);   /* 🥁 the player stands lower on the screen, clear of the aim board */
    eye = [tx - d * 13 * k + up, ty, 9.6 * k]; look = [tx + d * 4.5 * k + up, ty, 0];
  } else if(vm.mode === 'top'){
    const tx = lim(c.x, -Sz.Lh + 9 * k, Sz.Lh - 9 * k), ty = lim(c.y * 0.6, -Sz.Wh * 0.4, Sz.Wh * 0.4);
    eye = [tx, ty - 7 * k, 30 * k]; look = [tx, ty + 1, 0];
  } else {
    const pl = phoneLand(), Df = pl ? 0.5 : 1, tx = lim(c.x, -Sz.Lh + 11 * k * Df, Sz.Lh - 11 * k * Df), ly = pl ? lim(c.y * 0.6, -Sz.Wh * 0.45, Sz.Wh * 0.45) - Sz.Wh * 0.08 : -Sz.Wh * 0.08;   /* 📱 sideways phone: half the distance, follows the ball across */
    eye = [tx, ly - (Sz.Wh * 0.92 + 13 * k) * Df, 12.5 * k * Df]; look = [tx, ly, 0];
  }
  V = makeView(G.W, G.H, G.box, eye, look, vm.mode);
}
/* 📏 s-bo play#5 */
function drawFlag(g, V, x, y, t){ const a = V.P(x, y, 0), b = V.P(x, y, 1.5); if(!a || !b) return; g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(1, V.sc(x, y, 1) * 0.06); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); const s = V.sc(x, y, 1.5) * 0.5, wv = Math.sin(t * 5 + x) * s * 0.2; g.fillStyle = '#FF5A1F'; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + s * (x > 0 ? -1 : 1), b[1] + s * 0.3 + wv); g.lineTo(b[0], b[1] + s * 0.6); g.fill(); }
// ☄️ bo-7b: a fast shot leaves a comet — wide + bright at the ball, thin + clear at the tail, a few sparks drifting off
function shotComet(g, b, c, r, t){
  const T = 0.11, c2 = V.P(b.x - b.vx * T, b.y - b.vy * T, b.z + 0.24 - b.vz * T); if(!c2) return; const dx = c[0] - c2[0], dy = c[1] - c2[1], L = Math.hypot(dx, dy); if(L < r) return;
  const nx = -dy / L, ny = dx / L, w = r * 0.95, gr = g.createLinearGradient(c2[0], c2[1], c[0], c[1]); gr.addColorStop(0, 'rgba(255,138,30,0)'); gr.addColorStop(0.55, 'rgba(255,170,40,0.35)'); gr.addColorStop(1, 'rgba(255,236,150,0.8)');
  g.save(); g.fillStyle = gr; g.beginPath(); g.moveTo(c2[0], c2[1]); g.quadraticCurveTo(c[0] - dx * 0.3 + nx * w * 0.9, c[1] - dy * 0.3 + ny * w * 0.9, c[0] + nx * w, c[1] + ny * w); g.arc(c[0], c[1], w, Math.atan2(ny, nx), Math.atan2(-ny, -nx), dx * ny - dy * nx > 0); g.quadraticCurveTo(c[0] - dx * 0.3 - nx * w * 0.9, c[1] - dy * 0.3 - ny * w * 0.9, c2[0], c2[1]); g.fill();
  for(let i = 0; i < 4; i++){ const u = ((t * 3 + i * 0.27) % 1), j = Math.sin(t * 23 + i * 7) * w * 0.8, sx = c[0] - dx * u + nx * j, sy = c[1] - dy * u + ny * j; g.fillStyle = 'rgba(255,240,180,' + (0.8 * (1 - u)).toFixed(2) + ')'; g.beginPath(); g.arc(sx, sy, Math.max(1, r * 0.18 * (1 - u)), 0, 7); g.fill(); }
  g.restore();
}
// ⚽ bo-7: the ball's spin. R = the ball's 3 axes in the world (3 × 3, columns). On the ground it ROLLS the way it moves (axis = up × velocity);
// in the air it keeps its spin (slowly fading); a hard bounce squashes it + a little dust ring; a fast ball stretches along its path.
function ballSpin(b, c, r, t){
  const S = G.bs || (G.bs = {R: [1, 0, 0, 0, 1, 0, 0, 0, 1], w: [0, 0, 0], a2: 0, sq: 0, puff: 0, t: t, x: b.x, y: b.y, z: b.z, vz: 0, sx: c[0], sy: c[1]});
  const halted = G.paused || G.hold || G.turnPause || G.over, dt = halted ? 0 : Math.min(0.05, Math.max(0, t - S.t)); S.t = t;
  let out = {R: S.R, a2: S.a2, sq: 0, sx: 1, sy: 1, ang: 0, puff: S.puff};
  if(dt <= 0){ S.x = b.x; S.y = b.y; S.z = b.z; S.sx = c[0]; S.sy = c[1]; return Object.assign(out, {sq: S.sq, sx: 1 + S.sq, sy: 1 - S.sq}); }
  let vx = (b.x - S.x) / dt, vy = (b.y - S.y) / dt; const vz = (b.z - S.z) / dt, jump = Math.hypot(vx, vy) > 60; if(jump){ vx = 0; vy = 0; }   // a restart teleport: no spin
  const ground = b.z < 0.35 && !b.held, BR = 0.27;
  if(b.held){ S.w = [0, 0, 0]; }
  else if(ground){ S.w = [-vy / BR, vx / BR, 0]; }
  else { const f = Math.exp(-0.5 * dt); S.w = S.w.map(q => q * f); if(S.z < 0.35 && b.z >= 0.35) S.w = [-vy / BR * 0.7, vx / BR * 0.7, 0]; }   // launched: keep top / back spin from the kick
  const wm = Math.hypot(S.w[0], S.w[1], S.w[2]), A = wm * dt;
  if(A > 1e-5){ const kx = S.w[0] / wm, ky = S.w[1] / wm, kz = S.w[2] / wm, cs = Math.cos(A), sn = Math.sin(A), C = 1 - cs;
    const Q = [cs + kx * kx * C, kx * ky * C - kz * sn, kx * kz * C + ky * sn, ky * kx * C + kz * sn, cs + ky * ky * C, ky * kz * C - kx * sn, kz * kx * C - ky * sn, kz * ky * C + kx * sn, cs + kz * kz * C], R = S.R, N = new Array(9);
    for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) N[i * 3 + j] = Q[i * 3] * R[j] + Q[i * 3 + 1] * R[3 + j] + Q[i * 3 + 2] * R[6 + j];
    // keep it a clean rotation (Gram-Schmidt on the columns)
    let a = [N[0], N[3], N[6]], m = Math.hypot(a[0], a[1], a[2]); a = a.map(q => q / m); let bb = [N[1], N[4], N[7]], dd = a[0] * bb[0] + a[1] * bb[1] + a[2] * bb[2]; bb = bb.map((q, i) => q - dd * a[i]); m = Math.hypot(bb[0], bb[1], bb[2]); bb = bb.map(q => q / m);
    const cc = [a[1] * bb[2] - a[2] * bb[1], a[2] * bb[0] - a[0] * bb[2], a[0] * bb[1] - a[1] * bb[0]]; S.R = [a[0], bb[0], cc[0], a[1], bb[1], cc[1], a[2], bb[2], cc[2]]; }
  // the skins (flat pictures) turn in the picture plane with the on-screen roll
  const dsx = c[0] - S.sx, dsy = c[1] - S.sy; if(!jump && !b.held) S.a2 += ground ? dsx / Math.max(3, r) : (dsx >= 0 ? 1 : -1) * wm * dt * 0.5;
  // 💥 bounce: falling fast, then going up near the ground
  if(S.vz < -2.2 && vz > -0.5 && b.z < 0.6 && !jump){ S.sq = S.peak = Math.min(0.26, -S.vz * 0.035); if(S.vz < -4) S.puff = 1; }
  S.sq = Math.max(0, S.sq - dt * 2.2); S.puff = Math.max(0, S.puff - dt * 3.2); S.vz = vz;
  const spx = Math.hypot(dsx, dsy) / dt, st = jump || b.held ? 0 : Math.min(0.16, Math.max(0, (Math.hypot(vx, vy, vz) - 11) * 0.012));
  S.x = b.x; S.y = b.y; S.z = b.z; S.sx = c[0]; S.sy = c[1];
  if(S.sq > 0.01) return Object.assign(out, {R: S.R, a2: S.a2, sq: S.sq, sx: 1 + S.sq, sy: 1 - S.sq, ang: 0, puff: S.puff});
  return Object.assign(out, {R: S.R, a2: S.a2, sx: 1 + st, sy: 1 - st * 0.6, ang: spx > 1 ? Math.atan2(dsy, dsx) : 0, puff: S.puff});
}
const BALL_PENTS = (() => { const f = (1 + Math.sqrt(5)) / 2;   // the 12 corners of an icosahedron = the 12 pentagon centres
  const all = []; for(const s1 of [-1, 1]) for(const s2 of [-1, 1]){ all.push([0, s1, s2 * f], [s1, s2 * f, 0], [s2 * f, 0, s1]); }
  return all.map(n => { const m = Math.hypot(n[0], n[1], n[2]); n = n.map(q => q / m); const k = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let t1 = [n[1] * k[2] - n[2] * k[1], n[2] * k[0] - n[0] * k[2], n[0] * k[1] - n[1] * k[0]]; const tm = Math.hypot(t1[0], t1[1], t1[2]); t1 = t1.map(q => q / tm); const t2 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]];
    const pts = []; for(let i = 0; i < 5; i++){ const a = i * Math.PI * 2 / 5, ca = Math.cos(0.36), sa = Math.sin(0.36); pts.push([0, 1, 2].map(j => n[j] * ca + sa * (Math.cos(a) * t1[j] + Math.sin(a) * t2[j]))); }
    return {n, pts}; }); })();
function drawBall3(g, x, y, r, R){   // a real 3D football: 12 black pentagons on a turning sphere, seen from the camera
  const rv = V.rv, uv = V.uv, fv = V.fv, W = q => [R[0] * q[0] + R[1] * q[1] + R[2] * q[2], R[3] * q[0] + R[4] * q[1] + R[5] * q[2], R[6] * q[0] + R[7] * q[1] + R[8] * q[2]];
  const scr = q => { const w = W(q), cx = w[0] * rv[0] + w[1] * rv[1] + w[2] * rv[2], cy = w[0] * uv[0] + w[1] * uv[1] + w[2] * uv[2], cz = w[0] * fv[0] + w[1] * fv[1] + w[2] * fv[2]; if(cz > 0){ const m = Math.hypot(cx, cy) || 1; return [x + cx / m * r, y - cy / m * r, cz]; } return [x + cx * r, y - cy * r, cz]; };
  g.save(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.clip(); g.fillStyle = '#1B1F2E';
  BALL_PENTS.forEach(P => { const c = scr(P.n); if(c[2] > 0.3) return; g.beginPath(); P.pts.forEach((q, i) => { const s = scr(q); g[i ? 'lineTo' : 'moveTo'](s[0], s[1]); }); g.closePath(); g.fill(); });
  const sh = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.2, x, y, r * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.75, 'rgba(0,0,0,0.06)'); sh.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = sh; g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = Math.max(0.8, r * 0.08); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  const hl = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x - r * 0.35, y - r * 0.4, r); hl.addColorStop(0, 'rgba(255,255,255,0.55)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
/* 📏 s-bo play#6 */
/* 🧑 avatars: each player's looks are drawn ONCE into small pictures (stand · 4 run steps · kick · air · lying), then copied each frame (fast with 14 players) */
const SPR_W = 150, SPR_H = 160, SPR_FX = 75, SPR_FY = 140;
/* 📏 s-bo play#7 */
function actFrame(p, o){   // → {key, f} or null (no Acting / unknown act) · o = {act, bi, bq} to draw a beat the engine isn't playing (⚽ the back-lift while J / K is held)
  const act = o ? o.act : p.act, R = act && actRun(act); if(!R) return null;
  const i = Math.min(o ? o.bi : (p.bi || 0), R.beats.length - 1), q = Math.round(Math.max(0, Math.min(1, o ? o.bq : (p.bq || 0))) * 4) / 4, key = 'A:' + act + ':' + i + ':' + q;
  if(G.spr[p.i][key]) return {key};
  return {key, f: R.at((R.start[i] + R.D[i].ms * q) / 1000)};
}
const FAR_PX = 34;   // a player drawn shorter than this uses the short picture set (stand · run · kick · air · lie)
function farKey(p){ if(p.st === 'slide' || p.st === 'down') return 'lie'; const air = p.z > 0.05; if(p.act === 'gkdive') return p.bi >= 2 && p.bi <= 3 ? 'lie' : 'stand'; return air ? 'air' : p.gk && p.act ? 'gkr0' : 'stand'; }
function sprite(i, key, fr){
  const box = G.spr[i]; if(box[key]) return box[key];
  const Q = G.sq, c = document.createElement('canvas'); c.width = Math.round(SPR_W * Q); c.height = Math.round(SPR_H * Q); const g = c.getContext('2d'); g.scale(Q, Q);
  const p = G.M.players[i], a = {name: p.name, av: G.avs[i], dir: 1, walkT: 0}, o = {t: 0, still: true};
  if(key.indexOf('run') === 0) a.walkT = 0.01 + (+key.slice(3)) * (Math.PI * 2 / 11) / 4;
  else if(key === 'kick') o.pose = {legR: -1.05, legL: 0.25, armL: 0.9, armR: -0.5};
  else if(key === 'air') a.jumpH = 0.01;
  else if(key === 'lie') a.stance = 'lie';
  let done = false;
  if((fr || GK_POSE[key]) && window.Acting){ try{ Acting.draw(g, {name: p.name, av: G.avs[i]}, SPR_FX, SPR_FY, 1, fr || {pose: Acting.pose(GK_POSE[key]) || {}, face: 'focused'}, {t: 0, dir: 1}); done = true; }catch(e){ done = false; } }
  if(!done) try{ drawAvatar(g, a, SPR_FX, SPR_FY, 1, o); }catch(e){}
  if(key.charCodeAt(0) === 65 && key[1] === ':'){ SPR_LRU.push([i, key]); while(SPR_LRU.length > SPR_CAP){ const [j, kk] = SPR_LRU.shift(); if(G.spr[j]) delete G.spr[j][kk]; } }
  if(p.gk){ g.fillStyle = '#FFFFFF'; g.strokeStyle = '#222'; g.lineWidth = 1.5; }
  box[key] = c; return c;
}
function holdBeat(p){   // ⚽ bo-5b: holding J / K with the ball = the anticipation, the back-lift grows with the power
  const M = G.M; if(p.act || p.ctrl < 0 || M.ball.owner !== p.i || M.phase !== 'play') return null; const c = M.ctrls.find(x => x.pi === p.i); if(!c) return null;
  const at = c.kAt >= 0 ? c.kAt : c.jAt >= 0 ? c.jAt : -1; if(at < 0) return null;
  return {act: c.kAt >= 0 ? (c.star >= 1 ? 'blast' : 'shot') : 'pass', bi: 1, bq: Math.min(1, (M.t - at) / 0.75)};
}
function playerKey(p){
  if(p.st === 'slide' || (p.st === 'down' && !p.act) || p.st === 'dive') return 'lie';
  const M = G.M, b = M.ball, sp = Math.hypot(p.vx, p.vy);
  if(p.gk && b.owner === p.i && b.held) return 'gkhold';   /* 🧤 bo-5d: the ball held at the chest */
  if(M.phase === 'restart' && M.rs && M.rs.kind === 'throw' && M.rs.taker === p.i && Math.hypot(p.x - M.rs.x, p.y - M.rs.y) < 1.4) return 'tihold';   /* 🙌 the ball behind the head, both hands */
  if(p.z > 0.05 && M.t - (p.hitT || -9) < 0.16) return 'hsnap';   /* 🗣️ the head snaps forward at the touch */
  if(!p.gk && p.st === 'ok' && p.z <= 0.05){
    if(b.owner < 0 && b.passTo === p.i){ const d = Math.hypot(b.x - p.x, b.y - p.y), bv = Math.hypot(b.vx, b.vy); if(bv > 1 && d / bv < 0.45) return 'prep'; }   /* 🫳 open up for the first touch */
    if(b.owner === p.i && p.ctrl >= 0 && (M.ctrls.find(x => x.pi === p.i) || {}).trickPend >= 0) return 'tload';   /* 🕺 the trick's wind-up while L is held for its 0.14 s chord wait */
    if(b.owner === p.i){ if(sp < 3.5 && M.players.some(o => o.side !== p.side && !o.gk && Math.hypot(o.x - p.x, o.y - p.y) < 1.6)) return 'shield';   /* 🛡️ side-on, arm out */
      if(sp > 1.5){ const f = Math.floor(p.run * 1.7); if(f % 8 === 0) return 'touch'; } }   /* ⚽ a little touch every few steps */
  }
  if(p.gk && p.st === 'ok' && p.z <= 0.05 && !p.celebrate && G.M.ball.x * BO.dirOf(p.side, G.M) < 0) return Math.hypot(p.vx, p.vy) > 0.6 ? 'gkr' + (Math.floor(p.run * 1.7) % 2) : 'gkr0';   /* 🧤 ready stance while the ball is in his half */
  if(p.z > 0.05 || p.celebrate > 0) return 'air';
  if(p.kickT > 0.12) return 'kick';
  return Math.hypot(p.vx, p.vy) > 0.6 ? 'run' + (Math.floor(p.run * 1.7) % 4) : 'stand';
}
function diveOfs(p){   // 🧤 bo-5a: the keeper's body flies toward the dive spot (looks only — the game keeps his place, so the balance stays)
  if(p.act === 'gkdive' && p.diveY != null && p.bi >= 2){ const pr = p.bi === 2 ? p.bq * 0.3 : p.bi === 3 ? 0.3 + 0.7 * p.bq : 1; p.vo = (p.diveY - p.y) * pr; }
  else if(p.vo){ p.vo *= G.M.ball.owner === p.i ? 0.6 : 0.86; if(Math.abs(p.vo) < 0.01) p.vo = 0; }
  return p.vo || 0;
}
/* 🎯 vfx-4 MarkKit: each stadium has its own circles + lines (yours = the full design, everyone else = the quiet ring) */
const MARKS = {classic: ['focus', 'chevron'], jungle: ['vine', 'petals'], underwater: ['ripple', 'bubbles'], neon: ['halo', 'beam'], robot: ['tech', 'bolt'], moon: ['crystal', 'stars'], olympus: ['jewel', 'stars']};
const markOf = () => MARKS[G.theme] || MARKS.classic, MK = () => FX && window.MarkKit;
function groundLine(g, pts, id, o){ const m = pts[pts.length >> 1], e = gEll(V, m[0], m[1], 1), P = pts.map(p => { const c = V.P(p[0], p[1], p[2] || 0); return c && [c[0], c[1], V.sc(p[0], p[1], p[2] || 0)]; }).filter(Boolean); if(P.length < 2 || !e) return; const s = P[P.length >> 1][2]; P.forEach(p => { p[2] /= s; }); MarkKit.line(g, P, id, Object.assign({t: G.anim || 0, sq: Math.max(0.3, Math.min(1, e[3] / e[2]))}, o, {w: Math.max(o.min || 9, s * o.w)}, o.air ? {sq: 0} : null)); }
function drawPlayer(g, p, t){
  const py = p.y + (p.gk ? diveOfs(p) : 0), f = V.P(p.x, py, 0); if(!f) return; const s = V.sc(p.x, p.y, 0), k = s * 1.75 / 74; if(k < 0.05) return;
  const q = V.P(p.x + p.fx, p.y + p.fy, 0), dir = q && q[0] < f[0] - 0.5 ? -1 : 1;
  const ring = gEll(V, p.x, py, 0.55), c = p.ctrl >= 0 ? G.M.ctrls[p.ctrl] : null;
  if(ring && MK()){ const R = c ? 1.5 : 1.15; MarkKit.ring(g, [ring[0], ring[1], ring[2] * R, ring[3] * R], c ? markOf()[0] : 'plain', {col: c ? SEAT_COL[c.seat % 2] : TEAM_COL[p.side], t, k: c ? 1 : 0.85}); }
  else if(ring){ g.lineWidth = Math.max(1.5, s * (c ? 0.09 : 0.05)); g.strokeStyle = c ? SEAT_COL[c.seat % 2] : TEAM_COL[p.side]; g.globalAlpha = c ? 0.95 : 0.7; g.beginPath(); g.ellipse(ring[0], ring[1], ring[2], ring[3], 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  const far = s * 1.75 < FAR_PX, HB = !far && !p.act ? holdBeat(p) : null, A = HB ? actFrame(p, HB) : p.act && !far ? actFrame(p) : null;
  const key = A ? A.key : p.act && far ? farKey(p) : playerKey(p), img = sprite(p.i, key, A && A.f), lift = (p.z + (p.celebrate > 0 && !(p.act && p.act.slice(0, 3) === 'cel') ? Math.abs(Math.sin(t * 9)) * 0.35 : 0)) * s;
  const tilt = p.act === 'gkdive' ? (p.bi === 2 ? p.bq : p.bi === 3 ? 1 : p.bi === 4 ? 1 - p.bq : 0) : p.st === 'dive' ? 1 : 0;
  const dh = p.act === 'dheader' ? (p.bi === 2 ? p.bq : p.bi === 3 ? 1 : p.bi === 4 ? 1 - p.bq : 0) : 0;   /* 🗣️ diving header: the body goes flat, head first */
  g.save(); g.translate(f[0], f[1] - lift);
  if(tilt) g.rotate((p.dive || 1) * dir * 0.9 * tilt);
  if(dh){ const hc = s * 0.5; g.translate(0, -hc); g.rotate(dir * 1.25 * dh); g.translate(0, hc); }
  if(p.flip > 0){ const hc = s * 0.95; g.translate(0, -hc); g.rotate(-dir * Math.PI * 2 * (p.flipDir || 1) * (1 - p.flip / (p.flipD || 0.62))); g.translate(0, hc); }   // 🌀 flip volley: one full spin in the air · 🚲 bicycle: half a spin backwards (bo-5b)
  const turn = p.act === 'roulette' && p.bi === 3 ? Math.cos(Math.PI * 2 * p.bq) : 1, tw = Math.sign(turn || 1) * Math.max(0.18, Math.abs(turn));   /* 🌀 roulette: a real full turn (the picture turns round and back) */
  g.scale(dir * tw * k / G.sq, k / G.sq); g.drawImage(img, -SPR_FX * G.sq, -SPR_FY * G.sq); g.restore();
  if(G.captain && p.side === 0 && p.name === G.captain){ const ax = f[0] - s * 0.3, ay = f[1] - s * 1.3 - lift, r = Math.max(4, s * 0.16); g.fillStyle = '#FFD23F'; g.strokeStyle = '#7A4A00'; g.lineWidth = Math.max(1, r * 0.25); g.beginPath(); g.arc(ax, ay, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7A4A00'; g.font = '800 ' + Math.round(r * 1.3) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', ax, ay + r * 0.05); }   // 👑 R4a: the captain's armband
  if(p.cards && G.M.L.cards){ g.fillStyle = '#FFD23F'; g.fillRect(f[0] + s * 0.35, f[1] - s * 1.9 - lift, s * 0.18, s * 0.26); }
  if(c){   // name + a triangle over the person you steer
    const top = f[1] - s * 2.35 - lift, fs = Math.max(10, Math.min(15, s * 0.42)); g.font = '700 ' + fs + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom';
    const nm = c.name, w = g.measureText(nm).width + 10; g.fillStyle = 'rgba(8,16,40,0.78)'; g.fillRect(f[0] - w / 2, top - fs - 6, w, fs + 4); g.fillStyle = SEAT_COL[c.seat % 2]; g.fillText(nm, f[0], top - 3);
    g.beginPath(); g.moveTo(f[0] - fs * 0.4, top); g.lineTo(f[0] + fs * 0.4, top); g.lineTo(f[0], top + fs * 0.45); g.fill();
    if(G.M.L.stamina && p.stamina < 0.98){ g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(f[0] - s * 0.5, f[1] + s * 0.32, s, s * 0.1); g.fillStyle = p.stamina < 0.25 ? '#FF5A1F' : '#7CF7A0'; g.fillRect(f[0] - s * 0.5, f[1] + s * 0.32, s * p.stamina, s * 0.1); }
  }
}
function ballLook(){   // 🙌 / 🧤 bo-5d: where the ball LOOKS to be (the game's ball is unchanged): over the thrower's head, dropping for a punt
  const M = G.M, b = M.ball, rs = M.rs;
  if(M.phase === 'restart' && rs && rs.kind === 'throw' && b.owner < 0){ const p = M.players[rs.taker]; if(p && Math.hypot(p.x - rs.x, p.y - rs.y) < 1.4) return Object.assign({}, b, {x: p.x + p.fx * 0.05, y: p.y + p.fy * 0.05, z: 2.05}); }
  const p = b.last >= 0 ? M.players[b.last] : null;
  if(p && p.act === 'throwin' && p.bi >= 2 && M.t - (b.passT || -9) < 0.4){ const u = (M.t - b.passT) / 0.4; return Object.assign({}, b, {z: b.z + 1.8 * (1 - u)}); }
  if(b.owner >= 0){ const o = M.players[b.owner]; if(o && o.act === 'gkpunt' && o.bi === 1) return Object.assign({}, b, {z: Math.max(0.15, b.z - 0.7 * o.bq)}); }
  return b;
}
function drawBall(g, t){
  const b = ballLook(), sh = gEll(V, b.x, b.y, 0.26); if(sh){ g.fillStyle = 'rgba(0,0,0,' + Math.max(0.08, 0.32 - b.z * 0.05).toFixed(3) + ')'; g.beginPath(); g.ellipse(sh[0], sh[1], sh[2] * Math.max(0.5, 1 - b.z * 0.08), sh[3] * Math.max(0.5, 1 - b.z * 0.08), 0, 0, 7); g.fill(); }
  const c = V.P(b.x, b.y, b.z + 0.24); if(!c) return; const r = Math.max(3, V.sc(b.x, b.y, b.z) * 0.27);
  if(fx()) fx().tail(g, G.M.t); else if(b.shot && Math.hypot(b.vx, b.vy) > 12) shotComet(g, b, c, r, t);   // ☄️ bo-7b: a tapered comet tail + sparks instead of a flat stripe
  if(G.party && window.BombSkins){ if(G.M.phase === 'goal' && G.M.phaseT < 2.6) return; const gl = g.createRadialGradient(c[0], c[1], r * 0.3, c[0], c[1], r * 2.4); gl.addColorStop(0, 'rgba(255,79,163,' + (0.5 + 0.2 * Math.sin(t * 9)).toFixed(2) + ')'); gl.addColorStop(1, 'rgba(255,79,163,0)'); g.fillStyle = gl; g.beginPath(); g.arc(c[0], c[1], r * 2.4, 0, 7); g.fill();
    g.save(); g.translate(c[0], c[1]); g.rotate(Math.sin((b.roll || 0) * 0.35) * 0.5); BombSkins.draw(g, G.party, 0, 0, r * 3.2, t, Math.min(1, Math.hypot(b.vx, b.vy) / 25)); g.restore(); return; }
  if(G.coconut){ drawCoconut(g, c[0], c[1], r, b.roll || 0); return; }   // 🥥 📜 Kick Tale chapter 1: no ball in the jungle
  const bs = ballSpin(b, c, r, t);   // ⚽ bo-7 (Aowu 12:20): the ball rolls the way it moves, spins in the air, squashes on a bounce, stretches on a fast shot
  if(bs.puff > 0){ const e = gEll(V, b.x, b.y, 0.35 + (1 - bs.puff) * 0.5); if(e){ g.strokeStyle = 'rgba(255,255,255,' + (bs.puff * 0.5).toFixed(2) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); g.stroke(); } }
  g.save(); g.translate(c[0], c[1] + r * bs.sq); g.rotate(bs.ang); g.scale(bs.sx, bs.sy); g.rotate(-bs.ang); g.translate(0, -r * bs.sq);
  if(G.ball >= 0){ g.rotate(bs.a2); BallSkins.draw(g, G.ball, 0, 0, r, t); } else drawBall3(g, 0, 0, r, bs.R);
  g.restore();
  if(G.M.twist === 'underwater' && b.z > 0.3){ g.fillStyle = 'rgba(255,255,255,0.55)'; for(let i = 1; i <= 4; i++){ const q = V.P(b.x - b.vx * 0.04 * i, b.y - b.vy * 0.04 * i, b.z + 0.24 - b.vz * 0.04 * i); if(q){ g.beginPath(); g.arc(q[0] + Math.sin(t * 9 + i) * 3, q[1], Math.max(1.5, r * (0.5 - i * 0.08)), 0, 7); g.fill(); } } }
}
/* 🎪 bo-3c: draw the pitch twist (mud + egg · current arrows · power zone · conveyor belts · wind arrow) */
function drawWind(g){   // 💨 Olympus: a badge in the top corner — the arrow points where the gust blows (as the camera sees it)
  const M = G.M, T = M.tw; if(M.twist !== 'olympus' || !T.wind) return; const b = M.ball, a = V.P(b.x, b.y, 0), c = V.P(b.x + T.wind.x, b.y + T.wind.y, 0); if(!a || !c) return;
  const ang = Math.atan2(c[1] - a[1], c[0] - a[0]), R = 30, cx = V.W - G.box.r - R - 12, cy = G.box.t + R + 12;
  g.save(); g.fillStyle = 'rgba(19,37,74,0.78)'; g.strokeStyle = '#FFD23F'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.translate(cx, cy); g.rotate(ang); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-R * 0.6, 0); g.lineTo(R * 0.25, 0); g.stroke(); g.beginPath(); g.moveTo(R * 0.65, 0); g.lineTo(R * 0.1, -R * 0.35); g.lineTo(R * 0.1, R * 0.35); g.fill(); g.restore();
  emo(g, '💨', cx - R - 16, cy, 24, 0.95);
}
function drawTwist(g, t){
  const M = G.M, T = M.tw, S = G.Sz; if(!M.twist) return;
  if(M.twist === 'jungle'){ (T.mud || []).forEach(m => { const e = gEll(V, m.x, m.y, m.r); if(!e) return; g.fillStyle = 'rgba(92,58,24,0.62)'; g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3] / 1.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(140,96,50,0.5)'; g.beginPath(); g.ellipse(e[0] - e[2] * 0.2, e[1] - e[3] * 0.12, e[2] * 0.45, e[3] * 0.25, 0, 0, 7); g.fill(); });
    const eg = T.egg; if(eg){ const f = V.P(eg.x, eg.y, 0.4); if(f){ g.save(); g.translate(f[0], f[1]); g.rotate(eg.rot); emo(g, '🥚', 0, 0, Math.max(16, V.sc(eg.x, eg.y, 0) * 1.1), 1); g.restore(); } } }
  if(M.twist === 'underwater'){ g.strokeStyle = 'rgba(180,240,255,0.45)'; g.lineWidth = 3; g.lineCap = 'round'; const off = (t * 1.2) % 1;
    for(let i = -2; i <= 2; i++) for(let j = -1; j <= 1; j++){ const x = i * S.Lh * 0.38, y = (j + off * T.cur) * S.Wh * 0.5, a = 0.9, p0 = V.P(x - a, y - T.cur * a, 0), p1 = V.P(x, y, 0), p2 = V.P(x + a, y - T.cur * a, 0); if(!p0 || !p1 || !p2) continue; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); } }
  if(M.twist === 'neon' && T.zone){ const z = T.zone, e = gEll(V, z.x, z.y, z.r); if(e){ const k = 0.45 + 0.35 * Math.sin(t * 8); g.fillStyle = 'rgba(255,46,196,' + (k * 0.45).toFixed(2) + ')'; g.strokeStyle = 'rgba(255,230,80,' + (0.5 + k * 0.5).toFixed(2) + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3] / 1.4, 0, 0, 7); g.fill(); g.stroke(); emo(g, '⚡', e[0], e[1], Math.max(14, V.sc(z.x, z.y, 0) * 0.9), 0.9); } }
  if(M.twist === 'robot'){ for(const sd of [-1, 1]){ const y0 = sd * T.beltY, y1 = sd * S.Wh; fillPoly(g, V, [[-S.Lh, y0, 0], [S.Lh, y0, 0], [S.Lh, y1, 0], [-S.Lh, y1, 0]], 'rgba(30,36,48,0.55)');
      g.strokeStyle = 'rgba(92,200,255,0.75)'; g.lineWidth = 2; const ph = ((t * T.belt * sd) % 2 + 2) % 2; for(let x = -S.Lh + ph; x < S.Lh; x += 2){ const a = V.P(x, y0, 0), b = V.P(x + sd * 0.7, (y0 + y1) / 2, 0), c = V.P(x, y1, 0); if(a && b && c){ g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke(); } } } }
}
// 🐣 bo-7b: the Junior pass hint — a little arc of glowing dots that flows from you to your friend (like the ball's path), fading in + out
function passArc(g, p, q, t){
  if(!q) return; const env = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 2.8); if(env < 0.03) return;
  if(MK()){ const D = Math.hypot(q.x - p.x, q.y - p.y), H = Math.min(1.3, 0.25 + D * 0.06); groundLine(g, Array.from({length: 15}, (_, i) => { const u = i / 14; return [p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, 0.15 + 4 * H * u * (1 - u)]; }), 'dots', {col: '#FFD23F', w: 0.3, min: 9, t, air: 1, k: env, fade: [0.15, 0.12]}); return; }
  const dx = q.x - p.x, dy = q.y - p.y, dist = Math.hypot(dx, dy), h = Math.min(1.3, 0.25 + dist * 0.06), N = Math.max(7, Math.min(20, Math.round(dist / 0.85))), ph = (t * 1.1) % 1;
  g.save(); g.globalAlpha = 1;
  for(let i = 0; i < N; i++){ const u = (i + ph) / N, z = 0.15 + 4 * h * u * (1 - u), c = V.P(p.x + dx * u, p.y + dy * u, z); if(!c) continue;
    const s = V.sc(p.x + dx * u, p.y + dy * u, z), r = Math.max(2, s * (0.07 + 0.07 * u)), a = env * (0.25 + 0.6 * Math.sin(Math.PI * u));
    g.fillStyle = 'rgba(255,210,63,' + (a * 0.35).toFixed(3) + ')'; g.beginPath(); g.arc(c[0], c[1], r * 2.2, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); }
  const e = V.P(q.x, q.y, 0.15); if(e){ const s = V.sc(q.x, q.y, 0), R = Math.max(5, s * 0.32), sp = t * 1.6; g.translate(e[0], e[1]); g.scale(1, 0.45); g.rotate(sp);   // ✨ a soft star where the ball should land
    g.fillStyle = 'rgba(255,230,120,' + (env * 0.55).toFixed(3) + ')'; g.beginPath(); for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4, rr = i % 2 ? R * 0.32 : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); }
  g.restore();
}
// 🎯 bo-8 (Aowu 12:53): a long ball shows where it comes down — a ring at the spot your friend chests it, shrinking as the ball arrives
function drawLanding(g, t){
  const M = G.M, b = M.ball, L = b.land; if(!L || b.owner >= 0 || (b.z < 0.3 && b.vz <= 0)) return; const c = L.chest, left = c.t - M.t; if(left < -0.2) return;
  const k = Math.max(0, Math.min(1, left / 1.4)), e = gEll(V, c.x, c.y, 0.45 + k * 1.1); if(!e) return;
  if(MK()){ MarkKit.ring(g, e, 'focus', {col: '#FFD23F', t, k: 1 - k * 0.35}); return; }   /* closes in as the ball comes down */
  g.save(); g.strokeStyle = 'rgba(255,255,255,' + (0.85 - k * 0.35).toFixed(2) + ')'; g.lineWidth = 2.5; g.setLineDash([8, 6]); g.lineDashOffset = -t * 20; g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); g.stroke();
  g.setLineDash([]); const e2 = gEll(V, c.x, c.y, 0.35); if(e2){ g.fillStyle = 'rgba(255,210,63,' + (0.35 + 0.25 * Math.sin(t * 9)).toFixed(2) + ')'; g.beginPath(); g.ellipse(e2[0], e2[1], e2[2], e2[3], 0, 0, 7); g.fill(); }
  g.restore();
}
// 🙋 bo-8: a friend calling for the ball gets a waving hand over the head while it lasts
function drawRuns(g, t){ const M = G.M, b = M.ball, h = b.thru;   /* 🏃 bo-pass: a pass ahead → a dashed line from the runner to where he meets it (🌱 🐣 guided levels); a friend making a run → 🏃 over his head */
  if(M.guided && h && b.owner < 0 && M.t - h.t < 3){ const q = M.players[h.i], a = q && V.P(q.x, q.y, 0.05), z = V.P(h.x, h.y, 0.05); if(a && z && MK()) groundLine(g, [[q.x, q.y], [h.x, h.y]], 'dash', {col: '#FFE15A', w: 0.34, t, k: Math.max(0, 1 - (M.t - h.t) / 3), end: 'ring'}); else if(a && z){ g.save(); g.globalAlpha = 0.85 * Math.max(0, 1 - (M.t - h.t) / 3); g.strokeStyle = '#FFE15A'; g.lineWidth = Math.max(2, V.sc(h.x, h.y, 0) * 0.05); g.setLineDash([8, 7]); g.lineDashOffset = -t * 40; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(z[0], z[1]); g.stroke(); g.setLineDash([]); g.restore(); } }
  if(M.guided) M.players.forEach(p => { if(!(p.runT > 0) || p.callT > 0) return; const c = V.P(p.x, p.y, 2.35 + p.z); if(c) emo(g, '🏃', c[0], c[1], Math.max(13, V.sc(p.x, p.y, 2) * 0.5), Math.min(1, p.runT * 2)); }); }
function drawCalls(g, t){ drawRuns(g, t); G.M.players.forEach(p => { if(!(p.callT > 0)) return; const c = V.P(p.x, p.y, 2.35 + p.z); if(c) emo(g, '🙋', c[0], c[1] - Math.abs(Math.sin(t * 6)) * 5, Math.max(14, V.sc(p.x, p.y, 2) * 0.55), Math.min(1, p.callT * 2)); }); }
function drawGuides(g, t){
  // 🌱 Basic: an arrow from you to the goal + a glowing ring under the best pass · 🐣 Junior: the ring for the first passes
  const M = G.M; if(!G.help) return;
  M.ctrls.forEach(c => { const p = M.players[c.pi]; if(!p) return; const h = BO.hint(M, c.ci); if(!h) return;
    if(G.help === 1 && h.pass >= 0 && M.ball.owner === c.pi) passArc(g, p, M.players[h.pass], t);   // 🐣 bo-7 / 7b (Aowu 12:20 + 12:41): a faint, flowing pass arc — fades in + out
    if(h.pass >= 0 && (G.help >= 2 || c.passes < 3)){ const q = M.players[h.pass], e = gEll(V, q.x, q.y, 0.9 + (MK() ? 0 : Math.sin(t * 6) * 0.12)); if(e){ if(MK()) MarkKit.ring(g, e, 'arrows', {col: '#FFD23F', t}); else { g.strokeStyle = '#FFD23F'; g.lineWidth = Math.max(2, V.sc(q.x, q.y, 0) * 0.12); g.globalAlpha = 0.85; g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
      const top = V.P(q.x, q.y, 2.4); if(top) emo(g, '⚽', top[0], top[1] - Math.abs(Math.sin(t * 5)) * 8, Math.max(14, V.sc(q.x, q.y, 2) * 0.6), 1); } }
    if(G.help >= 2){ const gx = h.goal.x, dx = gx - p.x, dy = -p.y, dm = Math.hypot(dx, dy) || 1, L = Math.min(dm - 2, 6 + Math.sin(t * 4)), ax = p.x + dx / dm * 1.2, ay = p.y + dy / dm * 1.2, bx = p.x + dx / dm * L, by = p.y + dy / dm * L;
      if(dm > 3.5 && MK()){ const Q = Math.min(dm - 2, 11); groundLine(g, [0, 1, 2, 3, 4, 5, 6].map(i => [p.x + dx / dm * (1.4 + (Q - 1.4) * i / 6), p.y + dy / dm * (1.4 + (Q - 1.4) * i / 6)]), markOf()[1], {col: h.shoot ? '#FF5A1F' : '#FFD23F', w: 0.95, min: 18, t, end: 'arrow'}); }
      else if(L > 1.5 && !MK()){ g.strokeStyle = h.shoot ? 'rgba(255,90,31,0.9)' : 'rgba(255,255,255,0.75)'; g.lineWidth = Math.max(2, V.sc(p.x, p.y, 0) * 0.16); g.beginPath(); segW(g, V, [ax, ay], [bx, by]); const nx = -dy / dm, ny = dx / dm; segW(g, V, [bx, by], [bx - dx / dm * 1 + nx * 0.7, by - dy / dm * 1 + ny * 0.7]); segW(g, V, [bx, by], [bx - dx / dm * 1 - nx * 0.7, by - dy / dm * 1 - ny * 0.7]); g.stroke(); } }
  });
}
// 🎤 the Tricks Battle stage: graffiti wall + street floor, 🎧 DJ, the two dancers, the beat ring, 3 judges with score cards
const JUDGE_SPR = {};
function judgeSprite(name){ if(JUDGE_SPR[name]) return JUDGE_SPR[name]; const c = document.createElement('canvas'); c.width = SPR_W; c.height = SPR_H; const g = c.getContext('2d'); try{ drawAvatar(g, {name, av: name.indexOf('Robo') === 0 ? defaultAvatar(name) : myAvatar(name), dir: 1, walkT: 0}, SPR_FX, SPR_FY, 1, {t: 0, still: true}); }catch(e){} return (JUDGE_SPR[name] = c); }
function judgesOf(){ if(G.judges) return G.judges; const fam = others().filter(n => n !== 'Guest' && !G.humans.some(h => h.name === n)); return (G.judges = fam.concat(['Robo Judge', 'Robo DJ', 'Robo Ref']).slice(0, 3)); }
function battlePads(){ G.btn.forEach(B => { B.mode = ''; }); }
function ballAt(trick, u, fx, fy, s){   // where the ball is during a trick (u = 0…1) — screen offsets from the dancer's feet, s = body size
  if(trick === 'rainbow') return [fx + (-0.5 + u) * s * 0.9, fy - Math.sin(u * Math.PI) * s * 2.3];
  if(trick === 'atw') return [fx + Math.cos(u * Math.PI * 2) * s * 0.45, fy - s * 0.25 - Math.sin(u * Math.PI * 2) * s * 0.18];
  if(trick === 'knee') return [fx + s * 0.15, fy - Math.sin(u * Math.PI) * s * 0.95];
  if(trick === 'neck') return [fx, fy - s * (u < 0.3 ? u / 0.3 * 1.7 : 1.7)];
  if(trick === 'stepover' || trick === 'spinover' || trick === 'sitover') return [fx + Math.sin(u * Math.PI * 2) * s * 0.3, fy];
  // 🎮 bo-5c-3 combos: the ball follows the ball half of the combo, lifted / lowered with the body
  const hop = Math.sin(u * Math.PI) * s * 0.6, up = (a, h) => [a[0], a[1] - h];
  if(trick === 'spinbow') return ballAt('rainbow', u, fx, fy, s);
  if(trick === 'skybow') return [fx + (-0.5 + u) * s * 0.9, fy - Math.sin(u * Math.PI) * s * 2.9];
  if(trick === 'spinatw') return ballAt('atw', (u * 2) % 1, fx, fy, s);   /* twice round */
  if(trick === 'hopatw') return up(ballAt('atw', u, fx, fy, s), hop);
  if(trick === 'lowatw') return [fx + Math.cos(u * Math.PI * 2) * s * 0.45, fy - s * 0.08 - Math.sin(u * Math.PI * 2) * s * 0.08];
  if(trick === 'spinknee' || trick === 'kneeslide') return ballAt('knee', u, fx, fy, s);
  if(trick === 'scissor') return up(ballAt('stepover', u, fx, fy, s), hop * 0.6);
  if(trick === 'kneehead') return [fx + s * 0.1 * (1 - u), fy - (u < 0.4 ? Math.sin(u / 0.4 * Math.PI / 2) * s * 0.95 : s * (0.95 + (u - 0.4) / 0.6 * 1.0))];
  if(trick === 'crown') return [fx, fy - s * (u < 0.35 ? u / 0.35 * 1.95 : 1.95)];
  if(trick === 'neckcatch') return u < 0.55 ? [fx + (-0.5 + u / 0.55 * 0.5) * s * 0.9, fy - Math.sin(u / 0.55 * Math.PI * 0.75) * s * 2.3] : [fx, fy - s * 1.7];
  if(trick === 'backroll') return [fx - s * 0.12 * u, fy - s * 1.6 * (1 - u)];   /* rolls down the back */
  if(trick === 'shoulder') return [fx + (0.3 - u * 0.6) * s * 0.5, fy - s * (u < 0.3 ? u / 0.3 * 1.45 : 1.45)];
  if(trick === 'solestop') return [fx + s * 0.25 * (1 - u * 0.4), fy];
  if(trick === 'hop') return [fx + s * 0.25, fy - hop];
  return [fx + s * 0.25, fy];
}
/* 🎤 bo-5c DANCE-OFF: the two dancers are drawn LIVE with Acting.draw (sharp on any screen, no picture cache) — groove on the beat,
   battle tricks as real moves (contact = the beat you hit), robot wind-up just before its beat, entrance, freeze on the turn's end,
   the waiting dancer reacts (😮 wow · 🤭 laugh · 🫴 bring it), 🏆 mic drop for the winner, 👏 clap for the other. */
const GROOVE = ['bo.groove-a', 'bo.groove-b', 'bo.groove-a', 'bo.toprock'], GROOVE_WAIT = ['bo.groove-wait', 'bo.groove-a'];
function btDur(tr){ const R = actRun('bt-' + tr); return R ? (R.start[R.start.length - 1] + R.D[R.D.length - 1].ms - R.start[2]) / 1000 : 0.45; }   /* contact → end of settle */
const isSpin = tr => tr === 'spin' || /^spin/.test(tr);   /* 🔄 the body turns all the way round during the follow-through */
function spinTurn(R, ms){ const u = Math.max(0, Math.min(1, (ms - R.start[2]) / (R.D[2].ms + R.D[3].ms))), c = Math.cos(Math.PI * 2 * (0.5 - 0.5 * Math.cos(Math.PI * u))); return Math.sign(c || 1) * Math.max(0.16, Math.abs(c)); }
const POSE_ONE = {sx: 1, sy: 1, headSc: 1};   /* scale keys rest at 1, not 0 (a missing sy squashed the robot flat) */
function lerpPose(a, b, u){ const o = {}; new Set(Object.keys(a).concat(Object.keys(b))).forEach(k => { if(typeof a[k] === 'number' || typeof b[k] === 'number'){ const d = POSE_ONE[k] != null ? POSE_ONE[k] : 0, x = typeof a[k] === 'number' ? a[k] : d, y = typeof b[k] === 'number' ? b[k] : d; o[k] = x + (y - x) * u; } }); return o; }   /* numbers only (a pose also carries labels) */
function danceFrame(sd, act, beatPh, B, M, t){
  if(!window.Acting || !Acting.pose) return null;
  const at = (name, ms) => { const R = actRun(name); if(!R) return null; const end = R.start[R.start.length - 1] + R.D[R.D.length - 1].ms; if(ms > end) return null; const f = R.at(Math.max(0, ms) / 1000); return f && f.pose ? f : null; }, rx = G.brx && G.brx[sd];   /* past its end / no pose → the groove */
  if(M.done){ const w = M.score[0] > M.score[1] ? 0 : 1, R = actRun(sd === w ? 'bt-win' : 'bt-clap'); if(R){ const tot = R.start[4] + R.D[4].ms, f = at(sd === w ? 'bt-win' : 'bt-clap', (t * 1000) % (tot + 400)); if(f) return f; } }
  const L = B.last && B.last.side === sd ? B.last : null;
  if(L && M.t - L.t < btDur(L.trick)){ const R = actRun('bt-' + L.trick); if(R){ const ms = R.start[2] + (M.t - L.t) * 1000, f = at('bt-' + L.trick, ms); if(f) return isSpin(L.trick) ? Object.assign({turn: spinTurn(R, ms)}, f) : f; } }   /* the trick: contact = the beat you hit */
  if(act && B.phase === 'turn' && B.cur){ const human = M.ctrls.some(c => c.side === sd), pk = !human && B.cur.nextPick && BO.BTRICK[B.cur.nextPick], tr = pk ? pk[0] : 'stepover', R = actRun('bt-' + tr);
    if(R){ const win = R.D[1].ms / 1000, left = human ? B.beat - (B.phaseT % B.beat) : B.cur.nextAt != null ? B.cur.nextAt - B.phaseT : -1;   /* 🤖 the wind-up of the trick it picked · 🧒 a load into every beat of your turn (anticipation) */
      if(left > 0 && left < win){ const f = at('bt-' + tr, R.start[1] + (1 - left / win) * R.D[1].ms); if(f) return f; } } }
  if(rx && M.t - rx.t < 0.8){ const f = at('bt-' + rx.a, (M.t - rx.t) * 1000); if(f) return f; }
  if(B.phase === 'intro' && B.turn === sd && B.phaseT < 1.0){ const f = at('bt-enter', B.phaseT * 1000); if(f) return f; }
  if(B.phase === 'cards' && B.turn === sd){ const P = Acting.pose('bo.freeze'); if(P) return {pose: Object.assign({}, P, {dy: (P.dy || 0) + Math.sin(t * 3) * 0.6}), face: 'proud'}; }
  const list = act ? GROOVE : GROOVE_WAIT, k = Math.floor((B.phase === 'turn' ? B.phaseT : t) / B.beat), u = 0.5 - 0.5 * Math.cos(beatPh * Math.PI);
  const A = Acting.pose(list[k % list.length]), Bq = Acting.pose(list[(k + 1) % list.length]); if(!A || !Bq) return null;
  const P = lerpPose(A, Bq, u); P.dy = (P.dy || 0) + (act ? 3 : 1.5) * Math.pow(1 - beatPh, 3);   /* a dip on every beat */
  return {pose: P, face: act ? (beatPh < 0.5 ? 'joy' : 'cheeky') : 'happy'};
}
function drawBattle(g, t, Lk){
  const M = G.M, B = M.battle, W = G.W, H = G.H, top = G.box ? G.box.t : 60, bot = H - (G.box ? G.box.b * 0.35 : 40);
  const beatPh = B.phase === 'turn' ? (B.phaseT / B.beat) % 1 : (t / B.beat) % 1, pulse = Math.pow(1 - beatPh, 3);
  const wall = g.createLinearGradient(0, top, 0, H * 0.62); wall.addColorStop(0, shadeHex(Lk.stand, -0.25)); wall.addColorStop(1, shadeHex(Lk.stand, 0.1)); g.fillStyle = wall; g.fillRect(0, 0, W, H * 0.62);
  g.fillStyle = shadeHex(Lk.cage[0], -0.1); g.fillRect(0, H * 0.62, W, H * 0.38);
  for(let i = 0; i < 9; i++){ g.globalAlpha = 0.18; g.fillStyle = ['#FF2EC4', '#3DDC97', '#FFD23F', '#5CC8FF'][i % 4]; g.beginPath(); g.ellipse(W * (0.05 + i * 0.12), H * (0.3 + (i % 3) * 0.08), 40 + (i % 3) * 18, 18 + (i % 2) * 10, i * 0.5, 0, 7); g.fill(); } g.globalAlpha = 1;   // graffiti blobs
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(W / 2, H * 0.75, W * 0.36, H * 0.09, 0, 0, 7); g.stroke();   // the battle circle
  const dj = Math.min(W, H) * 0.09; g.fillStyle = 'rgba(8,16,40,0.85)'; g.fillRect(W / 2 - dj * 1.8, top + 8, dj * 3.6, dj * 1.15); emo(g, '🎧', W / 2 - dj * 0.6, top + 8 + dj * 0.6, dj * 0.8, 1); emo(g, '🎛️', W / 2 + dj * 0.6, top + 8 + dj * 0.6, dj * 0.7, 1);
  [-1, 1].forEach(sd => emo(g, '🔊', W / 2 + sd * dj * 2.6, top + 8 + dj * 0.6, dj * (0.9 + pulse * 0.25), 1));
  g.font = '800 ' + Math.max(11, dj * 0.32) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#FFD23F'; g.fillText('🎵 ' + BO.BPM[M.level] + ' BPM · round ' + B.round + ' of 3', W / 2, top + 8 + dj * 1.45);
  const dancers = [0, 1].map(sd => M.players.find(p => p.side === sd && p.ctrl >= 0) || M.players.filter(p => p.side === sd && !p.gk).slice(-1)[0]);
  const s = Math.min(H * (phoneLand() ? 0.2 : 0.26), W * 0.16), fy = H * 0.76;   /* 📱 sideways phone: heads stay below the DJ booth */
  let lo = 0, hi = W; if(phoneLand()){ const bp = document.querySelector('#pads .btnpad'), dp = document.querySelector('#pads .bodypad'), sr = $('stage').getBoundingClientRect(); if(bp){ const r = bp.getBoundingClientRect(); if(r.width) hi = Math.min(W, r.left - sr.left - 8); } if(dp){ const r = dp.getBoundingClientRect(); if(r.width) lo = Math.max(0, r.right - sr.left + 4); } }   /* 📱 sideways phone: the dancers stand between the two thumbs' buttons (pz sizes) */
  dancers.forEach((p, sd) => { if(!p) return; const act = B.turn === sd && B.phase !== 'cards', fx = hi < W || lo > 0 ? lo + (hi - lo) * (sd ? 0.78 : 0.24) : W * (sd ? 0.68 : 0.32), k = s * 1.75 / 74 / 1.05;
    if(act){ const sp = g.createRadialGradient(fx, fy, 2, fx, fy, s * 1.4); sp.addColorStop(0, 'rgba(255,240,180,0.45)'); sp.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = sp; g.beginPath(); g.ellipse(fx, fy, s * 1.4, s * 0.45, 0, 0, 7); g.fill(); }
    if(act && B.phase === 'turn'){ const r0 = s * 0.42; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(fx, fy, r0, r0 * 0.32, 0, 0, 7); g.stroke();   // 🎯 the target ring
      const rr = r0 * (1 + 1.6 * (1 - beatPh)); g.strokeStyle = beatPh > 0.85 || beatPh < 0.08 ? '#3DDC97' : '#FFD23F'; g.lineWidth = 3 + pulse * 5; g.globalAlpha = 0.35 + 0.65 * (1 - Math.abs(0.5 - beatPh) * 0.6); g.beginPath(); g.ellipse(fx, fy, rr, rr * 0.32, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    const bounce = act ? Math.abs(Math.sin(beatPh * Math.PI)) * s * 0.06 : 0, key = p.kickT > 0.05 ? 'kick' : act ? (beatPh < 0.5 ? 'stand' : 'run1') : 'stand';
    g.save(); g.globalAlpha = act || B.phase === 'cards' || M.done ? 1 : 0.85; g.translate(fx, fy - bounce);   /* the waiting dancer stays visible — it reacts */ if(p.flip > 0){ g.translate(0, -s * 0.5); g.rotate(Math.PI * 2 * (1 - p.flip / 0.45)); g.translate(0, s * 0.5); }
    const DF = danceFrame(sd, act, beatPh, B, M, t); let drawn = false;
    if(DF){ g.save(); try{ g.scale((sd ? -1 : 1) * (DF.turn || 1), 1); Acting.draw(g, {name: p.name, av: G.avs[p.i]}, 0, 0, k * 1.6, DF, {t, dir: 1}); drawn = true; }catch(e){ drawn = false; G.dfErr = String(e && e.stack || e).slice(0, 300); } g.restore(); }
    if(!drawn){ const kq = k * 1.6 / G.sq; g.scale(sd ? -kq : kq, kq); g.drawImage(sprite(p.i, key), -SPR_FX * G.sq, -SPR_FY * G.sq); }
    g.restore();
    const L = B.last && B.last.side === sd ? B.last : null, u = L ? Math.min(1, (M.t - L.t) / Math.max(0.3, btDur(L.trick) - 0.12)) : 1, bp = ballAt(L && u < 1 ? L.trick : '', u, fx, fy - s * 0.1, s);
    drawSoccerBall(g, bp[0] + (sd ? -1 : 1) * (L && u < 1 ? 0 : s * 0.05), bp[1] - (act && !(L && u < 1) ? Math.abs(Math.sin(beatPh * Math.PI)) * s * 0.12 : 0), Math.max(5, s * 0.1), t * 4);
    g.font = '800 ' + Math.max(12, s * 0.13) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.fillStyle = sd ? '#FF8FA3' : '#8FD3FF'; g.fillText(G.tn[sd] + (B.wins[sd] ? ' ' + '🏆'.repeat(B.wins[sd]) : ''), fx, fy + s * 0.32);
    if(act && B.cur && B.cur.combo > 1){ g.fillStyle = '#FFD23F'; g.font = '900 ' + Math.max(14, s * 0.16) + 'px SPThai,Fredoka, sans-serif'; g.fillText('×' + Math.min(5, 1 + Math.floor(B.cur.combo / 2)) + ' combo · ' + B.cur.pts, fx, fy - s * 1.25); } });
  // 3 judges at their table, cards up after each turn
  const J = judgesOf(), js = Math.min(H * 0.13, W * 0.07), jy = Math.min(bot, H * 0.98) - js * 0.2;
  g.fillStyle = 'rgba(8,16,40,0.8)'; g.fillRect(W / 2 - js * 2.4, jy - js * 0.35, js * 4.8, js * 0.45);
  J.forEach((n, i) => { const x = W / 2 + (i - 1) * js * 1.5, k = js * 1.5 / 160; g.save(); g.translate(x, jy - js * 0.2 + pulse * js * 0.05); g.rotate(Math.sin((t / B.beat + i * 0.33) * Math.PI) * 0.035); g.scale(k, k);   /* 🧑‍⚖️ the judges nod on the beat */ g.drawImage(judgeSprite(n), -SPR_FX, -SPR_FY); g.restore();
    if(B.phase === 'cards' && B.cards){ const up = Math.min(1, B.phaseT / 0.4) * (1 + 0 * i), cy = jy - js * (1.4 + up * 0.25); g.fillStyle = '#fff'; g.fillRect(x - js * 0.32, cy - js * 0.42, js * 0.64, js * 0.5); g.fillStyle = '#13254A'; g.font = '900 ' + Math.max(12, js * 0.34) + 'px SPThai,Fredoka, sans-serif'; g.fillText(B.cards[i], x, cy - js * 0.06); g.font = '700 ' + Math.max(8, js * 0.16) + 'px SPThai,Fredoka, sans-serif'; g.fillStyle = '#fff'; g.fillText(['🎵 timing', '🌈 variety', '✨ style'][i], x, cy + js * 0.22); } });
  if(B.phase === 'intro'){ const n = Math.max(1, 3 - Math.floor(B.phaseT / 0.8)); g.font = '900 ' + Math.max(40, s * 0.6) + 'px SPThai,Fredoka, sans-serif'; g.fillStyle = '#FFD23F'; g.strokeStyle = '#13254A'; g.lineWidth = 6; g.strokeText(n, W * (B.turn ? 0.68 : 0.32), H * 0.4); g.fillText(n, W * (B.turn ? 0.68 : 0.32), H * 0.4); }
}
function drawDrill(g, t){
  const M = G.M, d = M.drill; if(!d) return; const S = G.Sz;
  if(d.id === 'target') d.targets.forEach(tg => { const r = 0.42, pts = []; for(let i = 0; i <= 20; i++){ const a = i / 20 * Math.PI * 2; pts.push([S.Lh, tg.y + Math.cos(a) * r, tg.z + Math.sin(a) * r]); }
    g.strokeStyle = tg.hit ? 'rgba(61,220,151,0.9)' : (Math.sin(t * 6) > 0 ? '#FF3B5C' : '#FFD23F'); g.lineWidth = Math.max(3, V.sc(S.Lh, tg.y, tg.z) * 0.12); g.beginPath(); polyline(g, V, pts); g.stroke();
    const f = V.P(S.Lh, tg.y, tg.z); if(f) emo(g, tg.hit ? '✅' : '🎯', f[0], f[1], Math.max(12, V.sc(S.Lh, tg.y, tg.z) * 0.5), 1); });
  if(d.id === 'bar'){ g.strokeStyle = 'rgba(255,210,63,' + (0.5 + 0.4 * Math.sin(t * 5)).toFixed(2) + ')'; g.lineWidth = Math.max(4, V.sc(S.Lh, 0, S.goalH) * 0.22); g.beginPath(); segW(g, V, [S.Lh, -S.goalW, S.goalH], [S.Lh, S.goalW, S.goalH]); g.stroke(); }
  if(d.id === 'cones'){ d.cones.forEach(cn => { const f = V.P(cn.x, cn.y, 0); if(f) emo(g, cn.hit ? '❌' : '🔶', f[0], f[1] - V.sc(cn.x, cn.y, 0) * 0.25, Math.max(12, V.sc(cn.x, cn.y, 0) * 0.7), 1); });
    g.strokeStyle = '#fff'; g.setLineDash([8, 6]); g.lineWidth = 3; g.beginPath(); segW(g, V, [d.finish, -3], [d.finish, 3]); g.stroke(); g.setLineDash([]); const ff = V.P(d.finish, 3.2, 1.6); if(ff) emo(g, '🏁', ff[0], ff[1], Math.max(16, V.sc(d.finish, 3, 1) * 0.9), 1); }
  if(d.id === 'juggle'){ const me = M.players[M.ctrls[0].pi], f = me && V.P(me.x, me.y, 3.2); if(f){ g.font = '900 ' + Math.max(28, V.sc(me.x, me.y, 3) * 1.1) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#FFD23F'; g.strokeStyle = '#13254A'; g.lineWidth = 5; g.strokeText(d.score, f[0], f[1]); g.fillText(d.score, f[0], f[1]); } }
}
function drawSetPiece(g, t){
  const M = G.M, rs = M.rs;
  if(M.phase === 'restart' && rs){ const c = M.ctrls.find(x => x.pi === rs.taker && x.seat <= 1); if(c){
    const b = M.ball, at = Math.max(c.jAt, c.kAt), pw = at >= 0 ? Math.min(1, (M.t - at) / 0.75) : 0.35, L = (rs.kind === 'throw' ? 6 : 8) + pw * 12, am = Math.hypot(c.ax, c.ay) || 1, ax = c.ax / am, ay = c.ay / am, nx = -ay, ny = ax;
    const pts = []; for(let i = 0; i <= 14; i++){ const u = i / 14, bend = c.curve * Math.sin(u * Math.PI * 0.9) * u * 2.4; pts.push([b.x + ax * L * u + nx * bend, b.y + ay * L * u + ny * bend, 0.05]); }
    if(MK()) groundLine(g, pts, markOf()[1], {col: c.kAt >= 0 ? '#FF5A1F' : '#FFD23F', w: 0.6, min: 12, t, end: 'arrow'}); else { g.lineCap = 'round'; g.strokeStyle = 'rgba(19,37,74,0.45)'; g.lineWidth = Math.max(4, V.sc(b.x, b.y, 0) * 0.3); g.beginPath(); polyline(g, V, pts); g.stroke();
    g.strokeStyle = c.kAt >= 0 ? '#FF5A1F' : '#FFD23F'; g.lineWidth = Math.max(2, V.sc(b.x, b.y, 0) * 0.16); g.setLineDash([10, 7]); g.lineDashOffset = -t * 40; g.beginPath(); polyline(g, V, pts); g.stroke(); g.setLineDash([]); }
    const e = pts[pts.length - 1], f = V.P(e[0], e[1], 0); if(f) emo(g, '🎯', f[0], f[1], Math.max(14, V.sc(e[0], e[1], 0) * 0.9), 1);
    if(rs.kind === 'throw' && M.level >= 2) M.players.forEach(q => { if(q.side !== c.side || q.gk || q.i === rs.taker) return; const r = gEll(V, q.x, q.y, 1 + Math.sin(t * 6) * 0.15); if(r && MK()) MarkKit.ring(g, r, 'arrows', {col: '#3DDC97', t}); else if(r){ g.strokeStyle = '#3DDC97'; g.lineWidth = 3; g.beginPath(); g.ellipse(r[0], r[1], r[2], r[3], 0, 0, 7); g.stroke(); } const top = V.P(q.x, q.y, 2.5); if(top) emo(g, '👆', top[0], top[1] - Math.abs(Math.sin(t * 5)) * 6, Math.max(14, V.sc(q.x, q.y, 2) * 0.55), 1); });
  } }
  const P = M.pens; if(M.phase === 'pens' && P && P.step === 'set' && M.ctrls.some(x => x.side === P.turn && x.seat <= 1)){ const d = BO.dirOf(P.turn, G.M), y = P.mk * G.Sz.goalW * 0.88, f = V.P(d * G.Sz.Lh, y, 1.0); if(f) emo(g, '🎯', f[0], f[1], Math.max(18, V.sc(d * G.Sz.Lh, y, 1) * 0.8), 1); }
}
function drawTrail(g){
  if(fx()){ fx().under(g, G.M.t); if(G.M.sl) slowDim(g); return; }   /* 🎇 vfx-22: fire, chalk and dust under the players */ if(G.M.sl) slowDim(g);
  const b = G.M.ball; if(!(b.shot && b.shot.blast)){ G.trail = []; return; }
  if(vfx()){ const now = performance.now(); if(now - (G.vtr || 0) > 22){ G.vtr = now; const d = vDir(b); vPlay('trail', [b.x, b.y, b.z + 0.24], 1.5, {ramp: 'fire', dir: [d[0] * 6, -d[1] * 6]}); if((G.vtn = (G.vtn || 0) + 1) % 2) FXB.play('puff', V.P(b.x, b.y, b.z + 0.24), {u: Math.max(12, V.sc(b.x, b.y, b.z) * 0.5), ramp: 'fire', k: 0.3}); } return; }   /* 🎇 vfx-4c: real fire behind a blast */
  (G.trail = G.trail || []).push([b.x, b.y, b.z + 0.24]); if(G.trail.length > 16) G.trail.shift();
  for(let i = 1; i < G.trail.length; i++){ const a = V.P(...G.trail[i - 1]), c = V.P(...G.trail[i]); if(!a || !c) continue; const k = i / G.trail.length; g.strokeStyle = 'rgba(255,' + Math.round(90 + 150 * k) + ',31,' + (0.25 + 0.65 * k).toFixed(2) + ')'; g.lineWidth = Math.max(3, V.sc(b.x, b.y, b.z) * 0.5 * k); g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); }
  const c = V.P(b.x, b.y, b.z + 0.24); if(c) emo(g, '🔥', c[0] - b.vx * 0.4, c[1], Math.max(14, V.sc(b.x, b.y, b.z) * 0.7), 0.9);
}
function drawFrame(t){
  fxFrame();
  const cv = $('pitch'), g = cv.getContext('2d'); if(!V) return;
  g.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
  const M = G.M, Lk = LOOKS[G.theme], Sz = G.Sz;
  if(M.battle){ drawBattle(g, t, Lk); return; }
  drawWorld(g, V, Lk, Sz, t, G.night);
  drawTwist(g, t); drawGuides(g, t); drawLanding(g, t); drawCalls(g, t); drawSetPiece(g, t); drawTrail(g); drawDrill(g, t);
  // depth sort: goals, flags, players, ball (far first)
  const items = [];
  for(const s of [-1, 1]){ const c = V.toC(s * (Sz.Lh + 0.6), 0, 0); items.push({z: c[2], f: () => drawGoal(g, V, Sz, s, Lk)}); }
  if(!Sz.court) for(const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){ const c = V.toC(sx * Sz.Lh, sy * Sz.Wh, 0); items.push({z: c[2], f: () => drawFlag(g, V, sx * Sz.Lh, sy * Sz.Wh, t)}); }
  M.players.forEach(p => { const c = V.toC(p.x, p.y, 0); items.push({z: c[2], f: () => drawPlayer(g, p, t)}); });
  const b = M.ball, bc = V.toC(b.x, b.y, 0); items.push({z: bc[2] - 0.05, f: () => drawBall(g, t)});
  items.sort((a, c) => c.z - a.z).forEach(it => { if(it.z > NEAR) it.f(); });
  if(Sz.cage) drawFence(g, V, Sz, Lk, G.night, 'near');
  if(fx()) fx().over(g, G.M.t);
  drawWind(g);
  if(Lk.bubbles){ g.fillStyle = 'rgba(255,255,255,0.35)'; for(let i = 0; i < 16; i++){ const x = (i * 131.7) % V.W, y = V.H - ((t * 40 + i * 77) % (V.H + 40)); g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, 7); g.fill(); } }
  if(M.sl) drawSlow(g, t);
  // the old power ring, only while the effects are off (else the hold = the soft rings round the player's own circle, fxFrame)
  if(!M.sl && !fx()) M.ctrls.forEach(c => { const p = M.players[c.pi]; if(!p || M.ball.owner !== p.i) return; const at = Math.max(c.jAt, c.kAt); if(at < 0) return; const pw = Math.min(1, (M.t - at) / 0.75), f = V.P(p.x, p.y, 0); if(!f) return; const r = Math.max(12, V.sc(p.x, p.y, 0) * 0.9);
    g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(f[0], f[1] - r * 2.6, r * 0.6, 0, 7); g.stroke(); g.strokeStyle = c.kAt >= 0 ? '#FF5A1F' : '#2DBE6C'; g.beginPath(); g.arc(f[0], f[1] - r * 2.6, r * 0.6, -Math.PI / 2, -Math.PI / 2 + pw * Math.PI * 2); g.stroke(); });
}

/* ---------- 📡 radar mini-map (11v11, and 7v7 when zoomed in): the whole pitch, both teams, the ball, you, the part the camera shows ---------- */
function radarOn(){ return G && (G.size === 11 || (G.size === 7 && G.zoom)); }
function drawRadar(){
  const cv = $('radar'); if(!radarOn()){ cv.classList.add('hidden'); return; } cv.classList.remove('hidden');
  const Sz = G.Sz, M = G.M, w = Math.round(lim(G.W * 0.19, 92, 168)), h = Math.round(w * Sz.Wh / Sz.Lh), dpr = G.dpr || 1;
  if(cv.width !== Math.round(w * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  { const key = G.W + 'x' + G.H + ':' + w; if(G.radarK !== key){ G.radarK = key; const bp = document.querySelector('#pads .btnpad.pz-ring'), sr = $('stage').getBoundingClientRect(); let lft = false;   /* 🌸 bo-9a: the radar never sits on the ring */
    if(bp){ const r = bp.getBoundingClientRect(); lft = r.width > 0 && sr.top + 8 + h > r.top - 4 && sr.right - 8 - w < r.right; } cv.classList.toggle('rleft', lft); } }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const flip = G.view.mode === 'behind' && G.view.side === 1 ? -1 : 1, X = x => (x * flip / Sz.Lh + 1) / 2 * (w - 6) + 3, Y = y => (-y * flip / Sz.Wh + 1) / 2 * (h - 6) + 3;
  g.fillStyle = 'rgba(30,110,60,0.85)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(w / 2, 3); g.lineTo(w / 2, h - 3); g.stroke();
  [-1, 1].forEach(s => { const x0 = X(s * Sz.Lh), x1 = X(s * (Sz.Lh - Sz.boxL)); g.strokeRect(Math.min(x0, x1), Math.min(Y(Sz.boxW), Y(-Sz.boxW)), Math.abs(x1 - x0), Math.abs(Y(-Sz.boxW) - Y(Sz.boxW))); });
  M.players.forEach(p => { g.fillStyle = p.gk ? (p.side ? '#4CB963' : '#FFD23F') : TEAM_COL[p.side]; g.beginPath(); g.arc(X(p.x), Y(p.y), p.ctrl >= 0 ? 3.6 : 2.6, 0, 7); g.fill(); if(p.ctrl >= 0){ g.strokeStyle = SEAT_COL[M.ctrls[p.ctrl].seat % 2]; g.lineWidth = 1.6; g.beginPath(); g.arc(X(p.x), Y(p.y), 5.2, 0, 7); g.stroke(); } });
  g.fillStyle = '#FFFFFF'; g.strokeStyle = '#13254A'; g.lineWidth = 1; g.beginPath(); g.arc(X(M.ball.x), Y(M.ball.y), 2.6, 0, 7); g.fill(); g.stroke();
  if(V){ const pts = [[0.05, 0.3], [0.95, 0.3], [0.95, 0.98], [0.05, 0.98]].map(([a, b2]) => groundAt(V.W * a, V.H * b2)).filter(Boolean);
    if(pts.length === 4){ g.strokeStyle = 'rgba(255,255,255,0.6)'; g.setLineDash([3, 2]); g.beginPath(); pts.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(lim(q.x, -Sz.Lh, Sz.Lh)), Y(lim(q.y, -Sz.Wh, Sz.Wh)))); g.closePath(); g.stroke(); g.setLineDash([]); } }
}
// a screen point → the ground point under it (the camera box on the radar)
function groundAt(px, py){ const e = V.eye, l = V.look; let fx = l[0] - e[0], fy = l[1] - e[1], fz = l[2] - e[2]; const fm = Math.hypot(fx, fy, fz); fx /= fm; fy /= fm; fz /= fm; let rx = fy, ry = -fx; const rm = Math.hypot(rx, ry) || 1; rx /= rm; ry /= rm; const ux = ry * fz, uy = -rx * fz, uz = rx * fy - ry * fx;
  const a = (px - V.cx) / V.F, b = -(py - V.cy) / V.F, dx = fx + rx * a + ux * b, dy = fy + ry * a + uy * b, dz = fz + uz * b; if(dz >= -1e-3) return null; const t = -e[2] / dz; return {x: e[0] + dx * t, y: e[1] + dy * t}; }

/* ---------- loop ---------- */
function frame(now){
  if(!G) return;
  const dt = Math.min(0.05, Math.max(0, (now - G.last) / 1000)); G.last = now;
  const halted = G.paused || G.over || G.turnPause || G.hold;
  if(!halted){
    readInputs();
    G.acc += now < (G.stopT || 0) ? 0 : dt; let n = 0;   /* 💥 bo-ctl1: the match holds its breath for a blink when a big kick lands */
    while(G.acc >= BO.DT && n < 10){ BO.step(G.M, BO.DT); G.acc -= BO.DT; n++; }
    if(n >= 10) G.acc = 0;
    const evs = BO.takeEvents(G.M); handleEvents(evs);
    if(G.M.done && !G.endAt) G.endAt = now;
  }
  if(G.endAt && !G.over && now - G.endAt > (FX ? 1400 : 50)) finishMatch();
  if(!G) return;
  const spd0 = SPD.on ? performance.now() : 0, gap0 = now - (SPD.last || now); SPD.last = now;
  updateCam(dt); drawFrame(now / 1000); drawRadar(); hud(now); rsWatch(now, halted);   /* 🐢 bo-lag3 */
  if(SPD.on) spdTick(now, gap0, performance.now() - spd0);   /* 🐢 bo-lag4 speed check */
  G.raf = requestAnimationFrame(frame);
}
function togglePause(){ if(!G || G.over) return; G.paused = !G.paused; UI.pauseIcon($('pause-btn'), G.paused, {go: '▶ Go!'});   /* ⏸ sbp-p: tag in the bar */ if(!G.paused) G.last = performance.now(); }
function cycleView(){ if(!G) return; const o = ['behind', 'side', 'top'], cur = G.view.mode; SET.view = o[(o.indexOf(cur) + 1) % 3]; savePrefs(); G.view = viewMode(); G.cam = null;
  $('pads').querySelectorAll('.shouts').forEach(sh => { const l = shoutLabels(); sh.querySelectorAll('.shout').forEach((bt, i) => { bt.firstChild.textContent = l[i].split(' ')[0]; }); });
  UISound.play('pop'); banner({behind: '📷 Behind your team', side: '📷 From the side', top: '📷 From above'}[G.view.mode] + ' · ' + (isTouch() ? 'tap 📷 again to change' : 'V = change'), 'good'); }
function toggleZoom(){ if(!G) return; G.zoom = !G.zoom; ls(store('zoom' + G.size), G.zoom ? '1' : '0'); const b = $('zoom-btn'); if(b) b.classList.toggle('gb-on', G.zoom); banner(G.zoom ? '🔍 Zoomed in — closer to the ball' : '🔭 Wide view — see the whole team', 'good'); }
/* 📏 s-bo play#8 */
function leavePlay(){
  if(!G) return; const was = G.paused; G.paused = true;
  UI.confirm({icon: '◀', title: 'Leave this match?', body: 'This match won\'t be saved.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(!G) return; G.paused = was; G.last = performance.now(); if(ok) backToMenu(); });
}
/* 📏 s-bo play#9 */
function checkTurn(){
  if(!G) return; const up = phoneUpright(); $('turn-card').classList.toggle('hidden', !up); $('pads').classList.toggle('hidden', up);
  if(up && !G.turnPause){ G.turnPause = true; } else if(!up && G.turnPause){ G.turnPause = false; G.last = performance.now(); }
}
let hudLast = '';
function hud(now){
  const M = G.M, left = M.drill ? (M.drill.id === 'cones' ? M.drill.t : M.drill.limit - M.drill.t) : M.golden ? null : (M.half === 1 || G.Sz.oneHalf ? M.halfLen - M.clock : M.halfLen * 2 - M.clock);
  const key = M.score.join(':') + '|' + (left == null ? 'gg' : Math.ceil(left)) + '|' + M.half + '|' + M.phase + (M.battle ? '|' + M.battle.phase + Math.ceil(M.battle.phaseT) + M.battle.round : '');
  if(key !== hudLast){ hudLast = key;
    BAR.players([0, 1].map(i => ({k: i, av: (Array.from(G.tn[i] || '?')[0] || '?').toUpperCase(), name: G.tn[i], score: M.score[i], col: TEAM_COL[i]})));
    if(M.battle) ; else if(M.phase === 'pens' && M.pens) BAR.time('🥅 ' + M.pens.g[0] + '–' + M.pens.g[1]); else BAR.time(left == null ? '⚡ GG' : fmt(left), left != null && left < 15);
    if(M.battle){ const B = M.battle; BAR.round(B.round, 3); BAR.time(B.phase === 'turn' ? fmt(Math.max(0, B.turnLen - B.phaseT)) : B.phase === 'cards' ? '🃏' : '🎵', B.phase === 'turn' && B.turnLen - B.phaseT < 5); }
    else if(M.drill){ const D = BO.DRILLS[M.drill.id]; BAR.round(Math.max(1, M.drill.n), D.balls || 1); BAR.players([{k: 0, av: '🎯', name: G.tn[0], score: M.drill.id === 'cones' ? M.drill.cones.filter(c => c.hit).length : M.drill.score, col: TEAM_COL[0]}]); }
    else BAR.round(Math.min(2, M.half), G.Sz.oneHalf ? 1 : 2);
  }
  if(M.L.stamina){ const c = M.ctrls[0], p = c && M.players[c.pi]; if(p) BAR.meter('sta', '💨', p.stamina, 'Stamina — sprinting uses it up', p.stamina < 0.25); }
  { const c = M.ctrls[0]; if(c && innerWidth >= 520 && !phoneLand() && G.starShown !== c.star){   /* 🔥 star meter (narrow upright phones: the turn card shows, the bar keeps its height) */ G.starShown = c.star; BAR.meter('star', '🔥', c.star, 'Star meter — ⚡ perfect moments, tricks, tackles and goals fill it · full = a 🔥 BLAST shot'); } }
  updateMoments(); updateSetPiece();
  updateHints(now);
}
// 🌱 the goal line + first-move hand (Basic), keyboard hint, 📣 shout arrows when a shot is coming at a person's goal
// ⚡ bo-2c: the prompt bubble over your player + the matching button pulses (keys show the key)
const MO_TXT = {beat: ['Trick past them!', 'trick'], air: ['Hit it in the air!', 'shoot'], oneone: ['Finish it!', 'shoot']};
function updateMoments(){
  const M = G.M, el = $('moment'), c = M.ctrls.find(x => x.mo && x.seat <= 1);
  G.btn.forEach((B, ci) => { const cc = M.ctrls[ci], want = cc && cc.mo ? MO_TXT[cc.mo.kind][1] : ''; ['pass', 'shoot', 'trick', 'jump'].forEach(a => B[a] && B[a].classList.toggle('mo', a === want)); if(B.shoot) B.shoot.classList.toggle('blast', !!(cc && cc.star >= 1)); });
  if(!c || G.over || !V || M.sl){ el.classList.add('hidden'); return; }
  const p = M.players[c.pi], f = (p && V.P(p.x, p.y, 2.9)) || [G.W / 2, G.H - G.box.b];   // off camera → just above the pads
  const K = keySetsOf(c)[0], T = MO_TXT[c.mo.kind], key = isTouch() && !$('pads').classList.contains('kbd') ? {trick: '🌀', shoot: '💥'}[T[1]] : keyName(K[T[1]]);
  el.querySelector('.mo-k').textContent = key; el.querySelector('.mo-t').textContent = '⚡ ' + T[0];
  el.querySelector('.mo-bar u').style.width = Math.max(0, 100 * (1 - (M.t - c.mo.t) / c.mo.win)) + '%';
  el.style.left = lim(f[0], 90, G.W - 90) + 'px'; el.style.top = lim(f[1], 96, G.H - G.box.b * 0.6) + 'px'; el.classList.remove('hidden');   // always on screen (above the pads)
}
// 🎯 set pieces: what your keys do while you take one (+ the moving penalty target)
function updateSetPiece(){
  const M = G.M, el = $('sp-hint'), rs = M.rs, c = rs && M.ctrls.find(x => x.pi === rs.taker && x.seat <= 1);
  let txt = '';
  const touch = isTouch() && !$('pads').classList.contains('kbd'), K = c ? keySetsOf(c)[0] : KEYS[0], k = a => touch ? {pass: '⚽', shoot: '💥', trick: '🌀'}[a] : keyName(K[a]);
  const askC = M.phase === 'restart' && rs && rs.ask && M.ctrls.find(x => x.side === rs.side && x.seat <= 1);
  if(askC){ const K2 = keySetsOf(askC)[0]; txt = '🧤 Your goal kick — run to a free space, then <b>' + (touch ? '🙋' : keyName(K2.pass)) + '</b> = "to me!" · the keeper waits ' + Math.max(0, Math.ceil(rs.wait - M.phaseT)) + ' s'; }
  else if(M.phase === 'restart' && c && rs){
    const bend = c.curve > 0 ? '↪️' : c.curve < 0 ? '↩️' : '⬆️';
    const hi = '<b>' + k('pass') + '+' + k('trick') + '</b> 🌀 flip pass';
    if(rs.kind === 'corner') txt = '🚩 Corner: 🎯 aim · <b>' + k('pass') + '</b> pass · ' + hi + ' · <b>' + k('trick') + '</b> bend ' + bend;
    else if(rs.kind === 'free') txt = '🟢 Free kick: 🎯 aim · <b>' + k('shoot') + '</b> shoot (hold = ' + (M.slow ? '🥁 slow aim' : 'power') + ') · <b>' + k('pass') + '</b> pass · <b>' + k('trick') + '</b> bend ' + bend + (rs.wall ? ' round the 🧱' : '');
    else if(rs.kind === 'throw') txt = '🙌 Throw-in: aim + <b>' + k('pass') + '</b> · ' + hi.replace('flip pass', 'flip throw (over the head)') + (M.level >= 2 ? ' · 👆 or tap a teammate' : '');
    else if(rs.kind === 'kickin') txt = '🦶 Kick-in: aim + <b>' + k('pass') + '</b> · ' + hi + ' · <b>' + k('trick') + '</b> bend ' + bend;
  } else if(M.battle && M.battle.phase !== 'cards' && !(isTouch() && phoneLand()) && M.ctrls.some(x => x.side === M.battle.turn && x.seat <= 1)){ const K2 = keySetsOf(M.ctrls.find(x => x.side === M.battle.turn))[0], kk = a => touch ? {pass: '🦶', shoot: '🌈', trick: '🌀', jump: '🦵'}[a] : keyName(K2[a]); txt = '🎵 ON the beat: <b>' + kk('pass') + '</b> stepover · <b>' + kk('shoot') + '</b> rainbow · <b>' + kk('trick') + '</b> around · <b>' + kk('jump') + '</b> knee · <b>' + kk('pass') + '+' + kk('shoot') + '</b> 🧢 neck · 🎮 <b>' + (touch ? '⬆️🔄😎⬇️' : ['up', 'left', 'right', 'down'].map(d => keyName(K2[d])).join('')) + '</b> + a trick = combo'; { const tp = comboTip(M); if(tp) txt += ' · try <b>' + tp.label + '</b>'; }
  } else if(M.phase === 'pens' && M.pens && M.pens.step === 'set' && M.ctrls.some(x => x.side === M.pens.turn && x.seat <= 1)) txt = '🎯 Watch the target slide — <b>' + k('shoot') + '</b> when it is where you want!' + (M.slow ? ' · or hold it = 🥁 slow aim' : '');
  if(txt && M.phase === 'restart' && rs && rs.limit){ const left = Math.max(0, Math.ceil(rs.limit - M.phaseT)); txt = '⏳ <b>' + left + '</b> · ' + txt; }   // ⏳ bo-ctl2: aim for some seconds, then he plays it himself
  if(M.sl) txt = '';   // 🥁 the aim board says it
  if(txt){ if(el.innerHTML !== txt) el.innerHTML = txt; el.classList.remove('hidden'); $('kb-hint').classList.add('hidden'); } else el.classList.add('hidden');
}
function updateHints(now){
  const M = G.M, me = M.ctrls[0], gl = $('goal-line');
  const showGoal = G.help >= 1 && M.score[0] + M.score[1] === 0 && !G.over && M.phase !== 'pens';
  if(M.battle){ const bt = isTouch() && phoneLand() && !G.over && M.battle.phase === 'turn' && M.ctrls.some(x => x.side === M.battle.turn && x.seat <= 1) ? (comboTip(M) ? '🎮 Try ' + comboTip(M).label + ' — both thumbs on the beat!' : '🎵 Tap a trick when the ring closes on you — left + right together = a COMBO!') : '';   /* 🎤 not the match goal line (Aowu's iPhone 16:27) */
    if(bt){ if(gl.innerHTML !== bt) gl.innerHTML = bt; gl.classList.remove('hidden'); } else gl.classList.add('hidden'); }
  else if(showGoal){ const vm = G.view.mode, where = vm === 'behind' ? 'at the top' : vm === 'side' ? (me && BO.dirOf(me.side, M) > 0 ? 'on the right ▶' : '◀ on the left') : (me && BO.dirOf(me.side, M) > 0 ? 'on the right ▶' : '◀ on the left');
    const txt = M.ball.owner === (me ? me.pi : -2) ? '⚽ Shoot with <b>' + (isTouch() ? '💥' : 'K') + '</b> — the 🥅 is ' + where + '!' + (G.Sz.nokeeper ? ' Or 🥜 <b>' + (isTouch() ? '🌀' : 'L') + '</b> when they stand in front = nutmeg!' : G.help >= 2 ? ' Or pass to the <b>glowing</b> friend' : '') : '⚽ Get the ball and score in the 🥅 ' + where + '!';
    if(gl.innerHTML !== txt) gl.innerHTML = txt; gl.classList.remove('hidden'); } else gl.classList.add('hidden');
  const kb = $('kb-hint'), moved = me && me.moved;
  if(!isTouch() && G.help >= 1 && !moved && !G.over){ const K = KEYS[0]; kb.innerHTML = '⌨️ Run <kbd>' + keyName(K.up) + '</kbd><kbd>' + keyName(K.left) + '</kbd><kbd>' + keyName(K.down) + '</kbd><kbd>' + keyName(K.right) + '</kbd> · pass <kbd>' + keyName(K.pass) + '</kbd> · shoot <kbd>' + keyName(K.shoot) + '</kbd>'; kb.classList.remove('hidden'); } else kb.classList.add('hidden');
  const hand = $('pads').querySelector('.hand'); if(hand) hand.classList.toggle('hidden', !!moved || !G.help);
  // 📣 a threat at a person's goal → arrows / key hint for ~1.5 s after
  const b = M.ball, t = M.t;
  [0, 1].forEach(side => {
    if(!M.ctrls.some(c => c.side === side) || G.Sz.nokeeper) return;
    const d = BO.dirOf(side, G.M), gx = -d * G.Sz.Lh, own = b.owner >= 0 ? M.players[b.owner] : null;
    const threat = M.phase === 'play' && ((b.shot && b.shot.side !== side) || (own && own.side !== side && Math.hypot(own.x - gx, own.y) < G.Sz.boxL + 10)) || (M.phase === 'pens' && M.pens && M.pens.turn !== side && M.pens.step === 'set');
    if(threat) G.shoutShow[side] = t + 1.2;
  });
  const showSh = [0, 1].map(s => G.shoutShow[s] > t);
  $('pads').querySelectorAll('.shouts').forEach(el => el.classList.toggle('hidden', !showSh[+el.dataset.side]));
  const sk = $('shout-kb'); if(!isTouch() && showSh.some(Boolean)){ const s = showSh[0] ? 0 : 1, K = KEYS[M.ctrls.find(c => c.side === s).seat] || KEYS[0], lab = shoutLabels(); const txt = '📣 Tell your keeper: ' + keyName(K.shoutL) + ' = ' + lab[0] + ' · ' + keyName(K.shoutR) + ' = ' + lab[1]; if(sk.textContent !== txt) sk.textContent = txt; sk.classList.remove('hidden'); } else sk.classList.add('hidden');
  // touch buttons: labels for attack / defence, glow Shoot when the goal is close (Basic)
  $('pads').classList.toggle('notip', !(G.level === 0 && M.t < 10));   // 📱 the stick's "run · push far = sprint" tip: only the first 10 s of 🌱 Basic on phones
  G.btn.forEach((B, ci) => { const c = M.ctrls[ci], p = M.players[c.pi], has = p && (b.owner === p.i || (M.phase === 'restart' && !!M.rs && M.rs.taker === p.i)), ask = M.phase === 'restart' && M.rs && M.rs.ask && M.rs.side === c.side, mode = ask ? 'ask' : M.sl && M.sl.ci === ci ? 'slow' : has ? 'att' : (c.mo && c.mo.kind === 'air') || (M.phase === 'pens' && M.pens && M.pens.turn === c.side) ? 'air' : 'def';
    if(M.battle){ if(B.mode !== 'battle'){ B.mode = 'battle'; if(B.thru) B.thru.style.display = 'none'; setBtn(B.pass, ['🦶', 'Stepover']); setBtn(B.shoot, ['🌈', 'Rainbow']); setBtn(B.trick, ['🌀', 'Around']); setBtn(B.jump, ['🦵', 'Knee']); }   // 🎤 battle buttons
      const tp = c.side === M.battle.turn ? comboTip(M) : null, rb = {J: B.pass, K: B.shoot, L: B.trick, SP: B.jump}; Object.keys(rb).forEach(k => rb[k].classList.toggle('glow', !!tp && tp.ball === k));
      $('pads').querySelectorAll('.bodypad .bbtn').forEach(el => el.classList.toggle('glow', !!tp && tp.body === el.dataset.k && el.closest('.bodypad').classList.contains(B.where || 'solo'))); return; }
    if(B.mode !== mode && mode === 'ask'){ B.mode = mode; setBtn(B.pass, ['🙋', 'To me!']); setBtn(B.shoot, ['💥', 'Shoot']); setBtn(B.trick, ['🌀', 'Trick']); }   // 🙋 our goal kick: Pass = ask the keeper
    if(B.mode !== mode){ B.mode = mode; setBtn(B.pass, has ? ['⚽', 'Pass'] : ['🦶', 'Tackle']); setBtn(B.shoot, mode === 'slow' ? ['🥁', 'Let go!'] : has || mode === 'air' ? ['💥', 'Shoot'] : M.L.slide ? ['🛝', 'Slide'] : ['🦶', 'Tackle']); setBtn(B.trick, has ? ['🌀', 'Trick'] : ['📣', 'Help!']); if(B.thru) B.thru.classList.toggle('dim', !has); }   /* 🏃 bo-pass: Ahead only with the ball */
    const h = has && G.help >= 1 ? BO.hint(M, ci) : null; B.shoot.classList.toggle('glow', !!(h && h.shoot)); B.pass.classList.toggle('glow', ask || !!(h && !h.shoot && h.pass >= 0 && G.help >= 2));
    const at = c.kAt >= 0 ? c.kAt : c.jAt, el = c.kAt >= 0 ? B.shoot : B.pass, pw = at >= 0 && has ? Math.min(1, (M.t - at) / 0.75) : 0; [B.pass, B.shoot].forEach(x => x.style.setProperty('--p', x === el ? pw.toFixed(2) : 0)); });
}
function comboTip(M){   // 🌱 Basic / 🌿 Junior: a combo to try (glows on the buttons), a new one every 4 beats, one you haven't done this turn
  const B = M.battle; if(!B || B.phase !== 'turn' || G.level > 1 || !M.ctrls.some(c => c.side === B.turn && c.seat <= 1)) return null;
  const all = Object.keys(BO.BTRICK).filter(k => k.indexOf('+') > 0), fresh = all.filter(k => !(B.cur.used || {})[BO.BTRICK[k][0]]), list = fresh.length ? fresh : all, k = list[Math.floor(B.phaseT / B.beat / 4) % list.length];
  const [b, r] = k.split('+'), bk = BODY_KEY.find(x => x[1] === b), ri = {J: '🦶', K: '🌈', L: '🌀', SP: '🦵'}[r];
  return {key: k, body: b, ball: r, label: bk[2] + ' + ' + ri + ' = ' + BO.BTRICK[k][1]};
}
const BODY_KEY = [['up', 'U', '⬆️', 'Hop', 'hop'], ['left', 'LF', '🔄', 'Spin', 'spin'], ['right', 'RT', '😎', 'Show', 'show'], ['down', 'D', '⬇️', 'Drop', 'drop']];   // 🎮 bo-5c-3 the left thumb in the battle
function setBtn(el, [ic, nm]){ el.querySelector('.ic').textContent = ic; el.querySelector('.nm').textContent = nm; }
function shoutLabels(){ return G.view.mode === 'side' ? ['⬆️ far side', '⬇️ near side'] : ['⬅️ left', '➡️ right']; }
// a screen arrow → which way along the goal line (world y) for this camera
function shoutWorld(dirScreen){ const s = G.view.mode === 'side' ? V.k2w(0, dirScreen) : V.k2w(dirScreen, 0); return s.y >= 0 ? 1 : -1; }

/* ---------- input ---------- */
function touchCtrls(){ return G ? G.M.ctrls.filter(c => c.seat <= 1) : []; }
/* 📏 s-bo play#10 */
document.addEventListener('keyup', e => {
  const c0 = KB.code(e); if(!G || !c0) return; G.held.delete(c0);
  G.M.ctrls.forEach(c => keySetsOf(c).forEach(K => Object.keys(LOGIC).forEach(a => { if(K[a] === c0) BO.key(G.M, c.ci, LOGIC[a], false); })));
});
window.addEventListener('blur', () => { if(G) G.held.clear(); });
// 🙌 throw-in (🔥 Intermediate+): tap a teammate on the pitch
document.addEventListener('pointerdown', e => {
  if(!G || !V || G.paused || G.over) return; const M = G.M, rs = M.rs; if(M.phase !== 'restart' || !rs || rs.kind !== 'throw' || M.level < 2) return;
  const c = M.ctrls.find(x => x.pi === rs.taker && x.seat <= 1); if(!c) return;
  const st = $('stage').getBoundingClientRect(), x = e.clientX - st.left, y = e.clientY - st.top; let best = null, bd = 70;
  M.players.forEach(q => { if(q.side !== c.side || q.gk || q.i === rs.taker) return; const f = V.P(q.x, q.y, 1); if(!f) return; const d = Math.hypot(f[0] - x, f[1] - y); if(d < bd){ bd = d; best = q; } });
  if(best && BO.throwTo(M, c.ci, best.i)){ did('throw', 'air', {size: .3, or: 'pop'}); floatAt(best, '🙌 to you!'); }
}, true);
function keySetsOf(c){ return G.M.ctrls.length === 1 ? [KEYS[0], KEYS[1]] : [KEYS[c.seat] || KEYS[0]]; }
/* 🕹️ bo-ctl2 (Aowu 2026-12-25 15:20 "it feels like a stuck so i need to lift up and pull the joystick again"): the way you run = where your thumb is from the middle of the ring.
   Before, a thumb that rolled back a little (0.2 of the ring) already counted as stop or turn round, while it was still far out on the ring. Full speed from a bit over half way. */
function boStick(v, was){ const mv = UI.stickMove(v.ax == null ? v : {x: v.ax, y: v.ay}, {was}), k = mv.m > 0 ? Math.min(1, mv.m * 2) / mv.m : 0; return {x: mv.x * k, y: mv.y * k, run: mv.run}; }
function readInputs(){
  const M = G.M;
  M.ctrls.forEach(c => {
    const st = G.sticks.get(c.ci); let sx = 0, sy = 0, sprint = false;
    if(st && st.v){ const mv = boStick(st.v, st.run); sx = mv.x; sy = mv.y; sprint = st.run = mv.run; }   // js-1: a small push = run, pushed to the rim = sprint (was: every 18 px slide sprinted)
    else { keySetsOf(c).forEach(K => { if(G.held.has(K.left)) sx -= 1; if(G.held.has(K.right)) sx += 1; if(G.held.has(K.up)) sy -= 1; if(G.held.has(K.down)) sy += 1; if(G.held.has(K.sprint)) sprint = true; });
      sx = lim(sx, -1, 1); sy = lim(sy, -1, 1); const m = Math.hypot(sx, sy); if(m > 1){ sx /= m; sy /= m; } }
    const w = V ? V.k2w(sx, sy) : {x: sx, y: sy}; BO.input(M, c.ci, w.x, w.y, sprint, sx, -sy);   /* 🥁 + the stick as pushed (right, up) for the aim ring */
  });
}
// 🕹️ touch: the shared UiKit stick + 4 big buttons per person on this device; Trick then Pass / Shoot = trick pass / shot; double-tap Jump = flick it up
function padKeys(){ const k = $('pads').classList.contains('kbd'); buildPads(); if(k) $('pads').classList.add('kbd'); }   /* ⌨️ ui-key5: new keys in the middle of a match */
function buildPads(){
  { const key = innerWidth + 'x' + innerHeight, on = G.padKey === key && $('pads').children.length && [...G.sticks.values()].some(q => q.v); if(on){ clearTimeout(G.padT); G.padT = setTimeout(() => { if(G) buildPads(); }, 400); return; } G.padKey = key; }   // 🕹️ bo-ctl2: a new score width never takes the stick out of your thumb
  const box = $('pads'); box.innerHTML = ''; G.sticks = new Map(); G.btn = new Map();
  const cs = touchCtrls(), two = cs.length > 1, short = G.H < 520 && G.W > G.H;
  box.classList.toggle('two', two); box.classList.toggle('short', short); box.classList.toggle('battle', G.kind === 'battle');   /* 🎤 the battle is played with the 4 trick buttons only — no stick */
  cs.forEach((c, n) => {
    const where = !two ? 'solo' : n === 0 ? 'lside' : 'rside', K = keySetsOf(c)[0];
    const st = document.createElement('div'); st.className = 'stick ' + where; st.innerHTML = '<div class="ring"></div><div class="knob"></div><span class="tip">🕹️ run · push far = sprint</span>';
    const pad = document.createElement('div'); pad.className = 'btnpad ' + where;
    const mk = (cls, ic, nm, key) => '<button class="bbtn ' + cls + '" data-a="' + cls.slice(2) + '"><span class="pw"></span><span class="ic">' + ic + '</span><span class="nm">' + nm + '</span><small>' + UI.esc(keyName(key)) + '</small></button>';
    pad.innerHTML = mk('b-trick', '🌀', 'Trick', K.trick) + mk('b-shoot', '💥', 'Shoot', K.shoot) + mk('b-jump', '🦘', 'Jump', K.jump) + mk('b-pass', '⚽', 'Pass', K.pass) + mk('b-thru', '🏃', 'Ahead', K.thru);   /* 🏃 bo-pass: pass ahead */
    const sw = document.createElement('button'); sw.className = 'swbtn'; sw.textContent = '🔄'; sw.title = 'Switch player (' + keyName(K.sw) + ')';
    const B = {thru: pad.querySelector('.b-thru'), pass: pad.querySelector('.b-pass'), shoot: pad.querySelector('.b-shoot'), trick: pad.querySelector('.b-trick'), jump: pad.querySelector('.b-jump'), mode: '', trickAt: -1, trickTimer: 0, comboL: false, where};
    G.btn.set(c.ci, B);
    const press = (el, down) => { el.classList.toggle('down', down); if(down && navigator.vibrate) try{ navigator.vibrate(8); }catch(e){} };
    const has = () => { const p = G.M.players[c.pi]; return p && G.M.ball.owner === p.i; };
    [['pass', 'J'], ['shoot', 'K'], ['thru', 'T']].forEach(([a, L]) => {
      const el = B[a];
      el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try{ el.setPointerCapture(e.pointerId); }catch(err){} press(el, true); $('pads').classList.remove('kbd'); if(!G || G.paused) return;
        if(B.trickTimer && performance.now() - B.trickAt < 500){ clearTimeout(B.trickTimer); B.trickTimer = 0; BO.key(G.M, c.ci, 'L', true); B.comboL = true; }
        BO.key(G.M, c.ci, L, true); });
      const up = e => { press(el, false); if(!G) return; BO.key(G.M, c.ci, L, false); if(B.comboL){ BO.key(G.M, c.ci, 'L', false); B.comboL = false; } };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    B.trick.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(B.trick, true); if(!G || G.paused) return;
      if(!has()){ BO.key(G.M, c.ci, 'L', true); BO.key(G.M, c.ci, 'L', false); return; }
      B.trickAt = performance.now(); clearTimeout(B.trickTimer); B.trickTimer = setTimeout(() => { B.trickTimer = 0; if(G){ BO.key(G.M, c.ci, 'L', true); BO.key(G.M, c.ci, 'L', false); } }, 330); });
    ['pointerup', 'pointercancel'].forEach(k => B.trick.addEventListener(k, () => press(B.trick, false)));
    B.jump.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(B.jump, true); if(G && !G.paused) BO.key(G.M, c.ci, 'SP', true); });
    ['pointerup', 'pointercancel'].forEach(k => B.jump.addEventListener(k, () => { press(B.jump, false); if(G) BO.key(G.M, c.ci, 'SP', false); }));
    sw.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if(G && !G.paused){ BO.key(G.M, c.ci, 'C', true); UISound.play('tap'); } });
    if(G.kind === 'battle'){   // 🎮 bo-5c-3: the left thumb gets 4 body moves where the stick was — press one WITH a trick = a combo
      const bp = document.createElement('div'); bp.className = 'bodypad ' + where;
      bp.innerHTML = BODY_KEY.map(([d, L, ic, nm, cl]) => '<button class="bbtn b-' + cl + '" data-k="' + L + '"><span class="ic">' + ic + '</span><span class="nm">' + nm + '</span><small>' + UI.esc(keyName(K[d])) + '</small></button>').join('');
      bp.querySelectorAll('.bbtn').forEach(el => { el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try{ el.setPointerCapture(e.pointerId); }catch(err){} press(el, true); $('pads').classList.remove('kbd'); if(G && !G.paused) BO.key(G.M, c.ci, el.dataset.k, true); });
        ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { press(el, false); if(G) BO.key(G.M, c.ci, el.dataset.k, false); })); });
      box.appendChild(bp);
      if(!two && UI.pad && UI.pad.petals && window.UI_PETALS !== false){ const q = cl => bp.querySelector('.b-' + cl), slots = [q('spin'), q('hop'), q('drop')];   /* 🌸 bo-9a: two rings — body moves on the left (mirrored) */
        bp.classList.add('pz-fan', 'pz-ring'); bp.__pzArc = () => UI.pad.petals(bp, q('show'), slots, {fit: true, side: 'left'}); bp.__pzArc(); }
    }
    // 📣 shout arrows (pop up when a shot is coming)
    const sh = document.createElement('div'); sh.className = 'shouts hidden'; sh.dataset.side = c.side; const lab = () => shoutLabels();
    sh.innerHTML = '<button class="shout" data-d="-1">' + lab()[0].split(' ')[0] + '<small>📣 shout</small></button><button class="shout" data-d="1">' + lab()[1].split(' ')[0] + '<small>📣 shout</small></button>';
    if(two) sh.style.left = n === 0 ? '30%' : '70%';
    sh.querySelectorAll('.shout').forEach(bt => bt.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if(G && !G.paused){ BO.shout(G.M, c.ci, shoutWorld(+bt.dataset.d)); UISound.play('pop'); bt.animate([{transform: 'scale(1.3)'}, {transform: 'scale(1)'}], 250); } }));
    // the shared stick (wears this player's joystick skin) → screen direction
    const T = UI.stickTracker(st, {player: c.name, av: myAvatar(c.name), buttons: pad}), kn = st.querySelector('.knob'), SS = {id: null, v: null, run: false};
    const show = v => { const m = Math.min(1, Math.hypot(v.fx, v.fy)), k = m > 0 ? Math.min(1, m) / m : 0; kn.style.transform = 'translate(calc(-50% + ' + (v.fx * k * 38) + '%), calc(-50% + ' + (v.fy * k * 38) + '%))'; st.classList.toggle('far', boStick(v, SS.run).run); };
    st.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try{ st.setPointerCapture(e.pointerId); }catch(err){} SS.id = e.pointerId; SS.v = T.start(e); show(SS.v); st.classList.add('on'); $('pads').classList.remove('kbd'); });
    UI.onFastMove(st, e => { if(e.pointerId !== SS.id) return; SS.v = T.at(e); show(SS.v); });
    const end = e => { if(e.pointerId !== SS.id) return; SS.id = null; SS.v = null; SS.run = false; kn.style.transform = ''; st.classList.remove('on', 'far'); };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    G.sticks.set(c.ci, SS);
    if(window.UI && UI.stickZone) UI.stickZone(st, null);   // 🕹️ 24js-r: the shared stick zone — lands under the thumb (off the edges + home bar), follows a little past the rim, 👆 on a lost touch
    box.appendChild(st); box.appendChild(pad); const ring = !two && !!(UI.pad && UI.pad.petals) && window.UI_PETALS !== false;   /* 🌸 bo-9a petal ring (pz-2): solo only — 👥 two on one device keep their grids */
    if(G.Sz.n > 1){ if(ring && G.kind !== 'battle'){ sw.className = 'bbtn b-sw'; sw.innerHTML = '<span class="ic">🔄</span><span class="nm">Switch</span><small>' + UI.esc(keyName(K.sw)) + '</small>'; pad.appendChild(sw); } else box.appendChild(sw); }
    if(ring){ const slots = [B.pass, B.trick, null, B.jump, B.thru, sw.parentNode === pad ? sw : null];   /* slots 1 ← · 2 ↖ · 3 ↙ · 4 ↗ · 5 → · 6 ↓ — same places in every game */
      pad.classList.add('pz-fan', 'pz-ring'); pad.__pzArc = () => { const g = UI.pad.petals(pad, B.shoot, slots, {fit: true}); if(g) box.style.setProperty('--pzh', g.h + 'px'); return g; }; pad.__pzArc(); }
    if(!G.Sz.nokeeper) box.appendChild(sh);
    requestAnimationFrame(() => { const r = st.getBoundingClientRect(), sb = $('stage').getBoundingClientRect(); const sr = sw.getBoundingClientRect(), gp = parseFloat(getComputedStyle(box).getPropertyValue('--gap')) || 18; if(pad.__pzArc) pad.__pzArc(); const bpr = box.querySelector('.bodypad.pz-ring'); if(bpr && bpr.__pzArc) bpr.__pzArc();   /* 🌸 bo-9a */
      const gbr = $('gbar') ? $('gbar').getBoundingClientRect() : null; if(gbr && gbr.height) box.style.setProperty('--shmax', Math.max(0, Math.round(sb.bottom - gbr.bottom - 6 - (innerHeight < 400 && innerWidth < 720 ? 46 : 54))) + 'px');   /* 📣 small phones: the arrows never go under the bar */
      if(sw.parentNode !== box){ } else if(short && !two){ sw.style.left = (r.right - sb.left + gp) + 'px'; sw.style.top = (r.bottom - sb.top - sr.height) + 'px'; } else { sw.style.left = (r.left - sb.left + r.width / 2 - sr.width / 2) + 'px'; sw.style.top = Math.max(4, r.top - sb.top - sr.height - gp) + 'px'; }   /* 🕹️ bo-pz: a round 11 mm switch button, one gap from the stick */
      if(n === 0 && G && G.help && !box.querySelector('.hand')){ const h = document.createElement('div'); h.className = 'hand'; h.innerHTML = '👆<span>move!</span>'; h.style.left = (r.left - sb.left + r.width * 0.55) + 'px'; h.style.top = (r.top - sb.top + r.height * 0.2) + 'px'; box.appendChild(h); } });
  });
  if(window.matchMedia && matchMedia('(pointer:fine)').matches && !isTouch()) box.classList.add('kbd');
}

/* 💬 bo-10: words during a match go through UiKit UI.callout (Run Order 24t, Aowu 2026-11-17 "small sticker beside play · sometimes the crowd · big words rare and better placed").
   The pitch (ground inside the lines + 1 m) · every player · the ball stay clear; a word goes in the stands / sky by the doer, else a small tag over the doer's head.
   Off in 🎤 Tricks Battle + 🎯 Skill challenges (their words are the game's own feedback) and with FX = 0 (tests). */
function boTurnUp(){ const t = $('turn-card'); return !!(t && !t.classList.contains('hidden')); }   /* 📱 "Turn your phone sideways" card up = no words */
function calloutSetup(){ if(!(window.UI && UI.callout) || !G || !G.M || G.M.battle || G.M.drill) return;
  const st = () => $('stage').getBoundingClientRect();
  const scr = (x, y, z) => { if(!G || !V) return null; const q = V.P(x, y, z || 0); if(!q) return null; const r = st(); return {x: r.left + q[0], y: r.top + q[1]}; };
  const pl = w => !G ? null : typeof w === 'number' ? G.M.players[w] : (w && w.side != null ? w : null);
  const me = () => { if(!G) return null; const c = G.M.ctrls.find(c => c.seat === 0) || G.M.ctrls[0]; return c ? G.M.players[c.pi] : null; };
  const ground = (sx, sy) => { if(!V) return null; const r = st(), u = (sx - r.left - V.cx) / V.F, w = -(sy - r.top - V.cy) / V.F, R = V.rv, U = V.uv, F = V.fv;
    const d = [F[0] + u * R[0] + w * U[0], F[1] + u * R[1] + w * U[1], F[2] + u * R[2] + w * U[2]]; if(d[2] > -1e-4) return null; const t = -V.eye[2] / d[2]; return {x: V.eye[0] + t * d[0], y: V.eye[1] + t * d[1]}; };
  UI.callout.setup({
    get me(){ return me(); },
    at: w => { const p = pl(w) || me(); if(!p) return null; const h = scr(p.x, p.y, 2.3); return h ? {x: h.x, y: h.y - 6} : null; },
    side: w => { const p = pl(w) || me(); return p ? p.side : null; },
    crowd: () => null,
    inside: (x, y) => { if(!G || !V) return false; const g = ground(x, y); if(!g) return false; const S = G.M.S; return Math.abs(g.x) <= S.Lh + 1 && Math.abs(g.y) <= S.Wh + 1; },
    keep: () => { if(!G || !V) return []; const out = [];
      G.M.players.forEach(p => { const f = scr(p.x, p.y, 0), h = scr(p.x, p.y, 2.1); if(!f || !h) return; const w = Math.max(16, Math.abs(f.y - h.y) * 0.45); out.push({l: f.x - w, r: f.x + w, t: h.y - 14, b: f.y + 6}); });
      const b = G.M.ball, q = b && scr(b.x, b.y, b.z || 0), g0 = b && scr(b.x, b.y, 0); if(q) out.push({l: q.x - 22, r: q.x + 22, t: q.y - 22, b: Math.max(q.y, g0 ? g0.y : q.y) + 12});
      return out; }
  }); }
/* ---------- events → sounds, words, banners ---------- */
function banner(text, cls){ const b = $('banner'); b.textContent = text; b.className = 'banner on ' + (cls || ''); clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('on'), 2200); }
function bigWord(text, who, rank){ if(!FX) return; /* 💬 bo-10 bigWord */ if(rank !== 'flow' && window.UI && UI.callout && UI.callout.active()){ if(rank !== 'drop' && !boTurnUp()) UI.callout(text, {who: who, rank: rank || UI.callout.guess(text)}); return; } const h = $('bigword-host'); h.innerHTML = ''; const e = document.createElement('div'); e.className = 'big-word'; e.textContent = text; h.appendChild(e); setTimeout(() => e.remove(), 1200); }
function boWord(p, text, rank){ /* 💬 bo-10 word */ if(!FX) return; if(window.UI && UI.callout && UI.callout.active() && p){ if(!boTurnUp()) UI.callout(text, {who: p, rank: rank || ((G && G.humans.some(h => h.side === p.side) && p.human) ? 'good' : 'small')}); return; } return floatAt(p, text); }
function floatAt(p, text){ if(!FX || !V) return; const f = V.P(p.x, p.y, 2.3); if(!f) return; const e = document.createElement('div'); e.className = 'float-tag'; e.textContent = text; e.style.left = f[0] + 'px'; e.style.top = f[1] + 'px'; $('float-host').appendChild(e); setTimeout(() => e.remove(), 1100); return e; }
const COACH = ['Pass to a friend who has space — the robots can\'t run as fast as the ball!', 'Shoot at the far corner — keepers find it hardest.', 'Hold K a little longer for a harder shot.', 'Shout Q / E when they shoot — your keeper will listen!', 'Use the 🔄 switch to pick the player nearest the ball.', 'Try Space, Space then K for a volley!', 'Tap pass twice for a hard, fast pass.', 'Tap shoot twice: the ball stays low, under the keeper.', 'Hold shoot, then tap pass: a fake shot!', 'Run down the side and hold pass: a cross for a volley!'];
function isMine(side){ return G.humans.some(h => h.side === side); }
/* 🎇 vfx-4c: the shared effects over the pitch. A place = metres on the pitch → px of the stage; the bits travel with the 📷. No WebGL → vfx() is false and the old look plays */
/* ---------- 🎇 BlasOffFX (vfx-22): chalk for passes, fire for shots, the biggest for the bicycle · places in metres, time = the match time, so slow time just works ---------- */
function fx(){ if(!FX || !G || !V || !window.BlasOffFX || G.M.battle) return null; if(G.fx && G.fxM === G.M) return G.fx; G.fxM = G.M; G.fxLite = false; return G.fx = BlasOffFX.make({calm: G.M.level === 0, theme: G.theme, team: [TEAM_COL[0], '#FFFFFF']}); }
const FXK = {shot: 'shot', low: 'low', curl: 'curl', chip: 'chip', rabona: 'curl', blast: 'blast', bicycle: 'bicycle', flip: 'volley', header: 'shot', through: 'ahead', overtop: 'ahead', cross: 'cross'};
function fxFrame(){
  const F = fx(); if(!F) return; const M = G.M, b = M.ball, B = [b.x, b.y, b.z + 0.24], t = M.t, lite = (G.rs || 1) < 0.8; F.view(V); if(G.fxLite !== lite){ G.fxLite = lite; F.set({lite}); }   // a slow device draws fewer shapes
  if(Math.hypot(b.vx, b.vy) > 1) G.fxV = [b.vx, b.vy, b.vz];   // the speed just before a net or a post stops the ball
  if(G.fxFly && b.owner < 0 && M.phase !== 'restart' && Math.hypot(b.vx, b.vy) > 2.5) F.trail(t, B, G.fxFly); else if(b.owner >= 0 || M.phase === 'restart') G.fxFly = null;
  /* the hold: up to three thin soft rings round the player's own circle (Aowu 12-25 14:39) · one ball = one hold at a time */
  const S = M.sl, c0 = S ? M.ctrls[S.ci] : M.ctrls.find(x => M.players[x.pi] && b.owner === x.pi && Math.max(x.jAt, x.kAt) >= 0), p = c0 && M.players[S ? S.pi : c0.pi];
  if(p){ const d = BO.dirOf(p.side, M), at = Math.max(c0.jAt, c0.kAt), pw = at < 0 ? 0 : Math.min(1, (t - at) / 0.75), feet = [p.x, p.y, 0];
    if(S && S.kind === 'air') F.charge(t, B, Math.min(1, S.u), {kind: 'bicycle', body: [p.x, p.y, p.z + 0.95], dir: [d, 0, 0.1]});
    else F.charge(t, B, S ? Math.max(pw, Math.min(1, S.u)) : pw, {kind: 'shot', dir: [d, 0, 0.1], feet, r: 0.83, col: c0.kAt >= 0 ? null : '#BFF5D2'}); }
  const u = F.push(t), c = $('pitch'), tr = u.x || u.y || u.zoom !== 1 ? 'translate(' + u.x.toFixed(1) + 'px,' + u.y.toFixed(1) + 'px) scale(' + u.zoom.toFixed(4) + ')' : ''; if(G.fxTr !== tr){ G.fxTr = tr; c.style.transform = tr; }
}
function fxEvent(e){   // true = shown here, the older bits stay out
  const F = fx(), M = G.M, b = M.ball, B = [b.x, b.y, b.z + 0.24], v = [b.vx, b.vy, b.vz], p = M.players[e.by], last = G.fxV || v;
  if(e.k === 'shot' || e.k === 'lowshot'){ const kd = e.k === 'lowshot' ? 'low' : e.blast ? 'blast' : FXK[e.kind] || (e.volley ? 'volley' : 'shot'); F.strike(M.t, B, v, kd, {power: e.k === 'lowshot' ? 0.9 : Math.max(e.power || 0.5, e.beat === 'perfect' ? 1 : 0), body: p && [p.x, p.y, p.z + 0.95]}); G.fxFly = kd; return true; }
  if(e.k === 'pass' || e.k === 'hardpass'){ const kd = e.k === 'hardpass' ? 'hard' : FXK[e.kind] || 'pass'; F.strike(M.t, B, v, kd); G.fxFly = kd; return true; }
  if(e.k === 'post'){ F.post(M.t, B, last); return true; }
  if(e.k === 'save'){ F.save(M.t, B, last); G.fxFly = null; return true; }
  if(e.k === 'pengoal'){ F.net(M.t, B, last, 0.9); G.fxFly = null; return true; }
  if(e.k === 'goal' && e.kind !== 'nutmeg'){ F.net(M.t, B, last, Math.min(1, Math.hypot(last[0], last[1]) / 28)); G.fxFly = null; }
  return false; }
/* ---------- 🥁 bo3-1 the slow-motion shot: a chalkboard with the goal, the ring you steer and the ring that closes · one place to look ---------- */
const SLOW_SAY = {perfect: ['⚡ On the beat!', 'good'], good: ['👍 So close!', 'good'], early: ['⬆️ Too early', ''], late: ['⬇️ Too late', '']};
function slowMine(){ const S = G.M.sl, c = S && G.M.ctrls[S.ci]; return !!c && c.seat <= 1; }
function slowDim(g){ const q = Math.min(1, (G.M.sl.u || 0) * 6); g.save(); g.fillStyle = 'rgba(10,20,48,' + (0.42 * q).toFixed(3) + ')'; g.fillRect(-60, -60, V.W + 120, V.H + 120); g.restore(); }
function drawSlow(g, t){
  const M = G.M, S = M.sl, p = M.players[S.pi], c = M.ctrls[S.ci]; if(!p || !c) return;
  const Sz = G.Sz, d = BO.dirOf(p.side, M), low = V.H < 520, pw = Math.max(210, Math.min(low ? V.W * 0.36 : V.W * 0.56, V.H * (low ? 1.05 : 0.6), 440)), m = 0.5, k = pw / (Sz.goalW * 2 + m * 2), ph = (Sz.goalH + m + 0.42) * k, q = Math.min(1, S.u * 7), cx = (G.box.l + V.W - G.box.r) / 2, x0 = cx - pw / 2, y0 = G.box.t + (low ? 4 : 12) - (1 - q) * 30;
  const X = y => cx - d * y * k, Y = z => y0 + ph - 0.42 * k - z * k, rr = (a, b2, w, h, r) => { g.beginPath(); if(g.roundRect) g.roundRect(a, b2, w, h, r); else g.rect(a, b2, w, h); };
  g.save(); g.globalAlpha = q;
  rr(x0 - 6, y0 - 6, pw + 12, ph + 12, 14); g.fillStyle = '#7A4A22'; g.fill(); rr(x0, y0, pw, ph, 9); g.fillStyle = '#1F5A3A'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#2C7A4B'; g.fillRect(x0, Y(0), pw, ph);
  const gx = X(-d * -Sz.goalW), gl = Math.min(X(Sz.goalW), X(-Sz.goalW)), gw = Sz.goalW * 2 * k, gt = Y(Sz.goalH), gh = Sz.goalH * k;
  g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 1; g.beginPath(); for(let i = 1; i < 14; i++){ const x = gl + gw * i / 14; g.moveTo(x, gt); g.lineTo(x, gt + gh); } for(let i = 1; i < 5; i++){ const y = gt + gh * i / 5; g.moveTo(gl, y); g.lineTo(gl + gw, y); } g.stroke();
  const gk = BO.keeperOf(M, 1 - p.side); if(gk){ const kh = 1.75 * k, sc = kh / 74, img = sprite(gk.i, playerKey(gk)), kx = X(gk.y); g.save(); g.translate(kx, Y(0)); g.scale(sc / G.sq, sc / G.sq); g.drawImage(img, -SPR_FX * G.sq, -SPR_FY * G.sq); g.restore(); }
  g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(4, k * 0.13); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(gl, gt + gh); g.lineTo(gl, gt); g.lineTo(gl + gw, gt); g.lineTo(gl + gw, gt + gh); g.stroke(); g.restore();
  if(S.left != null){ const bw = pw - 20, by = y0 + ph - 7; g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.moveTo(x0 + 10, by); g.lineTo(x0 + 10 + bw, by); g.stroke(); if(S.left > 0.01){ g.strokeStyle = S.left < 0.3 ? '#FF7A1F' : '#FFE27A'; g.beginPath(); g.moveTo(x0 + 10, by); g.lineTo(x0 + 10 + bw * S.left, by); g.stroke(); } }   // ⏳ how long you may still aim
  const ax = X(S.y), ay = Y(S.z), r = Math.max(11, k * 0.3), near = Math.max(0, 1 - Math.abs(S.at) / 0.14), w = Math.max(3, r * 0.2);
  g.fillStyle = near > 0 ? 'rgba(255,226,122,' + (0.35 + near * 0.5).toFixed(2) + ')' : 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(ax, ay, r, 0, 7); g.fill();
  if(window.BeatKit) BeatKit.draw(g, ax, ay, r, {u: S.u, done: false}, {still: near > 0 ? '#FFE27A' : '#FFFFFF', col: '#FF7A1F', w});
  else { [r, r * (S.u <= 1 ? 3 - 2 * S.u : 0.8)].forEach((q2, i) => { g.strokeStyle = i ? '#FF7A1F' : '#FFFFFF'; g.lineWidth = w; g.beginPath(); g.arc(ax, ay, q2, 0, 7); g.stroke(); }); }
  if((G.slowN || 0) <= 4 || M.level < 2){ const mine = slowMine(), msg = !mine ? c.name + ' aims…' : S.u < 0.55 ? '🕹️ Aim the ring' : 'Let go when the rings meet!', fs = low ? 13 : Math.max(14, Math.min(18, pw * 0.047)); g.font = '700 ' + fs + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(msg).width + 24, ty = y0 + ph + 6 + fs; rr(cx - tw / 2, ty - fs * 0.85, tw, fs * 1.7, fs * 0.85); g.fillStyle = 'rgba(19,37,74,0.88)'; g.fill(); g.fillStyle = '#FFFFFF'; g.fillText(msg, cx, ty + 1); }
  g.restore();
}
let VA = [0, 0, 0], VAT = 0;   /* the pitch spot the running bits hang on */
const FXB = window.VfxKit ? VfxKit.board({stage: () => $('stage'), board: () => $('pitch'), z: 4, off: () => !G || !V || !FX, game: () => G, calm: () => !!G && G.M.level === 0, cam: () => V && V.P(VA[0], VA[1], VA[2])}) : null, vfx = () => !!(FXB && FXB.on());
function vPlay(name, w, m, o){ const a = V.P(w[0], w[1], w[2]); if(!a || a[0] < -60 || a[1] < -60 || a[0] > V.W + 60 || a[1] > V.H + 60) return false; const now = performance.now(); if(name !== 'trail' || now - VAT > 90){ VAT = now; FXB.hang(); VA = w.slice(); } return FXB.play(name, [a[0], a[1]], Object.assign({u: Math.max(Math.min(V.W, V.H) * 0.036, Math.min(V.H * 0.1, V.sc(w[0], w[1], w[2]) * m))}, o)); }
function vDir(b){ const a = V.P(b.x, b.y, b.z), c = V.P(b.x + b.vx * 0.05, b.y + b.vy * 0.05, b.z + b.vz * 0.05); if(!a || !c) return [0, -1]; const d = [c[0] - a[0], c[1] - a[1]]; return Math.hypot(d[0], d[1]) > 0.4 ? d : [0, -1]; }
function vfxEvent(e){
  const M = G.M, b = M.ball, B = [b.x, b.y, b.z + 0.24], p = M.players[e.by], hit = (ramp, k, m, dir) => vPlay('strike', B, m || 1, {ramp, k, dir: dir || vDir(b), dust: 'smoke'});
  if(fx() && fxEvent(e)) return;   /* 🎇 vfx-22 has its own strike, net, post and save */
  switch(e.k){
    case 'shot': { const hot = e.blast || e.perfect, k = e.blast ? 1.5 : e.perfect ? 1.3 : 0.75 + 0.45 * (e.power || 0); hit(e.blast ? 'fire' : e.perfect ? 'light' : e.volley ? 'zap' : 'light', k, e.blast ? 1.7 : 1.35); vPlay('puff', [b.x, b.y, 0.05], 0.8, {ramp: 'sand', k: 0.8}); FXB.kick(e.blast ? 9 : hot ? 6 : 3.5, vDir(b)); break; }
    case 'pass': hit('smoke', 0.3, 0.8); break;
    case 'header': hit('light', 0.8, 1.1); break;
    case 'perfect': if(p) vPlay('born', [p.x, p.y, 1], 2, {ramp: 'light'}); break;
    case 'starfull': { const c = M.ctrls[e.ci], q = c && M.players[c.pi]; if(q) vPlay('born', [q.x, q.y, 1], 2.2, {ramp: 'fire'}); break; }
    case 'save': hit('ice', 1.15, 1.1, [0, -1]); vPlay('born', B, 1.4, {ramp: 'ice', delay: 0.06}); vPlay('puff', [b.x, b.y, 0.05], 1.1, {ramp: 'sand'}); FXB.kick(7, [1, 0]); break;
    case 'post': hit('light', 1.2, 1.5); FXB.kick(7, [1, 0]); break;
    case 'wallblock': case 'wall': hit('smoke', 0.6, 1.1); break;
    case 'tackle': if(p && e.ok){ vPlay('slam', [b.x, b.y, 0.05], 1, {ramp: 'sand', len: 30, dust: 'sand'}); hit('light', 0.7, 1); FXB.kick(4); } break;
    case 'drillhit': hit('light', 1.2, 1.5); vPlay('cheer', B, 0.6, {ramp: 'light', k: 0.7, delay: 0.05}); break;
    case 'goal': if(e.kind !== 'nutmeg') vfxGoal(e); break;
  }
}
/* ⚽ the goal: the ball bursts into the net, two fountains stand up at the posts, then fireworks over the goal. Their goal = only the burst, in their colour */
function vfxGoal(e){
  const M = G.M, b = M.ball, S = G.Sz, s = Math.sign(b.x) || 1, mine = isMine(e.side) || !M.players.some(p => p.ctrl >= 0), c = TEAM_COL[e.side] || 'light', x = s * S.Lh;
  const U = Math.min(V.W, V.H); if(!fx()) vPlay('boom', [b.x, b.y, Math.max(0.4, b.z + 0.24)], 1.5, {u: U * (mine ? 0.075 : 0.055), ramp: mine ? 'fire' : c, k: mine ? 1.2 : 0.7, now: true}); if(!fx()) FXB.kick(mine ? 12 : 6, vDir(b)); if(!mine) return;
  [-1, 1].forEach((q, i) => vPlay('cheer', [x, q * (S.goalW + 0.3), 0.3], 1.15, {u: U * 0.06, ramp: c, noring: 1, delay: 0.14 + i * 0.09}));
  const m = V.P(x, 0, S.goalH + 1); if(m) [[-0.24, 0.1, 0.42], [0.24, 0.13, 0.62], [0, 0.2, 0.86]].slice(0, G.M.level === 0 ? 1 : 3).forEach((q, i) => { const u = U * 0.066, to = [Math.max(u * 3, Math.min(V.W - u * 3, m[0] + q[0] * V.W)), Math.max(u * 3, m[1] - q[1] * V.H)], col = ['#FFD43B', c, '#FF7AC6'][i]; FXB.play('comet', [m[0] + q[0] * V.W * 0.5, m[1] + u], {u: u * 0.8, ramp: col, to, delay: q[2], time: 0.3}); FXB.play('firework', to, {u, ramp: col, delay: q[2] + 0.27}); });
}
function handleEvents(evs){
  if(!evs.length) return;
  const M = G.M, P = i => M.players[i] || {};
  if(vfx()) evs.forEach(vfxEvent);
  evs.forEach(e => {
    switch(e.k){
      case 'kickoff': sfx('whistle', 0.7); break;
      case 'pass': sfx('kick', 0.6); if(e.kind === 'heel' || e.kind === 'nolook') boWord(P(e.by), BO.TRICKS[e.kind]); else if((e.kind === 'through' || e.kind === 'overtop') && isMine(P(e.by).side)) boWord(P(e.by), e.kind === 'overtop' ? 'Over the top!' : 'Through ball!'); else if(e.kind === 'cross' && isMine(P(e.by).side)) boWord(P(e.by), '🎯 Cross!'); break;
      case 'hardpass': sfx('kick', 0.9); if(isMine(e.side)) boWord(P(e.by), '💨 Hard pass!'); break;
      case 'slowopen': G.slowN = (G.slowN || 0) + 1; did('swing', 'air', {size: .9, or: 'whoosh'}); $('moment').classList.add('hidden'); if(M.ctrls[e.ci] && M.ctrls[e.ci].seat <= 1 && navigator.vibrate) try{ navigator.vibrate(12); }catch(err){} break;   /* 🥁 bo3-1 */
      case 'slowhit': { const q = SLOW_SAY[e.grade], w = P(e.by); if(isMine(e.side)) bigWord(q[0] + (e.kind === 'air' && e.grade === 'perfect' ? ' 🚲' : ''), w, q[1]); if(e.grade === 'perfect') UISound.play('success'); break; }
      case 'lowshot': sfx('kick', 1); if(isMine(e.side)) boWord(P(e.by), '⚡ Low and hard!', 'good'); break;
      case 'shot': sfx('kick', 1); if(FX && isMine(e.side) && (e.blast || e.perfect || e.volley || e.power > 0.6)) G.stopT = performance.now() + (window.BlasOffFX ? BlasOffFX.HOLD[e.blast ? 'blast' : FXK[e.kind] || 'shot'] || 45 : e.blast || e.kind === 'bicycle' || e.kind === 'flip' ? 110 : 60); if(e.volley && !e.beat) boWord(P(e.by), '🎯 VOLLEY!', 'good'); break;
      case 'trick': if(!(e.name === 'bicycle' && evs.some(x => x.k === 'slowhit'))) boWord(P(e.by), e.label); did('swing', 'air', {size: .3, or: 'whoosh'}); break;
      case 'trickfail': floatAt(P(e.by), e.name === 'nutmeg' ? '🦵 legs closed!' : '😵 lost it!'); break;
      case 'nutmeg': sfx('ooh', 0.9); bigWord('🥜 NUTMEG!', P(e.by), 'good'); if(e.point) banner('🥜 ' + (P(e.by).name || '?') + ' nutmegs ' + (P(e.on).name || '?') + ' — a point!', isMine(e.side) ? 'gold' : 'bad'); else floatAt(P(e.by), '🥜 through the legs!'); if(FX && isMine(e.side)) confetti(['🥜', '⭐', '✨'], 14); break;
      case 'wall': if(e.set){ if(isMine(1 - e.side)) banner('🧱 They make a wall — bend it round with L!', 'good'); } else snd('metal.tap', 'bump', {v: .35}); break;
      case 'bturn': banner('🎤 ' + G.tn[e.side] + "'s turn — " + (e.human ? 'tricks ON the beat!' : 'watch the robot dance…'), e.side === 0 ? 'good' : ''); break;
      case 'bgo': bigWord('🎵 GO!', null, 'flow'); G.brx = G.brx || [null, null]; G.brx[1 - e.side] = {a: 'bring', t: M.t}; break;
      case 'btrick': { if(e.grade === 'perfect' && (e.combo >= 3 || e.trick === 'neck' || e.trick === 'atw')){ G.brx = G.brx || [null, null]; G.brx[1 - e.side] = {a: 'wow', t: M.t}; }
        const pl = M.players.find(p => p.side === e.side && p.ctrl >= 0) || M.players.filter(p => p.side === e.side && !p.gk).slice(-1)[0]; G.btFloat = G.btFloat || []; if(e.up && G.btFloat[e.side]) G.btFloat[e.side].remove();   /* 🎮 the first thumb's label makes way for the combo */
        UISound.play(e.grade === 'perfect' ? 'success' : 'tap'); G.btFloat[e.side] = floatAt(pl, (e.grade === 'perfect' ? '✨ ' : '👍 ') + e.label + ' +' + e.pts); if(e.key && e.key.indexOf('+') > 0){ banner('🎮 COMBO · ' + e.label + ' +' + e.pts, 'gold'); sfx('ooh', 0.6);   /* a small chip at the top — the move itself stays in view */ } break; }
      case 'bmiss': G.brx = G.brx || [null, null]; if(!G.brx[1 - e.side] || M.t - G.brx[1 - e.side].t > 1.2) G.brx[1 - e.side] = {a: 'laugh', t: M.t}; if(M.ctrls.some(c => c.side === e.side)) floatAt(M.players.find(p => p.side === e.side && p.ctrl >= 0) || {}, '❌ ' + (e.why || 'off beat')); break;
      case 'bcards': sfx('ooh', 0.7); banner('🃏 Judges: ' + e.cards.join(' · ') + ' = ' + e.total + ' for ' + G.tn[e.side], 'gold'); break;
      case 'bround': bigWord('🏆 ' + G.tn[e.winner] + ' wins round ' + e.round + '!', null, 'flow'); if(FX && isMine(e.winner)) confetti(['🎵', '⭐', '✨'], 16); break;
      case 'drill': banner(e.name + ' — ' + e.about, 'good'); say(e.name.replace(/^\S+\s/, '')); break;
      case 'drillhit': UISound.play('success'); if(e.what === 'bar') snd('metal.hit'); bigWord({target: '🎯 HIT!', bar: '✖️ CROSSBAR!', goal: '⚽ GOAL!', pass: '✅ GOT IT!'}[e.what] || '⭐', null, 'flow'); if(FX) confetti(['⭐', '✨'], 10); break;
      case 'drillmiss': floatAt(M.players[M.ctrls[0].pi], '❌ ' + (e.why || 'miss')); break;
      case 'juggle': sfx('kick', 0.15); if(e.n % 5 === 0) floatAt(M.players[M.ctrls[0].pi], '🦶 ' + e.n + '!'); break;
      case 'conehit': sfx('thud', 0.6); floatAt(M.players[M.ctrls[0].pi], '🔶 +1.5 s'); break;
      case 'cross': sfx('kick', 0.6); break;
      case 'highball': sfx('kick', 0.7); floatAt(P(e.by), e.flip ? '🌀 over the head!' : '🎈 high ball!'); break;
      case 'wallblock': sfx('thud', 1); floatAt(P(e.by), '🧱 Blocked!'); break;
      case 'curve': UISound.play('tap'); floatAt(P(M.ctrls[e.ci].pi), e.v > 0 ? '↪️ bend' : e.v < 0 ? '↩️ bend' : '⬆️ straight'); break;
      case 'moment': if(M.ctrls[e.ci] && M.ctrls[e.ci].seat <= 1){ UISound.play('pop'); if(navigator.vibrate) try{ navigator.vibrate(15); }catch(err){} } break;
      case 'perfect': bigWord('⚡ PERFECT!', P(e.by), 'good'); UISound.play('success'); break;
      case 'starfull': if(isMine(e.side)){ banner('🔥 Star meter full — your next shot is a BLAST!', 'gold'); did('unlock'); say('Star power!'); } break;
      case 'blast': bigWord('🔥 BLAST!', P(e.by), 'good'); sfx('roar', 0.6); G.trail = []; break;
      case 'kickin': banner('🦶 Kick-in · ' + G.tn[e.side]); break;
      case 'tackle': if(e.ok){ sfx('thud', 0.8); floatAt(P(e.by), e.slide ? '🛝 Slide tackle!' : '🦶 Tackle!'); } else if(e.dodged) floatAt(P(e.from), '😎 dodged!'); break;
      case 'slide': did('slide', 'soft', {size: .7, or: 'whoosh'}); break;
      case 'header': sfx('thud', 0.8); floatAt(P(e.by), '🤕 Header!'); break;
      case 'lift': sfx('kick', 0.2); floatAt(P(e.by), '⬆️ flick!'); break;
      case 'jump': break;
      case 'save': sfx('thud', 1); bigWord(e.kind === 'catch' ? '🧤 CAUGHT!' : '🧤 SAVED!', P(e.by), e.shoutSave ? 'big' : 'good'); if(e.shoutSave){ banner('📣 Great shout — your keeper dived the right way!', 'gold'); } break;
      case 'dive': if(e.shout && !e.right && isMine(e.side)) banner('📣 Oh no — the ball went the other way!', 'bad'); break;
      case 'shout': floatAt(P((BO.keeperOf(M, e.side) || {}).i), e.s > 0 ? '📣 this way!' : '📣 that way!'); break;
      case 'egg': banner('🥚 A dino egg is rolling across the pitch!', 'gold'); break;
      case 'eggbump': sfx('thud', 0.7); floatAt(M.ball, '🥚 boing!'); break;
      case 'power': bigWord('⚡ POWER SHOT!', P(e.by), 'good'); sfx('kick', 1); break;
      case 'bounce': if(e.party && G.party){ sfx('thud', 0.5); if(FX && Math.random() < 0.35) floatAt(M.ball, pickOne(['💥 boing!', '🎉 wheee!', '🌀 wild!'])); } else did('hit', 'ball', {size: .1, often: true}); break;
      case 'post': if(!snd('metal.hit')) sfx('thud', 1); snd('crowd.aww', '', {v: .6, delay: .15}); banner(e.bar ? '🥅 Off the crossbar!' : '🥅 Off the post!', 'gold'); break;
      case 'goal': {
        const by = P(e.by), mine = isMine(e.side); sfx('roar', mine ? 1 : 0.3); sfx('whistle', 0.5);
        if(e.kind === 'nutmeg'){ if(mine) say('Nutmeg!'); break; }
        bigWord(e.golden ? '⚡ GOLDEN GOAL!' : e.own ? 'OWN GOAL!' : 'GOOOAL!', e.by >= 0 ? by : null, 'big'); banner('⚽ ' + (e.own ? 'Own goal — ' : (by.name || '?') + ' scores' + (e.assist >= 0 ? ' (pass: ' + P(e.assist).name + ')' : '') + ' — ') + e.score[0] + '–' + e.score[1], mine ? 'gold' : 'bad');
        if(FX && G.party){ bigWord('💥 POP!', null, 'drop'); confetti([BombSkins.popOf(G.party) || '🎉', '🎉', '🎊', '✨'], 30); } else if(FX && mine) confetti(['⚽', '🎉', '⭐', '🚀', '🏆'], 26);
        if(mine && !e.own) say('Goal! ' + (by.name || '')); break; }
      case 'foul': sfx('whistle', 0.8); banner('🚩 Foul by ' + P(e.by).name + ' — free kick', 'bad'); break;
      case 'card': banner('🟨 Yellow card — ' + P(e.by).name, 'bad'); break;
      case 'offside': sfx('whistle', 0.8); banner('🚩 Offside! ' + P(e.by).name + ' was past the last defender', 'bad'); break;
      case 'throwin': banner('🙌 Throw-in · ' + G.tn[e.side]); break;
      case 'corner': banner('🚩 Corner · ' + G.tn[e.side]); break;
      case 'goalkick': banner('🧤 Goal kick'); break;
      case 'free': banner('🟢 Free kick · ' + G.tn[e.side]); break;
      case 'askball': floatAt(P(e.by), '🙋 To me!'); did('ask', {v: .6}); break;
      case 'callfor': floatAt(P(e.by), Math.random() < 0.5 ? '🙋 Here!' : '🙋 Pass it!'); sfx('tap', 0.3); break;   // 🙋 bo-8: a friend near the goal calls for it
      case 'chest': sfx('thud', 0.4); floatAt(P(e.by), e.air ? '📦 Jump + chest!' : '📦 Chest control!'); break;
      case 'swap': { const me = M.players.find(p => p.ctrl >= 0), sv = G.view.mode; banner('🔁 Switch ends! You now attack ' + (sv === 'behind' ? 'the 🥅 at the top again' : me && BO.dirOf(me.side, M) > 0 ? 'to the right ▶' : '◀ to the left'), 'gold'); G.hintT = 0; break; }
      case 'half': sfx('whistle', 1); banner('⏸ Half time ' + e.score[0] + '–' + e.score[1] + ' · 💬 Coach: ' + pickOne(COACH), 'good'); break;
      case 'goldengoal': sfx('whistle', 1); bigWord('⚡ GOLDEN GOAL', null, 'flow'); banner('⚡ It\'s level — the next goal wins!', 'gold'); break;
      case 'pens': sfx('whistle', 1); bigWord('🥅 PENALTIES!', null, 'flow'); banner('🥅 Penalty shootout! ' + (isTouch() ? 'Kick 💥 when the 🎯 is where you want · in goal: tap ⬅️ / ➡️' : 'Kick K when the 🎯 is where you want · in goal: Q / E to dive'), 'gold'); break;
      case 'pen': if(e.scored === isMine(e.side)) did('clap', {v: .7}); else did('aww', {v: .5}); banner((e.scored ? '⚽ Scored! ' : '🧤 Missed! ') + 'Penalties ' + e.g[0] + '–' + e.g[1], e.scored === isMine(e.side) ? 'good' : 'bad'); break;
      case 'end': sfx('whistle', 1); setTimeout(() => sfx('whistle', 1), 260); break;
    }
  });
  GameComic._feed(evs);
}
GameParts.loaded('BlasOff_play', '24js-r+bo-lag3+bo-lag4+bo-lag5');
