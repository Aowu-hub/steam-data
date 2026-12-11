
(function(){
'use strict';
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const SIZES = {s: 30, m: 60, l: 120, xl: 200};
const pick = (R, a) => a[Math.floor(R() * a.length)];
const art = w => /^[aeio]/.test(w) || /^u(?!ni|se|ku)/.test(w) ? 'an' : 'a';   /* an before a vowel SOUND (an egg · an umbrella) — no "unicorn" words in the lists */
const S = (word, alt) => ({sw: true, w: word, alt});   /* 🔀 a switch slot: the right word + the wrong tunnel */
const NUM = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/* each pattern returns {phrase: [...tokens], sentence: [...tokens]} — a token is a word (or words) or a 🔀 switch slot */
const LADDER = [
  {g: 1, id: 'g1', em: '🥚', name: 'Farm Crates', who: '👩‍🌾', name0: 'Farmer Dee', why: 'A crate list for the farm', pat: 'a / an + noun', tunnel: 'a ⇄ an',
    reply: 'Farmer Dee: “Every crate is packed right. The hens say thank you!” 🐔', sky: ['#6FAEEA', '#E4F0FA', '#FFE7B8'],
    gen(R){
      const n = () => pick(R, ['egg', 'apple', 'onion', 'owl', 'orange', 'ox', 'umbrella', 'acorn', 'hen', 'goat', 'duck', 'cow', 'pig', 'lamb', 'pear', 'melon', 'bucket', 'carrot']);
      const A = w => { const a = art(w); return [S(a, a === 'an' ? 'a' : 'an'), w]; };
      const x = n(), y = n(), z = n();
      return {phrase: [art(x), x, 'and', art(y), y],
        sentence: pick(R, [
          () => ['please', 'pack', ...A(x), 'and', ...A(y === x ? 'egg' : y)],
          () => ['there', 'is', ...A(x), 'in', 'the', 'crate'],
          () => ['we', 'found', ...A(x), 'next', 'to', ...A(z === x ? 'apple' : z)],
          () => ['the', 'farm', 'has', ...A(x), 'and', ...A(y === x ? 'owl' : y)],
          () => ['I', 'am', 'so', 'happy,', 'we', 'have', ...A(x), 'now'],
          () => ['I', 'am', 'sorry,', 'I', 'dropped', ...A(x)]])()};
    }},
  {g: 2, id: 'g2', em: '🧁', name: 'Bakery Order', who: '👩‍🍳', name0: 'Auntie Mei', why: 'An order for the bakery', pat: 'plural -s / -es', tunnel: 'cakes ⇄ cake · boxes ⇄ boxs',
    reply: 'Auntie Mei: “Order got! Warm buns are on the next car.” 🥐', sky: ['#6AA8E8', '#E6EFF7', '#FFE2AE'],
    gen(R){
      const ES = ['box', 'dish', 'peach', 'lunch', 'sandwich', 'glass', 'bunch'], SS = ['cake', 'bun', 'cookie', 'pie', 'tart', 'cup', 'plate', 'candle', 'roll', 'muffin'];
      const P = () => { const es = R() < 0.4, w = pick(R, es ? ES : SS), right = es ? w + 'es' : w + 's'; return {right, alt: es ? w + 's' : w, one: w}; };
      const a = P(), b = P(), n1 = pick(R, NUM), n2 = pick(R, NUM);
      const pl = p => S(p.right, p.alt);
      return {phrase: [n1, a.right],
        sentence: pick(R, [
          () => ['please', 'bake', n1, pl(a), 'for', 'the', 'party'],
          () => ['we', 'need', n1, pl(a), 'and', 'one', b.one],
          () => ['can', 'you', 'send', n1, pl(a), 'and', n2, pl(b.one === a.one ? P() : b)],
          () => ['we', 'love', 'the', n1, pl(a), 'you', 'sent'],
          () => ['the', 'kids', 'want', n1, pl(a), 'after', 'school'],
          () => ['I', 'am', 'proud,', 'I', 'packed', n1, pl(a), 'by', 'myself']])()};
    }},
  {g: 3, id: 'g3', em: '👟', name: 'Shoe Shop', who: '🧑‍🔧', name0: 'Mr Lace', why: 'A note for the shoe shop', pat: 'this / that / these / those', tunnel: 'these ⇄ this · is ⇄ are',
    reply: 'Mr Lace: “Now every pair is in its box. Thank you!” 👟', sky: ['#66A3E4', '#E9EDF2', '#FFDDA4'],
    gen(R){
      const ONE = ['hat', 'belt', 'scarf', 'cap', 'bag', 'coat'], TWO = ['shoes', 'boots', 'socks', 'sandals', 'gloves', 'slippers'];
      const ADJ = ['red', 'blue', 'new', 'old', 'soft', 'shiny', 'too big', 'too small', 'muddy', 'clean'];
      const many = R() < 0.55, n = pick(R, many ? TWO : ONE), near = R() < 0.5;
      const det = many ? (near ? S('these', 'this') : S('those', 'that')) : (near ? S('this', 'these') : S('that', 'those'));
      const be = many ? S('are', 'is') : S('is', 'are'), adj = pick(R, ADJ);
      return {phrase: [many ? (near ? 'these' : 'those') : (near ? 'this' : 'that'), n],
        sentence: pick(R, [
          () => [det, n, be, adj],
          () => [det, n, be, 'for', 'my', 'little', 'brother'],
          () => ['I', 'love', det, n, 'so', 'much'],
          () => ['can', 'I', 'try', det, n, 'please'],
          () => [det, n, be, 'my', 'best', 'ones'],
          () => ['I', 'feel', 'brave', 'in', det, n]])()};
    }},
  {g: 4, id: 'g4', em: '🏞️', name: 'Park Postcards', who: '👴', name0: 'Grandpa Tam', why: 'Postcards from the park', pat: 'I am · he is · they are', tunnel: 'are ⇄ is · am ⇄ is',
    reply: 'Grandpa Tam: “I read your postcard twice. I miss you too!” 🧡', sky: ['#62A0E0', '#ECEAEE', '#FFD89C'],
    gen(R){
      const WHO = [['I', 'am', 'is'], ['we', 'are', 'is'], ['they', 'are', 'is'], ['you', 'are', 'is'], ['he', 'is', 'are'], ['she', 'is', 'are'], ['mom', 'is', 'are'], ['the', 'dog', 'is', 'are'], ['my', 'friends', 'are', 'is'], ['Mia and Leo', 'are', 'is']];
      const FEEL = ['happy', 'sleepy', 'proud', 'excited', 'a bit sad', 'brave', 'scared of the swan', 'hungry', 'so tired', 'sorry'];
      const PLACE = ['at the park', 'at the pond', 'by the lake', 'on the swings', 'at the picnic', 'in the garden'];
      const w = pick(R, WHO), subj = w.slice(0, -2), be = S(w[w.length - 2], w[w.length - 1]);
      return {phrase: [...subj, w[w.length - 2], pick(R, FEEL)],
        sentence: pick(R, [
          () => [...subj, be, pick(R, PLACE)],
          () => [...subj, be, pick(R, FEEL), 'today'],
          () => ['I', 'miss', 'you,', ...subj, be, pick(R, PLACE)],
          () => [...subj, be, pick(R, FEEL), 'and', 'the', 'sun', 'is', 'warm'],
          () => ['today', ...subj, be, pick(R, PLACE)]])()};
    }},
  {g: 5, id: 'g5', em: '🐾', name: 'Pet Notes', who: '👧', name0: 'Mia', why: 'Notes for the pet sitter', pat: 'she runs / they run', tunnel: 'feeds ⇄ feed · run ⇄ runs',
    reply: 'Mia: “Biscuit and Pom are fed and happy. You are a good pet friend!” 🐾', sky: ['#5E9BDB', '#EEE6E6', '#FFD394'],
    gen(R){
      const VERB = [['feed', 'feeds'], ['walk', 'walks'], ['brush', 'brushes'], ['wash', 'washes'], ['hug', 'hugs'], ['pat', 'pats'], ['play with', 'plays with'], ['watch', 'watches']];
      const PET = ['the dog', 'the cat', 'the rabbit', 'the fish', 'the bird', 'the puppy', 'the kitten'], WHEN = ['every day', 'every morning', 'after school', 'at night', 'on sunday'];
      const ONE = ['Mia', 'Leo', 'Kai', 'Nok', 'Ben', 'she', 'he', 'my mom', 'grandpa'], MANY = ['we', 'they', 'I', 'you', 'the twins', 'my friends'];
      const v = pick(R, VERB), one = R() < 0.6, who = pick(R, one ? ONE : MANY), pet = pick(R, PET);
      const vb = one ? S(v[1], v[0]) : S(v[0], v[1]);
      const ACT = [['run', 'runs', 'to the door'], ['sleep', 'sleeps', 'on my bed'], ['jump', 'jumps', 'for the ball'], ['hide', 'hides', 'when it rains'], ['wait', 'waits', 'by the gate']];
      const a = pick(R, ACT), furry = pick(R, ['the dog', 'the cat', 'the puppy', 'the kitten', 'the rabbit']);
      return {phrase: [who, one ? v[1] : v[0], pet],
        sentence: pick(R, [
          () => [who, vb, pet, pick(R, WHEN)],
          () => [who, vb, pet, 'and', 'smiles'],
          () => [furry, S(a[1], a[0]), a[2]],
          () => ['our', 'pets', S(a[0], a[1]), a[2]],
          () => [pet, 'gets', 'scared', 'at', 'night,', 'so', who, vb, 'it']])()};
    }},
  {g: 6, id: 'g6', em: '🔑', name: 'Lost and Found', who: '👮', name0: 'Officer Joy', why: 'Notes for the lost and found', pat: 'in / on / under / next to', tunnel: 'is ⇄ are',
    reply: 'Officer Joy: “Every lost thing found its way home today!” 🔑', sky: ['#5A96D6', '#F0E2DE', '#FFCD8C'],
    gen(R){
      const ONE = ['key', 'ball', 'hat', 'book', 'map', 'teddy', 'kite', 'scarf', 'lunch box'], TWO = ['keys', 'gloves', 'boots', 'crayons', 'glasses', 'marbles'];
      const PREP = ['in', 'on', 'under', 'next to', 'behind', 'near'], AT = ['the mat', 'the bed', 'the box', 'the chair', 'the table', 'the tree', 'the sofa', 'the bench', 'the gate'];
      const many = R() < 0.45, n = pick(R, many ? TWO : ONE), p = pick(R, PREP), at = pick(R, AT), be = many ? S('are', 'is') : S('is', 'are');
      return {phrase: [p, at],
        sentence: pick(R, [
          () => ['the', n, be, p, at],
          () => ['your', n, be, p, at],
          () => ['do', 'not', 'worry,', 'the', n, be, p, at],
          () => ['I', 'found', 'the', n, p, at],
          () => ['I', 'was', 'scared,', 'but', 'my', n, be, p, at]])()};
    }},
  {g: 7, id: 'g7', em: '🧸', name: 'Toy Shop Sign', who: '🧑‍🎨', name0: 'Ollie the toy maker', why: 'A sign for the toy shop', pat: 'adjective order', tunnel: 'big red ⇄ red big',
    reply: 'Ollie: “The sign is up and the children are lining up!” 🪀', sky: ['#5A8ECF', '#F2DCD8', '#FFC685'],
    gen(R){
      const TOY = ['ball', 'car', 'kite', 'bear', 'boat', 'drum', 'robot', 'doll', 'train', 'yoyo'];
      /* the order kids hear: how it looks to me → size → age → colour → what it is made of */
      const PAIRS = [['big', 'red'], ['small', 'green'], ['tiny', 'blue'], ['huge', 'yellow'], ['little', 'old'], ['nice', 'big'], ['lovely', 'little'], ['new', 'pink'], ['old', 'wooden'], ['soft', 'brown'], ['shiny', 'new'], ['funny', 'little'], ['long', 'purple']];
      const toy = () => pick(R, TOY), ad = () => { const p = pick(R, PAIRS); return {right: p[0] + ' ' + p[1], alt: p[1] + ' ' + p[0], a: art(p[0])}; };
      const a = ad(), b = ad(), t1 = toy(), t2 = toy();
      return {phrase: [a.a, a.right, t1],
        sentence: pick(R, [
          () => ['for', 'sale,', a.a, S(a.right, a.alt), t1],
          () => ['we', 'have', a.a, S(a.right, a.alt), t1, 'and', b.a, S(b.right, b.alt), t2 === t1 ? 'drum' : t2],
          () => ['my', 'sister', 'wants', 'the', S(a.right, a.alt), t1],
          () => ['come', 'and', 'see', 'the', S(a.right, a.alt), t1],
          () => ['I', 'made', a.a, S(a.right, a.alt), t1, 'and', 'I', 'am', 'proud']])()};
    }},
  {g: 8, id: 'g8', em: '🏖️', name: 'Holiday Postcards', who: '👩', name0: 'Aunt Rosa', why: 'Holiday postcards', pat: 'past -ed + went · saw', tunnel: 'went ⇄ goed · baked ⇄ bake',
    reply: 'Aunt Rosa: “What a holiday! Come back next summer.” 🏖️', sky: ['#5586C6', '#F4D4CC', '#FFBE7C'],
    gen(R){
      const PAST = [['went', 'goed', 'to the beach'], ['saw', 'seed', 'a big whale'], ['ate', 'eated', 'ice cream'], ['swam', 'swimmed', 'in the sea'], ['made', 'maked', 'a sandcastle'],
        ['ran', 'runned', 'on the sand'], ['found', 'finded', 'a pink shell'], ['sang', 'singed', 'by the fire'], ['baked', 'bake', 'fish on the fire'], ['played', 'play', 'in the waves'],
        ['jumped', 'jump', 'over the waves'], ['walked', 'walk', 'to the old pier'], ['picked', 'pick', 'up the shells'], ['painted', 'paint', 'the boat']];
      const WHEN = ['yesterday', 'last night', 'on monday', 'this morning', 'last summer'], WHO = ['we', 'I', 'my dad', 'my sister', 'the kids', 'grandma'];
      const p = pick(R, PAST), q = pick(R, PAST), w = pick(R, WHO);
      return {phrase: [w, p[0], p[2]],
        sentence: pick(R, [
          () => [pick(R, WHEN), w, S(p[0], p[1]), p[2]],
          () => [w, S(p[0], p[1]), p[2], pick(R, WHEN)],
          () => [pick(R, WHEN), 'we', S(p[0], p[1]), p[2], 'and', S(q[0], q[1]), q[2] === p[2] ? 'all day' : q[2]],
          () => ['I', 'was', 'sad', 'when', 'it', 'rained,', 'but', 'then', 'we', S(p[0], p[1]), p[2]],
          () => ['I', 'miss', 'you,', 'we', S(p[0], p[1]), p[2], pick(R, WHEN)]])()};
    }}
];

/* tokens → text: the first letter of a sentence is a capital (fed with the plain key until ⇧) · a switch = {at, len, alt} on the right word */
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
function build(lines){
  let text = ''; const switches = [];
  lines.forEach((toks, li) => {
    toks.forEach((tk, ti) => {
      let w = typeof tk === 'string' ? tk : tk.w, alt = typeof tk === 'string' ? null : tk.alt;
      if(ti === 0 && (lines.kind === 'sentence' || li === 0)){ w = cap(w); if(alt) alt = cap(alt); }   /* phrases: one list, one capital */
      if(text) text += ' ';
      if(alt) switches.push({at: text.length, len: w.length, alt});
      text += w;
    });
    if(lines.kind === 'sentence') text += '.';
    else if(li < lines.length - 1) text += ',';
  });
  return {text, switches};
}
/* plain() = the words without switch objects (to compare sentences / phrases) */
const plain = toks => toks.map(t => typeof t === 'string' ? t : t.w).join(' ');
function make(o){
  const gi = Math.max(0, Math.min(LADDER.length - 1, o.g | 0)), P = LADDER[gi], lvl = Math.max(0, Math.min(5, o.level | 0)), want = SIZES[o.size] || o.size || 30, R = rng(o.seed || 1);
  const kind = lvl >= 2 ? 'sentence' : 'phrase', lines = []; lines.kind = kind; const seen = new Set(); let n = 0, tries = 0;
  while(n < want && tries++ < 400){
    const out = P.gen(R), toks = kind === 'sentence' ? out.sentence : out.phrase, key = plain(toks);
    if(seen.has(key)) continue; seen.add(key);
    /* the tunnels only from 🔦 up (pitch §4): below that a switch is just its right word */
    lines.push(kind === 'sentence' ? toks : toks.map(t => typeof t === 'string' ? t : t.w)); n += key.length + 2;
  }
  const b = build(lines);
  return {text: b.text, switches: b.switches, lines: lines.map(plain), kind};
}

const api = {LADDER, make, art, VERSION: 'ty-r2'};
if(typeof window !== 'undefined'){ window.TyponsterText = window.TyponsterText || {}; window.TyponsterText.en = api; } if(typeof module !== 'undefined') module.exports = api;
})();
