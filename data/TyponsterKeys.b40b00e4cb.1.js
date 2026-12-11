
(function(){
'use strict';
const ROWS = ['qwertyuiop', "asdfghjkl;'", 'zxcvbnm,./'];   /* 🌆 ty-r4c + the ' key (⇧ = ") for the 🌙 Night Port quotes */
const FINGER = {};
['qaz', 'wsx', 'edc', 'rfvtgb', '', '', 'yhnujm', 'ik,', 'ol.', "p;/'"].forEach((s, f) => [...s].forEach(c => { FINGER[c] = f; }));
FINGER[' '] = 5; FINGER.Backspace = 9;
/* one colour per finger, mirrored: pinky 💜 · ring 💙 · middle 💚 · index 🧡 · thumb ⚪ */
const FCOL = ['#9B6BE0', '#3D8FE0', '#3CB86A', '#F08A24', '#9AA3B5', '#9AA3B5', '#F08A24', '#3CB86A', '#3D8FE0', '#9B6BE0'];
const FNAME = ['left pinky', 'left ring finger', 'left middle finger', 'left pointer', 'left thumb', 'right thumb', 'right pointer', 'right middle finger', 'right ring finger', 'right pinky'];
const HOME = ['a', 's', 'd', 'f', ' ', ' ', 'j', 'k', 'l', ';'];
const CODE = {Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Space: ' ', Backspace: 'Backspace'};
/* 🇹🇭 ty-r3 Kedmanee (เกษมณี): the SAME physical keys, Thai letters on them — read from KeyboardEvent.code, so it works with Windows / Mac set to English OR Thai (pitch pick 4).
   PHYS = the physical key named by its English character · TH_KEYS[phys] = [plain, ⇧ shift]. The ⇧ layer is mapped (a Shift press types it) but no R3 station uses it (⇧ station = R4). */
const TH_FONT = 'SPThai, Sarabun, "Leelawadee UI", Tahoma, Thonburi, "Noto Sans Thai", sans-serif';   /* 🇹🇭 Aowu 14:19 "font use Saraban extra bold" = UiKit's SPThai (Sarabun 800, gr-20) */
const TH_KEYS = {
  '1': ['ๅ', '+'], '2': ['/', '๑'], '3': ['-', '๒'], '4': ['ภ', '๓'], '5': ['ถ', '๔'], '6': ['ุ', 'ู'], '7': ['ึ', '฿'], '8': ['ค', '๕'], '9': ['ต', '๖'], '0': ['จ', '๗'], '-': ['ข', '๘'], '=': ['ช', '๙'],
  q: ['ๆ', '๐'], w: ['ไ', '"'], e: ['ำ', 'ฎ'], r: ['พ', 'ฑ'], t: ['ะ', 'ธ'], y: ['ั', 'ํ'], u: ['ี', '๊'], i: ['ร', 'ณ'], o: ['น', 'ฯ'], p: ['ย', 'ญ'], '[': ['บ', 'ฐ'], ']': ['ล', ','], '\\': ['ฃ', 'ฅ'],
  a: ['ฟ', 'ฤ'], s: ['ห', 'ฆ'], d: ['ก', 'ฏ'], f: ['ด', 'โ'], g: ['เ', 'ฌ'], h: ['้', '็'], j: ['่', '๋'], k: ['า', 'ษ'], l: ['ส', 'ศ'], ';': ['ว', 'ซ'], "'": ['ง', '.'],
  z: ['ผ', '('], x: ['ป', ')'], c: ['แ', 'ฉ'], v: ['อ', 'ฮ'], b: ['ิ', 'ฺ'], n: ['ื', '์'], m: ['ท', '?'], ',': ['ม', 'ฒ'], '.': ['ใ', 'ฬ'], '/': ['ฝ', 'ฦ']};
const ROWS_TH = ['1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];
const CODE_TH = {Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5', Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9', Digit0: '0', Minus: '-', Equal: '=',
  BracketLeft: '[', BracketRight: ']', Backslash: '\\', Quote: "'", Semicolon: ';', Comma: ',', Period: '.', Slash: '/'};
const PHYS = {};   /* Thai char → its physical key (plain layer; shift layer marked with ⇧) */
Object.keys(TH_KEYS).forEach(p => { PHYS[TH_KEYS[p][0]] = p; if(!(TH_KEYS[p][1] in PHYS)) PHYS[TH_KEYS[p][1]] = '⇧' + p; });
/* the number row + [ ] ' \ fingers (touch typing): 1 L pinky · 2 L ring · 3 L middle · 4 5 L pointer · 6 7 R pointer · 8 R middle · 9 R ring · 0 - = [ ] ' \ R pinky */
[['ShiftL', 0], ['ShiftR', 9], ['1', 0], ['2', 1], ['3', 2], ['4', 3], ['5', 3], ['6', 6], ['7', 6], ['8', 7], ['9', 8], ['0', 9], ['-', 9], ['=', 9], ['[', 9], [']', 9], ["'", 9], ['\\', 9]].forEach(([c, f]) => { FINGER[c] = f; });
Object.keys(TH_KEYS).forEach(p => TH_KEYS[p].forEach(c => { if(!(c in FINGER) && /[฀-๿]/.test(c)) FINGER[c] = FINGER[p]; }));
/* ⇧ ty-r3c (Aowu 16:49 "Shift in english"): the English second set — A–Z + : < > ? on the same keys, typed with the OTHER hand's Shift */
const EN_SH = {"'": '"', ';': ':', ',': '<', '.': '>', '/': '?', '1': '!', '2': '@', '3': '#', '4': '$', '5': '%', '6': '^', '7': '&', '8': '*', '9': '(', '0': ')', '-': '_', '=': '+'};   /* 🔢 ty-r3c look 3: + the number row */
const ROWS_EN_N = ['1234567890-='].concat(ROWS), NUMPAD = [['/', '*', '-'], ['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', '.']];   /* 🧮 ty-r3d + the top row; + is the tall key on the right */
'abcdefghijklmnopqrstuvwxyz'.split('').forEach(c => { FINGER[c.toUpperCase()] = FINGER[c]; }); Object.keys(EN_SH).forEach(c => { if(!(EN_SH[c] in FINGER)) FINGER[EN_SH[c]] = FINGER[c]; });
const FPAD = {'7': 6, '4': 6, '1': 6, '/': 7, '8': 7, '5': 7, '2': 7, '*': 8, '9': 8, '6': 8, '3': 8, '.': 8, '-': 9, '+': 9, '0': 5};   /* 🧮 ty-r3d the numpad fingers (right hand · the pinky on − and +) */
const fingerOf = (c, pad) => pad && c in FPAD ? FPAD[c] : FINGER[c];
const shiftOf = c => /^[a-z]$/.test(c) ? c.toUpperCase() : EN_SH[c] || null;
const needsShiftOn = (c, line) => line === 'th' ? needsShift(c) : /^[A-Z:<>?!@#$%^&*()_+]$/.test(String(c || ''));
/* Thai marks that sit above / below the letter before them (+ ำ, which hangs its ring over it): drawn on a ◌ when alone, kept in one cluster on paper */
const MARK = /[ัำ-ฺ็-๎]/;
const glyph = c => c && MARK.test(c) ? '◌' + c : c;
const clusters = s => { const out = []; [...String(s)].forEach((c, i) => { if(MARK.test(c) && out.length && out[out.length - 1].s !== ' ') { out[out.length - 1].s += c; out[out.length - 1].n++; } else out.push({s: c, i, n: 1}); }); return out; };
function fromCode(code, line, shift){
  if(!code) return null;
  { const m = /^Numpad([0-9])$/.exec(code); if(m) return m[1]; const o = {NumpadDecimal: '.', NumpadAdd: '+', NumpadSubtract: '-', NumpadMultiply: '*', NumpadDivide: '/'}[code]; if(o) return o; }   /* 🧮 ty-r3d + − * / */   /* 🔢 ty-r3c look 3: the numpad types digits on both lines */
  if(line !== 'th' && /^Digit[0-9]$/.test(code)){ const c = code.slice(5); return shift ? EN_SH[c] : c; }
  if(line !== 'th' && (code === 'Minus' || code === 'Equal')){ const c = code === 'Minus' ? '-' : '='; return shift ? EN_SH[c] : c; }
  if(line === 'th'){ if(code === 'Space') return ' '; if(code === 'Backspace') return 'Backspace'; const p = /^Key[A-Z]$/.test(code) ? code.slice(3).toLowerCase() : CODE_TH[code]; return p && TH_KEYS[p] ? TH_KEYS[p][shift ? 1 : 0] : null; }
  if(/^Key[A-Z]$/.test(code)){ const c = code.slice(3).toLowerCase(); return shift ? c.toUpperCase() : c; } const c = CODE[code]; return c && shift && EN_SH[c] ? EN_SH[c] : c || null;   /* ⇧ ty-r3c English Shift */
}

/* the tray: rows staggered like a typewriter, ⌫ at the end of the top row, a space bar below.
   🇬🇧 3 rows × 10 · 🇹🇭 the Kedmanee rows (+ the number row once a station needs it: o.nums) — each key {c (what it types), p (physical key), …} */
const OFF = [0, 0.3, 0.8], OFF_TH = [-0.5, 0, 0.3, 0.8];
function layout(x, y, w, h, o){
  o = o || {}; if(o.line === 'sig') return layoutSig(x, y, w, h); if(o.line === 'bin') return layoutBin(x, y, w, h);   /* 📡 ty-r4a */ const th = o.line === 'th', tight = !th && w / 12.5 < 36, enN = !th && !tight && o.nums !== false && h / 5.55 >= 40,   /* 🔢 ty-r3c look 3: the English number row when the tray has room */
    rows = th ? ROWS_TH.slice(o.nums ? 0 : 1) : enN ? ROWS_EN_N : ROWS, off = th ? OFF_TH.slice(o.nums ? 0 : 1) : enN ? OFF_TH : OFF;
  const lo = Math.min.apply(null, off.concat(tight ? [] : [off[off.length - 1] - 1.1])),   /* ⇧ ty-r3c: both lines have Shift keys (a narrow 🇬🇧 phone tray puts them beside the space bar) */ ends = rows.map((r, i) => off[i] + r.length + (i === rows.length - 1 && !tight ? 1 : i ? 0 : 1)), GW = Math.max.apply(null, ends) - lo, GH = rows.length + 1.25;
  const u = Math.max(8, Math.min(w / (GW + 0.4), h / (GH + 0.3))), U = u,   /* ⬛ ty-r3c look 3 (Aowu 17:46 "a rectangle feels flat"): square caps — the side space goes to the 🔢 numpad instead */
    pad = o.numpad !== false && rows.length >= 4 && w >= u * (GW + 0.4 + 4.9), tw = U * (GW + 0.4) + (pad ? U * 4.9 : 0), tht = u * (GH + 0.3), ox = x + (w - tw) / 2 + U * 0.2 - lo * U, oy = y + (h - tht) / 2 + u * 0.15, keys = [];
  if(pad){ const nx = ox + (GW + lo + 0.5) * U;   /* 🔢 the numpad: 7 8 9 · 4 5 6 · 1 2 3 · 0 . — the right hand's own block */
    const py = ri => ri < 4 ? oy + ri * u * 1.02 : oy + rows.length * u * 1.033;   /* 🧮 0 . sit on the space-bar row */
    NUMPAD.forEach((r, ri) => r.forEach((c, i) => keys.push({c, c2: null, p: 'n' + c, pad: true, x: nx + i * U + (ri === 4 && i === 1 ? U : 0), y: py(ri), w: c === '0' ? U * 1.94 : U * 0.94, h: ri === 4 ? u * 0.9 : u * 0.94, row: ri})));
    keys.push({c: '+', c2: null, p: 'n+', pad: true, x: nx + 3 * U, y: py(1), w: U * 0.94, h: u * 1.96, row: 1}); }
  rows.forEach((r, ri) => [...r].forEach((p, i) => keys.push({c: th ? TH_KEYS[p][0] : p, c2: th ? TH_KEYS[p][1] : shiftOf(p), p, x: ox + (off[ri] + i) * U, y: oy + ri * u * 1.02, w: U * 0.94, h: u * 0.94, row: ri})));
  { const bi = rows.length - 1, bo = off[bi], by = oy + bi * u * 1.02;   /* ⇧ ty-r3c: English too */   /* ⇧ ty-r3 (Aowu 14:29): a Shift key at each end of the bottom row = the second Thai letter set */
    if(tight){ const sy = oy + rows.length * u * 1.033; keys.push({c: 'ShiftL', p: 'ShiftL', x: ox + 0.75 * U, y: sy, w: U * 1.6, h: u * 0.9, row: rows.length}, {c: 'ShiftR', p: 'ShiftR', x: ox + 8.65 * U, y: sy, w: U * 1.6, h: u * 0.9, row: rows.length}); }
    else keys.push({c: 'ShiftL', p: 'ShiftL', x: ox + (bo - 1.1) * U, y: by, w: U * 0.94, h: u * 0.94, row: bi}, {c: 'ShiftR', p: 'ShiftR', x: ox + (bo + rows[bi].length) * U, y: by, w: U * 0.94, h: u * 0.94, row: bi}); }
  keys.push({c: 'Backspace', p: 'Backspace', x: ox + (off[0] + rows[0].length) * U, y: oy, w: U * 0.94, h: u * 0.94, row: 0});
  const R = rows.length; keys.push({c: ' ', p: ' ', x: ox + 2.6 * U, y: oy + R * u * 1.033, w: U * 5.8, h: u * 0.9, row: R});
  return {x: ox + lo * U - U * 0.2, y: oy - u * 0.15, w: tw, h: tht, u, U, keys, line: th ? 'th' : 'en', pad, nums: rows.length >= 4};
}
/* 📡 ty-r4a the Signal Line tray = the lighthouse's telegraph board: · dot · the big 📡 lamp key (tap = dot, hold = dash) · − dash · ⌫ · space = next letter · / = next word.
   Computers type . - space / ⌫ on their own keyboard (the caps show which key); phones tap the board. */
function layoutSig(x, y, w, h){
  const u = Math.max(14, Math.min(w / 8.2, h / 3.75)), tw = u * 8, th = u * 3.55, ox = x + (w - tw) / 2, oy = y + (h - th) / 2, keys = [], gy = oy + u * 0.25;
  keys.push({c: '.', p: '.', x: ox + u * 0.2, y: gy, w: u * 2.2, h: u * 1.9, row: 0});
  keys.push({c: 'Lamp', p: 'Lamp', x: ox + u * 2.6, y: gy - u * 0.05, w: u * 2.8, h: u * 2.0, row: 0, round: true});
  keys.push({c: '-', p: '-', x: ox + u * 5.6, y: gy, w: u * 2.2, h: u * 1.9, row: 0});
  const by = gy + u * 2.1, bh = u * 1.05;
  keys.push({c: 'Backspace', p: 'Backspace', x: ox + u * 0.2, y: by, w: u * 1.3, h: bh, row: 1});
  keys.push({c: ' ', p: ' ', x: ox + u * 1.7, y: by, w: u * 4.0, h: bh, row: 1});
  keys.push({c: '/', p: '/', x: ox + u * 5.9, y: by, w: u * 1.9, h: bh, row: 1});
  return {x: ox, y: oy, w: tw, h: th, u, U: u, keys, line: 'sig', sig: true};
}
/* 💡 ty-r4b the keeper's lamp board: ○ 0 = lamp off · ● 1 = lamp on · space = next number · ⌫ (computers: the 0 and 1 keys) */
function layoutBin(x, y, w, h){
  const u = Math.max(14, Math.min(w / 8.2, h / 3.75)), tw = u * 8, th = u * 3.55, ox = x + (w - tw) / 2, oy = y + (h - th) / 2, gy = oy + u * 0.25, by = gy + u * 2.1, bh = u * 1.05;
  return {x: ox, y: oy, w: tw, h: th, u, U: u, line: 'bin', sig: true, bin: true, keys: [
    {c: '0', p: '0', x: ox + u * 0.4, y: gy, w: u * 3.4, h: u * 1.9, row: 0}, {c: '1', p: '1', x: ox + u * 4.2, y: gy, w: u * 3.4, h: u * 1.9, row: 0},
    {c: 'Backspace', p: 'Backspace', x: ox + u * 0.4, y: by, w: u * 1.5, h: bh, row: 1}, {c: ' ', p: ' ', x: ox + u * 2.1, y: by, w: u * 5.5, h: bh, row: 1}]};
}
function drawSig(g, T, o){
  const u = T.u, t = o.t || 0, flash = o.flash || 0;
  let gr = g.createLinearGradient(0, T.y, 0, T.y + T.h); gr.addColorStop(0, '#C9973A'); gr.addColorStop(1, '#8E6418'); g.fillStyle = gr; rr(g, T.x, T.y, T.w, T.h, u * 0.35); g.fill();
  g.strokeStyle = '#5A3D0E'; g.lineWidth = Math.max(2, u * 0.05); g.stroke();
  g.fillStyle = '#1D2436'; rr(g, T.x + u * 0.1, T.y + u * 0.1, T.w - u * 0.2, T.h - u * 0.2, u * 0.28); g.fill();
  const KC = {'0': ['#C9D3E6', '#7D93B0'], '1': ['#FFF1BE', '#FFC83D'], '.': ['#F5E9CC', '#FFB648'], '-': ['#F5E9CC', '#FFB648'], Backspace: ['#F6B9AE', '#E2604E'], ' ': ['#CDEBC6', '#5DBB7C'], '/': ['#D6CCF2', '#8A6FD8']};
  T.keys.forEach(k => {
    const isNext = o.glow && (o.next === k.c || (k.c === 'Lamp' && (o.next === '.' || o.next === '-'))), pr = o.press && o.press.c === k.c && t - o.press.t < 0.18, dip = pr ? u * 0.06 : 0, cx = k.x + k.w / 2, cy = k.y + k.h / 2 + dip;
    if(isNext){ const a = 0.55 + 0.35 * Math.sin(t * 7); g.fillStyle = 'rgba(255,214,90,' + a + ')'; if(k.round){ g.beginPath(); g.arc(cx, cy, Math.min(k.w, k.h) / 2 + u * 0.14, 0, 7); g.fill(); } else { rr(g, k.x - u * 0.09, k.y - u * 0.09, k.w + u * 0.18, k.h + u * 0.18, u * 0.3); g.fill(); } }
    if(k.round){   /* 📡 the lamp key: a brass ring round a glass lens — it lights with every signal; holding fills the ring (past the gold mark = a dash) */
      const r = Math.min(k.w, k.h) / 2, hold = o.hold || 0, lit = Math.max(flash, hold > 0 ? 0.6 : 0);
      g.fillStyle = '#14141C'; g.beginPath(); g.arc(cx, cy + u * 0.08, r, 0, 7); g.fill();
      g.fillStyle = '#D9A63A'; g.strokeStyle = '#1E2A44'; g.lineWidth = Math.max(2, u * 0.06); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
      const lg = g.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.05, cx, cy, r * 0.78); lg.addColorStop(0, lit ? '#FFFDE8' : '#E8F0F8'); lg.addColorStop(1, lit ? 'rgba(255,214,90,' + (0.6 + 0.4 * lit) + ')' : '#7D93B0');
      g.fillStyle = lg; g.beginPath(); g.arc(cx, cy, r * 0.78, 0, 7); g.fill(); g.stroke();
      if(hold > 0){ g.strokeStyle = hold >= 1 ? '#FF8A3D' : '#FFD45A'; g.lineWidth = u * 0.16; g.beginPath(); g.arc(cx, cy, r * 0.89, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, hold)); g.stroke(); }
      g.fillStyle = '#5A3D0E'; g.beginPath(); g.arc(cx, cy - r * 0.89, u * 0.07, 0, 7); g.fill();   /* the gold mark at the top: the ring past it = a dash */
      g.fillStyle = '#1E2A44'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 ' + Math.round(u * 0.22) + 'px Nunito, sans-serif';
      g.fillText(hold >= 1 ? '− dash' : hold > 0 ? '· dot' : 'tap · hold', cx, cy + r * 0.47);
      if(typeof emo === 'function') emo(g, '📡', cx, cy - r * 0.16, Math.round(r * 0.5)); else { g.font = Math.round(r * 0.5) + 'px sans-serif'; g.fillText('📡', cx, cy - r * 0.16); }
      return; }
    const kc = KC[k.c] || KC['.'], R = Math.min(k.w, k.h) * 0.2, wrong = pr && o.press.ok === false;
    g.fillStyle = '#14141C'; rr(g, k.x + u * 0.04, k.y + u * 0.1, k.w - u * 0.08, k.h - u * 0.04, R); g.fill();
    g.fillStyle = wrong ? '#F7B2B2' : pr ? kc[1] : isNext && (k.c === '.' || k.c === '-') ? '#FFF1BE' : kc[0]; g.strokeStyle = '#1E2A44'; g.lineWidth = Math.max(1.5, u * 0.045);
    rr(g, k.x + u * 0.04, k.y + dip, k.w - u * 0.08, k.h - u * 0.1, R); g.fill(); g.stroke();
    if(!pr){ g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, k.x + u * 0.1, k.y + u * 0.05 + dip, k.w - u * 0.2, (k.h - u * 0.1) * 0.3, R * 0.7); g.fill(); }
    g.fillStyle = '#1E2A44'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ky = k.y + (k.h - u * 0.1) / 2 + dip;
    if(k.c === '.'){ g.beginPath(); g.arc(cx, ky - u * 0.15, u * 0.28, 0, 7); g.fill(); }   /* · a big dot */
    else if(k.c === '-'){ rr(g, cx - u * 0.6, ky - u * 0.27, u * 1.2, u * 0.24, u * 0.12); g.fill(); }   /* − a long bar */
    if(k.c === '.' || k.c === '-'){ g.font = '800 ' + Math.round(u * 0.27) + 'px Nunito, sans-serif'; g.fillText(k.c === '.' ? 'dot · short' : 'dash · long', cx, ky + u * 0.42);
      g.fillStyle = 'rgba(30,42,68,.5)'; g.font = '700 ' + Math.round(u * 0.24) + 'px Nunito, sans-serif'; g.fillText('key ' + (k.c === '.' ? '.' : '-'), cx, k.y + u * 0.3 + dip); return; }
    if(k.c === '0' || k.c === '1'){ const on = k.c === '1', r = u * 0.42;   /* 💡 a lamp drawn on the key: off = grey glass · on = a lit bulb with rays */
      if(on){ g.strokeStyle = '#E8A020'; g.lineWidth = u * 0.07; for(let a = 0; a < 8; a++){ const an = a * Math.PI / 4; g.beginPath(); g.moveTo(cx - u * 0.9 + Math.cos(an) * r * 1.3, ky - u * 0.12 + Math.sin(an) * r * 1.3); g.lineTo(cx - u * 0.9 + Math.cos(an) * r * 1.7, ky - u * 0.12 + Math.sin(an) * r * 1.7); g.stroke(); } }
      g.fillStyle = on ? '#FFD84A' : '#8A97AE'; g.strokeStyle = '#1E2A44'; g.lineWidth = Math.max(1.5, u * 0.05); g.beginPath(); g.arc(cx - u * 0.9, ky - u * 0.12, r, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#1E2A44'; g.font = '900 ' + Math.round(u * 0.85) + 'px Nunito, sans-serif'; g.fillText(k.c, cx + u * 0.55, ky - u * 0.12);
      g.font = '800 ' + Math.round(u * 0.26) + 'px Nunito, sans-serif'; g.fillText(on ? 'lamp ON' : 'lamp OFF', cx, ky + u * 0.6); return; }
    if(k.c === 'Backspace'){ g.font = '700 ' + Math.round(u * 0.42) + 'px Nunito, sans-serif'; g.fillText('⌫', cx, ky); return; }
    g.font = '800 ' + Math.round(u * (k.c === '/' ? 0.26 : 0.3)) + 'px Nunito, sans-serif'; g.fillStyle = pr ? '#FFF' : '#1E2A44';
    g.fillText(k.c === ' ' ? (T.bin ? 'space · next number' : 'space · next letter') : '/  next word', cx, ky);
  });
  if(o.dim > 0){ g.fillStyle = 'rgba(20,20,34,' + Math.min(0.75, o.dim) + ')'; rr(g, T.x, T.y, T.w, T.h, u * 0.35); g.fill(); }
}
function hit(T, x, y, shift){ if(!T) return null; const pad = T.u * 0.04; const k = T.keys.find(k => x >= k.x - pad && x <= k.x + k.w + pad && y >= k.y - pad && y <= k.y + k.h + pad);
  if(!k) return null; if(k.c === 'ShiftL' || k.c === 'ShiftR') return 'Shift'; return shift && k.c2 ? k.c2 : k.c; }   /* ⇧ a tap on Shift flips the tray to the second set (one letter) */
/* ⇧ a letter on the second set · the Shift key to use = the OTHER hand's pinky (touch typing) */
const needsShift = c => !!(c && PHYS[c] && PHYS[c][0] === '⇧');
const shiftFor = c => (FINGER[c] != null && FINGER[c] <= 4) ? 'ShiftR' : 'ShiftL';
const key = (T, c) => T.keys.find(k => k.c === c && !k.pad);
const keyP = (T, p) => T.keys.find(k => k.p === p);   /* by physical key (the home row + bumps are the same keys on both lines) */
function rr(g, x, y, w, h, r){ g.beginPath(); if(g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
function draw(g, T, o){
  o = o || {}; if(T.sig) return drawSig(g, T, o);   /* 📡 ty-r4a */ const u = T.u, t = o.t || 0, dim = o.dim || 0;
  // brass tray
  let gr = g.createLinearGradient(0, T.y, 0, T.y + T.h); gr.addColorStop(0, '#D9A63A'); gr.addColorStop(1, '#A8761C'); g.fillStyle = gr; rr(g, T.x, T.y, T.w, T.h, u * 0.35); g.fill();
  g.strokeStyle = '#6B4A12'; g.lineWidth = Math.max(2, u * 0.05); g.stroke();
  g.fillStyle = '#2B2B38'; rr(g, T.x + u * 0.12, T.y + u * 0.1, T.w - u * 0.24, T.h - u * 0.2, u * 0.28); g.fill();
  const sv = !!o.shift, ns = needsShiftOn(o.next, T.line) && !(o.pad && T.pad && o.next in FPAD),   /* 🧮 the numpad + needs no Shift */ sk = ns ? shiftFor(o.next) : null;
  /* ⬛ ty-r3c (Aowu 16:49): square keycaps · ⌫ coral · ⇧ sky · space mint, each with its own pressed colour (a letter key pressed = amber) */
  const KC = {Backspace: ['#F6B9AE', '#E2604E'], Shift: ['#BBD9F6', '#3F8EDB'], ' ': ['#CDEBC6', '#5DBB7C'], key: ['#F5E9CC', '#FFB648']};   /* ⇧ sv = the tray shows the second set (Shift held / tapped) */
  T.keys.forEach(k => {
    const shk = k.c === 'ShiftL' || k.c === 'ShiftR', blk = o.pad == null || shk || !!k.pad === !!o.pad, isNext = o.glow && blk && (o.next === k.c || (ns && o.next === k.c2) || (ns && !sv && k.c === sk)), pr = (o.press && (o.press.pad == null || shk || !!o.press.pad === !!k.pad) && (o.press.c === k.c || (k.c2 && o.press.c === k.c2)) && t - o.press.t < 0.18) || (shk && sv), dip = pr ? u * 0.06 : 0, f = k.pad ? FPAD[k.c] : FINGER[k.c];   /* 🧮 ty-r3d a numpad key wears its own finger colour */
    const kc = KC[shk ? 'Shift' : k.c] || KC.key, R = Math.min(k.w, k.h) * 0.2;
    const cx = k.x + k.w / 2, cy = k.y + k.h / 2 + dip, sp = k.c === ' ', bk = k.c === 'Backspace' || shk;
    if(isNext){ const a = 0.55 + 0.35 * Math.sin(t * 7); g.fillStyle = 'rgba(255,214,90,' + a + ')'; rr(g, k.x - u * 0.09, k.y - u * 0.09, k.w + u * 0.18, k.h + u * 0.18, u * 0.3); g.fill(); }
    // key stem shadow + round cap (space = a long cap)
    g.fillStyle = '#14141C'; rr(g, k.x + u * 0.04, k.y + u * 0.1, k.w - u * 0.08, k.h - u * 0.04, R); g.fill();
    const wrong = pr && o.press && o.press.ok === false && !shk, fill = wrong ? '#F7B2B2' : pr ? kc[1] : isNext && !sp && !bk ? '#FFF1BE' : kc[0];
    g.fillStyle = fill; g.strokeStyle = '#1E2A44'; g.lineWidth = Math.max(1.5, u * 0.045);
    rr(g, k.x + u * 0.04, k.y + dip, k.w - u * 0.08, k.h - u * 0.1, R); g.fill(); g.stroke();
    if(!pr){ g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, k.x + u * 0.1, k.y + u * 0.05 + dip, k.w - u * 0.2, (k.h - u * 0.1) * 0.32, R * 0.7); g.fill(); }   /* the cap's top shine */
    // finger colour ring (finger guide on)
    if(o.fingers && f != null && !sp){ g.strokeStyle = FCOL[f]; g.globalAlpha = isNext ? 1 : 0.55; g.lineWidth = Math.max(2, u * (isNext ? 0.09 : 0.06));
      rr(g, k.x + u * 0.11, k.y + u * 0.07 + dip, k.w - u * 0.22, k.h - u * 0.24, R * 0.8); g.stroke(); g.globalAlpha = 1; }
    // label
    g.fillStyle = pr && !wrong && (bk || sp) ? '#FFFFFF' : '#1E2A44'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if(sp){ g.font = '700 ' + Math.round(u * 0.3) + 'px Nunito, sans-serif'; g.fillText('space', cx, k.y + k.h / 2 - u * 0.05 + dip); }
    else if(bk){ g.font = '700 ' + Math.round(u * 0.42) + 'px Nunito, sans-serif'; g.fillText(shk ? '⇧' : '⌫', cx, k.y + k.h / 2 - u * (k.w > u * 1.2 ? 0.05 : 0.1) + dip);
      if(k.w <= u * 1.2){ g.font = '800 ' + Math.round(u * 0.15) + 'px Nunito, sans-serif'; g.fillText(shk ? 'shift' : 'back', cx, k.y + k.h * 0.78 + dip); } }
    else if(T.line === 'th'){ const big = sv ? k.c2 : k.c, small = sv ? k.c : k.c2;
      g.font = '800 ' + Math.round(u * 0.6) + 'px ' + TH_FONT; g.fillText(glyph(big), cx, k.y + k.h / 2 + u * 0.04 + dip);   /* Aowu 14:20 "bigger" */
      g.fillStyle = 'rgba(30,42,68,.45)'; g.font = '700 ' + Math.round(u * 0.2) + 'px Nunito, sans-serif'; g.fillText(k.p.toUpperCase(), cx - k.h * 0.24, k.y + k.h * 0.24 + dip);
      if(small){ g.fillStyle = sv ? 'rgba(30,42,68,.45)' : 'rgba(176,110,20,.95)'; g.font = '800 ' + Math.round(u * 0.25) + 'px ' + TH_FONT; g.fillText(glyph(small), cx + k.h * 0.26, k.y + k.h * 0.25 + dip); } }   /* ⇧ the second set small in gold (like a Thai keyboard) */   /* 🇹🇭 the Thai letter big, its English key small (like the stickers on a Thai keyboard) */
    else { const ltr = /^[a-z]$/.test(k.c), big = sv && k.c2 ? k.c2 : k.c;   /* ⇧ ty-r3c: plain = small letters, Shift = CAPITALS + : < > ? (so Shift means something) */
      g.font = '700 ' + Math.round(u * (ltr ? 0.5 : 0.46)) + 'px Georgia, serif'; g.fillText(big, cx, k.y + k.h / 2 - u * (ltr && !sv ? 0.1 : 0.06) + dip);
      if(!ltr && k.c2){ g.fillStyle = sv ? 'rgba(30,42,68,.45)' : 'rgba(176,110,20,.95)'; g.font = '800 ' + Math.round(u * 0.24) + 'px Georgia, serif'; g.fillText(sv ? k.c : k.c2, cx + k.w * 0.28, k.y + k.h * 0.25 + dip); } }
    if(k.pad && k.c === '5'){ g.fillStyle = '#1E2A44'; rr(g, cx - u * 0.12, k.y + k.h * 0.74 + dip, u * 0.24, u * 0.05, u * 0.03); g.fill(); }   /* the numpad bump */
    if(k.p === 'f' || k.p === 'j'){ g.fillStyle = '#1E2A44'; rr(g, cx - u * 0.12, k.y + k.h * 0.74 + dip, u * 0.24, u * 0.05, u * 0.03); g.fill(); }   /* the bumps */
  });
  if(dim > 0){ g.fillStyle = 'rgba(30,24,40,' + Math.min(0.75, dim) + ')'; rr(g, T.x, T.y, T.w, T.h, u * 0.35); g.fill(); }
}
/* ✋ ty-r3c (Aowu 16:49 "hand as proper hand"): the two ghost hands = the Avatar's own hands (its skin) — a wrist, a palm, four fingers with knuckles and nails
   resting on the home row, a thumb on the space bar. The finger for the next key reaches to it (its tip glows in the finger colour); ⇧ = the other pinky. */
function hands(g, T, o){
  o = o || {}; const u = T.u, a = o.alpha == null ? 0.5 : o.alpha; if(a <= 0) return;
  const PD = !!(o.pad && T.pad), skin = o.skin || '#F2C9A0', line = 'rgba(70,45,35,.75)', want = o.next != null ? fingerOf(o.next, PD) : null, t = o.t || 0, sk = needsShiftOn(o.next, T.line) && !(PD && o.next in FPAD) ? shiftFor(o.next) : null, wantS = sk ? (sk === 'ShiftR' ? 9 : 0) : null;
  const sp = key(T, ' ');
  g.save(); g.globalAlpha = a; g.lineCap = 'round'; g.lineJoin = 'round';
  const W = [0.36, 0.42, 0.44, 0.43];   /* pinky · ring · middle · index widths (× u) */
  [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]].forEach((fs, side) => {
    const PH = PD && side === 1, kf = keyP(T, PH ? 'n4' : side ? 'j' : 'f'), kp = keyP(T, PH ? 'n6' : side ? ';' : 'a'), dir = side ? 1 : -1;   /* dir = towards the pinky · 🧮 PH = the right hand on the numpad (4 5 6) */
    const px = (kf.x + kp.x + kf.w) / 2 + dir * u * 0.25, py = sp.y + u * 0.55, pw = u * 1.55, ph = u * 0.95;   /* ✋ look 3: a bigger palm */
    // wrist (runs off the bottom) + palm
    g.fillStyle = skin; g.strokeStyle = line; g.lineWidth = Math.max(1.5, u * 0.04);
    rr(g, px - pw * 0.62, py, pw * 1.24, u * 1.6, u * 0.3); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(px - pw, py - ph * 0.55); g.quadraticCurveTo(px - pw * 1.08, py + ph * 0.6, px - pw * 0.6, py + ph * 0.95); g.lineTo(px + pw * 0.6, py + ph * 0.95);
    g.quadraticCurveTo(px + pw * 1.08, py + ph * 0.6, px + pw, py - ph * 0.55); g.quadraticCurveTo(px, py - ph * 0.95, px - pw, py - ph * 0.55); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(70,45,35,.25)'; g.lineWidth = Math.max(1, u * 0.025); g.beginPath(); g.moveTo(px - pw * 0.55 * -dir, py + ph * 0.1); g.quadraticCurveTo(px, py + ph * 0.45, px + pw * 0.5 * -dir, py - ph * 0.05); g.stroke();   /* a palm line */
    const finger = (bx, by, tx, ty, w, f) => {
      const hot = f === want || f === wantS, dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1, nx = dx / L, ny = dy / L, ww = u * w * (hot ? 1.12 : 1);
      g.strokeStyle = line; g.lineWidth = ww + Math.max(2, u * 0.06); g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
      g.strokeStyle = skin; g.lineWidth = ww; g.stroke();
      g.strokeStyle = 'rgba(70,45,35,.35)'; g.lineWidth = Math.max(1, u * 0.022);   /* two knuckle creases */
      [0.42, 0.7].forEach(q => { const cx = bx + dx * q, cy = by + dy * q; g.beginPath(); g.moveTo(cx - ny * ww * 0.32, cy + nx * ww * 0.32); g.lineTo(cx + ny * ww * 0.32, cy - nx * ww * 0.32); g.stroke(); });
      const nx0 = tx - nx * ww * 0.18, ny0 = ty - ny * ww * 0.18;   /* the nail, near the tip, along the finger */
      g.fillStyle = 'rgba(255,240,232,.95)'; g.strokeStyle = 'rgba(70,45,35,.45)'; g.lineWidth = Math.max(1, u * 0.02);
      g.beginPath(); g.ellipse(nx0, ny0, ww * 0.3, ww * 0.24, Math.atan2(ny, nx), 0, 7); g.fill(); g.stroke();
      if(hot){ g.globalAlpha = Math.min(1, a + 0.4); g.strokeStyle = FCOL[f]; g.lineWidth = Math.max(2, u * 0.07); g.beginPath(); g.arc(tx, ty, u * 0.42 + u * 0.03 * Math.sin(t * 8), 0, 7); g.stroke();   /* ◯ look 3: a bigger ring */ g.globalAlpha = a; }
    };
    // the thumb first (under the fingers): from the palm's inner side onto the space bar
    const th = side ? 5 : 4, tb = {x: px - dir * pw * 0.78, y: py + ph * 0.05}, k0 = PH ? keyP(T, 'n0') : null, tt = k0 ? {x: k0.x + k0.w * 0.3, y: k0.y + k0.h * 0.6} : {x: px - dir * pw * 1.25, y: sp.y + sp.h * 0.5};   /* 🧮 the thumb on 0 */
    finger(tb.x, tb.y, tt.x, tt.y, 0.44, th);
    [0, 1, 2, 3].forEach(j => {   /* j: 0 pinky … 3 index */
      const f = side ? 9 - j : j, home = PH ? keyP(T, 'n' + '+654'[j]) : keyP(T, HOME[f]),   /* 🧮 the pinky rests on + */
        target = f === want ? (T.keys.find(x => !!x.pad === PH && (x.c === o.next || x.c2 === o.next)) || null) : f === wantS ? key(T, sk) : null, k = target || home;
      const bx = px + dir * pw * (0.74 - j * 0.46), by = py - ph * (0.5 + (j === 1 || j === 2 ? 0.1 : 0));
      finger(bx, by, k.x + k.w / 2, k.y + k.h * 0.62, W[j], f);
    });
  });
  g.restore();
}
const api = {fingerOf, FPAD, needsShiftOn, EN_SH, ROWS, ROWS_TH, TH_KEYS, PHYS, TH_FONT, MARK, glyph, clusters, needsShift, shiftFor, FINGER, FCOL, FNAME, HOME, fromCode, layout, hit, draw, hands, layoutSig, layoutBin, VERSION: 'ty-r4c'};
if(typeof window !== 'undefined') window.TyponsterKeys = api; if(typeof module !== 'undefined') module.exports = api;
})();
