
(function(){
  'use strict';
  if(window.SfxKit || !window.UISound) return;
  const U = window.UISound, play0 = U.play;
  const BUF = {}, SRC = {}, WAIT = {}, LAST = {}, MAX = 8;   // BUF = code → [AudioBuffer]
  let live = [], dec = null;   // live = when each playing sound ends (a clock, not 'ended' events: iPhones can drop those after a call)
  const MUSIC = /^(ui|win|star|soft|glass\.note|sparkle|drumroll|bell)\b/;   // messages: always heard, may be a quick tune
  let starts = [];   // when the last sounds began
  const SHARED = {tap: 'ui.tap', pop: 'ui.pop', key: 'ui.tick', nav: 'ui.open', drop: 'ui.drop', bump: 'ui.bump', success: 'ui.good', error: 'ui.no', unlock: 'ui.unlock'};
  // 🎚️ snd-7: how loud a kind of sound is next to the music (measured: music peaks −12 … −21 dBFS, effects used to peak at −4.5)
  const LEVEL = c => /^ui\.(tap|tick|toggle|open|close|pop|drop|bump)$/.test(c) ? 0.5 : /^(ui|win|star|soft|sparkle|drumroll|bell)\b/.test(c) ? 0.6 : LOOPS.includes(c) ? 1 : 0.62;
  const UNDER = 0.45, DUCK = 0.6;   // the second sound of one moment · from this loudness on an effect pushes the music down
  const FREE = /^(paw|safari|bough|marsh|reef|arctic|frog|gull|box|pillow|mochi|geta|feather|wood|plank|metal|plate|tin|latch|pot|body|land|cloth|bag|swing|blade|ball|shuttle|golf|splat|bite|water|pin|bow|arrow|type\.(key|back)|saw|sanding|ratchet|dog|card|pack|chip|coins|dice|page|book|pen|step|dig|belt|stone|glass\.(tap|break)|door|slime|boat)\b/;   // knocks: a little different in pitch each time, like real ones (never notes or bells)

  function bytes(b64){ const s = atob(b64), a = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  // decoded off-line, so loading never wakes the page's own audio before the first tap
  function decode(b64){
    return new Promise((ok, no) => {
      if(!dec){ const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; if(!C) return no(new Error('no audio')); dec = new C(1, 1, 44100); }
      const p = dec.decodeAudioData(bytes(b64), ok, no); if(p && p.catch) p.catch(no);
    });
  }
  const num = x => typeof x === 'number' && isFinite(x);
  const RAW = {};   // 🎶 snd-2s: songs stay packed (MP3 bytes) until SongKit plays one
  function pack(fam, sounds){
    if(/^song/.test(fam)){ RAW[fam] = bytes(sounds[fam][0]); if(WAIT[fam]) WAIT[fam].ok(true); return Promise.resolve(true); }
    return Promise.all(Object.keys(sounds).map(code => Promise.all(sounds[code].map(b => decode(b).catch(() => null)))
      .then(takes => { takes = takes.filter(Boolean); if(takes.length) BUF[code] = takes; })))   // a code is playable only once all its takes are settled
      .then(() => { if(WAIT[fam]) WAIT[fam].ok(true); Object.keys(ON).forEach(k => ON[k].wake()); return true; });
  }
  function tag(u, sri, bad){ const s = document.createElement('script'); s.src = u; s.charset = 'utf-8'; if(sri){ s.integrity = sri; s.crossOrigin = 'anonymous'; } s.onerror = bad; document.head.appendChild(s); }
  function fromSite(f, bad){ tag(f.src, f.integrity, () => f.alt ? tag(f.alt, f.integrity, bad) : bad()); }
  function fromServer(fam, bad){
    if(!(window.google && google.script && google.script.run)) return bad();
    google.script.run.withFailureHandler(bad).withSuccessHandler(r => {
      if(r && r.src) return fromSite(r, bad);
      const m = /SfxKit\.pack\(\s*"([a-z]+)"\s*,\s*(\{[\s\S]*\})\s*\)/.exec(String(r || ''));   // read as data, never run
      if(!m) return bad();
      try{ pack(m[1], JSON.parse(m[2])); }catch(e){ bad(); }
    }).getSfxPack(fam);
  }
  function one(fam){
    if(WAIT[fam]) return WAIT[fam].p;
    const w = WAIT[fam] = {}; w.p = new Promise(ok => { w.ok = ok; });
    const bad = () => { w.ok(false); if(WAIT[fam] === w) delete WAIT[fam]; };   // no net: the old sounds go on; the next need() tries again
    const late = setTimeout(bad, 20000); w.p.then(() => clearTimeout(late));   // never waits for ever
    if(SRC[fam]) fromSite(SRC[fam], bad); else fromServer(fam, bad);
    return w.p;
  }
  function need(list){ return Promise.all([].concat(list || []).map(one)).then(r => r.every(Boolean)); }

  /* 🎧 cs-r15: a sound with a place round the player: at = [right, up, front] in metres (minus = left, down, behind), or a function that gives it: asked again while the sound lasts, so it moves when the player turns (null = stay)
     direction = the browser's own head model (HRTF: left, right, behind, above; clearest on headphones) · behind and far = duller · near = loud, far = soft but never gone */
  const ROOM = d => { const r = Math.hypot(d[0], d[1], d[2]), back = r > 0.01 ? Math.max(0, -d[2] / r) : 0; return {v: Math.max(0.2, 1 / (1 + Math.pow(r / 15, 1.3))), hz: Math.max(1400, 15000 / (1 + r / 14) * (1 - 0.62 * back))}; };
  let warmed = false;
  function place(c, out, at, sec){
    const where = () => { const d = typeof at === 'function' ? at() : at; return Array.isArray(d) && d.every(num) ? d : null; }, d0 = where() || [0, 0, 1], v = c.createGain(), f = c.createBiquadFilter ? c.createBiquadFilter() : null, p = c.createPanner ? c.createPanner() : c.createStereoPanner ? c.createStereoPanner() : null;
    const set = (d, soon) => { const q = ROOM(d), r = Math.hypot(d[0], d[1], d[2]) || 1, x = d[0] / r, y = d[1] / r, z = -d[2] / r, t = c.currentTime, to = (a, b) => { if(soon && a.setTargetAtTime) a.setTargetAtTime(b, t, 0.04); else a.value = b; };
      to(v.gain, q.v); if(f) to(f.frequency, q.hz); if(!p) return; if(p.pan) to(p.pan, x * 0.8); else if(p.positionX){ to(p.positionX, x); to(p.positionY, y); to(p.positionZ, z); } else p.setPosition(x, y, z); };
    if(f) f.type = 'lowpass'; if(p && !p.pan){ try{ p.panningModel = 'HRTF'; }catch(e){} p.distanceModel = 'linear'; p.rolloffFactor = 0; }
    set(d0); let end = v; if(f){ v.connect(f); end = f; } if(p){ end.connect(p); end = p; } end.connect(out);
    if(typeof at === 'function'){ const T = performance.now() + sec * 1000 + 100, h = setInterval(() => { if(performance.now() > T) return clearInterval(h); try{ const d = where(); if(d) set(d, true); }catch(e){ clearInterval(h); } }, 50); }
    return v;
  }
  // Chrome fetches its head model at the first use: ask for it while the page loads, so the first call is not swallowed
  function surround(){ if(warmed || !U.isOn()) return; try{ const c = U.ctx(); if(c && c.createPanner){ const p = c.createPanner(); p.panningModel = 'HRTF'; warmed = p; } }catch(e){} }

  function sfx(code, o){
    o = o || {};
    if(!U.isOn()) return true;   // 🔇 nothing to play, and no stand-in either
    const list = Kit.on && BUF[code];
    if(!list || !list.length){ if(o.or) play0.call(U, o.or); return false; }
    const L = LAST[code] || (LAST[code] = {t: -1, i: -1}), now = performance.now() + (o.delay || 0) * 1000;
    if(Math.abs(now - L.t) < (MUSIC.test(code) ? 40 : 120) && L.t >= 0) return true;
    starts = starts.filter(t => t > now - 400); const near = starts.filter(t => Math.abs(t - now) < 50).length, msg = MUSIC.test(code);
    if(!msg && near >= 2) return true;   // 📏 two at one moment is the most: a third is only noise
    const real = performance.now(); live = live.filter(t => t > real);
    try{
      const c = U.ctx(), out = U.out(); if(!c || !out) throw 0;
      if(live.length >= (c.state && c.state !== 'running' ? 2 : MAX)) return true;   // asleep (before the first tap, after a call): don't pile sounds up for later
      let i = Math.floor(Math.random() * list.length); if(list.length > 1 && i === L.i) i = (i + 1) % list.length;
      L.t = now; L.i = i; starts.push(now);
      const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.delay || 0);
      s.buffer = list[i]; s.playbackRate.value = (o.rate || 1) * (FREE.test(code) ? 0.96 + Math.random() * 0.08 : 1);
      const want = o.v == null ? 1 : +o.v || 0; g.gain.value = want * LEVEL(code) * (near && !msg ? UNDER : 1); s.connect(g);   // 🎚️ one effect stands out, the next one of the same moment stays under it
      if(o.at){ g.connect(place(c, out, o.at, (o.delay || 0) + s.buffer.duration / s.playbackRate.value)); } else if(o.pan && c.createStereoPanner){ const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); p.connect(out); } else g.connect(out);
      s.start(t); live.push(now + s.buffer.duration / s.playbackRate.value * 1000);
      if(want >= DUCK && !(near && !msg) && !/^ui\.(tap|tick|toggle|open|close|pop)$/.test(code)) try{ U.tone(40, 0.02, {gain: 0.0001, delay: o.delay}); }catch(e){}   // silent: UiKit's own tone is what ducks the music · small sounds leave the music alone
      return true;
    }catch(e){ if(o.or) play0.call(U, o.or); return false; }
  }

  /* 🧠 snd-7: what happened → which sound. [small, normal, big]; one entry = the same clip at every size (only loudness and pitch change). Materials are the kinds of tests/sound/rule.json + a few plain words (SAME). */
  const DID = {
    hit:   {soft: ['pillow.hit', 'body.hit', 'body.big'], box: ['box.tap', 'box.hit', 'box.big'], wood: ['wood.tap', 'wood.hit', 'wood.big'], stone: ['stone.hit'], metal: ['metal.tap', 'metal.hit', 'metal.big'], tin: ['tin.hit'], glass: ['glass.tap'], paper: ['book.put'], plastic: ['chip.put'], arrow: ['arrow.hit'], water: ['splat'], ball: ['ball.kick']},
    put:   {soft: ['land.soft', 'bag.drop', 'bag.drop'], box: ['box.tap'], wood: ['wood.tap', 'plank.put', 'wood.big'], stone: ['stone.hit'], metal: ['metal.tap', 'metal.tap', 'metal.hit'], tin: ['tin.hit'], glass: ['glass.tap'], paper: ['card.put', 'card.put', 'book.put'], plastic: ['chip.put', 'chip.put', 'chip.stack']},
    pick:  {soft: ['cloth'], box: ['box.tap'], wood: ['wood.tap'], stone: ['stone.hit'], metal: ['metal.tap'], tin: ['metal.tap'], glass: ['glass.tap'], paper: ['card.slide'], plastic: ['chip.put'], water: ['bubble.pop'], coin: ['coins.get'], leaf: ['step.grass']},
    land:  {soft: ['land.soft', 'land.soft', 'land.big'], grass: ['step.grass', 'land.soft', 'land.big'], sand: ['step.soft', 'land.soft', 'land.big'], snow: ['step.snow', 'land.soft', 'land.big'], box: ['box.step', 'box.fall', 'box.fall'], wood: ['wood.tap', 'plank.put', 'wood.big'], stone: ['step.stone', 'stone.hit', 'stone.hit'], metal: ['metal.tap', 'metal.hit', 'metal.big'], tin: ['tin.hit'], paper: ['card.put', 'book.put', 'book.put'], plastic: ['chip.put', 'dice.throw', 'dice.throw'], glass: ['glass.tap'], water: ['water.small', 'water.splash', 'water.splash']},
    break: {box: ['box.break'], wood: ['wood.hit', 'wood.big', 'wood.big'], stone: ['stone.hit'], glass: ['glass.break'], metal: ['metal.hit', 'metal.big', 'metal.big'], soft: ['splat'], paper: ['pack.open']},
    step:  {grass: ['step.grass'], leaf: ['step.grass'], wood: ['step.wood'], stone: ['step.stone'], snow: ['step.snow'], sand: ['step.soft'], soft: ['step.soft'], box: ['box.step'], metal: ['tin.hit'], water: ['water.small']},
    open:  {wood: ['door.open'], stone: ['door.open'], paper: ['page.turn', 'book.open', 'pack.open'], metal: ['latch'], tech: ['hatch'], soft: ['cloth']},
    shut:  {wood: ['door.shut'], stone: ['door.shut'], paper: ['book.shut'], metal: ['latch'], tech: ['hatch'], soft: ['cloth']},
    slide: {soft: ['cloth'], paper: ['card.slide'], wood: ['wood.creak'], metal: ['belt'], ice: ['step.snow'], plastic: ['card.slide']},
    turn:  {wood: ['wood.creak'], metal: ['ratchet'], paper: ['page.turn'], tech: ['ui.toggle'], stone: ['stone.hit']},
    swing: {air: ['swing.arm', 'swing.arm', 'blade.swish'], box: ['box.swing'], blade: ['blade.swish']},
    throw: {air: ['swing.arm'], box: ['box.swing'], plastic: ['dice.throw'], paper: ['card.slide'], water: ['water.small']},
    shoot: {arrow: ['bow.shot'], air: ['bow.shot'], tech: ['laser'], soft: ['swing.arm'], water: ['water.small', 'water.splash', 'water.splash'], stone: ['swing.arm'], fire: ['steam']},
    splash:{water: ['water.small', 'water.splash', 'water.splash'], paint: ['splat'], slime: ['slime']},
    pour:  {water: ['water.small'], paper: ['card.shuffle'], plastic: ['dice.shake'], coin: ['coins.get'], sand: ['dig']},
    pop:   {water: ['bubble.pop'], soft: ['bubble.pop'], paper: ['confetti'], bang: ['boom.small']},
    eat:   {food: ['bite'], water: ['bubble.pop']},
    dig:   {sand: ['dig'], soft: ['dig'], grass: ['dig'], snow: ['dig'], stone: ['stone.hit']},
    cut:   {wood: ['wood.chop'], paper: ['pack.open'], grass: ['step.grass'], leaf: ['step.grass'], food: ['wood.tap']},
    rub:   {wood: ['sanding'], paper: ['pen.scratch'], soft: ['cloth'], metal: ['sanding']},
    boom:  {bang: ['boom.small', 'boom.small', 'boom.big'], box: ['box.boom'], fire: ['boom.small', 'boom.small', 'boom.big']},
    // messages and people: no material
    good: 'ui.good', ok: 'ui.ok', no: 'ui.no', ask: 'ui.ask', unlock: 'ui.unlock', count: 'ui.tick', appear: 'ui.pop', star: 'star.string', win: 'win.string', lose: 'soft.string', start: 'bell.big', stop: 'whistle', coin: 'coins.get', score: 'glass.note',
    crowd: 'crowd.cheer', clap: 'crowd.clap', aww: 'crowd.aww', whistle: 'whistle', up: 'power.up', down: 'power.down', type: 'type.key', photo: 'camera'};
  const SAME = {body: 'soft', cloth: 'soft', pillow: 'soft', rubber: 'soft', earth: 'sand', soil: 'sand', mud: 'sand', rock: 'stone', brick: 'stone', ice: 'glass', iron: 'metal', steel: 'metal', card: 'paper', cardboard: 'box', robot: 'tech', bubble: 'water', bush: 'leaf', food: 'food'};
  const OFTEN = 0.5, said = {};
  // the logic itself, no audio: (verb, material, size, often, joke) → {code, v, rate} or null
  function pick(verb, of, o){
    o = o || {}; const T = DID[verb]; if(!T) return null;
    const z = Math.max(0, Math.min(1, o.size == null ? 0.5 : +o.size || 0));
    if(typeof T === 'string') return {code: T, v: (o.often ? OFTEN : 1) * (o.joke ? 0.5 : 1), rate: 1};
    const l = T[of] || T[SAME[of]]; if(!l) return null;
    const i = l.length === 1 ? 0 : z < 0.34 ? 0 : z < 0.75 ? 1 : 2, code = l[i];
    // inside its third a thing still grows: lighter = higher and softer, heavier = lower and louder (a real thing stays between .8 and 1.2)
    const u = l.length === 1 ? z : i === 0 ? z / 0.34 : i === 1 ? (z - 0.34) / 0.41 : (z - 0.75) / 0.25, w = l.length === 1 ? 0.2 : 0.08;
    return {code, v: +((0.45 + 0.55 * z) * (o.often ? OFTEN : 1) * (o.joke ? 0.5 : 1)).toFixed(3), rate: +(1 + w - 2 * w * u).toFixed(3)};
  }
  function did(verb, of, o){
    if(of && typeof of === 'object'){ o = of; of = ''; } o = o || {};
    const p = pick(verb, of, o);
    if(!p){ const k = verb + ' ' + of; if(!said[k]){ said[k] = 1; try{ console.warn('🔊 UISound.did: nothing sounds like "' + k + '" (see DID in SfxKit.html)'); }catch(e){} } return false; }
    const fam = FAM[p.code] || FAM[p.code.split('.')[0]]; if(!U.held && !BUF[p.code] && !WAIT[fam]) U.need(fam);   // a forgotten world() costs one sound, never all of them
    return U.sfx(p.code, {v: p.v * (o.v == null ? 1 : o.v), rate: p.rate * (o.rate || 1), pan: o.pan, at: o.at, delay: o.delay, or: o.or});
  }
  // the families a world needs: every sound its materials can make + the messages
  function famOf(list, verbs){ const f = new Set(['win']), V = verbs ? [].concat(verbs) : Object.keys(DID); [].concat(list || []).concat(verbs || []).forEach(m => V.filter(v => DID[v]).forEach(v => { const T = DID[v]; if(typeof T !== 'string') (T[m] || T[SAME[m]] || []).forEach(c => f.add(FAM[c] || FAM[c.split('.')[0]])); else if(v === m) f.add(FAM[T.split('.')[0]]); })); f.delete('ui'); return [...f]; }
  function world(list, verbs){ return U.need(famOf(list, verbs)); }

  // 🔁 loops: a loop clip is [.15 s of its end][whole seconds][.15 s of its start]; only the whole seconds repeat, so MP3 padding never makes a gap
  const LOOPS = ['fire', 'sizzle', 'sea.waves', 'car.engine', 'train.chug', 'drone', 'clock.run', 'machine', 'rocket', 'jungle', 'wind', 'night', 'frogs', 'rain', 'storm', 'stream', 'falls', 'market', 'temple', 'dune.sing', 'woods.day', 'woods.night', 'brook.day', 'brook.night', 'tide.reef', 'tide.shore', 'gale.snow', 'gale.sand', 'lava.lake'], ON = {};
  function loop(code, o){
    o = o || {};
    let h = ON[code]; if(h){ if(num(o.v)) h.v(o.v); if(num(o.rate)) h.rate(o.rate); h.wake(); return h; }
    let vol = num(o.v) ? o.v : 1, rate = num(o.rate) ? o.rate : 1, s = null, g = null, c = null, done = false, asked = -1e9;
    const go = (to, sec) => { if(!g) return; const t = c.currentTime; try{ g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(to, t + sec); }catch(e){ g.gain.value = to; } };
    h = ON[code] = {code,
      playing: () => !!s && !done,
      v(x){ if(!done && num(x)){ vol = x; go(document.hidden ? 0 : vol, 0.1); h.wake(); } return h; },   // after stop() nothing changes any more: a late call never brings the sound back
      rate(x){ if(!done && num(x)){ rate = x; if(s) s.playbackRate.value = x; h.wake(); } return h; },
      hush(on){ go(on ? 0 : vol, 0.2); },
      stop(sec){ if(done) return; done = true; if(ON[code] === h) delete ON[code]; if(!s) return; sec = num(sec) ? sec : 0.25; go(0, sec); try{ s.stop(c.currentTime + sec + 0.05); }catch(e){} },
      wake(){   // starts as soon as the clip is there; no net → asks again, at most every 5 s
        if(done || s) return;
        const b = Kit.on && BUF[code] && BUF[code][0], fam = FAM[code.split('.')[0]];
        if(!b){ if(Kit.on && fam && !BUF[code] && performance.now() - asked > 5000){ asked = performance.now(); need(fam); } return; }   // pack() wakes it
        let n = null;
        try{ c = U.ctx(); const out = U.out(); if(!c || !out) return;
          n = c.createBufferSource(); g = c.createGain(); n.buffer = b; n.playbackRate.value = rate; n.loop = true;
          if(LOOPS.includes(code)){ n.loopStart = 0.1; n.loopEnd = 0.1 + Math.floor(b.duration); }
          g.gain.value = 0; n.connect(g); g.connect(out); n.start(c.currentTime, n.loopStart || 0); s = n; go(document.hidden ? 0 : vol, num(o.fade) ? o.fade : 0.25);
        }catch(e){ try{ n.stop(); }catch(e2){} s = g = null; }
      }};
    h.wake(); return h;
  }
  document.addEventListener('visibilitychange', () => { const l = Object.keys(ON); l.forEach(k => ON[k].hush(document.hidden));
    if(l.length && !document.hidden) try{ const c = U.ctx(); if(c && c.state !== 'running'){ const p = c.resume(); if(p && p.catch) p.catch(() => {}); } }catch(e){} });   // iPhone: a call or the lock screen leaves the audio 'interrupted'

  const Kit = window.SfxKit = {on: true, pack, need, sfx, loop, SHARED, LOOPS, raw: fam => RAW[fam] || null,
    sources(m){ Object.assign(SRC, m); },
    ready: fam => fam ? Object.keys(BUF).some(c => FAM[c.split('.')[0]] === fam) : Object.keys(BUF),
    has: code => !!(BUF[code] && BUF[code].length)};
  const FAM = {ui: 'ui', box: 'box', pillow: 'box', bird: 'isle', monkey: 'isle', mochi: 'isle', geta: 'isle', feather: 'isle', frog: 'pond', gull: 'pond', dune: 'dune', wood: 'wood', plank: 'wood', bell: 'metal', metal: 'metal', plate: 'metal', tin: 'metal', pot: 'metal', latch: 'metal', win: 'win', star: 'win', soft: 'win',
    body: 'body', land: 'body', cloth: 'body', bag: 'body', swing: 'body', jump: 'toy', power: 'toy', zap: 'toy', boom: 'toy', blade: 'toy',
    ball: 'sport', golf: 'sport', shuttle: 'sport', whistle: 'sport', crowd: 'crowd', confetti: 'party', party: 'party', drumroll: 'party', fireworks: 'party', sparkle: 'party', till: 'party',
    boing: 'toon', slide: 'toon', squeak: 'toon', splat: 'toon', bite: 'toon', bubble: 'toon', water: 'toon', pin: 'pin', bow: 'bow', arrow: 'bow', car: 'road', train: 'road',
    type: 'desk', camera: 'desk', clock: 'desk', dog: 'beast', roar: 'beast', baby: 'beast', parrot: 'beast', saw: 'work', sanding: 'work', drill: 'work', ratchet: 'work',
    fire: 'heat', sizzle: 'heat', steam: 'heat', quake: 'heat', sea: 'sea', drone: 'sky', radio: 'sky',
    card: 'card', pack: 'card', chip: 'card', dice: 'card', coins: 'card', page: 'page', book: 'page', pen: 'page', step: 'step', dig: 'step', belt: 'step', stone: 'stone', glass: 'stone', door: 'stone',
    laser: 'space', shield: 'space', slime: 'space', hatch: 'space', computer: 'space', machine: 'space', rocket: 'space', safari: 'safari', bough: 'bough', marsh: 'marsh', reef: 'reef', arctic: 'arctic', peak: 'peak', paw: 'paw', elephant: 'wild', gibbon: 'wild', rooster: 'wild', boat: 'wild',
    jungle: 'day', wind: 'day', night: 'night', frogs: 'night', rain: 'rain', storm: 'storm', thunder: 'storm', stream: 'river', falls: 'river', market: 'town', temple: 'town', woods: 'woods', brook: 'brook', tide: 'tide', gale: 'gale', lava: 'lava',
    songhome: 'songhome', songplay: 'songplay', songwell: 'songwell'};
  Kit.FAM = FAM;
  Kit.DID = DID; Kit.SAME = SAME; Kit.pick = pick; Kit.famOf = famOf; Kit.LEVEL = LEVEL;
  U.sfx = sfx; U.need = need; U.loop = loop; U.did = did; U.world = world; U.surround = surround; Kit.ROOM = ROOM;
  /* 🔇 rel-1 (Aowu 2026-12-23 17:34 "sound SFX really need a rule"): a page that calls UISound.hold() keeps its old sounds (`or`) and loads no new packs, until its picks pass the sound rule
     → then take that page's one `UISound.hold` line out. The shared taps (UISound.play) and the songs are not touched. */
  U.hold = function(){
    const mute = {playing: () => false, v: () => mute, rate: () => mute, hush(){}, stop(){}, wake(){}};
    U.held = true; U.need = () => Promise.resolve(false); U.loop = Kit.loop = () => mute;
    U.sfx = Kit.sfx = (code, o) => { if(!U.isOn()) return true; if(o && o.or) U.play(o.or); return false; };
  };
  U.play = function(name){ if(SHARED[name] && Kit.on && BUF[SHARED[name]]) return void sfx(SHARED[name], {or: name}); return play0.call(U, name); };
  // the shared names on every page with the kit: fetched after the page is up
  const start = () => setTimeout(() => need('ui'), 300);
  if(document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
