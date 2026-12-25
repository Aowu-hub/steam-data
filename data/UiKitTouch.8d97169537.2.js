
/* ================= 👇 NEXT STEP (psw-1 — Aowu 2026-12-13 20:22: "auto-scroll only ever moves to the NEXT item", Eyes Brain Riot skipped 🎨 looks) =================
   UI.nextStep(target, from?) → the first visible step head (.section-head · .ff-lab · [data-step]) BETWEEN `from` (default: the last thing tapped)
   and `target` on the same screen, else `target` itself. Games call it before every auto-scroll after a pick:
   const w = UI.nextStep($('opt-head')); w.scrollIntoView(…)   — UiKit's mode boxes call it for their `next`. */
(function(){
  let last = null; const mark = e => { last = e.target; };
  document.addEventListener('pointerdown', mark, true); document.addEventListener('click', mark, true);
  const vis = e => e.offsetParent !== null && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  function nextStep(target, from){
    from = from || last;
    if(!target || !target.isConnected || !from || !from.isConnected || target === from || target.contains(from)) return target;
    if(!(from.compareDocumentPosition(target) & 4)) return target;   // scrolling back up: leave it
    const scr = (from.closest && from.closest('section.screen, .screen')) || document.body;
    if(!scr.contains(target)) return target;
    const h = [...scr.querySelectorAll('.section-head, .ff-lab, [data-step]')].find(h => h !== target && !h.contains(from) && !target.contains(h)
      && (from.compareDocumentPosition(h) & 4) && (h.compareDocumentPosition(target) & 4) && vis(h));
    return h || target;
  }
  if(window.UI) UI.nextStep = nextStep; else window.UI = {nextStep};
})();
/* ================= 👇 NEXT STEP END (psw-1) ================= */
// 👆 ui-noselect (ns-1): a long press (touch / pen) never selects, drags or opens the hold-menu — text boxes and .ui-selectable still work · 🖱️ rc-1: the browser's menu is off for a mouse right click as well
(function(){
  let touch = !!(window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches);
  const free = el => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"], .ui-selectable'));
  document.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch' || e.pointerType === 'pen'; }, true);
  document.addEventListener('contextmenu', e => { if(!free(e.target)) e.preventDefault(); }, true);   // 🖱️ rc-1 (Aowu 2026-12-24): a mouse too — no "Save image as…" over a game; games that listen for contextmenu still get it
  document.addEventListener('selectstart', e => { if(touch && !free(e.target)) e.preventDefault(); }, true);
  document.addEventListener('dragstart', e => { const t = e.target; if(t && t.tagName && /^(IMG|CANVAS|SVG)$/i.test(t.tagName)) e.preventDefault(); }, true);
  if(window.UI) UI.noSelect = {free, isTouch: () => touch};
})();
/* ================= 👆 NO ZOOM (nz-1 — Aowu 2026-11-13: "it shouldn't be zooming in game") =================
   • CSS: html, body{touch-action:manipulation} = no double-tap zoom anywhere (scroll still works; a game's own touch-action:none stays)
   • iPad / iPhone (Safari ignores user-scalable=no): pinch gestures + 2-finger page zoom are blocked; a 2nd tap within 300 ms on a PLAIN
     page area (not a button / link / input / canvas / [data-k] / anything clickable) is swallowed so it can't zoom
   • inputs ≥ 16 px on touch screens (iPhone zooms into smaller inputs when you type)
   • a page that really wants zoom (a photo viewer) puts class "ui-zoom-ok" on that element */
(function(){
  if (window.UI && UI.noZoom) return;
  const st = document.createElement('style'); st.id = 'ui-nozoom-css';
  st.textContent = 'html, body{touch-action:manipulation;-ms-touch-action:manipulation;}' +
    '@media (pointer:coarse){ input:not([type=range]):not([type=checkbox]):not([type=radio]), select, textarea{font-size:max(16px, 1em) !important;} }';
  (document.head || document.documentElement).appendChild(st);
  const touch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  const LOG = [];
  const okZoom = t => !!(t && t.closest && t.closest('.ui-zoom-ok'));
  const ACTIVE = 'a, button, input, select, textarea, label, canvas, svg, video, [role=button], [onclick], [data-k], [tabindex], .ui-mbtn, .chip, .btn, .sp-btn';
  if (touch) {
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => { if (okZoom(e.target)) return; e.preventDefault(); LOG.push(ev); }, {passive: false}));
    document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1 && e.cancelable && !okZoom(e.target)) { e.preventDefault(); LOG.push('pinch'); } }, {passive: false});   // games read pointer events, so their own 2-finger moves still work
    let last = 0;
    document.addEventListener('touchend', e => {
      const now = performance.now(), t = e.target, quick = now - last < 300; last = now;
      if (!quick || okZoom(t) || (e.touches && e.touches.length) || !e.cancelable) return;
      if (t && t.closest && t.closest(ACTIVE)) return;            // games + buttons keep their fast double taps
      e.preventDefault(); LOG.push('dbltap');
    }, {passive: false});
  }
  window.UI = window.UI || {};
  UI.noZoom = {touch: touch, log: LOG, viewport: () => { const m = document.querySelector('meta[name=viewport]'); return m ? m.content : ''; }};
})();
/* ================= 👆 NO ZOOM END (nz-1) ================= */
/* ================= 🔍 NO LOUPE (lp-1 — Aowu 2026-12-12 08:07: "long touch magnify need to be remove completely from all game") =================
   iPhone / iPad Safari can still pop the round 🔍 magnifier (loupe) on a game even with user-select:none (WebKit bugs 231161 + 296492):
   • "tap-and-a-half" = a tap, then a press-and-hold in the same spot (very common when tapping a pad / board fast) — CSS can't stop it
   • a long press on a no-scroll game surface (stage / canvas / pad: touch-action:none on it or a parent)
   Fix: on those two touches only, touchstart is preventDefault-ed (no loupe, no selection, no callout) AFTER the game's own handlers ran,
   and a short tap is given back as mousedown → mouseup → click (Safari drops them once touchstart is cancelled), so buttons still work.
   Pointer events (what games read) are never touched. Never on: text boxes / select / contenteditable / .ui-selectable / .ui-zoom-ok /
   .ui-loupe-ok (a page that wants the real thing puts that class on the element), nor when the game already cancelled the touch itself.
   📜 lp-2 (Aowu 2026-12-25 "traps + recipe cannot scroll"): a scrolling list inside a touch-action:none stage is left alone too.
   Scroll lists keep scrolling: a flick is not a tap, and only a press within 48 px / 450 ms of the last TAP counts as tap-and-a-half.
   UI.noLoupe = {log, free(el), still(el), off(), on()} for tests. */
(function(){
  window.UI = window.UI || {};
  if (UI.noLoupe) return;
  const touchDev = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  const LOG = [];
  let OFF = false, last = null, P = null;   // last = the last real tap {t, x, y} · P = the touch we cancelled
  const FREE = 'input, textarea, select, option, [contenteditable="true"], [contenteditable=""], .ui-selectable, .ui-zoom-ok, .ui-loupe-ok';
  const free = el => !!(el && el.closest && el.closest(FREE));
  // 📜 lp-2: a list that really scrolls ends the walk (as in the browser's own touch-action rule), so a list INSIDE a no-scroll stage can be scrolled
  const scrolls = (n, s) => (/auto|scroll/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) || (/auto|scroll/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1);
  const still = el => { for (let n = el, i = 0; n && n.nodeType === 1 && i < 14; n = n.parentElement, i++) { try { const s = getComputedStyle(n); if (s.touchAction === 'none') return true; if (scrolls(n, s)) return false; } catch (e) { return false; } } return false; };
  const elOf = t => t && t.nodeType === 1 ? t : (t && t.parentElement) || null;
  const pt = (e, id) => { const l = e.changedTouches || []; for (let i = 0; i < l.length; i++) if (id == null || l[i].identifier === id) return l[i]; return null; };
  function start(e){
    if (OFF || !e.cancelable) return;
    const t = pt(e), el = elOf(e.target), now = performance.now();
    if (!t || !el || free(el)) return;
    if (e.defaultPrevented) { P = null; return; }   // the game already owns this touch (it gets no click from Safari either)
    const x = t.clientX, y = t.clientY;
    const half = !!(last && now - last.t < 450 && Math.hypot(x - last.x, y - last.y) < 48 && e.touches.length === 1);
    const stage = !half && still(el);
    if (!half && !stage) return;
    e.preventDefault(); LOG.push(half ? 'half' : 'stage');
    P = {id: t.identifier, x, y, t: now, el, moved: false};
  }
  function move(e){ if (!P) return; const t = pt(e, P.id); if (t && Math.hypot(t.clientX - P.x, t.clientY - P.y) > 12) P.moved = true; }
  function end(e){
    const t = pt(e), now = performance.now();
    if (!t) return;
    if (P && t.identifier === P.id) {
      const p = P; P = null;
      if (e.type === 'touchcancel' || p.moved || now - p.t > 800 || e.defaultPrevented) { last = null; return; }
      const tgt = p.el.isConnected ? p.el : document.elementFromPoint(t.clientX, t.clientY);
      if (tgt) { const o = {bubbles: true, cancelable: true, view: window, detail: 1, clientX: t.clientX, clientY: t.clientY, screenX: t.screenX, screenY: t.screenY, button: 0};
        try { ['mousedown', 'mouseup', 'click'].forEach(k => { const ev = new MouseEvent(k, o); ev.__uiLoupe = true; tgt.dispatchEvent(ev); }); LOG.push('click'); } catch (err) {} }
      last = {t: now, x: t.clientX, y: t.clientY};
      return;
    }
    if (e.type === 'touchend') {   // remember a real tap (short + still) for the tap-and-a-half check
      const s = e.__lpS; last = (s && now - s.t < 500 && Math.hypot(t.clientX - s.x, t.clientY - s.y) < 12) ? {t: now, x: t.clientX, y: t.clientY} : null;
    }
  }
  const S = {};   // touch id → where / when it started (for "was it a tap")
  if (touchDev) {
    document.addEventListener('touchstart', e => { const t = pt(e); if (t) S[t.identifier] = {t: performance.now(), x: t.clientX, y: t.clientY}; }, {capture: true, passive: true});
    window.addEventListener('touchstart', start, {passive: false});          // bubble phase on window = after the game's own handlers
    window.addEventListener('touchmove', move, {passive: true});
    const fin = e => { const t = pt(e); if (t) { e.__lpS = S[t.identifier]; delete S[t.identifier]; } end(e); };
    window.addEventListener('touchend', fin, {passive: true});
    window.addEventListener('touchcancel', fin, {passive: true});
  }
  UI.noLoupe = {touch: touchDev, log: LOG, free, still, off: () => { OFF = true; }, on: () => { OFF = false; }};
})();
/* ================= 🔍 NO LOUPE END (lp-1) ================= */
/* ================= 🕹️ STICK MATHS (js-1 — ✨ Polish chat 2026-12-23, Aowu "recheck Joystick logic … to match global standard") =================
   For ANALOG games (speed follows the thumb). Direction games keep UI.stickAxes / UI.stickDir (UiKit).
   • UI.stickMove(v, {dead, runAt, was}) — v from UI.stickTracker → {x, y, m, run}: a round dead zone where the thumb landed (10 % of the ring's radius), then the speed
     grows smoothly from 0 (no jump at its rim), m 0…1, |(x, y)| = m · run = the thumb is ≥ 70 % of a radius from where it landed (stays on until < 58 %; was = the last run).
   • UI.stickFloat({R, dead, box}) — for a 3D game that draws its own ring where the thumb lands: start(x, y) · at(x, y) →
     {x, y, m, cx, cy (the ring's centre), dx, dy (the knob from it)}: same dead zone, the ring trails a finger past its rim and stays whole inside box() → {l, t, r, b}. */
(function(){
  if (!window.UI) return;
  const ramp = (d, dead) => d <= dead ? 0 : Math.min(1, (d - dead) / (1 - dead));
  UI.stickMove = function(v, o){ o = o || {}; const L = v.L || 0.24, a = Math.hypot(v.x, v.y), out = v.ax == null ? a : Math.hypot(v.ax, v.ay);   // a plain {x, y} works too
    const m = Math.min(ramp(a, 0.15), v.live ? 1 : ramp(out / L, Math.min(0.8, (o.dead == null ? 0.1 : o.dead) / L)));   // out of the dead zone a thumb that relaxes a little keeps going
    return {x: a ? v.x / a * m : 0, y: a ? v.y / a * m : 0, m, run: m > 0 && out >= (o.runAt || 0.7) - (o.was ? 0.12 : 0)}; };
  UI.stickFloat = function(o){ const R = o.R, dead = o.dead == null ? 0.12 : o.dead; let ox = 0, oy = 0, cx = 0, cy = 0;
    const keep = () => { const b = o.box && o.box(); if (!b) return; cx = Math.max(b.l + R, Math.min(b.r - R, cx)); cy = Math.max(b.t + R, Math.min(b.b - R, cy)); };
    const at = (x, y) => { let dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy);
      if (d > R) { const k = 1 - R / d; ox += dx * k; oy += dy * k; cx += dx * k; cy += dy * k; keep(); dx = x - ox; dy = y - oy; d = R; }
      const m = ramp(d / R, dead); return {x: d ? dx / d * m : 0, y: d ? dy / d * m : 0, m, cx, cy, dx, dy}; };
    return {start(x, y){ ox = cx = x; oy = cy = y; keep(); return at(x, y); }, at}; };
})();
/* ================= 🕹️ STICK MATHS END (js-1) ================= */
