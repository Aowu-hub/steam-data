
/* 📡 SignalKit (wd2-lc1, plan ng-wd2 §13d): the one place for Morse + lamp numbers. No DOM is needed for the tables and the maths (CI: tests/signalkit.test.mjs
   checks the letters against 👾 TyponsterEngine and the digits against 🛸 GridroneDaily).
     MORSE a–z · DIGITS 0–9 · CODE both · SIGNS {sos} (SOS is ONE sign, no letter gaps)
     morseOf('hi') → '.... ..' (written, like Typonster) · letterOf('.-') → 'A' | '' · show('.-') → '·–' · turned('.-') → '-.'
     binOf(5, 4) → '0101' · lampsOf(5) → [4, 1] · sumOf(5) → '4 + 1 = 5'
     units('hi') → {u: [1, 0, …] one cell a beat, names: [[ch, from, to]]} · beats('q') → 13   (dot 1 · dash 3 · quiet 1 / 3 / 7 — ITU-R M.1677)
     play('hi' | {code: '.-'}, {unit, hz, gain, onSign(i, on), onBeat(i), onEnd}) → {secs, stop()}   · without unit = Typonster's rhythm (0.14 / 0.42 / 0.16 s, 660 Hz)
     key(el, {hold, quiet, onDown, onUp, onSign(sign, code), onLetter(letter, code)}) → {reset, off}   tap = dot, hold = dash, Space works too */
window.SignalKit = window.SignalKit || (function(){
  const MORSE = {a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..'};
  const DIGITS = {0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.'};
  const CODE = Object.assign({}, MORSE, DIGITS), SIGNS = {sos: '...---...'}, BY = {};
  Object.keys(CODE).forEach(k => { BY[CODE[k]] = k.toUpperCase(); });
  const T = {dot: 0.14, dash: 0.42, gap: 0.16, letter: 0.42, word: 0.98, hz: 660, hold: 0.28, quiet: 0.9};
  const words = t => String(t).toLowerCase().split(/\s+/).filter(Boolean);
  const partsOf = w => SIGNS[w] ? [[w.toUpperCase(), SIGNS[w]]] : [...w].filter(c => CODE[c]).map(c => [c.toUpperCase(), CODE[c]]);
  const morseOf = w => [...String(w).toLowerCase()].map(c => CODE[c] || '').join(' ');
  const letterOf = c => BY[c] || '', show = c => String(c).replace(/\./g, '·').replace(/-/g, '–'), turned = c => [...String(c)].reverse().join('');
  const binOf = (n, bits) => (n >>> 0).toString(2).padStart(bits || 1, '0');
  const lampsOf = n => { const o = []; for(let v = 2 ** 31; v >= 1; v /= 2) if(n >= v){ o.push(v); n -= v; } return o; };
  const sumOf = n => { const a = lampsOf(n); return a.length > 1 ? a.join(' + ') + ' = ' + n : String(n); };
  function units(t){ const u = [], names = [], rest = n => { for(let i = 0; i < n; i++) u.push(0); };
    words(t).forEach((w, wi) => { if(wi) rest(7); partsOf(w).forEach(([ch, code], i) => { if(i) rest(3); const a = u.length;
      [...code].forEach((s, k) => { if(k) rest(1); for(let q = 0; q < (s === '.' ? 1 : 3); q++) u.push(1); }); names.push([ch, a, u.length]); }); });
    return {u, names}; }
  const beats = t => units(t).u.length;
  // the signs of a message with their times in seconds
  function plan(what, unit){ const R = unit ? {dot: unit, dash: unit * 3, gap: unit, letter: unit * 3, word: unit * 7} : T, out = []; let d = 0;
    const list = what && what.code ? [[['', what.code]]] : words(what).map(partsOf);
    list.forEach((w, wi) => { if(wi) d += R.word - R.gap; w.forEach(([ch, code], i) => { if(i) d += R.letter - R.gap; [...code].forEach(s => { const len = s === '.' ? R.dot : R.dash; out.push({t: d, len, s, ch}); d += len + R.gap; }); }); });
    return {signs: out, secs: Math.max(0, d - R.gap)}; }
  const TONE = () => typeof UISound !== 'undefined' && UISound.tone ? UISound : null;
  function play(what, o){ o = o || {}; const P = plan(what, o.unit), tm = [], tn = [], S = TONE(), at = (f, s) => { if(f) tm.push(setTimeout(f, s * 1000)); };
    P.signs.forEach((g, i) => { if(S){ const x = S.tone(o.hz || T.hz, g.len, {delay: g.t, gain: o.gain || 0.25}); if(x) tn.push(x); }
      if(o.onSign){ at(() => o.onSign(i, true, g), g.t); at(() => o.onSign(i, false, g), g.t + g.len); } });
    if(o.onBeat && o.unit) for(let i = 0; i * o.unit < P.secs - 0.001; i++) at(() => o.onBeat(i), i * o.unit);
    at(o.onEnd, P.secs);
    return {secs: P.secs, stop(){ tm.forEach(clearTimeout); tn.forEach(x => { try{ x.stop(); }catch(e){} }); }}; }
  function key(el, o){ o = o || {}; let t0 = 0, code = '', q = 0, snd = null; const hold = (o.hold || T.hold) * 1000, quiet = (o.quiet || T.quiet) * 1000;
    const hush = () => { if(snd){ try{ snd.stop(); }catch(e){} snd = null; } };
    const down = () => { if(t0 || (o.locked && o.locked())) return; clearTimeout(q); t0 = performance.now(); el.classList.add('sk-dn'); const S = TONE(); snd = S ? S.tone(T.hz, 3, {gain: 0.25}) : null; if(o.onDown) o.onDown(); };
    const up = () => { if(!t0) return; const s = performance.now() - t0 < hold ? '.' : '-'; t0 = 0; hush(); el.classList.remove('sk-dn'); code += s; if(o.onUp) o.onUp(); if(o.onSign) o.onSign(s, code);
      clearTimeout(q); if(code) q = setTimeout(() => { const c = code; code = ''; if(o.onLetter) o.onLetter(letterOf(c), c); }, quiet); };
    const lost = () => { if(!t0) return; t0 = 0; hush(); el.classList.remove('sk-dn'); if(o.onUp) o.onUp(); };
    const pd = e => { e.preventDefault(); try{ el.setPointerCapture(e.pointerId); }catch(_){} down(); }, no = e => e.preventDefault(), sp = e => e.key === ' ' || e.key === 'Enter';
    const kd = e => { if(sp(e)){ e.preventDefault(); e.stopPropagation(); if(!e.repeat) down(); } }, ku = e => { if(sp(e)){ e.preventDefault(); up(); } };
    const ev = [['pointerdown', pd], ['pointerup', up], ['pointercancel', lost], ['blur', lost], ['keydown', kd], ['keyup', ku], ['contextmenu', no]];
    ev.forEach(([n, f]) => el.addEventListener(n, f)); el.style.touchAction = 'none'; el.style.userSelect = 'none'; el.style.webkitUserSelect = 'none'; el.style.webkitTouchCallout = 'none';
    return {reset(){ clearTimeout(q); code = ''; }, off(){ clearTimeout(q); hush(); ev.forEach(([n, f]) => el.removeEventListener(n, f)); }}; }
  return {MORSE, DIGITS, CODE, SIGNS, T, morseOf, letterOf, show, turned, binOf, lampsOf, sumOf, units, beats, plan, play, key, version: 'wd2-lc1'};
})();
if(typeof GameParts !== 'undefined') GameParts.loaded('SignalKit', 'wd2-lc1');
