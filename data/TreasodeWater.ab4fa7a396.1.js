
(() => {
const E = window.TreasodeEngine, C = window.TreasodeCodes, same = (a, b) => Array.isArray(a) && a.join() === b.join();
const PIPES = {straight: {from: 'left low', to: 'right low', dips: false}, step: {from: 'left low', to: 'right high', dips: false}, corner: {from: 'left low', to: 'up', dips: false}, u: {from: 'left low', to: 'right low', dips: true}};
const TEETH = 'the big gear moves many teeth, so a small gear must turn more often to keep up';
const links = [
{id: 'w1', room: 'garage', levels: [0, 1, 2], needs: [], gives: ['mainWater'], places: {lock: 'wall', hide: 'small', pipe: 'big0'},
  goal: 'Open the lock on the big pipe', science: 'One valve can keep the water out of a whole house.',
  versions: {pipe: {text: 'behind the big pipe'}, bench: {text: 'under the workbench'}, barrel: {text: 'inside the tipped barrel'}},
  make: o => { const c = o.codes(3); return {show: {}, key: {num: c.num, signs: c.signs}}; },
  view: (l, S, M) => ({hide: l.version, signs: S.L.signs ? M.key.w1.signs : null, open: !!S.L.open}), secret: ['signs'],
  job: {verb: 'signs', gadgets: ['cam', 'torch'], done: L => L.signs},
  do: {signs: {by: 'b', gadget: true, run: x => { if (x.L.signs) return 'later'; return x.L.signs = true; }},
    lock: {by: 'a', run: x => { if (!x.L.signs) return 'first'; if (x.L.open) return 'later'; return same(x.arg, x.key.num) ? x.L.open = true : 'wrong'; }},
    wheel: {by: 'a', run: x => x.L.open ? x.L.on = true : 'first'}},
  solved: L => L.on,
  hints: (L, l) => L.signs ? ['The lock sits on the front of the big pipe.', 'Open the book. It shows what each sign means.', 'Every sign is one number. Set them in the order you see them.']
    : ['Look ' + E.ROADS.water.links[0].versions[l.version].text + '.', 'It is too thin for you there. Who is small?', 'Stand close and point. Tarn will go and look.']},

{id: 'w2', room: 'laundry', levels: [0, 1, 2], needs: ['mainWater'], gives: ['tankFull'], places: {gap: 'wall', tank: 'big0'},
  goal: 'Mend the hole in the pipe', science: 'A tight joint leaves no gap, so the water stays inside.',
  versions: {step: {gap: {from: 'left low', to: 'right high', beam: false}}, corner: {gap: {from: 'left low', to: 'up', beam: false}}, u: {gap: {from: 'left low', to: 'right low', beam: true}}},
  items: Object.fromEntries(Object.keys(PIPES).map(p => ['pipe_' + p, {at: 'laundry', back: 'laundry'}])), spend: Object.keys(PIPES).map(p => 'pipe_' + p),
  make: o => ({show: {gap: o.v.gap}, key: {pipe: o.version}}),
  view: (l, S) => ({gap: l.show.gap, pipes: PIPES, fit: !!S.L.fit, held: !!S.L.held}),
  job: {verb: 'hold', gadgets: ['patch', 'grab'], ready: L => L.fit, done: L => L.held}, auto: L => { if (L.fit) L.held = true; },
  do: {fit: {by: 'a', run: x => { const h = Object.keys(x.S.items).find(i => x.S.items[i].by === 'a'); if (x.L.fit) return 'later'; if (!h || !h.startsWith('pipe_')) return 'first';
      if (h !== 'pipe_' + x.key.pipe) { x.S.items[h] = {room: 'laundry'}; return 'wrong'; } x.S.items[h] = {room: 'used'}; return x.L.fit = true; }},
    hold: {by: 'b', gadget: true, run: x => !x.L.fit ? 'first' : x.L.held ? 'later' : x.L.held = true},
    tighten: {by: 'a', run: x => x.L.fit && x.L.held ? x.L.tight = true : 'first'}},
  solved: L => L.tight,
  hints: L => L.fit ? ['The red ring is next to the new pipe.', 'Somebody holds it. Your hands are free to turn the ring.', 'A tight ring closes the tiny gap, so water cannot get out.']
    : ['Look at the hole in the pipe, then at the pipes on the bench.', 'Where does each end of the hole point?', 'Water can only go on when both ends meet.']},

{id: 'w2b', room: 'laundry', levels: [2], needs: ['tankFull'], gives: ['clearWater'], places: {},
  goal: 'Clear the brown water', science: 'Stones catch leaves, sand catches mud. Clear is not yet safe to drink.',
  versions: {three: {layers: ['stones', 'sand', 'cloth']}, four: {layers: ['stones', 'gravel', 'sand', 'cloth']}},
  make: o => ({show: {layers: o.rv.shuffle(o.v.layers).map(id => ({id, gaps: {stones: 20, gravel: 6, sand: 1, cloth: .1}[id]}))}, key: {order: o.v.layers}}),
  view: (l, S) => ({layers: l.show.layers, tube: S.L.tube || null, jar: S.L.jar || null}),
  do: {layer: {by: 'a', run: x => { const ids = x.l.show.layers.map(y => y.id); if (!Array.isArray(x.arg) || x.arg.slice().sort().join() !== ids.slice().sort().join()) return 'first'; x.L.tube = [...x.arg]; x.L.jar = null; return true; }},
    pour: {by: 'team', run: x => { if (!x.L.tube) return 'first'; const ok = same(x.L.tube, x.key.order); x.L.jar = ok ? 'clear' : x.L.tube.indexOf('cloth') < x.L.tube.length - 1 ? 'the cloth is blocked' : 'still brown'; return ok || 'wrong'; }}},
  solved: L => L.jar === 'clear',
  hints: () => ['Look at the glass tube beside the tank.', 'What should catch the big leaves first? What should catch the fine mud last?', 'Big gaps on top, tiny gaps at the bottom. Then nothing gets blocked.']},

{id: 'w3', room: 'laundry', levels: [1, 2], needs: ['tankFull', 'clearWater'], gives: ['smallGear'], places: {shelf: 'high'},
  goal: 'Get the small gear down', science: 'Rising water lifts a swimmer up, all the way to the top.',
  versions: {shelf: {text: 'on the high shelf next to the tank'}, bucket: {text: 'in the floating bucket'}, hook: {text: 'on the hook above the tank'}},
  items: {gear: {back: 'laundry'}}, make: o => ({show: {}, key: {}}), view: (l, S) => ({gearAt: S.L.down ? 'floor' : l.version}),
  job: {verb: 'fetch', gadgets: ['grab', 'magnet', 'fan'], swap: 2, done: L => L.down},
  do: {fetch: {by: 'b', gadget: true, run: x => { if (x.L.down) return 'later'; x.S.items.gear = {room: 'laundry'}; return x.L.down = true; }}},
  took: (L, i) => { if (i === 'gear') L.got = true; }, solved: L => L.got,
  hints: (L, l, swap) => L.down ? ['The gear fell in front of the washing machine.', 'Walk to it and pick it up.', 'It is small. It will turn fast.']
    : ['Look ' + E.ROADS.water.links[3].versions[l.version].text + '.', swap ? 'Too high for you. Swap and be Tarn: the tank is full now.' : 'Too high for you. Who can swim up there? Stand close and point.', 'The water in the tank rose, and it carries a swimmer up with it.']},

{id: 'w4', room: 'laundry', levels: [0, 1, 2], needs: ['tankFull', 'clearWater', 'smallGear'], gives: ['pumped'], places: {pump: 'wall'}, uses: ['gear'], spend: ['gear'],
  goal: 'Make the pump turn fast enough', science: 'A small gear turns more often than the big one that drives it.',
  versions: {three: {turns: 3, small: 8, bench: [8, 10, 16, 24]}, two: {turns: 2, small: 10, bench: [8, 10, 20, 24]}, four: {turns: 4, small: 8, bench: [8, 10, 24, 32]}},
  make: o => ({show: {turns: o.v.turns, bench: o.v.bench}, key: {turns: o.v.turns}}),
  view: (l, S) => ({turns: l.show.turns, bench: l.show.bench, gears: S.L.gears || null, lit: S.L.lit === undefined ? null : S.L.lit}), secret: ['lit'],
  auto: L => { if (L.right) L.counted = true; },
  do: {gears: {by: 'a', run: x => { const g = x.arg, b = x.l.show.bench; if (!Array.isArray(g) || g.length !== 2 || g[0] === g[1] || !g.every(n => b.includes(n))) return 'first'; x.L.gears = [...g]; x.L.right = false; delete x.L.lit; return true; }},
    crank: {by: 'a', run: x => { if (!x.L.gears) return 'first'; x.L.lit = Math.floor(x.L.gears[0] / x.L.gears[1]); x.L.right = x.L.gears[0] === x.L.gears[1] * x.key.turns; return x.L.right || 'wrong'; }},
    count: {by: 'b', run: x => !x.L.right ? 'first' : x.arg === x.L.lit ? x.L.counted = true : 'wrong'}},
  solved: L => L.counted,
  hints: (L, l) => ['The pump is the board with the red lamps. Its sign says ' + l.show.turns + ' turns.', 'Put a big gear on the crank and a small one on the pump, then count the lamps.', 'Count teeth: ' + TEETH + '.']},

{id: 'w4b', room: 'laundry', levels: [2], needs: ['pumped'], gives: ['high'], places: {smallTank: 'wall'},
  goal: 'Bring the water up to the top tap', science: 'Water runs down by itself. To come out up there, it must start even higher.',
  versions: {low: {tap: 2}, middle: {tap: 3}, high: {tap: 4}},
  make: o => ({show: {tap: o.v.tap, hooks: 5}, key: {tap: o.v.tap}}), view: (l, S) => ({tap: l.show.tap, hooks: l.show.hooks, tank: S.L.tank || 1, flows: !!S.L.flows}),
  do: {lift: {by: 'a', run: x => { if (!(x.arg >= 1 && x.arg <= x.l.show.hooks)) return 'first'; x.L.tank = Math.floor(x.arg); return true; }},
    open: {by: 'team', run: x => (x.L.tank || 1) > x.key.tap ? x.L.flows = true : 'wrong'}},
  solved: L => L.flows,
  hints: () => ['Look at the small tank on the wall, then at the top tap.', 'Hang the tank on another hook and open the tap again.', 'Water in joined pipes wants to stand level. The tank must hang higher than the tap.']},

{id: 'w5', room: 'bathroom', levels: [0, 1, 2], needs: ['pumped', 'high'], gives: ['drainKey'], number: 'bath', places: {bath: 'big0', ruler: 'wall'},
  goal: 'Fill the bath to the right mark', science: 'Cork is lighter than water. It floats and holds the key up.',
  versions: {half: {part: [1, 2], sign: '½'}, quarter: {part: [1, 4], sign: '¼'}, most: {part: [3, 4], sign: '¾'}},
  items: {key: {back: 'bathroom'}},
  make: o => { const marks = o.vs && o.side ? 12 : 8, n = marks * o.v.part[0] / o.v.part[1]; return {show: {sign: o.v.sign, marks}, key: {number: n}}; },
  view: (l, S) => ({sign: l.show.sign, marks: l.show.marks, level: S.L.level || 0, on: !!S.L.on, out: !!S.L.out, key: !!S.L.ok}), secret: ['level'],
  tick: (L, dt, lv, l) => { const v = lv.fill * l.show.marks / 8 * dt; if (L.on) L.level = Math.min((L.level || 0) + v, l.show.marks * 1.1); else if (L.out) { L.level = Math.max(0, (L.level || 0) - 3 * v); if (!L.level) L.out = false; } }, // a full bath runs off at the rim, nothing is lost
  do: {tap: {by: 'a', run: x => { if (x.L.ok) return 'later'; if (!x.L.on) { x.L.out = false; return x.L.on = true; } x.L.on = false; if (Math.abs(x.L.level - x.key.number) > .35) return 'wrong';
      x.L.level = x.key.number; x.L.ok = true; x.S.found.bath = C.write('digit', x.key.number); x.S.items.key = {room: 'bathroom'}; return true; }},
    letOut: {by: 'a', run: x => { if (x.L.ok || !x.L.level) return 'later'; x.L.on = false; return x.L.out = true; }}},
  took: (L, i) => { if (i === 'key') L.got = true; }, solved: L => L.got,
  hints: (L, l) => L.ok ? ['The key floats in the bath.', 'Walk to the side of the bath and take it.', 'Cork is lighter than water, so it holds the key up.']
    : ['Look at the sign over the bath and at the ruler beside it.', 'The ruler has ' + l.show.marks + ' marks. How many are ' + l.show.sign + ' of them?', {'½': 'Half: two parts of the same size, fill one.', '¼': 'A quarter: four parts of the same size, fill one.', '¾': 'Three quarters: four parts of the same size, fill three.'}[l.show.sign]]},

{id: 'w6', room: 'bathroom', levels: [0, 1, 2], needs: ['drainKey'], gives: ['drained'], number: 'drain', places: {drain: 'floor'}, uses: ['key'], spend: ['key'], after: 'laundry',
  goal: 'Find the number down in the drain', science: 'Used water runs down by itself, no pump needed.',
  versions: {soap: {block: 'bubbles'}, ducks: {block: 'ducks'}, fork: {block: null, fork: true}},
  make: o => { const c = o.one(); return {show: {block: o.v.block, drops: o.v.fork ? o.rv.pick(['left', 'right']) : null}, key: {number: c.num[0], sign: c.signs[0]}}; },
  view: (l, S) => ({open: !!S.L.open, inside: !!S.L.in, block: l.show.block, fork: !!l.show.drops, drops: S.L.in ? l.show.drops : null, past: !!S.L.past, read: !!S.found.drain && !!S.L.in}), secret: ['drops'],
  job: {verb: 'slide', gadgets: ['cam', 'torch', 'magnet'], swap: true, ready: L => L.open, done: () => false},
  do: {unlock: {by: 'a', run: x => { if (x.L.open) return 'later'; if (x.S.items.key.by !== 'a') return 'first'; x.S.items.key = {room: 'used'}; return x.L.open = true; }},
    slide: {by: 'b', gadget: true, run: x => { if (!x.L.open) return 'first'; if (x.L.in) return 'later'; x.L.past = !x.l.show.drops; x.L.in = true; if (x.L.past) x.S.found.drain = x.key.sign; return true; }},
    turn: {by: 'b', run: x => { if (!x.L.in || x.L.past) return 'later'; if (x.arg !== x.l.show.drops) return 'wrong'; x.S.found.drain = x.key.sign; return x.L.past = true; }},
    plug: {by: 'b', run: x => { if (!x.L.in || !x.L.past) return 'first'; x.L.in = false; return x.L.pulled = true; }}},
  solved: L => L.pulled,
  hints: L => L.in ? ['Look at the wall of the pipe.', 'Follow the drops. At the very end there is a plug.', 'Water always takes the way that leads down.']
    : L.open ? ['Look at the open drain.', 'You are too big for it. Press the swap button and be Tarn.', 'The pipe has a bend, so nobody can see the end from up here.'] : ['The round cover is on the bathroom floor.', 'You have a key now.', 'Stand at the edge of the cover and use the key.']},

{id: 'w7', room: 'laundry', levels: [1, 2], needs: ['drained'], gives: ['turned'], number: 'wheel', places: {wheel: 'big1'},
  goal: 'Count the turns of the water wheel', science: 'Falling water can do work.',
  versions: {five: {turns: [5], noVs: true}, few: {turns: [3, 4]}, many: {turns: [6, 7], from: 2}},
  make: o => { const t = o.v.turns, i = o.r.int(t.length); return {show: {}, key: {number: t[(i + (o.vs ? o.side : 0)) % t.length]}}; },
  view: (l, S, M) => ({ran: !!S.L.ran, passes: S.L.ran ? Array(M.key.w7.number).fill('red') : null}), // the red paddle comes past the top once in a turn
  do: {gate: {by: 'team', run: x => x.L.ran = true}, count: {by: 'a', run: x => { if (!x.L.ran) return 'first'; if (x.arg !== x.key.number) return 'wrong'; x.S.found.wheel = C.write('digit', x.key.number); return x.L.ok = true; }}},
  solved: L => L.ok,
  hints: () => ['The wheel is in the laundry, right under the bath.', 'Watch only the red paddle. You can let the water run again.', 'Each time the red paddle is back at the top, that is one turn.']},

{id: 'w8', room: 'garage', levels: [0, 1, 2], needs: ['drained', 'turned'], gives: ['treasure'], places: {chest: 'big1'},
  goal: 'Open the treasure chest', science: 'In, up, used, out. It was busy all along.',
  versions: {chest: {}}, make: () => ({show: {}, key: {}}), view: (l, S, M) => ({dials: M.order.length, sign: M.order}),
  do: {dials: {by: 'a', run: x => same(x.arg, x.M.order.map(n => x.M.key[x.M.links.find(l => l.number === n).id].number)) ? x.L.open = true : 'wrong'}},
  solved: L => L.open,
  hints: () => ['The chest is in the garage. The sign over it gives the order.', 'The book keeps the numbers you found. Who used the water first?', 'The used water runs from the bath into the drain and then over the wheel.']}];

/* how the computer player thinks: (what both players see, x) → [who, verb, arg] · 'job' = the friend's work, 'wait' = let time pass */
const has = (x, i) => x.holds === i, team = x => x.two ? 'b' : 'a';
const think = {
  w1: (s, x) => !s.signs ? ['job'] : !s.open ? ['a', 'lock', s.signs.map(x.read)] : ['a', 'wheel'],
  w2: (s, x) => { if (s.fit) return s.held ? ['a', 'tighten'] : ['job']; const p = Object.keys(s.pipes).find(k => { const q = s.pipes[k]; return q.from === s.gap.from && q.to === s.gap.to && q.dips === s.gap.beam; }); return !p ? null : has(x, 'pipe_' + p) ? ['a', 'fit'] : ['a', 'take', 'pipe_' + p]; },
  w2b: (s, x) => s.tube && s.jar === null ? [team(x), 'pour'] : ['a', 'layer', s.layers.slice().sort((a, b) => b.gaps - a.gaps).map(l => l.id)],
  w3: s => s.gearAt === 'floor' ? ['a', 'take', 'gear'] : ['job'],
  w4: (s, x) => { if (s.lit === s.turns && x.two) return ['b', 'count', s.lit]; const want = s.bench.flatMap(a => s.bench.map(b => [a, b])).filter(([a, b]) => a === b * s.turns); return want.length !== 1 ? null : same(s.gears, want[0]) ? ['a', 'crank'] : ['a', 'gears', want[0]]; },
  w4b: (s, x) => s.tank > s.tap ? [team(x), 'open'] : ['a', 'lift', s.tap + 1],
  w5: s => { if (s.key) return ['a', 'take', 'key']; const goal = s.marks * {'½': .5, '¼': .25, '¾': .75}[s.sign]; if (s.on) return s.level >= goal - .1 ? ['a', 'tap'] : ['a', 'wait', .1]; if (s.out) return ['a', 'wait', .1]; return s.level > goal + .3 ? ['a', 'letOut'] : ['a', 'tap']; },
  w6: (s, x) => !s.open ? has(x, 'key') ? ['a', 'unlock'] : ['a', 'take', 'key'] : !s.inside ? ['job'] : !s.past ? ['b', 'turn', s.drops] : ['b', 'plug'],
  w7: (s, x) => s.ran ? ['a', 'count', s.passes.length] : [team(x), 'gate'],
  w8: (s, x) => { const n = s.sign.map(k => x.read(x.found[k])); return n.every(Boolean) ? ['a', 'dials', n] : null; }};
E.addRoad({id: 'water', em: '💧', name: 'Water', friend: 'Tarn', order: ['bath', 'drain', 'wheel'], links, think});
window.TreasodeWater = {version: 'td-r0', PIPES};
})();
