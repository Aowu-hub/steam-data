
window.Maze3DKeys = (() => {
'use strict';
const redo = [];
const K = UI.keys.make({game: 'maze3d', player: '', cls: 'kk-tam', mouse: 1, pickMouse: 1, onChange: () => redo.forEach(f => f()), list: [
  {id: 'go', name: 'Walk forward', group: 'Walk', keys: ['KeyW', 'ArrowUp'], hold: 1}, {id: 'left', name: 'Walk left', group: 'Walk', keys: ['KeyA', 'ArrowLeft'], hold: 1}, {id: 'back', name: 'Walk back', group: 'Walk', keys: ['KeyS', 'ArrowDown'], hold: 1}, {id: 'right', name: 'Walk right', group: 'Walk', keys: ['KeyD', 'ArrowRight'], hold: 1}, {id: 'slow', name: 'Walk slowly', group: 'Walk', keys: ['ShiftLeft', 'ShiftRight'], hold: 1},
  {id: 'use', name: 'Climb, jump, crawl, open', group: 'Explore', keys: ['Space', 'Mouse0'], also: ['KeyE']}, {id: 'lens', name: 'Survey goggles', group: 'Explore', keys: ['KeyG']},
  {id: 'map', name: 'Read the map', group: 'Stop and read', keys: ['KeyM', 'Mouse2']}, {id: 'watch', name: 'Read the watch', group: 'Stop and read', keys: ['KeyT']}, {id: 'pause', name: 'Pause', group: 'Stop and read', keys: ['Escape'], fixed: 1}]});
const cl = (v, a, b) => v < a ? a : v > b ? b : v, TURN = 0.0023;   /* radians a mouse pixel, as in Gearide */
const walkKeys = () => ['go', 'left', 'back', 'right'].map(i => K.label(i)).join(' '), useMouse = () => K.look.use !== 'keys';
const help = () => 'On a computer: ' + walkKeys() + ' walk, ' + K.label('use') + ' climbs, jumps and opens, ' + K.label('map') + ' is the map and ' + K.label('watch') + ' the watch. ' + (useMouse() ? 'Click the maze once, then the mouse looks around. Esc gives the mouse back. ' : 'Hold the mouse button and drag to look around. ') + 'You can change all keys: gear, My keys.';
const signs = hud => { const on = UI.keys.has(), put = (s, id) => hud.querySelectorAll(s).forEach(b => { if(on) b.dataset.key = K.label(id); else delete b.dataset.key; }); put('.m3-climb,.m3-act', 'use'); put('.m3-map', 'map'); put('.m3-watch', 'watch'); put('.m3-lens', 'lens'); };

function mouse(o){ const cv = o.cv, now = () => performance.now(), can = () => useMouse() && matchMedia('(hover: hover) and (pointer: fine)').matches;
  let on = false, mine = false, want = false, no = 0, asked = 0, byHand = false, freed = -1e9, ex = null, last = -1e9, shut = true, hx = 0, hy = 0, ht = 0;
  /* a click that gets no lock, long after the last one ended = this browser or this frame forbids it. Right after Esc every browser says no for a second: that does not count */
  const fail = () => { if(!asked) return; const real = byHand && asked - freed > 2000; asked = 0; if(real) no++; };
  function ask(hand){ if(on || no > 1 || !can()) return; if(!cv.requestPointerLock){ no = 2; return; } asked = now(); byHand = !!hand; try { const p = cv.requestPointerLock(); if(p && p.catch) p.catch(fail); } catch(e){ fail(); } }
  function release(){ if(!on) return; mine = true; document.exitPointerLock(); }
  document.addEventListener('pointerlockerror', fail);
  document.addEventListener('pointerlockchange', () => { const was = on; on = document.pointerLockElement === cv; if(on){ asked = 0; no = 0; ex = null; if(!was && o.took && !want) o.took(); want = true; if(o.block()) release(); } else if(was){ freed = now(); const esc = !mine; mine = false; if(esc && !o.block()) o.pause(); } });
  addEventListener('mousemove', e => { if(!o.live() || !can() || (!on && e.target !== cv)){ ex = null; return; } const s = TURN * K.look.speed, dx = cl(e.movementX || 0, -160, 160), dy = cl(e.movementY || 0, -160, 160); last = now();
    o.turn(-dx * s, on || no ? -dy * s * 1.5 * (K.look.flip ? -1 : 1) : 0);   /* before the first click only left and right, so the way from a button to the maze never ends in the sky */
    if(!on){ const r = cv.getBoundingClientRect(); ex = (e.clientX - r.left) / r.width; } });
  cv.addEventListener('mouseleave', () => { ex = null; });
  return {get on(){ return on; }, get no(){ return no; }, can, release, ask,
    holds: () => on || now() - last < 3000,
    down(e){ try { window.focus(); } catch(x){}   /* the app sits in Google's frame: a click that is a key gives that frame no keyboard by itself */
      hx = e.clientX; hy = e.clientY; ht = e.timeStamp; if(on) return; if(e.button === 0) ask(true); if(no) try { cv.setPointerCapture(e.pointerId); } catch(x){} },   /* no lock here: a held button follows the mouse past the edge of the page */
    /* does this press of a mouse button count as its key? The click that takes the mouse doesn't. Without a lock a left click counts when you let go without dragging */
    click(e, id, down){ if(!useMouse()) return false; if(on) return down; if(e.button !== 0) return down; return !!no && !down && e.timeStamp - ht < 350 && Math.hypot(e.clientX - hx, e.clientY - hy) < 7; },
    step(dt){ const b = o.block(); if(b){ release(); ex = null; } else if(shut && want) ask(); shut = b;
      if(!on && no && ex != null && o.live()){ const k = ex < 0.1 ? (ex - 0.1) * 10 : ex > 0.9 ? (ex - 0.9) * 10 : 0; if(k){ last = now(); o.turn(-cl(k, -1, 1) * 2.2 * Math.min(0.05, dt), 0); } } }}; }
return {K, mouse, signs, help, walkKeys, useMouse, redo};
})();
