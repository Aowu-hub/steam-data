
(function(){
'use strict';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* 🎚️ levels (pitch §4) — wrong: 'wiggle' = nothing typed (can't go wrong) · 'bend' = a bent plank, ⌫ optional · 'fix' = must be fixed before the station */
const LEVELS = [
  {k: 'basic', em: '🌱', name: 'Basic', text: 'keys', guide: 'glow', clock: 0, wrong: 'wiggle', acc3: 0, kpm3: 0, mult: 1, bot: 'puff', guided: true},
  {k: 'junior', em: '🐣', name: 'Junior', text: 'short', guide: 'glow', clock: 0, wrong: 'wiggle', acc3: 90, kpm3: 0, mult: 1.2, bot: 'puff'},
  {k: 'inter', em: '🔦', name: 'Intermediate', text: 'words', guide: 'key', clock: 0, wrong: 'bend', acc3: 93, kpm3: 50, mult: 1.5, bot: 'tweet'},
  {k: 'hard', em: '⚡', name: 'Hard', text: 'sentences', guide: 'tray', clock: 1, wrong: 'fix', acc3: 95, kpm3: 100, mult: 2, bot: 'zip'},
  {k: 'extreme', em: '🌋', name: 'Extreme', text: 'sentences', guide: 'dim', clock: 1, wrong: 'fix', acc3: 96, kpm3: 150, mult: 2.5, bot: 'zip', hic: 0.4},   /* 🌋 ty-r4d a wrong key = Qwerty hiccups 0.4 s (keys pause) */
  {k: 'hardcore', em: '💀', name: 'Hardcore', text: 'sentences', guide: 'blind', clock: 1, wrong: 'fix', acc3: 98, kpm3: 225, mult: 3, bot: 'zip', hardcore: true, hic: 0.4}];   /* 💀 ty-r4d + blind tray (👀 peek = max 2 ⭐) + 🖋️ Ink only (no ⌫) */
const SIZES = {s: 30, m: 60, l: 120, xl: 200};

/* 🛤️ EN key stations (pitch §3a): each adds 2–4 keys and only uses keys already open. Home row first: F J = the bumps. */
const STATIONS_EN = [
  {id: 'fj', em: '🌅', name: 'Depot', keys: 'fj'},
  {id: 'home', em: '🏠', name: 'Home Row', keys: 'asdkl;'},
  {id: 'eiru', em: '🌄', name: 'Hill Halt', keys: 'eiru'},
  {id: 'top', em: '⛰️', name: 'Top Row', keys: 'qwotyp'},
  {id: 'gh', em: '🌉', name: 'Middle Bridge', keys: 'gh'},
  {id: 'bottom', em: '🌊', name: 'Noon Bay', keys: 'zxcvbnm,./'}];
const keysUpTo = (i, line) => SL_(line).slice(0, i + 1).map(s => s.keys).join('');
/* 🔢 ty-r3d the 🔢 Number Row line + the 🧮 Numpad line (computers only). kind = a station whose letter is real-life numbers (all its line's keys open) */
const STATIONS_NUM = [
  {id: 'n15', em: '🧺', name: 'Market Gate', keys: '12345'},
  {id: 'n60', em: '🕰️', name: 'Clock Tower', keys: '67890'},
  {id: 'nme', em: '⚖️', name: 'Scale House', keys: '-='},
  {id: 'ns1', em: '🎉', name: 'Party Hall', keys: '!@#$%', shift: true},
  {id: 'ns2', em: '🎆', name: 'Fireworks Pier', keys: '^&*()_+', shift: true}];
const STATIONS_PAD = [
  {id: 'p456', em: '🏪', name: 'Corner Shop', keys: '456', pad: true},
  {id: 'p789', em: '🍎', name: 'Fruit Stall', keys: '789', pad: true},
  {id: 'p1230', em: '🐷', name: 'Piggy Bank', keys: '1230.', pad: true},
  {id: 'calc', em: '🧮', name: 'Calculator', keys: '+-*/', pad: true},   /* Aowu 19:03 the numpad's own + − * / */
  {id: 'price', em: '💰', name: 'Price Tags', keys: '', pad: true, kind: 'price'},
  {id: 'phone', em: '📞', name: 'Phone Booth', keys: '', pad: true, kind: 'phone'},
  {id: 'score', em: '🏆', name: 'Scoreboard', keys: '', pad: true, kind: 'score'}];
/* 📡 ty-r4a the Signal Line (pitch ty-r4p): Qwerty takes the Night Line to the 🗼 lighthouse and sends the town's messages by light + sound — Morse code.
   The text you type = the signal: . = a short chirp (dot) · - = a long one (dash) · a space between letters · / between words (the real Morse writing).
   keys = the LETTERS a station opens (the signal keys . - space / are the same everywhere). sigMake() also gives the plain message + which letter each key belongs to. */
const MORSE = {a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..'};
const STATIONS_SIG = [
  {id: 's_et', em: '🌫️', name: 'Foggy Pier', keys: 'et', sig: true},
  {id: 's_aimn', em: '🚤', name: 'Night Boat', keys: 'aimn', sig: true},
  {id: 's_so', em: '🆘', name: 'Rescue Rock', keys: 'so', sig: true},
  {id: 's_fish', em: '🐟', name: 'Fish Market', keys: 'rkduwg', sig: true},   /* ty-r4b */
  {id: 's_light', em: '🗼', name: 'Lighthouse', keys: 'bcfhjlpqvxyz', sig: true},   /* the whole alphabet */
  {id: 's_dawn', em: '🌅', name: 'First Light', keys: '', sig: true, read: true},   /* 🔁 decode: the ship's signal flashes → type the LETTER */
  {id: 'b4', em: '💡', name: 'Keeper’s Lamps', keys: '', bin: 4},   /* 💡 binary: 4 lamps 8 4 2 1 → 0–15 */
  {id: 'b8', em: '💾', name: 'Byte Board', keys: '', bin: 8}];   /* 8 lamps = a byte 0–255 · 🌋+ a letter is a number too (A = 65) */
/* real words for the signal stations (true meanings; SOS = the real call for help) */
const SIG_WORDS = ('tee ' + 'man tin name meat team mine mat net ten tan tea eat ate men aim main ant item time mint tent nine inn an at it in am me met mane ' +
  'sos son most sea seat same moon soon nose stone toast miss moss steam stem oats moat mom seem mast mist nest sit set east ' +
  'dog word dusk rug drum gold king duck wing road rain star storm north west wind dark sound ground radio guard sugar dream ' +
  'home safe fish ship help boat light jump quick fox lamp yes box sky cliff beach harbour hello friend crew bell').split(' ');
const SIG_READ = ('thank you safe home see you all well ship crew help light dawn land sun warm port bell fish boat rope dock good morning').split(' ');   /* 🌅 the ship's answers */
/* 💡 the binary lamp boards: bits of a number, highest lamp first (5 = 0101) */
const binOf = (n, bits) => (n >>> 0).toString(2).padStart(bits, '0');
const morseOf = w => [...String(w).toLowerCase()].map(c => MORSE[c] || '').join(' ');
function sigMake(o){
  const st = clamp(o.station | 0, 0, STATIONS_SIG.length - 1), L = LEVELS[clamp(o.level | 0, 0, 5)], want = SIZES[o.size] || o.size || SIZES.s, R = rng(o.seed || 1);
  const S = STATIONS_SIG[st], li0 = LEVELS.indexOf(L);
  if(S.bin){   /* 💡 numbers → lamps: text = the bits, a space between numbers · nums[k] = {n, label (what the paper shows), bits} */
    const top = S.bin === 4 ? [3, 7, 15, 15, 15, 15][li0] : [31, 63, 255, 255, 255, 255][li0], nums = []; let n = 0, last = -1;
    while(n < want){ let v, label;
      if(S.bin === 8 && li0 >= 4 && R() < 0.45){ const c = 65 + Math.floor(R() * 26); v = c; label = String.fromCharCode(c); }   /* 🔤 A = 65 = 01000001 */
      else { v = Math.floor(R() * (top + 1)); if(v === last) v = (v + 1) % (top + 1); label = String(v); }
      last = v; nums.push({n: v, label, bits: binOf(v, S.bin)}); n += S.bin + 1; }
    const text = nums.map(x => x.bits).join(' '), map = []; nums.forEach((x, k) => { if(k) map.push(-1); for(let i = 0; i < S.bin; i++) map.push(k); });
    return {text, plain: nums.map(x => x.label).join(' '), map, nums, words: nums.map(x => x.label), kind: 'sig', mode: 'bin', bits: S.bin};
  }
  if(S.read){   /* 🌅 decode: the text = the plain letters (you type the LETTER the signal spells) */
    const out = []; let n = 0, last = ''; while(n < want){ const sh = SIG_READ.filter(x => x.length <= 4); let w = li0 === 0 ? 'etaimnso'[Math.floor(R() * 8)] : li0 === 1 ? sh[Math.floor(R() * sh.length)] : SIG_READ[Math.floor(R() * SIG_READ.length)]; if(w === last) continue;   /* 🌱 one short-signal letter · 🐣 a short word */ last = w; out.push(w); n += w.length + 1; }
    const text = out.join(' '), map = [...text].map((c, i) => c === ' ' ? -1 : i);
    return {text, plain: text.toUpperCase(), map, words: out, kind: 'sig', mode: 'read'};
  }
  const open = keysUpTo(st, 'sig'), fresh = STATIONS_SIG[st].keys, pick = a => a[Math.floor(R() * a.length)], key = () => R() < 0.6 ? pick([...fresh]) : pick([...open]);
  const okW = w => [...w].every(c => open.includes(c)), words = SIG_WORDS.filter(okW), fw = words.filter(w => [...w].some(c => fresh.includes(c)));
  const out = []; let n = 0, last = '';
  while(n < want){
    let w;
    if(L.text === 'keys') w = key() + key() + (R() < 0.5 ? key() : '');   /* 🌱 a little call sign of 2–3 letters */
    else if(L.text === 'short'){ const sh = words.filter(x => x.length <= 3); w = sh.length && R() < 0.5 ? pick(sh) : key() + key(); }
    else { if(st === 2 && R() < 0.3) w = 'sos'; else { const p = fw.length && R() < 0.7 ? fw : words; w = p.length > 2 || (p.length && R() < 0.5) ? pick(p) : key() + key() + (R() < 0.5 ? key() : ''); } }   /* 🌫️ E T has one real word (tee) — call signs fill in */
    if(w === last && words.length > 1 && R() < 0.8) continue; last = w;
    out.push(w); n += morseOf(w).length + 1;
  }
  const plain = out.join(' ').toUpperCase(); let text = '', map = [], li = 0;   /* map[i] = the plain-letter index the signal key i belongs to (-1 = a gap) */
  out.forEach((w, wi) => { if(wi){ text += '/'; map.push(-1); li++; }
    [...w].forEach((c, ci) => { if(ci){ text += ' '; map.push(-1); } const m = MORSE[c]; for(const s of m){ text += s; map.push(li); } li++; }); });
  return {text, plain, map, words: out, kind: 'sig', mode: 'send'};
}
function SL_(line){ return line === 'th' ? STATIONS_TH : line === 'num' ? STATIONS_NUM : line === 'pad' ? STATIONS_PAD : line === 'sig' ? STATIONS_SIG : STATIONS_EN; }
/* 🔢 a number message: 🌱 single keys · 🐣 2–3 key groups · 🔦 real numbers + the station's own pattern · ⚡+ longer ones, more patterns */
function numText(o, st, L, want, R){
  const SL = SL_(o.line), S = SL[st], open = keysUpTo(st, o.line), fresh = S.keys || open, li = LEVELS.indexOf(L);
  const pick = a => a[Math.floor(R() * a.length)], dg = [...open].filter(c => /[0-9]/.test(c)), fd = [...fresh].filter(c => /[0-9]/.test(c));
  const key = () => R() < 0.55 ? pick([...fresh]) : pick([...open]), num = n => { let w = ''; for(let i = 0; i < n; i++) w += pick(fd.length && R() < 0.5 ? fd : dg); if(n > 1 && w[0] === '0'){ const nz = dg.filter(c => c !== '0'); if(nz.length) w = pick(nz) + w.slice(1); } return w; };   /* no 07 */
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), big = li >= 3, out = [];
  const tok = () => {
    if(S.kind === 'price'){ const d = li <= 1 ? ri(1, 9) : ri(1, big ? 999 : 99), c = pick(['00', '50', '25', '75', '99', '95', '10', String(ri(10, 99))]); return d + '.' + c; }
    if(S.kind === 'phone'){ const g = n => { let w = ''; for(let i = 0; i < n; i++) w += ri(0, 9); return w; };
      return li <= 1 ? g(3) : li === 2 ? g(3) + '-' + g(4) : '0' + pick(['6', '8', '9']) + ri(1, 9) + '-' + g(3) + '-' + g(4); }   /* 081-234-5678 — a made-up mobile number, the dashes on the numpad − (Aowu 19:03) */
    if(S.kind === 'score'){ if(R() < (big ? 0.35 : 0.15)){ return ri(9, 59) + '.' + ri(10, 99); }   /* a race time */ if(li >= 2 && R() < 0.3) return pick(['+', '-']) + ri(1, li >= 3 ? 50 : 9);   /* points won / lost */ return String(ri(0, big ? 250 : 40)); }   /* points on the board */
    if(li === 0) return key();
    if(li === 1){ if(open.includes('=') && R() < 0.3){ const d = ri(1, 9); return d + '=' + d; }   /* ⚖️ a tiny TRUE sum */
      const k2 = () => { let c = key(); for(let i = 0; c === '=' && i < 9; i++) c = key(); return c === '=' ? '1' : c; };   /* never a false-looking 6=3 */
      let w = k2() + k2(); if(R() < 0.4) w += k2(); return w; }
    const n = ri(2, big ? 5 : 3), p = R();
    if(S.id === 'nme' && p < 0.75){ const a = ri(2, big ? 99 : 19), b = ri(0, a); return R() < 0.7 ? a + '-' + b + '=' + (a - b) : a + '=' + a; }   /* ⚖️ true sums */
    if(S.id === 'ns1' && p < 0.8) return pick(['$' + ri(1, big ? 999 : 99), ri(1, 100) + '%', '#' + ri(1, 99), '@' + ri(1, 12), ri(1, 9) + '!', '!!!', '$' + ri(1, 9) + '!']);
    if(S.id === 'ns2' && p < 0.8){ const a = ri(1, 9), b = ri(1, 9);
      return pick([a + '+' + b + '=' + (a + b), a + '*' + b + '=' + (a * b), '(' + a + '+' + b + ')', '2^' + (b % 5 + 1) + '=' + Math.pow(2, b % 5 + 1), a + '+_=' + (a + b), '(' + a + '*' + b + ')+' + a + '=' + (a * b + a), a + '&' + b]); }
    if(S.id === 'calc' && p < 0.8){ const a = ri(1, big ? 99 : 20), b = ri(1, big ? 30 : 9), op = pick(['+', '-', '*', '/']);   /* ➗ a calculator sum (no = on a numpad: Enter gives the answer) */
      return op === '-' ? Math.max(a, b) + '-' + Math.min(a, b) : op === '/' ? a * b + '/' + b : a + op + b; }
    if(S.id === 'p1230' && p < 0.35) return num(ri(1, 2)) + '.' + num(ri(1, 2));
    return num(n);
  };
  let n = 0; while(n < want){ const w = tok(); out.push(w); n += w.length + 1; }
  return out.join(' ');
}
/* 🇹🇭 ty-r3 Thai key stations (pitch §3c, Kedmanee เกษมณี): the same physical keys, home row first — the bumps stay on F / J = ด / ่.
   Plain layer first; 🌙 Night Market = the ⇧ Shift set (ู โ ็ ์ ซ ณ ญ ธ ศ ษ ฮ ฉ ๊ ๋; the rare ฆ ฏ ฎ ฑ ฒ ฌ ฬ ฦ ฤ come later). The number row is Thai letters here (ค ต จ ข ช ภ ถ ุ ึ) so it gets its own station. */
const STATIONS_TH = [
  {id: 'th_dj', em: '🌧️', name: 'Rain Pier', keys: 'ด่'},
  {id: 'th_home', em: '🏠', name: 'Stilt Houses', keys: 'ฟหกาสว'},
  {id: 'th_gh', em: '🛶', name: 'Canal Bend', keys: 'เ้ง'},
  {id: 'th_top1', em: '🌾', name: 'Rice Fields', keys: 'ำพะัีร'},
  {id: 'th_top2', em: '🛕', name: 'Temple Steps', keys: 'ๆไนยบล'},
  {id: 'th_bottom', em: '🐃', name: 'Buffalo Bridge', keys: 'ผปแอิืทมใฝ'},
  {id: 'th_nums', em: '🏮', name: 'Lantern Lane', keys: 'ภถุึคตจขช'},
  {id: 'th_shift', em: '🌙', name: 'Night Market', keys: 'ูโ็์ซณญธศษฮฉ๊๋', shift: true}];   /* ⇧ ty-r3 (Aowu 14:29): the second set, with the other hand's Shift */
/* Thai letters by their job — a leading vowel comes BEFORE its consonant, marks sit on the letter before them (Unicode order = typing order) */
const TH_LEAD = 'เแโใไ', TH_MARK = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/, TH_TONE = '่้๊๋', TH_CONS = /[\u0E01-\u0E2E]/;
/* a little Thai "letter group" for 🐣 from the open keys: [lead vowel] consonant [vowel mark] [tone] [า] — always a group that draws right (never a mark on nothing) */
function thaiBit(open, fresh, R){
  const has = c => open.includes(c), pickIn = (set, pref) => { const a = [...set].filter(has), b = a.filter(c => pref.includes(c)); const p = b.length && R() < 0.6 ? b : a; return p.length ? p[Math.floor(R() * p.length)] : ''; };
  const cons = [...open].filter(c => TH_CONS.test(c) && !TH_LEAD.includes(c)); if(!cons.length) return '';
  let w = ''; const lead = R() < 0.3 ? pickIn(TH_LEAD, fresh) : ''; w += lead;
  w += pickIn(cons.join(''), fresh);
  if(!lead && R() < 0.45) w += pickIn('ิีึืุู็', fresh);
  if(R() < 0.45) w += pickIn(TH_TONE, fresh);
  if(!/[ิีึืุู็]/.test(w) && R() < 0.5 && has('า')) w += 'า';
  return w;
}

/* 📚 sketch word list (R2 swaps in the 📚 Word Pool + the grammar ladder patterns) — kid words, true meanings */
const WORDS_EN = ('a as ask asks all fall falls salad lad dad sad add flask ' +
  'is it if fire fur jar red sure rule user dial idea lie rid ride rise rider fried skier life ' +
  'we were the they there tree toy try type top stop post pot pet pie wet yes your our out quiet query write ' +
  'go goes good hug high his her he she ship shop fish dish gift huge light right night ' +
  'cab cat can man my zoo box van mix move bake book blue snow come cozy zebra black brown money mail letter').split(/\s+/).filter(Boolean);

/* the message for a station: 🌱 single keys · 🐣 2–4-letter bits · 🔦+ real words that use only the open keys (spaces between) */
function textFor(o){
  const th = o.line === 'th', SL = SL_(o.line);   /* 🇹🇭 ty-r3: line 'th' + words (TyponsterText_th WORDS) */
  const st = clamp(o.station | 0, 0, SL.length - 1), L = LEVELS[clamp(o.level | 0, 0, 5)], want = SIZES[o.size] || o.size || SIZES.s, R = rng(o.seed || 1);
  if(o.line === 'num' || o.line === 'pad') return numText(o, st, L, want, R);   /* 🔢 ty-r3d */
  if(o.line === 'sig') return sigMake(o).text;   /* 📡 ty-r4a */
  const open = keysUpTo(st, o.line), fresh = SL[st].keys, pickKey0 = () => { const pool = R() < 0.55 ? fresh : open; return pool[Math.floor(R() * pool.length)]; };
  const pickKey = th ? () => { const b = thaiBit(open, fresh, R); return b || pickKey0(); } : pickKey0;   /* 🇹🇭 a "key" past 🌱 is a little letter group, so marks always sit on a letter */
  const okWord = w => [...w].every(c => open.includes(c));
  const words = (th ? (o.words || []) : WORDS_EN).filter(okWord), out = [];
  const fw = th ? words.filter(w => [...w].some(c => fresh.includes(c))) : [];
  let n = 0, last = '';
  while(n < want){
    let w;
    if(th && L.text === 'keys') w = pickKey0();   /* 🌱 one key at a time (a mark shows on ◌) */
    else if(th && L.text === 'short'){ const sh = words.filter(x => [...x].length <= 4), sf = sh.filter(x => fw.includes(x)), p = SL[st].shift && sf.length ? sf : sh; w = p.length && R() < (SL[st].shift ? 0.85 : 0.5) ? p[Math.floor(R() * p.length)] : pickKey(); }
    else if(L.text === 'keys' || (L.text === 'short' && !words.length)){ w = pickKey(); if(L.text === 'short') w += pickKey(); }
    else if(L.text === 'short'){ w = R() < 0.5 && words.some(x => x.length <= 4) ? words.filter(x => x.length <= 4)[Math.floor(R() * words.filter(x => x.length <= 4).length)] : pickKey() + pickKey() + (R() < 0.5 ? pickKey() : ''); }
    else { const pool = th && fw.length && R() < (SL[st].shift ? 0.85 : 0.65) ? fw : words;   /* 🇹🇭 most words use the station's NEW keys */
      w = pool.length ? pool[Math.floor(R() * pool.length)] : pickKey() + pickKey() + pickKey(); if(w === last && words.length > 1) continue; }
    if(!w){ w = pickKey0(); } last = w; out.push(w); n += w.length + 1;
  }
  return out.join(' ');
}

/* ⌨️ a run = one message being fed to Qwerty */
function start(text, level, o){
  o = o || {};
  return {text, level: clamp(level | 0, 0, 5), at: 0, typed: [], keys: 0, right: 0, wrong: 0, fixes: 0, t0: null, t: 0, over: false, streak: 0, best: 0,
    sw: (o.switches || []).map(s => { const r = text.substr(s.at, s.len + 1).toLowerCase(), w = (s.alt + (text[s.at + s.len] || '')).toLowerCase(); let d = 0; while(d < r.length && r[d] === w[d]) d++;
      return {at: s.at, len: s.len, alt: s.alt, d, slips: 0}; }),   /* d = the letter where the two tunnels part (a ⇄ an parts on the 2nd) */ slips: 0, cargo: o.cargo | 0, cracks: 0, failed: false, caseFree: o.caseFree !== false,
    hic: o.hiccup != null ? +o.hiccup || 0 : (LEVELS[clamp(level | 0, 0, 5)].hic || 0) * 1000, hicUntil: -1, peeks: 0, ink: !!o.ink && (level | 0) === 5};   /* ty-r4d 🌋 hiccup ms (rivals pass hiccup: 0) · 👀 peeks · 🖋️ Ink only = 💀 only */
}
const FOLD = {'?': '/', '"': "'", ':': ';'};   /* 🌆 ty-r4c below ⚡ a ⇧ mark rides its plain key, like a capital (a ! becomes . below ⚡: the 1 key may not be on a phone tray) */
const fold = c => FOLD[c] || c.toLowerCase();
const same = (run, a, b) => a === b || (run.caseFree && typeof a === 'string' && typeof b === 'string' && fold(a) === fold(b));
/* 🔀 the switch whose split Qwerty stands in (its region = the word + the letter after it, so "a ⇄ an" splits on the space / the n) */
function switchAt(run, at){
  const i = at == null ? run.at : at;
  return (run.sw || []).find(s => i >= s.at && i - s.at < Math.max(s.len, s.alt.length) + 1) || null;
}
const L_ = run => LEVELS[run.level];
const bent = run => run.typed.filter(x => !x.ok).length;
const hicOn = (run, r) => { if(run.hic){ run.hicUntil = run.t + run.hic; r.hic = true; } return r; };   /* 🌋 ty-r4d Qwerty hiccups: keys pause, never a penalty on the score */
const peek = run => (run.peeks = (run.peeks | 0) + 1);   /* 💀 ty-r4d one 👀 peek at the blind tray */
function press(run, key, tMs){
  if(run.over) return {ok: false, ev: 'over'};
  if(run.t0 === null) run.t0 = tMs || 0; run.t = (tMs || 0) - run.t0;
  const L = L_(run);
  if(run.hic && run.t < run.hicUntil) return {ok: false, ev: 'hiccup'};   /* 🌋 ty-r4d keys pressed mid-hiccup do nothing (not counted) */
  if(key === 'Backspace'){
    if(run.ink) return {ok: false, ev: 'ink'};   /* 🖋️ ty-r4d Ink only: no ⌫ */
    if(!run.typed.length) return {ok: false, ev: 'none'};
    const x = run.typed.pop(); run.at--; if(!x.ok) run.fixes++; return {ok: true, ev: 'spit', fixed: !x.ok};
  }
  if(typeof key !== 'string' || key.length !== 1) return {ok: false, ev: 'none'};
  run.keys++;
  const want = run.text[run.at], good = same(run, key, want);
  if(!good){
    const sw = switchAt(run);   /* 🔀 the wrong tunnel? (only while every letter of this word so far was right) */
    if(sw){ const k = run.at - sw.at, alt = sw.alt + (run.text[sw.at + sw.len] || ''), clean = run.typed.slice(sw.at).every(x => x.ok);
      if(clean && k < alt.length && same(run, key, alt[k])){ sw.slips++; run.slips++; run.streak = 0;
        if(run.level >= 3) run.wrong++; else run.keys--;   /* no penalty below ⚡ Hard (pitch §3b) */
        return hicOn(run, {ok: false, ev: 'slip', want, sw}); } }
    run.wrong++; run.streak = 0;
    const r = hicOn(run, {ok: false, ev: L.wrong === 'wiggle' ? 'wiggle' : 'bump', want});
    if(run.cargo){ run.cracks++; r.crack = true; if(run.cracks >= run.cargo){ run.failed = true; run.over = true; r.ev = 'smash'; r.done = true; return r; } }   /* 🥚 every wrong key cracks an egg */
    if(L.wrong === 'wiggle') return r;
    run.typed.push({c: key, ok: false}); run.at++;
    if(run.at >= run.text.length) return finish(run, r);
    return r;
  }
  run.right++; run.streak++; run.best = Math.max(run.best, run.streak);
  run.typed.push({c: want, ok: true}); run.at++;
  if(run.at >= run.text.length) return finish(run, {ok: true, ev: 'line'});
  return {ok: true, ev: run.text[run.at] === ' ' || want === ' ' ? 'word' : 'eat'};
}
function finish(run, r){
  if(L_(run).wrong === 'fix' && !run.ink && bent(run)){   /* 🖋️ Ink only: the bent planks stay */ r.ev = r.ok ? 'blocked' : r.ev; r.blocked = true; return r; }   /* ⚡+: bent planks must be fixed before the station */
  run.over = true; r.done = true; return r;
}
const done = run => run.over;
function stats(run){
  const sec = Math.max(0.001, run.t / 1000), good = run.typed.filter(x => x.ok).length;
  return {keys: run.keys, right: run.right, wrong: run.wrong, fixes: run.fixes, bent: bent(run), best: run.best, slips: run.slips || 0, cracks: run.cracks || 0, peeks: run.peeks | 0, ink: !!run.ink, eggs: run.cargo ? Math.max(0, run.cargo - run.cracks) : null,
    acc: run.keys ? Math.round(1000 * run.right / run.keys) / 10 : 100, kpm: Math.round(good / sec * 60), sec: Math.round(sec * 10) / 10};
}
/* ⭐ accuracy first (pick 7): finishing = 1 · the level's accuracy = 2 · + its speed = 3. 🌱 Basic: finishing = 3. */
function stars(s, level, finished){
  const L = LEVELS[clamp(level | 0, 0, 5)]; if(!finished) return 0; if(L.guided) return 3;
  if(s.acc < L.acc3) return 1; return (!L.kpm3 || s.kpm >= L.kpm3) && !s.peeks ? 3 : 2;   /* 💀 ty-r4d any 👀 peek = max 2 ⭐ */
}
/* 🥚 Careful Cargo ⭐ = the eggs kept: no crack 3 · one crack 2 · more 1 · all broken 0 */
const cargoStars = run => run.failed || !run.over ? 0 : run.cracks === 0 ? 3 : run.cracks === 1 ? 2 : 1;
const score = (s, level, sizeKeys) => Math.round((s.right * 10 + Math.max(0, s.kpm - 20) * 2) * (s.acc / 100) * LEVELS[clamp(level | 0, 0, 5)].mult * Math.max(1, (sizeKeys || 30) / 30));

/* 🤖 bots (pitch §2): 🐌 Puff the slow handcar · 🐦 Tweet the pigeon post · 🚁 Zip the mail drone (fast, makes typos you can see, fixes them) */
const BOTS = {puff: {em: '🐌', name: 'Puff', kpm: 35, err: 0.01}, tweet: {em: '🐦', name: 'Tweet', kpm: 90, err: 0.03}, zip: {em: '🚁', name: 'Zip', kpm: 190, err: 0.06}};
function bot(name, seed){
  const B = BOTS[name] || BOTS.puff, R = rng(seed || 7), TH_ABC = 'ฟหกดเ้่าสวพะัีรนยบลผปแอิืทม';
  return {B, next(run){
    const dt = 60000 / B.kpm * (0.7 + R() * 0.6);
    if(bent(run) && (L_(run).wrong !== 'wiggle') && !run.ink) return {key: 'Backspace', dt: dt * 1.4};   /* sees the bent plank → fixes it */
    const want = run.text[run.at];
    if(want !== ' ' && R() < B.err){ const ABC = /[\u0E00-\u0E7F]/.test(run.text) ? TH_ABC : 'abcdefghijklmnopqrstuvwxyz';   /* 🇹🇭 Zip's typos are Thai letters on the Thai line */
      let c = ABC[Math.floor(R() * ABC.length)]; if(c === String(want).toLowerCase()) c = ABC[(ABC.indexOf(c) + 1) % ABC.length]; return {key: c, dt}; }
    return {key: want, dt};
  }};
}
function simulate(o){
  const run = start(o.text, o.level, o), b = bot(o.bot || LEVELS[run.level].bot, o.seed); let t = 0, n = 0;
  while(!run.over && n++ < run.text.length * 6 + 50){ const s = b.next(run); t += s.dt; press(run, s.key, t); }
  const st = stats(run); return {run, stats: st, stars: stars(st, run.level, run.over), t};
}

/* 👻 ty-r4e Ghost Qwerty: your best run kept as key times — each step = one plank more (or ⌫ one back), in 1/100 s, base 36 ('g1|len|8.b.~c.…' ≈ 3 chars a key, a 📦 Parcel < 1 KB).
   It replays scaled to the new message: k = len / ghost.len (same pace per plank), so a message a few letters longer is still a fair race. */
function ghostPack(steps, len){
  let prev = 0; const out = (steps || []).map(s => { const cs = Math.max(0, Math.round((s.t - prev) * 100)); prev += cs / 100; return (s.d < 0 ? '~' : '') + cs.toString(36); });
  return 'g1|' + (len | 0) + '|' + out.join('.');
}
function ghostOf(str){
  const p = String(str || '').split('|'), len = +p[1]; if(p[0] !== 'g1' || !(len > 0) || !p[2]) return null; let t = 0, at = 0; const T = [], A = [];
  for(const x of p[2].split('.')){ const back = x[0] === '~', cs = parseInt(back ? x.slice(1) : x, 36); if(!(cs >= 0)) return null; t += cs / 100; at += back ? -1 : 1; T.push(t); A.push(at); }
  return A[A.length - 1] >= len ? {len, T, A, sec: Math.round(T[T.length - 1] * 100) / 100} : null;   /* only a finished run is a ghost */
}
function ghostAt(gh, tSec, len){   /* planks the ghost has laid tSec after the green light, racing a message of len */
  const k = len / gh.len, tt = tSec / k; let lo = 0, hi = gh.T.length; while(lo < hi){ const m = (lo + hi) >> 1; if(gh.T[m] <= tt) lo = m + 1; else hi = m; }
  return Math.max(0, Math.min(len, Math.round((lo ? gh.A[lo - 1] : 0) * k)));
}
const ghostSec = (gh, len) => gh.sec * (len || gh.len) / gh.len;
const ghostBetter = (a, b) => !!a && (!b || a.sec / a.len < b.sec / b.len);   /* faster per plank = the new ghost */

/* 🗣️ ty-vo1 who speaks (Aowu 2026-12-25 "every character has a voice of its own"): 🦗 Chirrup the conductor = the 💡 tips, his pencil cards, your 👻 beaten · 🧑‍✈️ Postmaster Pip = his station's reply + the 💌 reply letter ·
   👾 Qwerty = a yucky letter, the hiccups. TyVoice.talk(who, text, {again, first}) says a line once a visit (again = the kid asked for it · first = it may cut somebody else) · hush(who?) = the bubble closed.
   The recordings: steam-source tools/cast/lines/chirrup.txt · pipTypo.txt · qwerty.txt (tests/typonstervoice.test.mjs). No recording = silence. */
const TyVoice = (() => {
  const said = new Set(), SV = () => typeof SPVoice !== 'undefined' && SPVoice.as ? SPVoice : null; let by = '';
  const words = t => String(t || '').replace(/^\W*Chirrup: /u, '')
    .replace(/ \. , ! or \?/g, ' a full stop, a comma, an exclamation mark or a question mark').replace(/ \. ! or \?/g, ' a full stop, an exclamation mark or a question mark').replace(/ with \?$/, ' with a question mark.')
    .replace(/“ ”/g, 'speech marks').replace(/ → /g, ' becomes ').replace(/8 4 2 1/g, '8, 4, 2, 1').replace(/⌫/g, 'the back key')
    .replace(/[·−](?: [·−])*/g, m => m.replace(/·/g, 'dot').replace(/−/g, 'dash')).replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F\u200D]/gu, '').replace(/ — /g, ', ').replace(/\s+/g, ' ').trim();
  const busy = who => { const v = SV(); return !!(v && by && (!who || by === who) && v.casting && v.casting()); };
  function talk(who, text, o){ const v = SV(), t = words(text), k = who + '|' + t; o = o || {}; if(!v || !t || /[\u0E00-\u0E7F]/.test(t) || (said.has(k) && !o.again) || (!o.again && !o.first && busy())) return false;
    if(!v.as(who, t)) return false; said.add(k); by = who; return true; }
  function hush(who){ if(busy(who)) SV().castStop(); if(!who || by === who) by = ''; }
  const NAMES = {'Postmaster Pip': 'pipTypo'}, quote = r => { const m = String(r || '').match(/^([^:“]+): “([^”]+)”/); return m && NAMES[m[1]] ? [NAMES[m[1]], m[2]] : null; };   /* a station's reply: only the people who have a voice */
  const letter = names => { const n = names.length; return 'Thank you for your story.' + (n ? ' I pressed ' + (n > 1 ? 'these stamps' : 'this stamp') + ' on it: ' + (n > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[n - 1] : names[0]) + '.' : ''); };   /* 💌 without the child's name + the story's name */
  return {words, talk, hush, busy, quote, letter, meet(){ const v = SV(); if(v && v.meet) ['chirrup', 'pipTypo', 'qwerty'].forEach(k => v.meet(k)); }};
})();

const api = {VOICE: TyVoice, LEVELS, SIZES, STATIONS_EN, STATIONS_TH, STATIONS_NUM, STATIONS_PAD, STATIONS_SIG, MORSE, SIG_WORDS, morseOf, sigMake, SIG_READ, binOf, numText, thaiBit, keysUpTo, WORDS_EN, rng, textFor, start, press, done, stats, stars, cargoStars, score, BOTS, bot, simulate, switchAt, fold, peek, ghostPack, ghostOf, ghostAt, ghostSec, ghostBetter, VERSION: 'ty-r4e'};
if(typeof window !== 'undefined') { window.TyponsterEngine = api; window.TyVoice = TyVoice; } if(typeof module !== 'undefined') module.exports = api;
})();
