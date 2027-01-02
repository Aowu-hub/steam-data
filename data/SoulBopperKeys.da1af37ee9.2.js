
/* 🎮 game controllers: the same two buttons for every controller */
const DEFAULT_PAD = {plant: 0, skill: 2}, PADCFG = Object.assign({}, DEFAULT_PAD), PAD_NAMES = ['A / ✕', 'B / ○', 'X / □', 'Y / △', 'L1', 'R1', 'L2', 'R2', 'Select', 'Start'];
let padWho = '', padWait = null;
function loadPads(p){ padWho = p || ''; let v = null; try{ v = JSON.parse(localStorage.getItem('sp_soulbopper_pads:' + padWho) || 'null') || (JSON.parse(localStorage.getItem('sp_soulbopper_keys:' + padWho) || 'null') || {}).pad; }catch(e){} Object.assign(PADCFG, DEFAULT_PAD, v || {}); }
function savePads(){ try{ localStorage.setItem('sp_soulbopper_pads:' + padWho, JSON.stringify(PADCFG)); }catch(e){} }
function padsNow(){ try{ return Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter(Boolean); }catch(e){ return []; } }
const KEY_PADS = {name: 'Game controllers', k: 5, html: () => { const pads = padsNow(), btn = a => '<button type="button" data-sound="none" class="' + (padWait === a ? 'on' : '') + '" data-pa="' + a + '">' + (padWait === a ? 'Press a button' : (a === 'plant' ? 'Plant: ' : 'Skill: ') + PAD_NAMES[PADCFG[a]]) + '</button>';
  return '<p>Controller 1 is Player 1, controller 2 is Player 2. The stick or the arrows on it move you.</p><div class="kk-pads">' + (pads.length ? pads.map((p, i) => '<b style="--s:' + ['#FF8C38', '#5AA2FF', '#38D68C', '#D27BFF'][i % 4] + '">' + (i + 1) + ' is Player ' + (i % 4 + 1) + '</b>').join('') : '<span>No controller yet. Plug one in and press a button on it.</span>') + '</div><div class="kk-pads">' + btn('plant') + btn('skill') + '</div>'; },
  on: box => box.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => { padWait = b.dataset.pa; KB.paint(); padCapture(); })};
function padCapture(){ if(!padWait) return; if(!KB.isOpen()){ padWait = null; return; }
  for(const p of padsNow()) for(let b = 0; b < Math.min(10, p.buttons.length); b++) if(p.buttons[b] && p.buttons[b].pressed){ const other = padWait === 'plant' ? 'skill' : 'plant'; if(PADCFG[other] === b) PADCFG[other] = PADCFG[padWait]; PADCFG[padWait] = b; padWait = null; savePads(); KB.paint(); renderHow(); UISound.play('success'); return; }
  requestAnimationFrame(padCapture); }
window.addEventListener('gamepadconnected', () => KB.paint && KB.isOpen() && KB.paint());
const KB = UI.keys.make({game: 'soulbopper', player: '', cls: 'kk-bomb', extra: KEY_PADS, onReset: () => { padWait = null; Object.assign(PADCFG, DEFAULT_PAD); savePads(); }, drop: () => window.dispatchEvent(new Event('blur')),
  old: p => { const k = JSON.parse(localStorage.getItem('sp_soulbopper_keys:' + p) || 'null'); return k && (k.k || k); },
  note: 'Playing alone? The arrows, W A S D, Space and Shift all work for you too. No number pad? Pick other keys for Player 2.',
  onChange: () => { if($('scr-menu') && !$('scr-menu').classList.contains('hidden')) buildSeats(); renderHow(); const l = G && document.querySelector('#scr-play .legend'); if(l) l.innerHTML = legendHtml(); },
  list: UI.keys.seats({who: ['Player 1', 'Player 2', 'Player 3', 'Player 4'], acts: [['up', 'Up', 'Walk'], ['left', 'Left', 'Walk'], ['down', 'Down', 'Walk'], ['right', 'Right', 'Walk'], ['plant', 'Plant a bomb', 'Play'], ['skill', 'Skill', 'Play']], keys: [
    {up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', plant: 'KeyF', skill: 'KeyT'},
    {up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', plant: 'Numpad2', skill: 'Numpad6'},
    {up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', plant: 'KeyU', skill: 'KeyO'},
    {up: 'Home', down: 'End', left: 'Delete', right: 'PageDown', plant: 'Insert', skill: 'PageUp'}]}).concat({id: 'pause', name: 'Pause', group: 'Play', keys: ['Escape'], also: ['KeyP'], fixed: 1})});
const KEYS = KB.sets;
function keyName(c){ return UI.keys.label(c) || '—'; }
function openKeys(h){ KB.open(h); }
