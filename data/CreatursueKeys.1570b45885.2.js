
window.CreatursueKeys = (() => {
'use strict';
/* id stays for ever (saved keys hang on it) · keys: the first one is the default · never Ctrl, Alt or the Windows key · Thai keyboards work, only the place of a key counts */
const KEYS = [{id: 'go', name: 'Walk, swim', group: 'Move', keys: ['KeyW', 'ArrowUp'], hold: 1}, {id: 'back', name: 'Back', group: 'Move', keys: ['KeyS', 'ArrowDown'], hold: 1}, {id: 'left', name: 'Left', group: 'Move', keys: ['KeyA'], hold: 1}, {id: 'right', name: 'Right', group: 'Move', keys: ['KeyD'], hold: 1}, {id: 'run', name: 'Run, swim fast (loud)', group: 'Move', keys: ['ShiftLeft', 'ShiftRight'], hold: 1}, {id: 'jump', name: 'Jump, climb, swim up', group: 'Move', keys: ['Space'], hold: 1}, {id: 'low', name: 'Crouch, swim down', group: 'Move', keys: ['KeyC'], hold: 1}, {id: 'lie', name: 'Lie down', group: 'Move', keys: ['KeyZ'], hold: 1},
  {id: 'cam', name: 'Camera up, down', group: 'Camera', keys: ['KeyF', 'Mouse2']}, {id: 'snap', name: 'Take the photo', group: 'Camera', keys: ['Enter', 'Mouse0']}, {id: 'zin', name: 'Zoom in', group: 'Camera', keys: ['Equal', 'NumpadAdd']}, {id: 'zout', name: 'Zoom out', group: 'Camera', keys: ['Minus', 'NumpadSubtract']},
  {id: 'turnL', name: 'Look left', group: 'Look', keys: ['ArrowLeft'], hold: 1}, {id: 'turnR', name: 'Look right', group: 'Look', keys: ['ArrowRight'], hold: 1}, {id: 'lookU', name: 'Look up', group: 'Look', keys: ['PageUp'], hold: 1}, {id: 'lookD', name: 'Look down', group: 'Look', keys: ['PageDown'], hold: 1}, {id: 'point', name: 'Show the mouse pointer', group: 'Look', keys: ['KeyQ']},
  {id: 'map', name: 'Map on the watch', group: 'On the trip', keys: ['KeyM'], also: ['KeyN']}, {id: 'bag', name: 'Backpack', group: 'On the trip', keys: ['KeyB']}, {id: 'gear', name: 'Help, plant, use a tool', group: 'On the trip', keys: ['KeyG']}, {id: 'ride', name: 'Ride, sit down, jet', group: 'On the trip', keys: ['KeyJ']}, {id: 'engine', name: 'Engine, boat motor', group: 'On the trip', keys: ['KeyK']}, {id: 'boat', name: 'Ocean: dive, get in or out', group: 'On the trip', keys: ['KeyE']}, {id: 'home', name: 'Ocean: show the way home', group: 'On the trip', keys: ['KeyH']}, {id: 'pole', name: 'Camera under water', group: 'On the trip', keys: ['KeyU']}, {id: 'lamp', name: 'Ocean: lamp', group: 'On the trip', keys: ['KeyL']}, {id: 'time', name: 'Ocean: day or night', group: 'On the trip', keys: ['KeyT']}];
const CODE = {go: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', run: 'ShiftLeft', jump: 'Space', low: 'KeyC', lie: 'KeyZ', turnL: 'ArrowLeft', turnR: 'ArrowRight', lookU: 'PageUp', lookD: 'PageDown', cam: 'KeyF', snap: 'Enter', zin: 'Equal', zout: 'Minus', ride: 'KeyJ', engine: 'KeyK', pole: 'KeyU', gear: 'KeyG', map: 'KeyM', bag: 'KeyB', time: 'KeyT', lamp: 'KeyL', boat: 'KeyE', home: 'KeyH', point: 'KeyQ'};
const SIGN = [['.csp-cam,.csd-cam,.csv-down', 'cam'], ['.csp-crouch,.csp-dive,.csd-dn', 'low'], ['.csp-lie', 'lie'], ['.csp-jump,.csp-up,.csd-up', 'jump'], ['.csp-jeep,.csd-jet', 'ride'], ['.csp-key,.csd-motor', 'engine'], ['.csp-pole', 'pole'], ['.csp-gear,.csd-glass', 'gear'], ['.csd-ride', 'boat'], ['.csg-btn', 'bag'], ['.csw>i', 'map'], ['.csd-dusk', 'time'], ['.csd-lamp', 'lamp'], ['.csv-shut', 'snap']];
const LOOK = {speed: 1, flip: 0, use: 'mouse'}, SHORT = {'Left Shift': 'Shift', 'Right Shift': 'Shift'}, cl = (v, a, b) => v < a ? a : v > b ? b : v; let K = null; const held = {}, redo = [];
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/i.test((e.target || {}).tagName || '');
const look = () => K ? K.look : LOOK, id = e => K ? K.id(e) : (KEYS.find(a => a.keys.concat(a.also || []).includes(e.code)) || {}).id || '', label = (a, n) => K ? K.label(a, n) : '';
/* soft = a card is open: its own buttons still hear Enter and Space */
const down = (e, soft) => { if(e.ctrlKey || e.metaKey || e.altKey || typing(e)) return ''; const a = id(e); if(!a) return ''; if(e.cancelable && !soft && !(e.code === 'Enter' && /^(BUTTON|A)$/.test((e.target || {}).tagName || ''))) e.preventDefault(); held[e.code] = a; return CODE[a]; };
const up = e => { const a = held[e.code] || id(e); delete held[e.code]; return !a || Object.values(held).includes(a) ? '' : CODE[a]; }, free = () => { for(const k in held) delete held[k]; };
const has = () => !!(K && UI.keys.has()), fine = () => { try { return matchMedia('(any-hover: hover) and (any-pointer: fine)').matches; } catch(e){ return false; } };
/* how strong a drag turns the view: a finger always as before */
const drag = kind => kind === 'mouse' ? [look().speed, look().speed * (look().flip ? -1 : 1)] : [1, 1];
function signs(){ document.documentElement.classList.toggle('csk-pc', has()); if(!has()) return; for(const [s, a] of SIGN){ let t = label(a); if(/click/.test(t)) t = label(a, 1) || t; t = SHORT[t] || t; document.querySelectorAll(s).forEach(b => { if(b.dataset.kk !== t) b.dataset.kk = t; }); } }
if(window.UI && UI.keys) K = UI.keys.make({game: 'creatursue', player: '', list: KEYS, mouse: 1, pickMouse: 1, cls: 'kk-field', note: 'Move the mouse to look around, turn its wheel to zoom. Esc always gives the pointer back.', onChange: () => { free(); if(K) signs(); redo.forEach(f => f()); }});

/* ================= 🖱️ the mouse turns the view ================= */
const RAD = 0.0023, PIC = '<svg viewBox="0 0 24 32" aria-hidden="true"><rect x="2" y="2" width="20" height="28" rx="10" fill="#FFF" stroke="#33230F" stroke-width="2.4"/><path d="M11 3.2C6 3.6 3.2 7 3.2 12v1.6H11z" fill="#E8503A"/><path d="M2.5 14h19M12 2.5V14" stroke="#33230F" stroke-width="1.8"/></svg>';
function mouse(o){ const {root, cv} = o, doc = document; let on = false, no = 0, left = -9e9, auto = false, freed = false, tipT = 0, hint = '', tick = 0, press = null, took = false, block = false; const pushed = {};
  const el = (c, h) => { const d = doc.createElement('div'); d.className = c; d.innerHTML = h || ''; root.appendChild(d); return d; }, tip = el('csk-tip', PIC + '<span></span>'); tip.setAttribute('role', 'status');
  const now = () => performance.now(), can = () => look().use !== 'keys' && fine(), live = () => can() && o.live() && !(K && K.isOpen());
  const say = t => { if(hint === t) return; hint = t; tipT = 0; if(t) tip.lastElementChild.textContent = t; };
  /* a card that wants a click: the biggest piece under a few points of the picture that takes the pointer and is not one of the small buttons */
  const big = () => { const r = cv.getBoundingClientRect(); for(const fy of [0.12, 0.35, 0.5, 0.7, 0.9]) for(const fx of [0.5, 0.3, 0.7]){ let q = doc.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if(!q || q === cv || q.contains(cv)) continue; while(q.parentElement && !q.parentElement.contains(cv) && getComputedStyle(q.parentElement).pointerEvents !== 'none') q = q.parentElement; if(q.closest('#gbar,.csw')) continue; const b = q.getBoundingClientRect(); if(b.width >= 200 && b.height >= 60) return true; } return false; };
  function fail(){ if(on || now() - left < 1600) return; if(++no === 1 || !press) tipT = 0; }   /* right after Esc the browser says no for a moment: that is not a "never" */
  function lock(){ if(on || !live()) return; try { const p = cv.requestPointerLock && cv.requestPointerLock(); if(!cv.requestPointerLock) fail(); else if(p && p.catch) p.catch(fail); } catch(e){ fail(); } }
  function letGo(a){ auto = !!a; if(on) try { doc.exitPointerLock(); } catch(e){} }
  function drop(){ for(const b in pushed){ const c = pushed[b]; delete pushed[b]; o.up(c); } press = null; }
  const act = (b, v) => { if(!v){ const c = pushed[b]; if(c){ delete pushed[b]; o.up(c); } return; } let a = id('Mouse' + b.toString()) || ''; if(!K) a = ['snap', '', 'cam'][b] || ''; if(!a) return; if(a === 'snap' && !o.lens()) a = 'cam'; if(a === 'point') return point(); pushed[b] = CODE[a]; o.down(CODE[a]); };
  function point(){ if(on){ freed = true; letGo(false); } else { freed = false; lock(); } }
  doc.addEventListener('pointerlockchange', () => { const was = on; on = doc.pointerLockElement === cv; if(on === was) return; if(on){ no = 0; freed = false; drop(); if(o.took) o.took(); hint = ''; say((label('point') || 'Q') + ' shows the mouse pointer'); } else { drop(); hint = ''; if(!auto && !freed) left = now(); if(!auto && o.live()) freed = true; } });
  doc.addEventListener('pointerlockerror', () => { if(!on) fail(); });
  addEventListener('mousemove', e => { if(!on || !live()) return; const s = RAD * look().speed, x = cl(e.movementX || 0, -160, 160), y = cl(e.movementY || 0, -160, 160); if(x || y) o.look(-x * s, -y * s * (look().flip ? -1 : 1), Math.abs(x) + Math.abs(y)); });
  /* locked: every button is ours. Not locked: the left button drags as always, a short click takes the photo, the other buttons are keys */
  /* (a pointerdown that is prevented sends no mousedown, so here it is only stopped; the buttons are read from mousedown, which also knows a second button while the first is down) */
  root.addEventListener('pointerdown', e => { if(e.pointerType !== 'mouse' || !live()) return; if(on || e.target === cv && e.button){ e.stopPropagation(); return; } if(e.target !== cv) return; press = {x: e.clientX, y: e.clientY, t: now()}; freed = false; took = true; lock(); }, true);
  root.addEventListener('click', e => { if(on && e.target !== cv){ e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('mousedown', e => { if(took && !e.button){ took = false; return; }   /* the click that takes the mouse does nothing else */
    if(live() && (on || e.button && e.target === cv)){ e.preventDefault(); act(e.button, 1); } });
  addEventListener('mouseup', e => act(e.button, 0));
  addEventListener('pointerup', e => { took = false; if(e.button || !press || e.pointerType !== 'mouse') return; const p = press; press = null; if(!on && live() && o.lens() && now() - p.t < 350 && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 7){ act(0, 1); act(0, 0); } });
  root.addEventListener('contextmenu', e => { if(can() && o.live()) e.preventDefault(); });
  addEventListener('keydown', e => { if(e.repeat || !live() || typing(e) || e.ctrlKey || e.metaKey || e.altKey || id(e) !== 'point') return; point(); });
  addEventListener('blur', drop); redo.push(() => { drop(); hint = ''; });
  const api = {get on(){ return on; }, get tip(){ return tip.classList.contains('on') ? hint : ''; }, get blocked(){ return block; }, lock, letGo, point,
    step(dt){ tipT += dt; tick -= dt; if(tick <= 0){ tick = 0.25; signs(); block = live() && big(); if(on && (!live() || block)) letGo(true); else if(!on && auto && live() && !block){ auto = false; lock(); } }
      const L = live() && !block; if(L && !on) say(no ? 'Hold the left mouse button to look around' : 'Click the picture, then the mouse looks around'); tip.classList.toggle('on', L && !!hint && tipT > 0.4 && tipT < (on ? 5 : 12)); },
    stop(){ auto = false; letGo(true); auto = false; drop(); tip.classList.remove('on'); hint = ''; }};
  return api; }
/* what the ❓ card says to somebody at a computer */
const help = () => has() ? 'On a computer: click the picture, then the mouse looks around. ' + ['go', 'left', 'back', 'right'].map(a => label(a)).join(' ') + ' walk. A right click or ' + label('cam') + ' lifts the camera, a left click takes the photo, the wheel zooms. ' + label('point') + ' shows the mouse pointer again. You can change every key: gear, My keys.' : '';
return {KEYS, CODE, onChange: f => redo.push(f), get K(){ return K; }, id, label, down, up, free, has, drag, look, mouse, signs, help, player: n => { if(K) K.player(n); }, open: h => { if(K) K.open(h || {}); }};
})();
