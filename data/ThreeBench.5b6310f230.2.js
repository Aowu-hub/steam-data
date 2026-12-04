
(function(){
'use strict';
const VERSION = '3d-k1b';
window.ThreeBench = {version: VERSION, make(K, o){
const {$, T, MT, PERF, LOOK, hitch, toast, sound, renderer, scene, cv} = K;
o = Object.assign({title: '🤖 3DKit autopilot', steps: [1, 3, 6, 10, 16], sec: 60, acts: [], phases: [], hint: () => {}, begin: () => {}, end: () => {}, phaseEnd: () => {}, stepStart: () => {}, look: () => ({}),
  poly: () => LOOK.poly, keepPoly: () => LOOK.poly, setPoly: () => {}, cost: null, costLine: () => '', picName: 'autopilot'}, o || {});
const S = {on: false, stop: false, clock: 0, waiters: [], res: [], cur: null, si: 0, steps: [], sec: 60, dl: Infinity, did: new Set(), hops: 0, hopIds: [], cost: null, t0: 0, t1: 0, stopped: false, phase: '', act: '', worst: [], pic: 0};
const AP_STOP = {stop: 1}, AP_PHASE = {phase: 1};
const tick = () => new Promise(r => S.waiters.push(r));
function chk(){ if(S.stop) throw AP_STOP; if(S.clock > S.dl) throw AP_PHASE; }
async function wait(s){ const end = S.clock + s; while(S.clock < end){ chk(); await tick(); } }
async function until(fn, s){ const end = S.clock + s; while(S.clock < end){ chk(); if(fn()) return true; await tick(); } return false; }
function ctx(){ hitch.ctx = (S.phase || '') + (S.act ? ' · ' + S.act : ''); }
const did = k => { S.did.add(k); S.act = k; ctx(); };
const hop = id => { S.hops++; S.hopIds.push(id); };
/* 🕹️ the stick, exactly like a kid: the inverse of a camera-relative stick (UiKit pad) */
const _af = new T.Vector3();
function steer(tx, tz){ const H = o.hero(), IN = o.input, c = o.cam(); c.getWorldDirection(_af); _af.y = 0; _af.normalize(); let dx = tx - H.x, dz = tz - H.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  IN.sx = dx * -_af.z + dz * _af.x; IN.sy = -(dx * _af.x + dz * _af.z); IN.m = 1; }
/* 🧭 the feet: A* path (ThreeKit nav) then steer along it; stuck for 1 s → plan again */
async function go(x, z, stop, s){ const H = o.hero(), IN = o.input, end = S.clock + s; let path = o.nav.path(H.x, H.z, x, z, stop), k = 0, lx = H.x, lz = H.z, lt = S.clock; if(!path) return false;
  try { while(S.clock < end){ chk(); if(Math.hypot(x - H.x, z - H.z) <= stop + 0.05) return true;
      k = K.pathAim(path, k, H.x, H.z); const w = path[Math.min(k, path.length - 1)]; steer(w[0], w[1]);
      if(S.clock - lt > 1){ if(Math.hypot(H.x - lx, H.z - lz) < 0.25){ path = o.nav.path(H.x, H.z, x, z, stop) || path; k = 0; } lx = H.x; lz = H.z; lt = S.clock; }
      await tick(); } return false; } finally { IN.m = 0; } }
async function phase(fn, untilT, label){ S.dl = untilT; S.phase = label || ''; S.act = ''; ctx(); o.hint('🤖 Autopilot is playing — hands off! (⏹ Stop)');
  try { await fn(B); } catch(e){ if(e !== AP_PHASE) throw e; } finally { S.dl = Infinity; if(o.input) o.input.m = 0; o.phaseEnd(); } }

/* ---------- 📊 one row per step ---------- */
/* 🗑️ 3d-k1b: heap per step from ThreeKit's heap watch — the end number alone hid the story (Aowu's PC: 30 → 124 → 141 → 75 MB = big clean-ups, not a leak) */
const heapRow = () => { const h = hitch.heapStat ? hitch.heapStat() : null; return h ? {heapPeak: h.peak, gcs: h.gcs, gcMB: h.gcMB, bigMB: h.bigMB} : {}; };
const heapTxt = r => r.heap ? ' · ' + r.heap + ' MB' + (r.heapPeak > r.heap ? ' (peak ' + r.heapPeak + (r.gcs ? ' · 🗑️ ' + r.gcs + '× ' + r.gcMB + ' MB' : '') + ')' : r.gcs ? ' (🗑️ ' + r.gcs + '× ' + r.gcMB + ' MB)' : '') : '';
const heapMB = () => { try { return performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0; } catch(e){ return 0; } };
function gpuMs(){ try { const c = o.cam(); return K.med([K.timedBatch(8, c).ms, K.timedBatch(8, c).ms, K.timedBatch(8, c).ms]); } catch(e){ return 0; } }
function stepRow(c, partial){ const d = c.dts, n = d.length; if(n < 10) return null; const tot = d.reduce((s, x) => s + x, 0), srt = d.slice().sort((a, b) => b - a);
  return {step: c.step, fps: Math.round(n * 1000 / tot), low: Math.round(1000 / srt[Math.floor(n * 0.01)]), worst: Math.round(srt[0]), calls: Math.round(c.calls / n), callsMax: c.callsMax, callsAt: c.callsAt, tris: Math.round(c.tris / n), trisMax: c.trisMax,
    gpu: Math.round(gpuMs() * 10) / 10, heap: heapMB(), ...heapRow(), build: LOOK.buildMs || 0, sec: Math.round(tot / 1000), partial: !!partial}; }
/* 🏁 3d-k1: the ceiling looks at the 1 % low too (Aowu's PC: avg 105 but 1 % low 39 = hitches) */
function ceil(){ const r = S.res.find(x => x.fps < 55 || x.low < 40);
  if(!r) return S.res.length ? {s: 'none', l: 'none — ×' + S.res[S.res.length - 1].step + ' still ≥ 55 fps (1 % low ≥ 40)'} : {s: '—', l: '—'};
  return r.fps < 55 ? {s: '×' + r.step, l: '🧱 ×' + r.step + ' (first step under 55 fps)'} : {s: '×' + r.step + ' (1 % low ' + r.low + ')', l: '🧱 ×' + r.step + ' (1 % low ' + r.low + ' < 40 — hitches, see 🔎)'}; }
function line(){ return S.res.map(r => '×' + r.step + ' ' + r.fps + '/' + r.low).join(' · ') + ' fps · ceiling ' + ceil().s; }
const missing = () => o.acts.filter(k => !S.did.has(k));
const runMin = () => Math.round(((S.on ? S.clock : S.t1) - S.t0) / 6) / 10;   /* 3d-k1: frozen at the end (was counting until 📤 — "216.4 min") */

/* ---------- ▶ run ---------- */
async function run(a){ a = a || {}; const steps = a.steps || o.steps, sec = a.stepSec || o.sec, keepPoly = o.keepPoly(), btn = o.button;
  Object.assign(S, {on: true, stop: false, stopped: false, res: [], did: new Set(), hops: 0, hopIds: [], cost: null, steps, sec, t0: S.clock, t1: S.clock, worst: [], phase: '', act: ''}); PERF.heat = '';
  MT.block = true; MT.label = label; hitch.reset(); hitch.rec = () => !!(S.cur && S.cur.rec && !LOOK.busy);
  o.begin(); $('perf').classList.add('hidden'); MT.open = false; document.body.classList.add('auto');
  if(btn){ btn.dataset.was = btn.innerHTML; btn.innerHTML = '⏹<span class="lb"> Stop</span>'; btn.classList.add('on'); }
  let err = null;
  try { for(let i = 0; i < steps.length; i++){ S.si = i; const st = steps[i]; hitch.step = st;
      toast('🤖 🧱 ×' + st + ' · step ' + (i + 1) + ' of ' + steps.length, 1500); await wait(0.05); if(hitch.heapReset) hitch.heapReset(); o.stepStart(i);   /* 🗑️ the step's heap counts from BEFORE its 🧱 rebuild */ if(st !== o.poly()) o.setPoly(st); else MT.skip = 2;
      const t0 = S.clock; S.cur = {step: st, dts: [], calls: 0, callsMax: 0, callsAt: '', tris: 0, trisMax: 0, rec: false};
      await wait(Math.min(2, sec * 0.05)); S.cur.rec = true;   /* settle: the rebuild hitch never counts */
      for(const [fn, share, lbl] of o.phases) await phase(fn, t0 + (share >= 1 ? sec - 0.3 : sec * share), lbl);
      S.cur.rec = false; const r = stepRow(S.cur); if(r) S.res.push(r); S.cur = null; }
    S.phase = '⏱️ cost'; S.act = ''; ctx();
    if(keepPoly !== o.poly()) o.setPoly(keepPoly); if(o.cost){ o.hint('⏱️ Measuring each layer at 🧱 ×' + keepPoly + '…'); await wait(1); S.cost = await o.cost(); } }
  catch(e){ if(e === AP_STOP){ S.stopped = true; if(S.cur && S.cur.rec && S.cur.dts.length > 300){ const r = stepRow(S.cur, true); if(r) S.res.push(r); } } else { err = e; console.error(e); } }
  finally { S.on = false; S.t1 = S.clock; S.cur = null; if(o.input) o.input.m = 0; S.worst = hitch.top(5); hitch.rec = null; hitch.ctx = ''; hitch.step = ''; MT.block = false; MT.label = null;
    if(keepPoly !== o.poly()) o.setPoly(keepPoly); o.end(); if(btn){ btn.innerHTML = btn.dataset.was || btn.innerHTML; btn.classList.remove('on'); } document.body.classList.remove('auto'); o.hint();
    if(S.t1 - S.t0 >= 290) MT.heatAsked = true; if(S.res.length) card(); else toast(err ? '🤖 Autopilot hit a snag — try again' : '🤖 Autopilot stopped', 2200); } }
function start(a){ if(S.on || LOOK.busy) return; sound('tap'); run(a); }
function stop(){ if(!S.on) return; S.stop = true; sound('tap'); }
addEventListener('keydown', e => { if(e.code === 'Escape' && S.on) stop(); });
function label(){ const all = S.steps.length * S.sec, left = Math.max(0, all - (S.clock - S.t0)), mm = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
  return '🤖 ×' + (S.steps[S.si] || '') + ' · ' + (S.si + 1) + '/' + S.steps.length + ' · ' + mm + ' · ' + MT.fps + ' fps'; }

/* ---------- every frame (ThreeKit loop hook): the game clock · step stats · where the max draw calls happened ---------- */
function frame(rawMs){ const dt = Math.min(rawMs, 50) / 1000;   /* GAME time (the sim caps dt at 50 ms too): every device plays the identical script; under 20 fps it just takes longer */
  S.clock += dt; const w = S.waiters; S.waiters = []; w.forEach(f => f());
  const c = S.cur; if(c && c.rec && !LOOK.busy){ c.dts.push(rawMs); c.calls += MT.calls; c.tris += MT.tris; if(MT.calls > c.callsMax){ c.callsMax = MT.calls; c.callsAt = hitch.ctx + (o.view ? ' · ' + o.view() : ''); } c.trisMax = Math.max(c.trisMax, MT.tris); } }
K.LOOP.hooks.push(frame);

/* ---------- 📊 the result card (one sheet, never scrolls) ---------- */
function head(){ const lk = o.look(); return '📱 ' + K.devName() + ' · ' + innerWidth + '×' + innerHeight + ' @' + (window.devicePixelRatio || 1) + ' · 🔍×' + PERF.pr + ' · ' + (lk.name || '🎛️ custom') + (lk.why ? ' (auto: ' + lk.why + ')' : ''); }
function actsLine(){ const m = missing(); return '🎬 ' + (o.acts.length - m.length) + '/' + o.acts.length + ' acts' + (m.length ? ' (missing: ' + m.join(', ') + ')' : ''); }
function text(){ const c = S.cost, mx = S.res.reduce((b, r) => r.callsMax > (b ? b.callsMax : -1) ? r : b, null);
  return [o.title + ' (' + VERSION + ')', head()]
    .concat(S.res.map(r => '×' + r.step + ' ' + r.fps + '/' + r.low + ' fps · worst ' + r.worst + ' ms · ' + r.calls + 'c (max ' + r.callsMax + ') · ' + Math.round(r.tris / 1000) + 'k△ · GPU ' + r.gpu + ' ms' + heapTxt(r) + (r.partial ? ' (stopped)' : '')))
    .concat(['🏁 ceiling ' + ceil().l, c ? o.costLine(c) : '⏱️ —',
      '🔥 ' + (PERF.heat || '?') + ' · ' + actsLine() + ' · hops ' + S.hops + ' · ' + runMin() + ' min',
      mx ? '📞 max ' + mx.callsMax + ' calls at ×' + mx.step + ': ' + (mx.callsAt || '—') : '']
    .concat(S.worst.slice(0, 3).map(w => '🔎 ' + hitch.line(w)))).filter(Boolean).join('\n').slice(0, 990); }
function card(){ const el = $('perf'), c = S.cost, band = f => f >= 55 ? 'g' : f >= 40 ? 'y' : 'r', m = missing();
  el.dataset.kind = 'auto';
  el.innerHTML = '<h3>🤖 Autopilot — ' + (S.stopped ? 'stopped early' : S.res.length + (S.res.length === 1 ? ' step' : ' steps') + ' done') + '</h3>' +
    '<table class="ap"><tr><th>🧱</th><th>fps</th><th>1 %</th><th>worst</th><th>calls</th><th>△</th><th>GPU</th><th class="hp">heap</th></tr>' +
    S.res.map(r => '<tr class="' + band(r.fps) + '"><td>×' + r.step + (r.partial ? '…' : '') + '</td><td><b>' + r.fps + '</b></td><td' + (r.low < 40 ? ' class="lo"' : '') + '>' + r.low + '</td><td>' + r.worst + ' ms</td><td>' + r.calls + '</td><td>' + Math.round(r.tris / 1000) + 'k</td><td>' + r.gpu + ' ms</td><td class="hp"' + (r.gcs ? ' title="🗑️ ' + r.gcs + ' clean-ups · ' + r.gcMB + ' MB"' : '') + '>' + (r.heap ? r.heap + (r.heapPeak > r.heap ? '<small>/' + r.heapPeak + '</small>' : '') + ' MB' + (r.bigMB ? ' 🗑️' : '') : '—') + '</td></tr>').join('') + '</table>' +
    '<p class="ap-c">🏁 Ceiling: <b>' + ceil().l + '</b> · ' + (o.look().name || '🎛️ custom') + ' · 🔍×' + PERF.pr + (m.length ? ' · 🎬 missing ' + m.join(', ') : '') + '</p>' +
    (S.worst.length ? '<div class="ap-w">' + S.worst.slice(0, 3).map(w => '<div>🔎 ' + hitch.line(w).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</div>').join('') + '</div>' : '') +
    (c ? '<p class="ap-k">' + o.costLine(c, 6) + '</p>' : '') +
    '<div class="row ap-h"><span>🔥 How warm is the phone?</span>' + ['🙂 cool', '😐 warm', '🥵 hot'].map(h => '<button class="chip' + (PERF.heat === h ? ' on' : '') + '" data-h="' + h + '">' + h.split(' ')[0] + '<span class="lb"> ' + h.split(' ')[1] + '</span></button>').join('') + '</div>' +
    '<div class="row"><button class="chip" id="ap-copy">📋 Copy</button><button class="chip on" id="ap-send">📤 Send</button><button class="chip" id="ap-pic">📸 Picture</button><button class="chip" id="ap-x">✕</button></div>' +
    '<div id="ap-shot" class="hidden"><img alt="autopilot results"><p>📸 Hold the picture to save it</p><button class="chip" id="ap-back">◀ Back</button></div>';
  el.classList.remove('hidden'); MT.open = true;
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { PERF.heat = b.dataset.h; MT.heatAsked = true; card(); });
  $('ap-x').onclick = () => { el.classList.add('hidden'); MT.open = false; };
  $('ap-copy').onclick = () => K.copy(text()); $('ap-send').onclick = () => K.send(text());
  $('ap-pic').onclick = picture; $('ap-back').onclick = () => $('ap-shot').classList.add('hidden'); }
/* 📸 the 3D view + the results as one picture → share sheet (iPhone) or a picture to hold / save */
function picture(){ const lines = text().split('\n'), W = 1080, lh = 34, H0 = 600, Hh = H0 + 40 + lines.length * lh + 30, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d');
  g.fillStyle = '#F4F7FB'; g.fillRect(0, 0, W, Hh);
  try { renderer.render(scene, o.cam()); const s = Math.max(W / cv.width, H0 / cv.height), w = cv.width * s, h = cv.height * s; g.drawImage(cv, (W - w) / 2, (H0 - h) / 2, w, h); } catch(e){}
  g.fillStyle = '#2B2238'; g.font = '700 26px ui-monospace, Menlo, monospace'; lines.forEach((l, i) => g.fillText(l.slice(0, 74), 30, H0 + 50 + i * lh));
  c.toBlob(b => { if(!b) return toast('📸 Could not make the picture'); const f = new File([b], 'threebench-' + o.picName + '.png', {type: 'image/png'});
    try { if(navigator.canShare && navigator.canShare({files: [f]})) return navigator.share({files: [f], title: o.title}).catch(() => shot(b)); } catch(e){}
    shot(b); }, 'image/png'); }
function shot(b){ const s = $('ap-shot'), im = s.querySelector('img'); if(im.src) URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(b); s.classList.remove('hidden'); S.pic = b.size; }

const next = async () => { chk(); await tick(); };   /* one frame (and the stop / phase-end check) */
const B = {S, start, stop, wait, until, next, go, steer, did, hop, left: () => S.dl - S.clock, line, text, card, ceil, missing, get on(){ return S.on; }, get clock(){ return S.clock; }};
return B; }};
})();
