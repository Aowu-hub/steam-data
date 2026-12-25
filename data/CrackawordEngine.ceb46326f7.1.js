
/* 🔐 CWE — the Crackaword engine. Classic Wordle rules kept EXACT (colours, double letters, hard rule); kid help on top (reveal, shapes).
   Word data = the 🏭 WordMaker parts (window.CW_DATA[len] = {answers: [{w, r, p, m, x, k}], guess: 'SPACE SEPARATED'}, Crackaword_w<len>)
   + the Daily order (window.CW_DAILY = {epoch, order}, Crackaword_daily) — the page loads them with GameParts.need.
     CWE.marks('SPEED', 'ERASE') → ['y','b','y','y','b']   g = right spot · y = in the word, other spot · b = not in the word (as many y as the answer has)
     CWE.init(len, CW_DATA[len]) → true · CWE.isWord(len, w) · CWE.pool(len, level) → answers for a level · CWE.pick(pool, done, rnd) → one answer
     CWE.dayIndex('2026-12-03') → 2 · CWE.daily('2026-12-03', CW_DAILY) → 'GUEST' (same word for everyone, works offline)
     CWE.round({answer, len, tries, hard, info}) → R ; CWE.guess(R, text) → {ok, marks, won, over} | {ok: false, why, msg} ; CWE.reveal(R) → {i, ch}
     CWE.hardCheck(R, word) → '' or the kid line · CWE.keys(R) → {A: 'g', …} best colour per key · CWE.score(R, lvl, mult) · CWE.stars(R) · CWE.share(R) → 🟩🟨⬛ grid
   🌱 cw-r1 — Basic is ALWAYS winnable: CWE.round({…, always: true}) → before every try CWE.keyko(R) gives Keyko's free gold letters
     (from try 5: one spot a row when the last row found no new 🟩 · before the LAST try: every spot not found yet) and on the last try only the
     secret word is taken (anything else = a gentle shake, no try lost) — the vault always opens. Keyko's letters (R.free) cost no points.
   🏦 cw-r3a — door chase + 🌟 Daily: CWE.chaseBand(level, door) → [lo, hi] · CWE.chasePick(len, level, door, used, done, rnd) → an answer (no repeats in a chase)
     CWE.chasePlace(door) → 'steel'|'wood'|'stone'|'space' (♾️ every 5 doors) · CWE.chaseBonus(doors) = doors² × 10 · CWE.daily(day, CW_DAILY, {min: 6, max: 7})
     CWE.shareDaily(R, day) → '🔐 Crackaword 🌟 Daily Vault <day> · 3/6' + the 🟩🟨⬛ grid (never the word) */
(function(root){
  'use strict';
  const RANK = {g: 3, y: 2, b: 1};
  const LEN_MULT = {3: 0.6, 4: 0.8, 5: 1, 6: 1.25, 7: 1.5};   // 🗺️ the map = word length → points × length
  const LEVEL_BANDS = [[1, 1], [1, 2], [2, 3], [3, 4], [6, 6], [7, 7]];   // 🌱 🐣 🔦 ⚡ 🌋 💀 → WordMaker bands (1 = known by age ~4 … 5) · cw-hard1: 6 = Extreme only, 7 = Hardcore only
  const CHASE_BANDS = {4: [5, 6], 5: [6, 7]};   // 🏦 a chase starts one band lower on 🌋 💀, so its doors still get harder
  const D = {};   // len → {answers, byWord, guess: Set}
  // ── the colour check (exact Wordle): greens first, then yellows left to right while the answer still has that letter left over ──
  function marks(guess, answer){
    guess = String(guess).toUpperCase(); answer = String(answer).toUpperCase();
    const n = answer.length, out = new Array(n).fill('b'), left = {};
    for(let i = 0; i < n; i++){ if(guess[i] === answer[i]) out[i] = 'g'; else left[answer[i]] = (left[answer[i]] || 0) + 1; }
    for(let i = 0; i < n; i++){ if(out[i] === 'g') continue; const c = guess[i]; if(left[c] > 0){ out[i] = 'y'; left[c]--; } }
    return out;
  }
  function init(len, data){
    if(!data || !Array.isArray(data.answers)) return false;
    const guess = new Set(String(data.guess || '').split(/\s+/).filter(Boolean));
    data.answers.forEach(a => guess.add(a.w));   // answers ⊂ guesses, always
    const byWord = {}; data.answers.forEach(a => { byWord[a.w] = a; });
    D[len] = {answers: data.answers, byWord, guess}; return true;
  }
  const ready = len => !!D[len];
  function clean(text){ return String(text || '').toUpperCase().replace(/[^A-Z]/g, ''); }
  function isWord(len, w){ const d = D[len]; w = clean(w); return !!d && w.length === len && d.guess.has(w); }
  function info(len, w){ const d = D[len]; return d ? d.byWord[clean(w)] || null : null; }
  function pool(len, level){
    const d = D[len]; if(!d) return []; const [lo, hi] = LEVEL_BANDS[Math.max(0, Math.min(5, level | 0))];
    const p = d.answers.filter(a => a.r >= lo && a.r <= hi); return p.length ? p : d.answers.slice();
  }
  function pick(p, done, rnd){
    rnd = rnd || Math.random; done = done || new Set();
    const fresh = p.filter(a => !done.has(a.w)), from = fresh.length ? fresh : p; return from.length ? from[Math.floor(rnd() * from.length)] : null;
  }
  // 🌟 Daily Vault: day n since the epoch → order[n mod length] (dates as plain yyyy-mm-dd, read as UTC days so time zones never move the word)
  function dayIndex(day, epoch){
    const t = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : NaN; };
    return Math.round(t(day) - t(epoch || '2026-12-01'));
  }
  // cw-r3a: o = {min, max} keeps only those lengths (🌟 Daily Vault = 6–7 letters, Aowu ⭐ 2026-12-04) — still the same word on every device
  function daily(day, dd, o){ if(!dd || !dd.order || !dd.order.length) return ''; const order = o && (o.min || o.max) ? dd.order.filter(w => w.length >= (o.min || 0) && w.length <= (o.max || 99)) : dd.order;
    const n = order.length, i = dayIndex(day, dd.epoch); return n && isFinite(i) ? order[((i % n) + n) % n] : ''; }
  // 🏦 cw-r3a door chase: the words get harder each door — +1 band every 2 doors, capped at the level's top band (Aowu ⭐ 2026-12-04)
  function chaseBand(level, door){ const l = Math.max(0, Math.min(5, level | 0)), [lo, hi] = CHASE_BANDS[l] || LEVEL_BANDS[l], up = Math.floor(Math.max(0, (door | 0) - 1) / 2); return [Math.min(hi, lo + up), hi]; }
  // the next door's word: in the door's band, never a word already used in this chase (then the player's met words are skipped when it can)
  function chasePick(len, level, door, used, done, rnd){
    const d = D[len]; if(!d) return null; const [lo, hi] = chaseBand(level, door); used = used || new Set(); done = done || new Set();
    let p = d.answers.filter(a => a.r >= lo && a.r <= hi && !used.has(a.w)); if(!p.length) p = d.answers.filter(a => !used.has(a.w)); if(!p.length) p = d.answers.slice();
    return pick(p, done, rnd);
  }
  const PLACES = ['steel', 'wood', 'stone', 'space'];   // ♾️ Endless: the place changes every 5 doors (steel → jungle wood → lava stone → space hatch → steel)
  const chasePlace = door => PLACES[Math.floor(Math.max(0, (door | 0) - 1) / 5) % PLACES.length];
  const chaseBonus = doors => (doors | 0) * (doors | 0) * 10;   // chase bonus = doors² × 10
  // 🟩🟨⬛ the grid to share — the Daily line on top, never the word itself
  function shareDaily(R, day){ return '🔐 Crackaword 🌟 Daily Vault ' + day + ' · ' + (R.won ? R.guesses.length : 'X') + '/' + R.tries + '\n' + share(R); }
  // ── a round ──
  function round(o){
    const answer = clean(o.answer), len = answer.length;
    return {answer, len, tries: o.tries || 6, hard: !!o.hard, always: !!o.always, info: o.info || null, guesses: [], reveals: [], free: [], won: false, over: false, gaveUp: false};
  }
  // 🔺 hard rule (classic): every green stays in its spot; every found letter (green or yellow) is used again, as many times as found
  function hardCheck(R, w){
    if(!R.hard || !R.guesses.length) return '';
    const ord = i => ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'][i];
    for(const gs of R.guesses) for(let i = 0; i < R.len; i++) if(gs.marks[i] === 'g' && w[i] !== gs.w[i]) return ord(i) + ' letter must be ' + gs.w[i];
    for(const gs of R.guesses){
      const need = {}; for(let i = 0; i < R.len; i++) if(gs.marks[i] !== 'b') need[gs.w[i]] = (need[gs.w[i]] || 0) + 1;
      for(const c in need){ const have = w.split('').filter(x => x === c).length; if(have < need[c]) return 'Use the ' + c + (need[c] > 1 ? ' ×' + need[c] : '') + ' you found'; }
    }
    for(const i of R.reveals.concat(R.free || [])) if(w[i] !== R.answer[i]) return ord(i) + ' letter must be ' + R.answer[i];
    return '';
  }
  function guess(R, text){
    if(R.over) return {ok: false, why: 'over', msg: 'This vault is done'};
    const w = clean(text);
    if(w.length < R.len) return {ok: false, why: 'short', msg: 'Not enough letters — ' + R.len + ' please', word: w};
    if(w.length > R.len) return {ok: false, why: 'long', msg: 'Too many letters — ' + R.len + ' please', word: w};
    if(!isWord(R.len, w)) return {ok: false, why: 'unknown', msg: 'Not in the word list', word: w};
    const h = hardCheck(R, w); if(h) return {ok: false, why: 'hard', msg: h, word: w};
    if(R.always && R.guesses.length >= R.tries - 1 && w !== R.answer) return {ok: false, why: 'keyko', msg: 'Use Keyko\'s gold letters 🗝️ — they spell the secret word', word: w};   // 🌱 the last try only takes the secret word
    const m = marks(w, R.answer); R.guesses.push({w, marks: m});
    R.won = w === R.answer; R.over = R.won || R.guesses.length >= R.tries;
    return {ok: true, word: w, marks: m, won: R.won, over: R.over, left: R.tries - R.guesses.length};
  }
  // 💡 reveal: the leftmost spot not yet green (in a guess) and not revealed → its letter
  const known = (R, i) => R.reveals.includes(i) || (R.free || []).includes(i) || R.guesses.some(gs => gs.marks[i] === 'g');
  function reveal(R){
    if(R.over) return null;
    for(let i = 0; i < R.len; i++){
      if(known(R, i)) continue;
      R.reveals.push(i); return {i, ch: R.answer[i]};
    }
    return null;
  }
  // 🌱 Keyko's free gold letters (Basic, R.always) — call before every try; returns the new spots [{i, ch}] (none = nothing to add)
  function keyko(R){
    if(!R.always || R.over) return []; R.free = R.free || []; const n = R.guesses.length, left = R.tries - n, out = [];
    const add = i => { R.free.push(i); out.push({i, ch: R.answer[i]}); };
    if(left === 1){ for(let i = 0; i < R.len; i++) if(!R.reveals.includes(i) && !R.free.includes(i)) add(i); return out; }   // the whole word in gold (found 🟩 spots too)
    if(n >= 4){ const last = R.guesses[n - 1], before = R.guesses.slice(0, -1); const newG = last && last.marks.some((m, i) => m === 'g' && !before.some(gs => gs.marks[i] === 'g'));
      if(!newG){ for(let i = 0; i < R.len; i++) if(!known(R, i)){ add(i); break; } } }
    return out;
  }
  function giveUp(R){ R.over = true; R.gaveUp = true; R.won = false; }
  function keys(R){
    const k = {}; R.guesses.forEach(gs => gs.w.split('').forEach((c, i) => { const m = gs.marks[i]; if(!k[c] || RANK[m] > RANK[k[c]]) k[c] = m; }));
    R.reveals.concat(R.free || []).forEach(i => { k[R.answer[i]] = 'g'; }); return k;
  }
  // score = 100 × level × (tries left + 1) × length − 50 a reveal, ×3 Hardcore (min 10 on a win)
  function score(R, lvl, mult){
    if(!R.won) return 0; const left = R.tries - R.guesses.length;
    const s = Math.round(100 * ((lvl | 0) + 1) * (left + 1) * (LEN_MULT[R.len] || 1) * (mult || 1)) - 50 * R.reveals.length;
    return Math.max(10, s);
  }
  function stars(R){ if(!R.won) return 0; const used = R.guesses.length, left = R.tries - used; return used <= Math.ceil(R.tries / 2) && !R.reveals.length ? 3 : left >= 2 ? 2 : 1; }
  function share(R){ const e = {g: '🟩', y: '🟨', b: '⬛'}; return R.guesses.map(gs => gs.marks.map(m => e[m]).join('')).join('\n'); }
  root.CWE = {marks, init, ready, isWord, info, pool, pick, dayIndex, daily, round, guess, hardCheck, reveal, keyko, giveUp, keys, score, stars, share, clean,
    chaseBand, chasePick, chasePlace, chaseBonus, shareDaily, PLACES, LEN_MULT, LEVEL_BANDS, CHASE_BANDS, data: D, version: 'cw-hard1'};
})(typeof window !== 'undefined' ? window : globalThis);
