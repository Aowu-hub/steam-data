
(function(){
'use strict';
const hyp = Math.hypot, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const HEAR = 16, LEAD = 0.024;   /* metres: past this a friend is not heard · seconds of quiet at the front of every clip */
const BASE = {need: ['step', 'body', 'toon', 'win', 'party', 'wood', 'page']};
const PACKS = {tiles: {need: ['stone']}, dash: {need: ['box']}, dodge: {need: ['sport', 'crowd']}, gravity: {need: ['stone']}, lava: {need: ['stone', 'heat']}, maze: {need: ['stone']}, rain: {need: ['box']}, road: {need: ['road', 'stone', 'metal', 'pond']},
  spot: {need: ['metal', 'desk']}, beat: {need: ['night', 'crowd', 'pond']}, stairs: {need: ['stone', 'sport']}, target: {need: ['bow', 'sport']}, tower: {need: ['sport', 'crowd']}, track: {need: ['stone', 'crowd']}, tease: {need: ['box']}};
/* what is under my feet: [code, loudness, pitch] */
const WOOD = ['step.wood', 0.25, 1.05], STONE = ['step.stone', 0.25, 1.05], GRASS = ['step.grass', 0.25, 1], SOFT = ['step.soft', 0.3, 1], SNOW = ['step.snow', 0.3, 1];
const FLOOR = {tiles: STONE, cups: WOOD, dash: WOOD, dodge: WOOD, target: WOOD, road: WOOD, gravity: STONE, stairs: STONE, lava: STONE, maze: GRASS, rain: SOFT, spot: SOFT, track: SOFT, tower: SOFT, beat: null};
const LAND = {beach: SOFT, ship: SOFT, candy: SOFT, sky: SOFT, lantern: GRASS, jungle: GRASS, volcano: STONE, snow: SNOW};
/* 🫧 the prank tiles */
const TRAP = {bubble: ['bubble.pop', 0.7, 0.85], slime: ['splat', 0.5, 0.8], stinky: ['bubble.pop', 0.5, 0.75], trapdoor: ['door.open', 0.6, 1], banana: ['slide.down', 0.4, 1.1], spring: ['boing', 0.4, 1], ice: ['glass.tap', 0.7, 1.1],
  whoopee: ['squeak', 0.45, 0.7], confetti: ['confetti', 0.5, 1], tickle: ['squeak', 0.4, 1.2]};
const DROP = {pillow: ['pillow.hit', 0.5, 1], fruit: ['splat', 0.4, 1.1], snow: ['step.snow', 0.6, 0.9]};   /* 🌧️ what Nimbus drops */
const THROW = {bow: ['bow.shot', 0.6, 1], lance: ['swing.arm', 0.5, 0.85], ball: ['ball.kick', 0.6, 1], disc: ['swing.arm', 0.45, 1.2], water: ['swing.arm', 0.45, 1]};   /* 🎯 */
const BOARD = {bow: ['arrow.hit', 0.6, 1], lance: ['wood.hit', 0.55, 0.9], ball: ['wood.hit', 0.55, 1], disc: ['wood.tap', 0.6, 1.1], water: ['water.splash', 0.5, 1.2]};
const CROAK = ['frog.croak', 0.5];
const POP = {bubble: ['bubble.pop', 0.7, 1], chicken: ['squeak', 0.45, 1.1], confetti: ['confetti', 0.5, 1]};   /* 🎩 what jumps out of the wrong cup */
const MUSIC = /^(ui|win|star|soft|glass\.note|sparkle|drumroll|bell)\b/;   /* messages, like the kit's own list */

function make({get, ear}){
  const U = window.UISound, Kit = () => window.SfxKit;
  const has = c => { const K = Kit(); return !!(U && U.sfx && !U.held && K && K.on && K.has(c)); };
  const load = list => { LATER = []; try { if(!U || !UISound.need) return; const all = BASE.need.concat(...[].concat(list || []).map(k => PACKS[k] ? PACKS[k].need : [])); UISound.need(Array.from(new Set(all))); } catch(e){} };
  let Q = [], LATER = [], bag = null;   /* LATER = what comes more than a blink later: counted in game time, so a pause holds it · Q = this frame's sounds · bag = the sounds of the event being decided */
  const at = (x, z) => { const m = ear(), dx = x - m.x, dz = z - m.z, d = hyp(dx, dz); return {k: clamp(1 - d / HEAR, 0, 1), pan: d < 1 ? 0 : clamp((dx * m.rx + dz * m.rz) / d, -1, 1) * 0.6}; };
  const put = (l, pri, o) => { const q = Object.assign({c: l[0], v: l[1], r: l[2] || 1, d: 0, pan: 0, pri}, o); (bag || Q).push(q); };
  const me = (l, d) => put(l, 3, {d: d || 0}), all = (l, d) => put(l, 2, {d: d || 0});
  const from = (l, x, z, d) => { const q = at(x, z), v = l[1] * q.k; if(v > 0.06) put([l[0], v, l[2]], 1, {pan: q.pan, d: d || 0}); };
  const pal = (l, i, v, d) => { const r = get().R[i]; if(r) from([l[0], v, l[2]], r.x, r.z, d); };   /* a friend does it */
  const by = (i, l, v, d) => { if(i === get().me) me(l, d); else if(v) pal(l, i, v, d); };
  /* a spot in the station's own metres, heard from my own place in the same metres */
  const spot = (S, l, x, z, d) => { const P = S.run[get().me], m = ear(); if(P && isFinite(x) && isFinite(z)) from(l, m.x + x - P.x, m.z + z - P.z, d); };
  const good = d => me(['ui.good', 0.8, 1], d), oops = d => me(['ui.no', 0.55, 1], d == null ? 0.18 : d);

  let quiet = 0, drum = null, croak = null, choir = 0, chug = 0, chugAt = 0;
  const ST = {
    tiles(e, S, mine){ const t = e.type;
      if(t === 'hop'){ if(mine) me(['step.stone', 0.35, 1.15]); }
      else if(t === 'land'){ if(mine) me(['step.stone', 0.5, 0.95]); }
      else if(t === 'mark'){ if(e.real) all(['glass.note', 0.35, 1], 0.05); }
      else if(t === 'trap'){ by(e.i, TRAP[e.kind] || TRAP.bubble, 0.3, e.kind === 'bubble' ? 1.8 : 0);   /* the bubble carries me, then pops */ if(mine) oops(0.3); } },
    cups(e, S, mine){ const t = e.type;
      if(t === 'show') all(['wood.tap', 0.6, 0.9]);
      else if(t === 'swap') all(['wood.tap', e.fake ? 0.3 : 0.45, 1 + (e.j % 3) * 0.08]);
      else if(t === 'ask') all(['ui.ask', 0.7, 1]);
      else if(t === 'drop') all(['wood.hit', 0.5, 1]);   /* the cups go down over the ball */
      else if(t === 'reveal') all(['wood.tap', 0.5, 1.15], 0.2);
      else if(t === 'right'){ if(mine) good(0.1); }
      else if(t === 'wrong'){ if(mine) me(['wood.hit', 0.5, 0.95], 0.33); by(e.i, POP[e.kind] || POP.bubble, 0.2, 1.88); if(mine) oops(0.05); }   /* a cup drops over me, lifts, and the surprise pops */ },
    dash(e, S, mine){ const t = e.type;
      if(t === 'boing') by(e.i, ['boing', 0.4, 1], 0.15);
      else if(t === 'bonk'){ by(e.i, e.by === 'hurdle' ? ['wood.hit', 0.5, 1] : ['pillow.hit', 0.6, 1], 0.2); if(mine) oops(); }
      else if(t === 'fall'){ by(e.i, ['land.soft', 0.65, 0.85], 0.25, 0.5); if(mine){ quiet = 0.6; oops(0.6); } } },
    dodge(e, S, mine){ const t = e.type;
      if(t === 'pick'){ if(mine) me(['land.soft', 0.35, 1.3]); }
      else if(t === 'throw') by(e.i, ['swing.arm', 0.5, 1.05], 0.25);
      else if(t === 'hit'){ const l = ['ball.kick', 0.6, 0.95]; if(mine || e.by === get().me) me(l); else pal(l, e.i, 0.35); if(mine) oops(); else if(e.by === get().me) good(0.15); }
      else if(t === 'bounce') spot(S, ['ball.kick', 0.25, 1.15], e.x, e.z);
      else if(t === 'back'){ if(mine) good(0.15); }
      else if(t === 'roundWin'){ all((S.run[get().me] || {}).team === e.team ? ['star.steel', 0.6, 1] : ['soft.string', 0.5, 1]); all(['crowd.cheer', 0.35, 1], 0.1); }
      else if(t === 'round') all(['whistle', 0.4, 1]); },
    gravity(e, S, mine){ const t = e.type;
      if(t === 'lit') all(['glass.note', 0.6, 1]);
      else if(t === 'fake') all(['glass.tap', 0.45, 1.1]);
      else if(t === 'crumble'){ all(['stone.hit', 0.5, 0.95]); all(['stone.hit', 0.35, 1.1], 0.16); }
      else if(t === 'tip'){ all(['swing.arm', 0.5, 0.8]); all(['stone.hit', 0.6, 0.8], Math.max(0.1, (S.tipT || 0.9) - 0.05)); }
      else if(t === 'stay'){ if(mine) good(0); }
      else if(t === 'fall'){ if(mine){ me(['slide.down', 0.35, 1]); quiet = 0.5; if(!S.hard){ me(['land.soft', 0.4, 1], 1.2); me(['boing', 0.35, 1], 1.58); } } } },   /* over the edge, into the net, up from the spring pad */
    lava(e, S, mine){ const t = e.type;
      if(t === 'warn') all(['ui.tick', 0.4, 1]);
      else if(t === 'wobble'){ all(['stone.hit', 0.5, 0.8]); all(['stone.hit', 0.4, 0.9], 0.2); }
      else if(t === 'wave') all(['splat', 0.45, 0.78], Math.max(0, (e.go || 0) - S.t));   /* the event is the warning: the lava rolls at e.go */
      else if(t === 'fall'){ if(e.kind === 'fall'){ if(mine) me(['slide.down', 0.35, 1]); } else by(e.i, ['steam', 0.5, 1], 0.2); if(mine){ quiet = 0.5; oops(0.3); } } },
    maze(e, S, mine){ const t = e.type;
      if(t === 'warn'){ all(['ui.tick', 0.45, 1]); all(['ui.tick', 0.45, 1], 0.17); }
      else if(t === 'flip') all(['door.open', 0.45, 1.05]);
      else if(t === 'tickle'){ by(e.i, ['squeak', 0.45, 1.15], 0.2); if(mine) oops(0.25); }
      else if(t === 'secret'){ all(['step.grass', mine ? 0.75 : 0.45, 0.85]); all(['sparkle', 0.35, 1], 0.12); if(mine) good(0.3); }
      else if(t === 'finish') by(e.i, ['water.small', 0.6, 1], 0.25); },   /* the fountain */
    rain(e, S, mine){ const t = e.type, l = DROP[S.kind] || DROP.pillow;
      if(t === 'land') spot(S, l, e.x, e.z);
      else if(t === 'hit'){ by(e.i, [l[0], 0.7, l[2]], 0.3); if(mine) oops(); } },
    road(e, S, mine){ const t = e.type, P = S.run[get().me] || {x: 0, z: 0}, L = S.lanes[e.k];
      if(t === 'honk'){ if(L && Math.abs(L.z0 - P.z) < 3.4) spot(S, ['car.horn', 0.45, 1.2], e.x, L.z0); }
      else if(t === 'whistle'){ all(['train.whistle', 0.4, 1]); if(L){ chug = 1.5 + 17 / Math.max(1, L.v); chugAt = L.z0; } }   /* the train itself: tick() */
      else if(t === 'boing'){ by(e.i, ['boing', 0.4, 1], 0); by(e.i, ['land.soft', 0.45, 1], 0.2); }   /* a cart full of plush toys */
      else if(t === 'splash'){ by(e.i, ['water.splash', 0.65, 1], 0.25); if(mine){ quiet = 0.6; oops(0.35); if(!S.hard) me(['water.small', 0.6, 1], 0.72); } }   /* Sealy pushes me up */
      else if(t === 'drop'){ by(e.i, ['door.open', 0.6, 0.95], 0.25); if(mine){ quiet = 0.6; me(['water.splash', 0.5, 0.9], 0.4); oops(0.65); } }
      else if(t === 'toss') spot(S, ['swing.arm', 0.4, 1.1], e.b.x, e.b.z);
      else if(t === 'pop') spot(S, ['water.small', 0.7, 0.9], e.b.x, e.b.z);
      else if(t === 'gull'){ if(has('gull.cry')) all(['gull.cry', 0.35, 1]); all(['swing.arm', 0.45, 0.9], 0.75); }   /* its swoop: 1.3 s from the lighthouse to the dock */
      else if(t === 'wave') all(['water.splash', 0.45, 0.8]);
      else if(t === 'soak'){ if(mine){ me(e.by === 'gull' ? ['swing.arm', 0.5, 1] : ['water.splash', 0.55, 1.1]); oops(0.25); } }
      else if(t === 'ring') by(e.i, ['bell.big', 0.7, 1], 0.5); },
    spot(e, S, mine){ const t = e.type;
      if(t === 'shuffle') all(['metal.tap', 0.4, 0.85]);
      else if(t === 'deal') all(['page.turn', 0.6, 1]);
      else if(t === 'tell') all(['squeak', 0.35, 0.85]);
      else if(t === 'swap') all(['swing.arm', 0.4, 1.05]);
      else if(t === 'lock') all(['type.bell', 0.6, 1]);
      else if(t === 'right'){ by(e.i, ['bite', 0.7, 1], 0.2); if(mine) good(0.25); }
      else if(t === 'wrong'){ if(!(e.s < 0)) by(e.i, ['splat', 0.5, 1], 0.2); if(mine) oops(0.25); } },
    beat(e, S, mine){ const t = e.type;
      if(t === 'splash'){ by(e.i, ['water.splash', 0.55, 1.1], 0.2, 0.06); if(mine) oops(0.3); }   /* a blink after the drum + the croak: the kit plays two at one moment */
      else if(t === 'finish'){ if(mine) all(['crowd.cheer', 0.5, 1], 0.1); else if(e.rank === 0) all(['crowd.clap', 0.3, 1]); } },
    stairs(e, S, mine){ const t = e.type, mj = e.j === get().me;
      if(t === 'slip'){ if(mine){ me(['slide.down', 0.4, 1]); oops(0.35); } }
      else if(t === 'boing') by(e.i, ['boing', 0.4, 1], 0.15);
      else if(t === 'bonk'){ by(e.i, ['ball.kick', 0.5, 0.9], 0.25); if(mine) oops(); }
      else if(t === 'roll') all(['ball.kick', (e.w || 0) < 2 ? 0.35 : 0.2, 0.8]);   /* striped beach balls start down the stairs */
      else if(t === 'block'){ if(mine) me(['land.soft', 0.4, 1.1]); }   /* the walls are puffy cushions */
      else if(t === 'reach'){ if(mj) me(['ui.ask', 0.6, 1]); }
      else if(t === 'grab'){ if(mine || mj) me(['cloth', 0.6, 1]); if(mj) oops(); }
      else if(t === 'fall'){ by(e.i, ['stone.hit', 0.6, 0.9], 0.25); if(mine) oops(0.25); } },
    target(e, S, mine){ const t = e.type;
      if(t === 'throw') by(e.i, THROW[e.kit] || THROW.lance, 0.2);
      else if(t === 'bull'){ const l = BOARD[(S.kits || [])[e.k]] || BOARD.ball; if(mine){ me(l); good(0.15); } else spot(S, [l[0], 0.3, l[2]], e.x, e.z); }
      else if(t === 'miss'){ const l = e.kit === 'water' ? ['water.small', 0.6, 0.9] : ['land.soft', 0.5, 1]; if(mine){ me(l); oops(0.2); } else spot(S, [l[0], 0.25, l[2]], e.x, e.z); }
      else if(t === 'spot'){ if(mine) me(['wood.tap', 0.45, 1.1], 0.35); } },   /* the next kit is on the rack */
    tower(e, S, mine){ const t = e.type, in2 = e.by && e.by.includes && e.by.includes(get().me), us = mine || e.j === get().me;
      if(t === 'lift') by(e.i, ['wood.tap', 0.55, 0.95], 0.2);
      else if(t === 'lift2'){ if(us){ me(['wood.creak', 0.45, 1]); good(0.15); } else pal(['wood.creak', 0.2, 1], e.i, 0.2); }
      else if(t === 'help' || t === 'turnask'){ if(us || t === 'help') all(['ui.ask', mine ? 0.4 : 0.6, 1]); }
      else if(t === 'turn'){ if(in2) me(['wood.tap', 0.5, 1.15]); }
      else if(t === 'noroom') { if(in2) oops(0); }
      else if(t === 'nosup'){ if(mine) oops(0); }
      else if(t === 'place') all(['plank.put', 0.55, 1.1 - Math.min(3, e.k || 0) * 0.05]);
      else if(t === 'set'){ if(in2) good(0.15); }
      else if(t === 'half') good(0.35);
      else if(t === 'drop') by(e.i, ['wood.tap', 0.6, 0.85], 0.2);
      else if(t === 'roll' || t === 'slide'){ by(e.i, ['wood.big', 0.5, 1], 0.25); if(mine) oops(0.3); }
      else if(t === 'wob' || t === 'tilt') all(['wood.creak', 0.6, 0.9]);
      else if(t === 'lock'){ all(['wood.hit', 0.5, 1]); if(mine) good(0.12); }
      else if(t === 'tip'){ all(['wood.big', 0.6, 0.9]); oops(0.3); }
      else if(t === 'level'){ if(in2) good(0.15); else all(['soft.string', 0.35, 1]); }
      else if(t === 'gust') all(['swing.arm', 0.4, 0.8]);
      else if(t === 'borrow') all(['squeak', 0.35, 0.85]);
      else if(t === 'giveback' || t === 'spy'){ if(mine || t === 'giveback') all(['soft.string', 0.45, 1]); }
      else if(t === 'memoff') all(['water.small', 0.55, 0.8]);
      else if(t === 'tide') all(['water.splash', 0.5, 0.8]);
      else if(t === 'whistle') all(['whistle', 0.45, 1]);
      else if(t === 'flag') all(['ui.unlock', 0.7, 1]);
      else if(t === 'step' || t === 'ladder'){ if(mine) quiet = 0.4, me(['step.wood', 0.5, t === 'ladder' ? 1.15 : 1]); }
      else if(t === 'raise'){ all(['cloth', 0.6, 0.9]); all(['crowd.cheer', 0.45, 1], 0.15); } },
    track(e, S, mine){ const t = e.type;
      if(t === 'help'){ if(mine || e.j === get().me) good(0); return; }
      if(t === 'ribbon'){ by(e.i, ['cloth', 0.7, 1.1], 0.3); all(mine ? ['crowd.cheer', 0.5, 1] : ['crowd.clap', 0.3, 1], 0.12); return; }
      if(!mine) return;
      if(t === 'tap') me(['step.soft', 0.28, e.side === 'L' ? 1 : 1.12]);
      else if(t === 'stumble') me(['land.soft', 0.5, 1.1]);
      else if(t === 'shimmer') me(['sparkle', 0.4, 1]);
      else if(t === 'fight') me(['ui.pop', 0.7, 1]);
      else if(t === 'stop') me(((S.lures || [])[e.k] || {}).k === 'fans' ? ['crowd.clap', 0.35, 1] : ['bite', 0.6, 1]);   /* I wave with the fans · I eat the candy */
      else if(t === 'trip'){ me(e.ob === 'cart' ? ['wood.big', 0.5, 1] : e.ob === 'fence' ? ['wood.hit', 0.55, 1] : e.ob === 'banner' ? ['cloth', 0.6, 0.9] : ['step.grass', 0.7, 0.9]); oops(); }
      else if(t === 'cross') me(['swing.arm', 0.3, 1.15]);
      else if(t === 'gate') me(['glass.note', 0.6, 1]);
      else if(t === 'syrup') me(['splat', 0.45, 0.8]);
      else if(t === 'zone') me(['ui.unlock', 0.6, 1]); }};

  /* every station: jump · slide · the finish */
  const common = (st, e, S, mine) => { const t = e.type;
    if(t === 'jump'){ if(mine){ const l = FLOOR[st]; if(l) me([l[0], 0.45, 1.15]); } }
    else if(t === 'slide' && st !== 'tower'){ if(mine) me(['cloth', 0.5, 1]); }
    else if(t === 'finish'){ if(st === 'beat' && !mine) return; if(mine){ if(st === 'tower' && !(e.rank > 0)) return; const d = st === 'road' ? 0.5 : 0.12; good(d); if(st !== 'beat' && st !== 'track' && st !== 'tower') me(['party.horn', 0.35, 1], d + 0.1); } else if(st !== 'tower') pal(['soft.string', 0.35, 1], e.i, 0.35, 0.1); } };
  const decide = f => { bag = []; try { f(); } catch(x){ bag = null; return false; } const b = bag; bag = null; if(!U || !U.sfx || !b.every(q => has(q.c)) || !has('ui.good')) return false; Q.push(...b); return true; };
  function event(st, e, S){ const G = get(); if(!G || !G.R) return false;
    if(st === 'beat'){ if(e.type === 'beat' || e.type === 'count') return drum === (e.type === 'beat' ? e.k : -e.n); if(e.type === 'note') return false; if(e.type === 'hop' || e.type === 'land') return has('wood.hit'); }   /* the drum was played ahead, ON the beat · the note IS the landing */
    if(e.type === 'teased' || e.type === 'toss' && !e.b) return decide(() => { if(e.type === 'toss') by(e.i, ['swing.arm', 0.5, 1.1], 0.25); else by(e.i, e.kind === 'pillow' ? ['pillow.hit', 0.65, 1] : e.kind === 'balloon' ? ['water.splash', 0.5, 1.2] : ['confetti', 0.5, 1], 0.3); });
    const mine = e.i === G.me; return decide(() => { if(ST[st]) ST[st](e, S, mine); common(st, e, S, mine); }); }
  const trap = (k, mine) => decide(() => { const l = TRAP[k] || TRAP.bubble; put(l, mine ? 3 : 2); });

  const SAY = {hop: () => me(['step.soft', 0.55, 1]), jump: () => { const l = ground(get()) || SOFT; me([l[0], 0.45, 1.15]); }, slide: () => me(['cloth', 0.5, 1]), stamp: () => me(['book.put', 0.8, 0.95]), flag: () => me(['cloth', 0.6, 1.1]), wave: () => me(['cloth', 0.35, 1.2]), hat: () => me(['star.steel', 0.8, 1]), hatElse: () => me(['soft.string', 0.4, 1]),
    fireworks: () => all(['fireworks', 0.4, 1]), win: () => me(['win.steel', 0.9, 1]), sail: () => { const L = get().lk && get().lk.L, k = L ? L.kind : ''; me(k === 'boat' ? ['wood.creak', 0.5, 1] : k === 'turtle' ? ['water.small', 0.6, 0.9] : k === 'zip' ? ['swing.arm', 0.55, 0.9] : ['cloth', 0.6, 0.85]); }};
  const say = n => SAY[n] ? decide(SAY[n]) : false;

  /* what I stand on now */
  function ground(G){ if(!G) return null; const st = G.run && G.run.plan.order[G.k] && G.run.plan.order[G.k].st; if(G.ph === 'play' || G.ph === 'over'){ const at = G.run.plan.order[G.sk].st; return at === 'tower' && G.S && (G.S.run[G.me] || {}).lv > 0 ? WOOD : FLOOR[at]; }   /* up on the crates */
    const n = G.run.plan.chain, a = G.ph === 'link' ? G.isl[G.k - 1] : G.isl[G.k]; if(G.ph === 'link' && st){ const L = G.W.links[a], I = G.W.isl, r = G.R[G.me], R = (window.DBH && DBH.RAD) || 12; if(L && I[a] && I[a + 1] && r.x - I[a].c.x > R && I[a + 1].c.x - r.x > R) return L.kind === 'pads' ? null : WOOD; if(I[a + 1] && r.x > (I[a].c.x + I[a + 1].c.x) / 2) return LAND[n[a + 1]] || SOFT; }
    return LAND[n[a]] || SOFT; }
  const W = {x: null, z: 0, y: 0, vy: 0, d: 0, air: false, ph: ''};
  function walk(G, dt){ const r = G.R[G.me], st = G.S && G.run.plan.order[G.sk] ? G.run.plan.order[G.sk].st : '', play = G.ph === 'play' || G.ph === 'over', on = ['hop', 'link', 'play', 'over'].includes(G.ph) && !(G.lk && G.lk.st === 'ride'), air = r.air >= 0;
    if(!on || W.x == null || W.ph !== G.ph){ W.x = on ? r.x : null; W.z = r.z; W.y = r.y; W.vy = 0; W.d = 0; W.air = air; W.ph = G.ph; return; }
    const d = hyp(r.x - W.x, r.z - W.z), vy = r.y - W.y, l = ground(G), own = play && (st === 'tiles' || st === 'beat'); W.x = r.x; W.z = r.z; W.y = r.y;
    if(G.ph === 'link' && !l && vy > 0.01 && W.vy < -0.01 && has('boing')) me(['boing', 0.3, 1.05]);   /* 🌀 the bounce pads between two islands */
    if(Math.abs(vy) > 1e-4) W.vy = vy;
    if(W.air && !air && l && !own && quiet <= 0 && has(l[0])){ me([l[0], 0.5, 0.92]); W.d = 0; }   /* I touch the ground again */
    W.air = air; if(air || d > 1.2 || !l || own || play && st === 'track' || r.pose !== 'run' && r.pose !== 'walk') return;
    W.d += d; if(W.d < 1.3) return; W.d = 0; if(has(l[0])) put(l, 0); }

  /* 🥁 the Lily-Pad Band: the drum is asked for a moment before its beat, so it lands exactly ON it (a frame later would be late and wobbly) */
  function band(S, dt){ const ahead = Math.max(0.08, dt * 1.6 + LEAD), t = S.t + (S.acc || 0), k = Math.floor((t - S.T0) / S.bl + 1e-9) + 1, left = S.T0 + k * S.bl - t; if(k < -4 || k === drum || left > ahead || S.over || !has('wood.hit') || !has('wood.tap')) return;
    drum = k; const rest = k >= 0 && S.rest(k), l = k < 0 ? ['wood.tap', 0.7, k === -1 ? 1.2 : 1] : rest ? ['wood.tap', 0.25, 0.9] : ['wood.hit', k % 4 === 0 ? 0.6 : 0.45, 0.9]; try { U.sfx(l[0], {v: l[1], rate: l[2], delay: Math.max(0, left - LEAD)}); } catch(e){}
    if(k >= 0 && k % 2 === 1 && !rest && has('frog.croak')){ croak = k; try { U.sfx(CROAK[0], {v: CROAK[1], delay: Math.max(0, left - 0.035)}); } catch(e){} } }   /* 🐸 the frogs answer on 2 and 4 (loud 40 ms into the clip) */

  /* 🔁 what goes on: the frog choir before the band counts in and after the last song · the dock train while it crosses */
  const ON = {}, loop = (c, v) => { if(!U || !U.loop || !has(c)) return; if(v > 0.01){ if(!ON[c]){ ON[c] = {h: U.loop(c, {v}), v}; } else if(Math.abs(ON[c].v - v) > 0.03){ ON[c].v = v; ON[c].h.v(v); } } else if(ON[c]){ ON[c].h.stop(0.5); delete ON[c]; } };
  function hush(){ Object.keys(ON).forEach(c => { try { ON[c].h.stop(0.2); } catch(e){} delete ON[c]; }); Q = []; }
  function loops(G, dt){ const o = G.run.plan.order[G.ph === 'hop' ? G.k : G.sk], st = o ? o.st : ''; const pond = st === 'beat' && ['hop', 'ready', 'over'].includes(G.ph); choir = pond ? Math.min(1, choir + dt * 0.8) : 0; loop('frogs', pond ? 0.3 * Math.ceil(choir * 4) / 4 : 0);
    chug = G.ph === 'play' && st === 'road' ? Math.max(0, chug - dt) : 0; let v = 0; if(chug > 0 && G.S && G.S.run[G.me]) v = 0.45 * clamp(1.15 - Math.abs(chugAt - G.S.run[G.me].z) / 9, 0, 1); loop('train.chug', Math.round(v * 10) / 10); }

  /* the kit plays one code once in 120 ms: mine waits a blink if a friend's just played */
  const LAST = {}, now = () => performance.now();
  function flush(){ LATER.push(...Q.filter(q => q.d > 0.25)); Q = Q.filter(q => q.d <= 0.25); if(!Q.length) return; const list = Q.sort((a, b) => b.pri - a.pri || b.v - a.v), out = []; Q = [];
    for(const q of list){ const mus = MUSIC.test(q.c), near = p => Math.abs(p.d - q.d) < 0.05; if(out.some(p => p.c === q.c && Math.abs(p.d - q.d) < 0.12)) continue; if(out.filter(p => near(p) && MUSIC.test(p.c) === mus).length >= (mus ? 1 : 2)) continue; if(q.pri === 0 && out.length) continue; out.push(q); }
    for(const q of out){ const t = LAST[q.c], n = now(); let d = q.d; if(t && !MUSIC.test(q.c) && Math.abs(n + d * 1000 - t.t) < 121){ if(q.pri < 3 || t.pri >= 3) continue; d = Math.max(0, (t.t + 121 - n) / 1000); } LAST[q.c] = {t: n + d * 1000, pri: q.pri};
      try { U.sfx(q.c, {v: q.v, rate: q.r, pan: q.pan, delay: d}); } catch(e){} } }

  let sail = 0;
  function tick(dt){ const G = get(); if(!G || !G.run || !G.R){ LATER = []; return hush(); } quiet = Math.max(0, quiet - dt);
    LATER = LATER.filter(q => { q.d -= dt; if(q.d > 0) return true; q.d = 0; Q.push(q); return false; });
    if(G.ph !== 'play') drum = croak = null; else if(G.S && G.run.plan.order[G.sk].st === 'beat') band(G.S, dt);
    if(G.lk && G.lk.st === 'ride'){ sail -= dt; if(sail <= 0){ sail = 1.6; say('sail'); } } else sail = 0;
    walk(G, dt); loops(G, dt); flush(); }
  return {load, event, trap, say, tick, hush, has, croaked: k => croak === k, later: () => LATER.length}; }

window.DashboreeSound = {make, PACKS, FLOOR, TRAP, version: 'db-snd1'};
})();
