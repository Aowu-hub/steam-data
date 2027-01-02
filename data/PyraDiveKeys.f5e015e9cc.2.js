
const KB = UI.keys.make({game: 'pyradive', player: '', cls: 'kk-dusk', drop: () => window.dispatchEvent(new Event('blur')), old: p => JSON.parse(localStorage.getItem('sp_pyradive_keys:' + p) || 'null'),
  note: 'Playing alone? Both sets of keys work for you.',
  onChange: () => { if(G && typeof padKeys === 'function') padKeys(); },
  list: UI.keys.seats({who: ['Player 1', 'Player 2'], acts: [['up', 'Up', 'Run and aim'], ['left', 'Left', 'Run and aim'], ['down', 'Down', 'Run and aim'], ['right', 'Right', 'Run and aim'], ['touch', 'Touch', 'Ball'], ['drive', 'Drive or dunk', 'Ball'], ['dink', 'Dink', 'Ball'], ['jump', 'Jump or block', 'Ball'], ['dive', 'Dive', 'Ball'], ['pyra', 'Pyra', 'Run and aim']], keys: [
    {up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', touch: 'KeyJ', drive: 'KeyK', dink: 'KeyL', jump: 'Space', dive: 'ShiftLeft', pyra: 'KeyF'},
    {up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', touch: 'Numpad1', drive: 'Numpad2', dink: 'Numpad3', jump: 'Numpad0', dive: 'NumpadDecimal', pyra: 'NumpadAdd'}]}).concat({id: 'pause', name: 'Pause', group: 'Run and aim', keys: ['Escape'], also: ['KeyP'], fixed: 1})});
const KEYS = KB.sets;
function keyName(c){ return UI.keys.label(c) || '—'; }
function openKeys(h){ KB.open(h); }
