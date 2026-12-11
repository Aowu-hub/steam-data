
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
  {k: 'extreme', em: '🌋', name: 'Extreme', text: 'sentences', guide: 'dim', clock: 1, wrong: 'fix', acc3: 96, kpm3: 150, mult: 2.5, bot: 'zip'},
  {k: 'hardcore', em: '💀', name: 'Hardcore', text: 'sentences', guide: 'blind', clock: 1, wrong: 'fix', acc3: 98, kpm3: 225, mult: 3, bot: 'zip', hardcore: true}];
const SIZES = {s: 30, m: 60, l: 120, xl: 200};

/* 🛤️ EN key stations (pitch §3a): each adds 2–4 keys and only uses keys already open. Home row first: F J = the bumps. */
const STATIONS_EN = [
  {id: 'fj', em: '🌅', name: 'Depot', keys: 'fj'},
  {id: 'home', em: '🏠', name: 'Home Row', keys: 'asdkl;'},
  {id: 'eiru', em: '🌄', name: 'Hill Halt', keys: 'eiru'},
  {id: 'top', em: '⛰️', name: 'Top Row', keys: 'qwotyp'},
  {id: 'gh', em: '🌉', name: 'Middle Bridge', keys: 'gh'},
  {id: 'bottom', em: '🌊', name: 'Noon Bay', keys: 'zxcvbnm,./'}];
const keysUpTo = i => STATIONS_EN.slice(0, i + 1).map(s => s.keys).join('');

/* 📚 sketch word list (R2 swaps in the 📚 Word Pool + the grammar ladder patterns) — kid words, true meanings */
const WORDS_EN = ('a as ask asks all fall falls salad lad dad sad add flask ' +
  'is it if fire fur jar red sure rule user dial idea lie rid ride rise rider fried skier life ' +
  'we were the they there tree toy try type top stop post pot pet pie wet yes your our out quiet query write ' +
  'go goes good hug high his her he she ship shop fish dish gift huge light right night ' +
  'cab cat can man my zoo box van mix move bake book blue snow come cozy zebra black brown money mail letter').split(/\s+/).filter(Boolean);

/* the message for a station: 🌱 single keys · 🐣 2–4-letter bits · 🔦+ real words that use only the open keys (spaces between) */
function textFor(o){
  const st = clamp(o.station | 0, 0, STATIONS_EN.length - 1), L = LEVELS[clamp(o.level | 0, 0, 5)], want = SIZES[o.size] || o.size || SIZES.s, R = rng(o.seed || 1);
  const open = keysUpTo(st), fresh = STATIONS_EN[st].keys, pickKey = () => { const pool = R() < 0.55 ? fresh : open; return pool[Math.floor(R() * pool.length)]; };
  const okWord = w => [...w].every(c => open.includes(c));
  const words = WORDS_EN.filter(okWord), out = [];
  let n = 0, last = '';
  while(n < want){
    let w;
    if(L.text === 'keys' || (L.text === 'short' && !words.length)){ w = pickKey(); if(L.text === 'short') w += pickKey(); }
    else if(L.text === 'short'){ w = R() < 0.5 && words.some(x => x.length <= 4) ? words.filter(x => x.length <= 4)[Math.floor(R() * words.filter(x => x.length <= 4).length)] : pickKey() + pickKey() + (R() < 0.5 ? pickKey() : ''); }
    else { w = words.length ? words[Math.floor(R() * words.length)] : pickKey() + pickKey() + pickKey(); if(w === last && words.length > 1) continue; }
    last = w; out.push(w); n += w.length + 1;
  }
  return out.join(' ');
}

/* ⌨️ a run = one message being fed to Qwerty */
function start(text, level, o){
  o = o || {};
  return {text, level: clamp(level | 0, 0, 5), at: 0, typed: [], keys: 0, right: 0, wrong: 0, fixes: 0, t0: null, t: 0, over: false, streak: 0, best: 0,
    sw: (o.switches || []).map(s => { const r = text.substr(s.at, s.len + 1).toLowerCase(), w = (s.alt + (text[s.at + s.len] || '')).toLowerCase(); let d = 0; while(d < r.length && r[d] === w[d]) d++;
      return {at: s.at, len: s.len, alt: s.alt, d, slips: 0}; }),   /* d = the letter where the two tunnels part (a ⇄ an parts on the 2nd) */ slips: 0, cargo: o.cargo | 0, cracks: 0, failed: false, caseFree: o.caseFree !== false};
}
const same = (run, a, b) => a === b || (run.caseFree && typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase());
/* 🔀 the switch whose split Qwerty stands in (its region = the word + the letter after it, so "a ⇄ an" splits on the space / the n) */
function switchAt(run, at){
  const i = at == null ? run.at : at;
  return (run.sw || []).find(s => i >= s.at && i - s.at < Math.max(s.len, s.alt.length) + 1) || null;
}
const L_ = run => LEVELS[run.level];
const bent = run => run.typed.filter(x => !x.ok).length;
function press(run, key, tMs){
  if(run.over) return {ok: false, ev: 'over'};
  if(run.t0 === null) run.t0 = tMs || 0; run.t = (tMs || 0) - run.t0;
  const L = L_(run);
  if(key === 'Backspace'){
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
        return {ok: false, ev: 'slip', want, sw}; } }
    run.wrong++; run.streak = 0;
    const r = {ok: false, ev: L.wrong === 'wiggle' ? 'wiggle' : 'bump', want};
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
  if(L_(run).wrong === 'fix' && bent(run)){ r.ev = r.ok ? 'blocked' : r.ev; r.blocked = true; return r; }   /* ⚡+: bent planks must be fixed before the station */
  run.over = true; r.done = true; return r;
}
const done = run => run.over;
function stats(run){
  const sec = Math.max(0.001, run.t / 1000), good = run.typed.filter(x => x.ok).length;
  return {keys: run.keys, right: run.right, wrong: run.wrong, fixes: run.fixes, bent: bent(run), best: run.best, slips: run.slips || 0, cracks: run.cracks || 0, eggs: run.cargo ? Math.max(0, run.cargo - run.cracks) : null,
    acc: run.keys ? Math.round(1000 * run.right / run.keys) / 10 : 100, kpm: Math.round(good / sec * 60), sec: Math.round(sec * 10) / 10};
}
/* ⭐ accuracy first (pick 7): finishing = 1 · the level's accuracy = 2 · + its speed = 3. 🌱 Basic: finishing = 3. */
function stars(s, level, finished){
  const L = LEVELS[clamp(level | 0, 0, 5)]; if(!finished) return 0; if(L.guided) return 3;
  if(s.acc < L.acc3) return 1; return !L.kpm3 || s.kpm >= L.kpm3 ? 3 : 2;
}
/* 🥚 Careful Cargo ⭐ = the eggs kept: no crack 3 · one crack 2 · more 1 · all broken 0 */
const cargoStars = run => run.failed || !run.over ? 0 : run.cracks === 0 ? 3 : run.cracks === 1 ? 2 : 1;
const score = (s, level, sizeKeys) => Math.round((s.right * 10 + Math.max(0, s.kpm - 20) * 2) * (s.acc / 100) * LEVELS[clamp(level | 0, 0, 5)].mult * Math.max(1, (sizeKeys || 30) / 30));

/* 🤖 bots (pitch §2): 🐌 Puff the slow handcar · 🐦 Tweet the pigeon post · 🚁 Zip the mail drone (fast, makes typos you can see, fixes them) */
const BOTS = {puff: {em: '🐌', name: 'Puff', kpm: 35, err: 0.01}, tweet: {em: '🐦', name: 'Tweet', kpm: 90, err: 0.03}, zip: {em: '🚁', name: 'Zip', kpm: 190, err: 0.06}};
function bot(name, seed){
  const B = BOTS[name] || BOTS.puff, R = rng(seed || 7), ABC = 'abcdefghijklmnopqrstuvwxyz';
  return {B, next(run){
    const dt = 60000 / B.kpm * (0.7 + R() * 0.6);
    if(bent(run) && (L_(run).wrong !== 'wiggle')) return {key: 'Backspace', dt: dt * 1.4};   /* sees the bent plank → fixes it */
    const want = run.text[run.at];
    if(want !== ' ' && R() < B.err){ let c = ABC[Math.floor(R() * 26)]; if(c === String(want).toLowerCase()) c = c === 'q' ? 'w' : 'q'; return {key: c, dt}; }
    return {key: want, dt};
  }};
}
function simulate(o){
  const run = start(o.text, o.level, o), b = bot(o.bot || LEVELS[run.level].bot, o.seed); let t = 0, n = 0;
  while(!run.over && n++ < run.text.length * 6 + 50){ const s = b.next(run); t += s.dt; press(run, s.key, t); }
  const st = stats(run); return {run, stats: st, stars: stars(st, run.level, run.over), t};
}

const api = {LEVELS, SIZES, STATIONS_EN, keysUpTo, WORDS_EN, rng, textFor, start, press, done, stats, stars, cargoStars, score, BOTS, bot, simulate, switchAt, VERSION: 'ty-r2'};
if(typeof window !== 'undefined') window.TyponsterEngine = api; if(typeof module !== 'undefined') module.exports = api;
})();
