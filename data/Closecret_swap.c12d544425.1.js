
/* 🧠 CCW — which words make a good Closecret secret (cc-sw1, Aowu 2026-12-25: "Closecret logic is different when it comes to the use of word, it's much
   simpler, so the system needs to help the player to understand that"). DOM-free: tests/closecretswap.test.mjs runs it.
   A secret is found by its MEANING, so it needs a word everybody can picture. Words in Closecret_swapwords (built by Test Harness/closecret-data/sw1):
     green = a thing kids can see, touch or do · amber = it works, but it is harder to find · every other word is not hidden, and the player gets
     the reason in one short line + easier words with a meaning close to theirs (dachshund → puppy, dog, kitten).
     CCW.init(CC_SWAP) after CCE.init → true · CCW.check(text) → {word, k: 'green' | 'amber' | 'no' | '', line, near: [words friends will get hot with], tries: [easier words]}
     CCW.secret(word) → {word, pack, part, pic, mean} · CCW.ideas(pack, n, not, rnd) · CCW.idea(used, rnd) → one green word */
(function(root){
  'use strict';
  const D = {on: false, row: new Map(), green: [], easy: null, kid: 0};
  const SMALL = new Set(('a an the and or but if of to in on at by for from with as is am are was were be been being it its this that these those he she him her his hers they them their we us our you your i me my mine ' +
    'do does did have has had will would can could should may might must not so than then too very just also into out up down off over under again here there when where why how who what which because about each every some any no').split(' '));
  function init(S){
    if(D.on) return true; if(!S || !S.rows || !root.CCE || !CCE.data.kidN) return false;
    S.rows.forEach(r => { const old = CCE.data.bySecret.get(r[0]), s = {word: r[0], ok: r[1], near: r[2] ? r[2].split(' ') : [], old: !!old,
      pack: old ? old.pack : r[3], part: old ? old.part : 'Closecret_swap' + r[4], pic: old ? old.pic : r[5] || '', mean: old ? old.mean : r[6] || '', level: old ? old.level : r[1] === 1 ? 'junior' : 'inter'};
      D.row.set(s.word, s); if(!old) CCE.data.bySecret.set(s.word, s); });   // only the look-up: the other ways to play keep their own word pools (D.secrets)
    D.green = S.green; D.easy = CCE.decode(S.easy); D.kid = S.kid; return (D.on = true);
  }
  // 3 easier words with a meaning close to this one (2 for grown-up words); none when nothing is close
  function easier(word){
    const id = CCE.data.ix.get(word); if(id == null || !D.easy) return []; const k = D.kid, at = id < k ? id * 3 : k * 3 + (id - k) * 2, out = [];
    for(let i = at; i < at + (id < k ? 3 : 2); i++) if(D.green[D.easy[i]]) out.push(D.green[D.easy[i]]); return out;
  }
  function check(text){
    const raw = String(text || '').toLowerCase().trim(), no = (word, why, line, tries) => ({word, k: 'no', why, line, near: [], tries: tries || []});
    if(!raw.replace(/[^a-z]/g, '')) return {word: '', k: '', why: 'empty', line: '', near: [], tries: []};
    if(/[a-z][\s-]+[a-z]/.test(raw)) return no('', 'two', 'Just one word, please.');
    const one = raw.replace(/[^a-z]/g, ''); if(SMALL.has(one)) return no(one, 'small', '“' + one + '” is only a helper word. Nobody can picture it. Hide a thing instead.');
    const f = CCE.fold(one), w = f.word, s = D.row.get(w);
    if(!f.known){ const g = CCE.suggest(w); return no(w, 'unknown', 'Sniffy doesn\'t know “' + w + '”.' + (g && D.row.has(g) ? ' Did you mean this?' : ' Try a word you use every day.'), g && D.row.has(g) ? [g] : []); }
    const shy = CCE.data.quiet.has(CCE.data.ix.get(w)), tr = shy ? [] : easier(w).filter(x => x !== w);
    if(s && !shy) return s.ok === 1 ? {word: w, k: 'green', why: '', line: 'Good secret! Everybody can picture that.', near: s.near, tries: []}
      : {word: w, k: 'amber', why: 'amber', line: 'You can hide this, but it is harder to find.' + (tr.length ? ' These are easier:' : ''), near: s.near, tries: tr};
    if(shy) return no(w, 'quiet', 'Let\'s keep that word out of the box. Pick another one.');
    return no(w, 'hard', '“' + w + '” is too hard to find by its meaning.' + (tr.length ? ' Try an easier one:' : ' Hide a thing you can see.'), tr);
  }
  const mix = (a, rnd) => { a = a.slice(); for(let i = a.length; i > 1;){ const j = Math.floor(rnd() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function ideas(pack, n, not, rnd){ const no = new Set(not || []), all = D.green.map(w => D.row.get(w)).filter(s => s.pic && (!pack || pack === 'everything' || s.pack === pack)), a = all.filter(s => !no.has(s.word));
    return mix(a.length >= n ? a : all, rnd || Math.random).slice(0, n); }
  function idea(used, rnd){ return ideas('', 1, used, rnd)[0].word; }
  root.CCW = {init, check, easier, ideas, idea, secret: w => D.row.get(w) || null, data: D, version: 'cc-sw1'};
})(typeof window !== 'undefined' ? window : globalThis);
