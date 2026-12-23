
(function(){
  'use strict';
  if(window.SfxKit || !window.UISound) return;
  const U = window.UISound, play0 = U.play;
  const BUF = {}, SRC = {}, WAIT = {}, LAST = {}, MAX = 8;   // BUF = code → [AudioBuffer]
  let live = [], dec = null;   // live = when each playing sound ends (a clock, not 'ended' events: iPhones can drop those after a call)
  const SHARED = {tap: 'ui.tap', pop: 'ui.pop', key: 'ui.tick', nav: 'ui.open', drop: 'ui.drop', bump: 'ui.bump', success: 'ui.good', error: 'ui.no', unlock: 'ui.unlock'};
  const FREE = /^(wood|plank|metal|plate|tin|latch|pot|body|land|cloth|bag|blade)\b/;   // knocks: a little different in pitch each time, like real ones (never notes or bells)

  function bytes(b64){ const s = atob(b64), a = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  // decoded off-line, so loading never wakes the page's own audio before the first tap
  function decode(b64){
    return new Promise((ok, no) => {
      if(!dec){ const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; if(!C) return no(new Error('no audio')); dec = new C(1, 1, 44100); }
      const p = dec.decodeAudioData(bytes(b64), ok, no); if(p && p.catch) p.catch(no);
    });
  }
  function pack(fam, sounds){
    return Promise.all(Object.keys(sounds).map(code => Promise.all(sounds[code].map(b => decode(b).catch(() => null)))
      .then(takes => { takes = takes.filter(Boolean); if(takes.length) BUF[code] = takes; })))   // a code is playable only once all its takes are settled
      .then(() => { if(WAIT[fam]) WAIT[fam].ok(true); return true; });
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

  function sfx(code, o){
    o = o || {};
    if(!U.isOn()) return true;   // 🔇 nothing to play, and no stand-in either
    const list = Kit.on && BUF[code];
    if(!list || !list.length){ if(o.or) play0.call(U, o.or); return false; }
    const L = LAST[code] || (LAST[code] = {t: -1, i: -1}), now = performance.now() + (o.delay || 0) * 1000;
    if(Math.abs(now - L.t) < 40 && L.t >= 0) return true;
    const real = performance.now(); live = live.filter(t => t > real);
    try{
      const c = U.ctx(), out = U.out(); if(!c || !out) throw 0;
      if(live.length >= (c.state && c.state !== 'running' ? 2 : MAX)) return true;   // asleep (before the first tap, after a call): don't pile sounds up for later
      let i = Math.floor(Math.random() * list.length); if(list.length > 1 && i === L.i) i = (i + 1) % list.length;
      L.t = now; L.i = i;
      const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.delay || 0);
      s.buffer = list[i]; s.playbackRate.value = (o.rate || 1) * (FREE.test(code) ? 0.96 + Math.random() * 0.08 : 1);
      g.gain.value = o.v == null ? 1 : o.v; s.connect(g);
      if(o.pan && c.createStereoPanner){ const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); p.connect(out); } else g.connect(out);
      s.start(t); live.push(now + s.buffer.duration / s.playbackRate.value * 1000);
      try{ U.tone(40, 0.02, {gain: 0.0001, delay: o.delay}); }catch(e){}   // silent: UiKit's own tone is what ducks the music
      return true;
    }catch(e){ if(o.or) play0.call(U, o.or); return false; }
  }

  const Kit = window.SfxKit = {on: true, pack, need, sfx, SHARED,
    sources(m){ Object.assign(SRC, m); },
    ready: fam => fam ? Object.keys(BUF).some(c => FAM[c.split('.')[0]] === fam) : Object.keys(BUF),
    has: code => !!(BUF[code] && BUF[code].length)};
  const FAM = {ui: 'ui', wood: 'wood', plank: 'wood', bell: 'metal', metal: 'metal', plate: 'metal', tin: 'metal', pot: 'metal', latch: 'metal', win: 'win', star: 'win', soft: 'win',
    body: 'body', land: 'body', cloth: 'body', bag: 'body', jump: 'toy', power: 'toy', zap: 'toy', boom: 'toy', blade: 'toy'};
  Kit.FAM = FAM;
  U.sfx = sfx; U.need = need;
  U.play = function(name){ if(SHARED[name] && Kit.on && BUF[SHARED[name]]) return void sfx(SHARED[name], {or: name}); return play0.call(U, name); };
  // the shared names on every page with the kit: fetched after the page is up
  const start = () => setTimeout(() => need('ui'), 300);
  if(document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
