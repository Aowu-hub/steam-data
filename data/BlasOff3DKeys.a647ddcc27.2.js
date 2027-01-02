
window.BO3Keys = {make(player){ const all = [], mk = o => { const k = UI.keys.make(Object.assign({player: player || '', cls: 'kk-pitch', onChange: () => K.onChange && K.onChange()}, o)); all.push(k); return k; }, K = {onChange: null};
  K.match = mk({game: 'blasoff3d', list: [
    {id: 'up', name: 'Run up', group: 'Run', keys: ['KeyW', 'ArrowUp'], hold: 1}, {id: 'down', name: 'Run down', group: 'Run', keys: ['KeyS', 'ArrowDown'], hold: 1}, {id: 'left', name: 'Run left', group: 'Run', keys: ['KeyA', 'ArrowLeft'], hold: 1}, {id: 'right', name: 'Run right', group: 'Run', keys: ['KeyD', 'ArrowRight'], hold: 1}, {id: 'run', name: 'Sprint', group: 'Run', keys: ['ShiftLeft'], hold: 1},
    {id: 'touch', name: 'Left side runs, right side kicks', group: 'Run', keys: ['Mouse0'], fixed: 1},
    {id: 'hit', name: 'Shoot, tackle', group: 'The ball', keys: ['Space', 'KeyK'], also: ['Enter']}, {id: 'pas', name: 'Pass, switch', group: 'The ball', keys: ['KeyE', 'KeyI']}, {id: 'trk', name: 'Trick', group: 'The ball', keys: ['KeyL']}, {id: 'jmp', name: 'Jump', group: 'The ball', keys: ['KeyJ']},
    {id: 'call', name: 'Call what fits', group: 'Call your team', keys: ['KeyC']}, {id: 'attack', name: 'Attack!', group: 'Call your team', keys: ['Digit1']}, {id: 'back', name: 'Get it back!', group: 'Call your team', keys: ['Digit2']}, {id: 'open', name: 'Open up!', group: 'Call your team', keys: ['Digit3']}]});
  K.keeper = mk({game: 'blasoff3d-keeper', list: [
    {id: 'g3', name: 'High left', group: 'High', keys: ['KeyQ']}, {id: 'g4', name: 'High middle', group: 'High', keys: ['KeyW']}, {id: 'g5', name: 'High right', group: 'High', keys: ['KeyE']},
    {id: 'g0', name: 'Low left', group: 'Low', keys: ['KeyA']}, {id: 'g1', name: 'Low middle', group: 'Low', keys: ['KeyS']}, {id: 'g2', name: 'Low right', group: 'Low', keys: ['KeyD']}, {id: 'touch', name: 'Click a box', group: 'With the mouse', keys: ['Mouse0'], fixed: 1}]});
  K.free = mk({game: 'blasoff3d-free', list: [
    {id: 'bl', name: 'Bend to the left', group: 'While you hold Shoot', keys: ['KeyQ']}, {id: 'br', name: 'Bend to the right', group: 'While you hold Shoot', keys: ['KeyE']}, {id: 'touch', name: 'Hold the ball button, slide', group: 'With the mouse', keys: ['Mouse0'], fixed: 1}]});
  K.player = n => all.forEach(k => k.player(n)); K.open = (h, which) => (K[which] || K.match).open(Object.assign({}, h, {tabs: [{name: 'Match', keys: K.match}, {name: 'Be the keeper', keys: K.keeper}, {name: 'Free kicks', keys: K.free}]}));
  /* ❓ the help shows the keys this player has */
  K.help = H => { const m = id => K.match.label(id), g = n => K.keeper.label('g' + n); return H.map(t => t.replace('hold Space, then Q or E to bend', 'hold ' + m('hit') + ', then ' + K.free.label('bl') + ' or ' + K.free.label('br') + ' to bend').replace('the six boxes are Q W E and A S D', 'the six boxes are ' + [3, 4, 5].map(g).join(' ') + ' and ' + [0, 1, 2].map(g).join(' '))
    .replace(/^Keyboard: arrows or WASD.*$/, 'Keyboard: ' + ['up', 'left', 'down', 'right'].map(m).join(' ') + ' to move, ' + m('run') + ' to sprint, ' + m('hit') + ' to shoot or tackle, ' + m('trk') + ' for a trick, ' + m('jmp') + ' to jump, ' + m('pas') + ' to pass or switch, ' + m('call') + ' to call, or ' + [m('attack'), m('back'), m('open')].join(', ') + ' for Attack!, Get it back! and Open up!')); };
  return K; }};
