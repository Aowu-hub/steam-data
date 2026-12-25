
/* ✏️ ty-r5b CHIRRUP'S PENCIL — the rule checker (plan ty-r5p §3). Offline, by rule, never AI. No DOM here (CI: tests/typonsterproof.test.js runs it in node).
   TyProof.load(raw) once (🔤 WordList = window.LC_WORDS_RAW, most common first) · TyProof.check(text, {line, mine, keep, last}) →
   {marks: [{k, id, a, b, ra, rb, fix, w, sig}], words, known, sents, neat} · k = 'spell' (wavy line) · 'cap' (pencil tick: capitals + stops) · 'rule' (pencil underline + 💡 ladder rule)
   a..b = the letters the mark sits on · ra..rb + fix = the one-tap fix (fix null = no sure fix) · last: also check the paragraph still being written (🔍 Proof-read)
   🇹🇭 typing marks only: check() gives no marks for a Thai story (no capitals / stops; Thai spelling waits for 📚 Word Pool's Thai list). */
window.TyProof = (function(){
  'use strict';
  let W = null, RANK = null;
  const PAST = {goed: 'went', eated: 'ate', runned: 'ran', buyed: 'bought', catched: 'caught', thinked: 'thought', bringed: 'brought', teached: 'taught', swimmed: 'swam',
    writed: 'wrote', drawed: 'drew', flyed: 'flew', throwed: 'threw', knowed: 'knew', growed: 'grew', comed: 'came', sitted: 'sat', getted: 'got', maked: 'made', taked: 'took',
    gived: 'gave', finded: 'found', telled: 'told', sayed: 'said', drinked: 'drank', falled: 'fell', feeled: 'felt', keeped: 'kept', sleeped: 'slept', hided: 'hid', rided: 'rode',
    breaked: 'broke', choosed: 'chose', speaked: 'spoke', stealed: 'stole', weared: 'wore', standed: 'stood', hurted: 'hurt', cutted: 'cut', hitted: 'hit', losed: 'lost',
    winned: 'won', beginned: 'began', blowed: 'blew', digged: 'dug', drived: 'drove', feeded: 'fed', fighted: 'fought', forgetted: 'forgot', heared: 'heard', holded: 'held',
    meeted: 'met', payed: 'paid', readed: 'read', sended: 'sent', shaked: 'shook', spended: 'spent', waked: 'woke', becomed: 'became', builded: 'built',
    leaved: 'left', rised: 'rose', shooted: 'shot', sticked: 'stuck', sweeped: 'swept', swinged: 'swung', understanded: 'understood', wroted: 'wrote', bited: 'bit',
    shutted: 'shut', letted: 'let', setted: 'set', freezed: 'froze', ated: 'ate', wented: 'went', camed: 'came'};
  const IRR = {child: 'children', man: 'men', woman: 'women', mouse: 'mice', foot: 'feet', tooth: 'teeth', goose: 'geese', person: 'people', knife: 'knives', leaf: 'leaves', wolf: 'wolves', loaf: 'loaves', half: 'halves', life: 'lives', wife: 'wives', shelf: 'shelves'};
  const SAME = /^(sheep|fish|deer|moose|people|children|men|women|mice|feet|teeth|geese|series|species|aircraft)$/i;
  const NUMW = /^(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|many|several|both)$/i;
  const NOT_NOUN = new Set(('of and or but more less than to too very really so the a an my your his her our their its this that these those other big small little tiny huge giant long short tall ' +
    'old new young red blue green yellow pink purple orange black white brown grey gray gold golden silver happy sad funny good bad hot cold warm cool fat thin round soft hard wet dry ' +
    'fast slow loud quiet brave tired hungry kind nice best last first next same different whole hundred thousand million dozen times hours minutes days weeks years ' +
    'is are was were will can could would should had have has did do does o clock oclock in on at by for with from up down out over under away back off together each all of more extra').split(' '));
  const ALLOW2 = /^(had|that|very|so|bye|no|yes|ha|la|knock|tick|tock|go|run|ding|dong|boo|choo|hip|cha|ma|pa|na|ho|oh)$/i;
  const AN_A = /^(uni|use|usu|ura|ure|uro|eu|ewe|one|once|ubiq|utop|u$)/i;   // a unicorn · a useful · a one-way: vowel letter, 'y/w' sound → a
  const AN_H = /^(hour|honest|honou?r|heir)/i;                               // an hour: silent h → an
  const BE = {i: {am: 1, was: 1}, he: {is: 1, was: 1}, she: {is: 1, was: 1}, it: {is: 1, was: 1}, we: {are: 1, were: 1}, they: {are: 1, were: 1}, you: {are: 1, were: 1}};
  const BEFIX = {i: {is: 'am', are: 'am'}, he: {am: 'is', are: 'is'}, she: {am: 'is', are: 'is'}, it: {am: 'is', are: 'is'}, we: {is: 'are', am: 'are', was: 'were'}, they: {is: 'are', am: 'are', was: 'were'}, you: {is: 'are', am: 'are', was: 'were'}};
  // Chirrup's tip cards (same words as the 💡 Why tips g1 · g2 · g4 · g8 where a tip already exists)
  const TIP = {
    spell: {hd: '🔤 Spelling', tip: 'Chirrup can’t find this word in the word book.', ex: 'A name? A new word? Keep it — it goes in My words.'},
    cap: {hd: '✏️ Capitals', tip: 'A new sentence starts with a capital letter.', ex: 'the dog ran. → The dog ran.'},
    i: {hd: '✏️ Capitals', tip: 'I on its own is always a capital.', ex: 'i ran → I ran · i’m → I’m'},
    stop: {hd: '✏️ Stops', tip: 'A sentence ends with . ! or ?', ex: 'We went home. · Look out! · Where is it?'},
    space: {hd: '✏️ Stops', tip: 'No space before . , ! or ? — it hugs the word.', ex: 'home . → home.'},
    an: {hd: '🧠 a or an', tip: 'Say “an” before a vowel sound, “a” before the others.', ex: 'an egg · an owl · a cat'},
    plural: {hd: '🧠 More than one', tip: 'More than one? Add s. After x, s or ch, add es.', ex: '1 cake → 2 cakes · box → boxes'},
    be: {hd: '🧠 am · is · are', tip: 'Pick the word that fits who: I am, he is, they are.', ex: 'I am here · she is here · we are here'},
    past: {hd: '🧠 Already happened', tip: 'Some words change when it already happened: go → went.', ex: 'go → went · eat → ate · run → ran'},
    twice: {hd: '🧠 Twice', tip: 'The same word twice in a row — one is enough.', ex: 'the the cat → the cat'}};
  const CAST = /^(qwerty|chirrup|pip|zip|mia|typonster|kedmanee|ok|okay|mom|yay|oops|hooray|teddy|hmm|uh|yum|aunty|tuk|songkran|loy|krathong|thailand|thai)$/;   // the line's own people + kid words the word book lacks
  const up1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const likeCase = (w, f) => !f ? f : w === w.toUpperCase() && w.length > 1 ? f.toUpperCase() : w.charAt(0) === w.charAt(0).toUpperCase() ? up1(f) : f;
  function load(raw){ if(W || !raw) return !!W; const A = String(raw).split(/\s+/).filter(Boolean); W = new Set(A); RANK = new Map(); A.forEach((w, i) => { if(!RANK.has(w)) RANK.set(w, i); }); return true; }
  const has = w => !!W && W.has(w.toUpperCase().replace(/['’]/g, ''));
  function known(w, mine){ const u = w.toUpperCase(); if(W.has(u.replace(/['’]/g, ''))) return true; const base = u.split(/['’]/)[0]; if(base !== u && (W.has(base) || base === 'I')) return true;
    if(/N['’]T$/.test(u)){ const b2 = u.replace(/N['’]T$/, ''); if(W.has(b2) || /^(CA|WO|SHA|AI)$/.test(b2)) return true; }   /* isn’t · can’t · won’t */
    return !!(mine && mine.has(w.toLowerCase())); }
  // 🔤 a one-letter slip (missing · extra · swapped · wrong letter) → the most common word that fits
  function guess(w){ if(!W) return null; const u = w.toUpperCase(), L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; let best = null, br = 1e9;
    const tryw = (c, k) => { const r = RANK.get(c); if(r != null && (r + 200) * k < br){ br = (r + 200) * k; best = c; } };   /* kids drop or swap letters most: a missing letter wins over a changed one */
    for(let i = 0; i <= u.length; i++){ if(i < u.length) tryw(u.slice(0, i) + u.slice(i + 1), 3); if(i < u.length - 1) tryw(u.slice(0, i) + u[i + 1] + u[i] + u.slice(i + 2), 1);
      for(const ch of L){ if(i < u.length && ch !== u[i]) tryw(u.slice(0, i) + ch + u.slice(i + 1), 3); tryw(u.slice(0, i) + ch + u.slice(i), 1); } }
    return best && best.length > 1 ? likeCase(w, best.toLowerCase()) : null; }
  function plural(w){ const l = w.toLowerCase(); if(IRR[l]) return IRR[l]; if(/(s|x|z|ch|sh)$/.test(l)) return l + 'es'; if(/[^aeiou]y$/.test(l)) return l.slice(0, -1) + 'ies'; return l + 's'; }
  function check(text, o){ o = o || {}; text = String(text || ''); const out = {marks: [], words: 0, known: 0, sents: 0, neat: 0, th: o.line === 'th'};
    const keep = new Set(o.keep || []), mine = new Set((o.mine || []).map(x => String(x).toLowerCase()));
    const T = []; const re = /[A-Za-z]+(?:['’][A-Za-z]+)*/g; let m;
    while((m = re.exec(text))){ const gap = text.slice(T.length ? T[T.length - 1].b : 0, m.index); T.push({w: m[0], a: m.index, b: m.index + m[0].length, gap, start: !T.length || /[.!?]|\n/.test(gap)}); }
    if(out.th){ out.words = T.length; return out; }
    // sentences: each . ! ? or new line closes one (only those with a word in them count)
    let sid = 0; T.forEach((t, i) => { if(i && t.start) sid++; t.s = sid; }); out.sents = T.length ? sid + 1 : 0; out.words = T.length;
    const names = new Set(T.filter(t => !t.start && /^[A-Z][a-z]/.test(t.w)).map(t => t.w.toLowerCase()));
    const add = (k, id, a, b, ra, rb, fix, w) => { const sig = id + ':' + String(w || '').toLowerCase(); if(keep.has(sig)) return null; const x = {k, id, a, b, ra, rb, fix, w, sig}; out.marks.push(x); return x; };
    const ended = text.length && /[\s.,!?;:"”')\]]$/.test(text);
    const used = new Set(), bad = new Set();
    T.forEach((t, i) => { const l = t.w.toLowerCase(), p = T[i - 1], pl = p ? p.w.toLowerCase() : '', ws = p && /^[ \t]+$/.test(t.gap), lastOpen = i === T.length - 1 && !ended && !o.last;
      if(t.start && /^[a-z]/.test(t.w) && !(l === 'i' || /^i['’]/.test(l))){ add('cap', 'cap', t.a, t.a + 1, t.a, t.a + 1, t.w.charAt(0).toUpperCase(), t.w); bad.add(t.s); }
      if(l === 'i' && t.w === 'i' || /^i['’]/.test(t.w)){ add('cap', 'i', t.a, t.b, t.a, t.a + 1, 'I', 'i'); bad.add(t.s); used.add(i); return; }
      if(ws && l === pl && !ALLOW2.test(l)){ add('rule', 'twice', t.a, t.b, p.b, t.b, '', l); used.add(i); bad.add(t.s); return; }
      if(ws && (pl === 'a' || pl === 'an') && !(t.w.length > 1 && t.w === t.w.toUpperCase())){ const needAn = (/^[aeiou]/i.test(l) && !AN_A.test(l)) || AN_H.test(l);
        if(pl === 'a' && needAn || pl === 'an' && !needAn && /^[a-z]/i.test(l)){ add('rule', 'an', p.a, p.b, p.a, p.b, likeCase(p.w, needAn ? 'an' : 'a'), pl + ' ' + l); bad.add(t.s); } }
      if(ws && BE[pl] && BEFIX[pl][l]){ add('rule', 'be', t.a, t.b, t.a, t.b, likeCase(t.w, BEFIX[pl][l]), pl + ' ' + l); used.add(i); bad.add(t.s); return; }
      if(Object.prototype.hasOwnProperty.call(PAST, l) && PAST[l]){ add('rule', 'past', t.a, t.b, t.a, t.b, likeCase(t.w, PAST[l]), l); used.add(i); bad.add(t.s); return; }
    });
    // 🧠 more than one: a number (two … · 2 …) right before a thing → the thing gets s
    const numRe = /(?:^|[^A-Za-z0-9])((?:[2-9]|[1-9]\d+)|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|many|several|both)([ \t]+)([a-z]+)\b/gi;
    while((m = numRe.exec(text))){ const w = m[3], l = w.toLowerCase(), a = m.index + m[0].length - w.length, b = a + w.length, i = T.findIndex(t => t.a === a);
      numRe.lastIndex = a; if(i < 0 || used.has(i) || NOT_NOUN.has(l) || SAME.test(l) || /s$/.test(l) && !/ss$/.test(l) || NUMW.test(l)) continue;
      if(i === T.length - 1 && !ended && !o.last) continue;
      const pw = plural(l); if(W && !(W.has(l.toUpperCase()) && (W.has(pw.toUpperCase()) || IRR[l]))) continue;
      add('rule', 'plural', a, b, a, b, likeCase(w, pw), m[1].toLowerCase() + ' ' + l); used.add(i); bad.add(T[i].s); }
    // 🔤 spelling (needs the word book)
    if(W){ T.forEach((t, i) => { const l = t.w.toLowerCase(); const ok = known(t.w, mine) || names.has(l) || (t.w.length > 1 && t.w === t.w.toUpperCase());
        if(ok || t.w.length < 2 || CAST.test(l)){ out.known++; return; }
        if(used.has(i) || i === T.length - 1 && !ended && !o.last){ out.known++; return; }
        add('spell', 'spell', t.a, t.b, t.a, t.b, guess(t.w), t.w); }); }
    // ✏️ no space before . , ! ?
    const sp = /([^\s])([ \t]+)([.,!?;:])/g; while((m = sp.exec(text))){ const a = m.index + 1, b = a + m[2].length + 1, s = T.filter(t => t.a < a).pop(); add('cap', 'space', a, b, a, b - 1, '', m[2] + m[3]); if(s) bad.add(s.s); sp.lastIndex = b; }
    // ✏️ a paragraph ends with . ! ? (the paragraph being written is checked only by 🔍 Proof-read)
    let pos = 0; const paras = text.split('\n');
    paras.forEach((P, j) => { const st = pos; pos += P.length + 1; const tr = P.replace(/\s+$/, ''); if(j === paras.length - 1 && !o.last) return;
      const tk = T.filter(t => t.a >= st && t.b <= st + tr.length); if(tk.length < 3 || /[.!?"”')\]:…]$/.test(tr)) return;
      const lt = tk[tk.length - 1]; if(add('cap', 'stop', st + tr.length, st + tr.length, st + tr.length, st + tr.length, '.', lt.w)) bad.add(lt.s); });
    out.marks.sort((x, y) => x.a - y.a || (x.k === 'spell' ? 1 : -1));
    // overlapping marks: keep the first
    const fin = []; let edge = -1; out.marks.forEach(x => { if(x.a === x.b){ fin.push(x); return; } if(x.a < edge) return; fin.push(x); edge = x.b; }); out.marks = fin;   /* a stop mark has no width: it never hides a word mark */
    if(!W) out.known = 0;
    out.neat = out.sents ? Math.round(100 * (out.sents - [...bad].filter(s => s < out.sents).length) / out.sents) : 0;
    out.knownPct = W && out.words ? Math.round(100 * out.known / out.words) : null;
    return out; }
  return {load, check, guess, plural, TIP, get ready(){ return !!W; }, has};
})();
