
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
    }},
  /* 🌆 ty-r4c (Aowu 21:51 "go", plan ty-r4p2 §2): dusk → night port — the towns now WRITE BACK (questions, invitations, diaries) · dusk 0 → 1 = the sky gets darker */
  {g: 9, id: 'g9', em: '📬', name: 'Reply Mailbox', who: '🧑‍✈️', name0: 'Postmaster Pip', why: 'Letters that need a reply', pat: 'questions', tunnel: 'Do ⇄ Does · Is ⇄ Are', dusk: 0.25,
    reply: 'Postmaster Pip: “Every question has a reply on the way!” 📬', sky: ['#4D78B8', '#E9C6C4', '#FFAE70'],
    gen(R){
      const LIKE = ['cats', 'kites', 'boats', 'mangoes', 'trains', 'puppies', 'rainy days', 'sticky rice', 'big waves', 'night trains'], ONE = ['your sister', 'your dog', 'grandma', 'Mia', 'your teacher', 'the baby'];
      const THING = ['bike', 'red kite', 'little boat', 'cat', 'key', 'blue cup', 'lamp'], MANY = ['shoes', 'books', 'kittens', 'socks', 'pencils', 'keys'], NAME = ['Mia', 'Grandpa Tam', 'Auntie Mei', 'Kai', 'Noor'];
      const x = pick(R, LIKE), o = pick(R, ONE), th = pick(R, THING), mn = pick(R, MANY);
      return {phrase: ['a', 'letter', 'for', pick(R, NAME)],
        sentence: pick(R, [
          () => [S('do', 'does'), 'you', 'like', x + '?'],
          () => [S('does', 'do'), o, 'like', x + '?'],
          () => ['where', S('is', 'are'), 'my', th + '?'],
          () => ['where', S('are', 'is'), 'my', mn + '?'],
          () => [S('is', 'are'), 'it', 'cold', 'at', 'the', 'farm', 'today?'],
          () => [S('are', 'is'), 'the', 'kids', 'at', 'the', 'park', 'now?'],
          () => ['I', 'miss', 'you,', S('are', 'is'), 'you', 'coming', 'home', 'soon?'],
          () => ['can', 'you', 'come', 'to', 'my', 'party?', S('Do', 'Does'), 'you', 'like', 'cake?']])()};
    }},
  {g: 10, id: 'g10', em: '🎪', name: 'Festival News', who: '🥁', name0: 'Drummer Kai', why: 'News from the festival', pat: '-ing now', tunnel: 'is playing ⇄ is play', dusk: 0.4,
    reply: 'Drummer Kai: “The whole town is dancing to your news!” 🎪', sky: ['#476CAE', '#E6B8C2', '#FF9F66'],
    gen(R){
      const V = [['playing', 'play', 'the drums'], ['dancing', 'dance', 'by the lake'], ['singing', 'sing', 'a happy song'], ['flying', 'fly', 'a long kite'], ['eating', 'eat', 'sticky rice'],
        ['running', 'runing', 'to the stage'], ['swimming', 'swiming', 'in the river'], ['making', 'makeing', 'paper lanterns'], ['waving', 'waveing', 'a little flag'], ['sitting', 'siting', 'on the bridge']];
      const ONE = ['the band', 'my brother', 'Grandpa Tam', 'a little girl', 'the clown', 'Auntie Mei'], MANY = ['the kids', 'my friends', 'the twins', 'the dogs'];
      const a = pick(R, V), b = pick(R, V), o = pick(R, ONE), m = pick(R, MANY);
      return {phrase: ['a', pick(R, ['loud', 'happy', 'big', 'bright', 'long']), pick(R, ['drum', 'lantern', 'parade', 'song', 'dragon'])],
        sentence: pick(R, [
          () => [o, 'is', S(a[0], a[1]), a[2]],
          () => [m, 'are', S(a[0], a[1]), a[2]],
          () => ['look,', o, 'is', S(a[0], a[1]), a[2]],
          () => ['we', 'are', S(a[0], a[1]), a[2], 'and', o, 'is', S(b[0] === a[0] ? 'singing' : b[0], b[0] === a[0] ? 'sing' : b[1]), 'too'],
          () => ['I', 'am', 'so', 'excited,', 'the', 'band', 'is', S('playing', 'play'), 'now'],
          () => ['the', 'baby', 'is', S('crying', 'cry'), 'but', 'mum', 'is', S('singing', 'sing'), 'to', 'her']])()};
    }},
  {g: 11, id: 'g11', em: '🏆', name: 'Record Board', who: '🎩', name0: 'Mayor Bell', why: 'News for the record board', pat: 'bigger · biggest', tunnel: 'taller ⇄ more tall · tallest ⇄ most tall', dusk: 0.55,
    reply: 'Mayor Bell: “The record board is full, and the town is so proud!” 🏆', sky: ['#3F5F9E', '#D9A9C0', '#F58F62'],
    gen(R){
      const A = {tall: ['taller', 'tallest'], big: ['bigger', 'biggest'], long: ['longer', 'longest'], old: ['older', 'oldest'], small: ['smaller', 'smallest'], heavy: ['heavier', 'heaviest'], fast: ['faster', 'fastest']};
      const WRONG = {heavier: 'heavyer', heaviest: 'heavyest', bigger: 'more big', biggest: 'most big'};
      const T = [['tree', 'in town', ['tall', 'old', 'big']], ['cake', 'at the fair', ['big', 'heavy', 'small']], ['boat', 'on the river', ['long', 'fast', 'old']], ['pumpkin', 'on the farm', ['big', 'heavy']],
        ['kite', 'in the sky', ['long', 'small']], ['dog', 'on our street', ['small', 'fast', 'old']], ['bridge', 'on the line', ['long', 'old']]];
      const t = pick(R, T), ad = pick(R, t[2]), er = A[ad][0], est = A[ad][1], w = f => WRONG[f] || (f === er ? 'more ' + ad : 'most ' + ad);
      return {phrase: ['the', est, t[0]],
        sentence: pick(R, [
          () => ['this', 'is', 'the', S(est, w(est)), t[0], t[1]],
          () => ['my', t[0], 'is', S(er, w(er)), 'than', 'your', t[0]],
          () => ['the', t[0], 'is', S(er, w(er)), 'than', 'last', 'year'],
          () => ['we', 'are', 'so', 'proud,', 'it', 'is', 'the', S(est, w(est)), t[0], 'ever'],
          () => ['I', 'was', 'sad,', 'my', t[0], 'was', 'not', 'the', S(est, w(est)), 'one,', 'but', 'it', 'is', 'mine']])()};
    }},
  {g: 12, id: 'g12', em: '💌', name: 'Invitations', who: '👯', name0: 'Twins Noor and Nell', why: 'Invitations for a party', pat: 'will / going to', tunnel: 'will meet ⇄ will meets · going to ⇄ going', dusk: 0.7,
    reply: 'Noor and Nell: “Everyone said yes! See you at the party!” 💌', sky: ['#36528D', '#B98FB8', '#E8835E'],
    gen(R){
      const PLACE = ['the bridge', 'the old mill', 'the lake', 'the station', 'the park gate'], TIME = ['five', 'six', 'seven', 'noon'], EV = ['party', 'picnic', 'boat race', 'lantern walk'];
      const FOOD = ['some buns', 'a big pie', 'lemon tea', 'sticky rice', 'a melon'], WHO = ['my mum', 'Grandpa Tam', 'my big brother', 'Auntie Mei'];
      const ev = pick(R, EV);
      return {phrase: ['a', ev, 'at', pick(R, PLACE)],
        sentence: pick(R, [
          () => ['we', 'will', S('meet', 'meets'), 'at', pick(R, PLACE), 'at', pick(R, TIME)],
          () => ['please', 'come,', 'we', 'are', S('going to', 'going'), 'have', 'a', ev],
          () => ['I', 'will', S('bring', 'brings'), pick(R, FOOD)],
          () => [pick(R, WHO), 'is', S('going to', 'going'), 'bake', 'a', 'cake'],
          () => ['I', 'hope', 'you', 'will', S('come', 'comes'), 'to', 'our', ev],
          () => ['it', 'will', S('be', 'is'), 'fun,', 'and', 'we', 'will', S('sing', 'sings'), 'by', 'the', 'fire']])()};
    }},
  {g: 13, id: 'g13', em: '📔', name: 'Diary Pages', who: '🧒', name0: 'Sam', why: 'Pages from a diary', pat: 'and · but · because · so', tunnel: 'because ⇄ so · but ⇄ so', dusk: 0.85,
    reply: 'Sam: “Thank you for carrying my diary home. I feel better now.” 📔', sky: ['#2C447A', '#8A76A8', '#C9785E'],
    gen(R){
      const F = [['sad', 'happy'], ['tired', 'proud'], ['scared', 'brave'], ['cold', 'warm'], ['angry', 'calm']], f = pick(R, F);
      return {phrase: [f[0], 'and', 'then', f[1]],
        sentence: pick(R, [
          () => ['I', 'was', 'sad', S('because', 'so'), 'it', 'rained'],
          () => ['it', 'rained,', S('so', 'because'), 'we', 'played', 'inside'],
          () => ['I', 'was', 'scared,', S('but', 'so'), 'I', 'tried', 'again'],
          () => ['I', 'fell', 'off', 'my', 'bike,', S('but', 'because'), 'I', 'did', 'not', 'cry'],
          () => ['I', 'was', 'angry', S('because', 'so'), 'my', 'brother', 'took', 'my', 'pen'],
          () => ['I', 'said', 'sorry,', S('so', 'because'), 'we', 'are', 'friends', 'again'],
          () => ['I', 'was', 'tired,', S('so', 'but'), 'I', 'went', 'to', 'bed', 'early'],
          () => ['I', 'was', 'nervous', S('because', 'so'), 'it', 'was', 'my', 'first', 'day'],
          () => ['dad', 'made', 'soup,', S('and', 'but'), 'I', 'felt', 'warm', 'again']])()};
    }},
  {g: 14, id: 'g14', em: '🌙', name: 'Night Port Stories', who: '🧑‍✈️', name0: 'Captain Wren', why: 'Stories for the lanterns', pat: 'capitals · quotes · commas', tunnel: 'said, “ ⇄ said “', dusk: 1,
    reply: 'Captain Wren: “Every story got home tonight. Sleep well, keeper!” 🌙', sky: ['#1E2F5C', '#4A4E86', '#8A6A9A'],
    gen(R){
      const SAY = [['Grandma', ['"Come', 'home', 'soon!"']], ['the', 'captain', ['"Hold', 'the', 'rope!"']], ['Mia', ['"I', 'can', 'see', 'the', 'lighthouse!"']], ['Dad', ['"Are', 'you', 'warm?"']],
        ['my', 'friend', ['"I', 'missed', 'you', 'so', 'much!"']], ['the', 'old', 'sailor', ['"The', 'sea', 'is', 'calm', 'tonight."']], ['Sam', ['"I', 'am', 'not', 'scared', 'any', 'more."']], ['the', 'baby', ['"Moon!"']]];
      const s = pick(R, SAY), who = s.slice(0, -1), q = s[s.length - 1], said = pick(R, ['said', 'said', 'called', 'smiled and said', 'asked']);
      const verb = q[q.length - 1].endsWith('?"') ? 'asked' : said === 'asked' ? 'said' : said, vs = verb.split(' '), last = vs.pop();
      return {phrase: ['a', pick(R, ['quiet', 'bright', 'sleepy', 'golden']), pick(R, ['lantern', 'ship', 'harbour', 'star'])],
        sentence: pick(R, [
          () => [...who, ...vs, S(last + ',', last), ...q],
          () => ['at', 'the', 'port,', ...who, ...vs, S(last + ',', last), ...q],
          () => ['under', 'the', 'lanterns,', ...who, ...vs, S(last + ',', last), ...q]])()};
    }}
];

/* 💡 ty-r3b WHY TIPS (pitch §3b, Aowu 11:17 "kid still need to read"): ONE kid line (≤ 12 words) + one tiny example · 🐣 gets the picture line ·
   shown by Chirrup beside the track on the first sentence, after a 🔀 slip and on 💡 tap · every tip met goes into the 🎴 Why book */
const TIPS = {
  g1: {tip: 'Say “an” before a vowel sound, “a” before the others.', ex: 'an egg · an owl · a cat', pic: '🥚 an egg · 🐱 a cat'},
  g2: {tip: 'For many, add s. After x, s or ch, add es.', ex: '1 cake → 2 cakes · box → boxes', pic: '🧁 cake → 🧁🧁 cakes'},
  g3: {tip: 'One thing: this or that. Many things: these or those.', ex: 'this shoe · these shoes', pic: '👟 this · 👟👟 these'},
  g4: {tip: 'Pick the word that fits who: I am, he is, they are.', ex: 'I am here · she is here · we are here', pic: '🙋 I am · 👫 they are'},
  g5: {tip: 'One person or pet does it? Add s: she runs, they run.', ex: 'Mia feeds the dog · they feed the dog', pic: '🏃 she runs · 🏃🏃 they run'},
  g6: {tip: 'In, on, under, next to tell you where a thing is.', ex: 'the key is under the mat', pic: '📦 on · 🔑 under · 🧺 in'},
  g7: {tip: 'Say the size first, then the colour: a big red ball.', ex: 'a big red ball · a little blue car', pic: '🔴 big red · 🚙 little blue'},
  g8: {tip: 'If it already happened, add ed. Some words change: go → went.', ex: 'bake → baked · go → went · see → saw', pic: '🎂 bake → baked'},
  /* 🌆 ty-r4c */
  g9: {tip: 'To ask, start with do, is or where. End with ?', ex: 'Do you like cats? · Is it cold?', pic: '❓ Do you…?'},
  g10: {tip: 'For right now, say is or are, then add ing.', ex: 'the band is playing · we are dancing', pic: '🥁 is playing'},
  g11: {tip: 'For two things, add er. For the most of all, add est.', ex: 'tall → taller → tallest', pic: '🌱 tall · 🌿 taller · 🌳 tallest'},
  g12: {tip: 'If it comes soon, say will, or going to.', ex: 'we will meet · I am going to bake', pic: '📅 will meet'},
  g13: {tip: 'And adds, but turns, because tells why, so tells what next.', ex: 'sad because it rained, so we played inside', pic: '🌧️ because → 🏠 so'},
  g14: {tip: 'Words people say go inside “ ”. Put a comma first.', ex: 'Grandma said, “Come home soon!”', pic: '💬 said, “…”'}};
LADDER.forEach(p => Object.assign(p, TIPS[p.id]));

/* 📄 ty-r3b PARAGRAPH PAGES (pitch §3e): a whole short story page from a station's people, typed in one go — one feeling arc: 😟 worry → 💪 try → 🤗 warm.
   🔦 = a short page (worry · one try · warm) · ⚡+ = the whole page. [right|wrong] = a 🔀 tunnel. Lowercase keys + , . only (capitals ride ⇧ from ⚡). */
const PAGES = {
  g1: [{t: 'The owl in the egg crate', s: ['Farmer Dee is worried, there is [an|a] owl asleep in the egg crate', 'She finds [an|a] old basket and [a|an] soft blanket',
      'We lift the owl into the basket very slowly', 'Then we pack [an|a] egg, [an|a] apple and [a|an] pear in every crate', 'The owl wakes up and hoots [a|an] happy thank you']},
    {t: 'The hungry goat', s: ['Oh no, the goat ate [a|an] hole in [an|a] apple sack', 'We run after every apple with [a|an] bucket',
      'Mia finds [an|a] apple next to [a|an] sleepy cow', 'Then we tie the sack with [a|an] red ribbon', 'Farmer Dee gives us [an|a] orange each and [a|an] big hug']}],
  g2: [{t: 'The dropped cakes', s: ['Auntie Mei dropped the [boxes|boxs] and the [cakes|cake] fell on the floor', 'We pick up ten [buns|bun] and six [peaches|peachs]',
      'Then we bake three new [cakes|cake] with two [spoons|spoon] of honey', 'We put them in clean [boxes|boxs] with red [ribbons|ribbon]', 'The [cakes|cake] smell so good that Auntie Mei sings to the oven']},
    {t: 'A big order', s: ['The order is big today, and Auntie Mei has only two [hands|hand]', 'I wash the [dishes|dishs] while she mixes the [eggs|egg]',
      'We count the [lunches|lunchs] for the school, nine [boxes|boxs] in all', 'At the end she gives me two warm [buns|bun] and calls me a star helper']}],
  g3: [{t: 'Shoes for the boy', s: ['Mr Lace is sad, [these|this] shoes are too small for the boy at the door', 'He looks up at [those|that] boots on the top shelf',
      '[This|These] boot is too big, but [that|those] one is just right', 'Now [these|this] laces need a bow', 'The boy runs out and says [these|this] are the best shoes ever']},
    {t: 'One red shoe', s: ['A girl has only one red shoe, and she is scared to go home', 'Mr Lace holds up [this|these] shoe and [those|that] boots',
      'No, [those|that] are green, she says', 'Then she sees it, [that|those] red shoe under the bench is hers', 'She hugs Mr Lace, and he ties a bow on [these|this] two happy feet']}],
  g4: [{t: 'Lost in the park', s: ['Grandpa Tam [is|are] lost in the big park, and the sky [is|are] dark', 'We [are|is] here, I shout, and I wave a red flag',
      'The ducks [are|is] loud, but he hears me', 'He [is|are] next to the pond, and I [am|is] so glad', 'Now we [are|is] home, and the tea [is|are] warm']},
    {t: 'A cold day', s: ['It [is|are] cold at the park, and my hands [are|is] blue', 'Grandpa Tam [is|are] kind, he gives me his scarf',
      'We [are|is] fast, we run to the bench in the sun', 'Now I [am|is] warm, and the birds sing to us']}],
  g5: [{t: 'Pip hides', s: ['Mia [feels|feel] worried, her cat Pip [hides|hide] under the bed all day', 'She [puts|put] a fish snack next to the bed',
      'Her dogs [wait|waits] at the door and [wag|wags] their tails', 'Pip [sniffs|sniff] the snack and [comes|come] out slowly', 'Now the pets [sleep|sleeps] in one big pile, and Mia [smiles|smile]']},
    {t: 'The puppy in the rain', s: ['The puppy [runs|run] away in the rain, and Mia [cries|cry]', 'Her friends [help|helps] her, they [call|calls] his name in the park',
      'The puppy [hears|hear] them and [barks|bark] from a bush', 'Mia [dries|dry] him with a towel, and he [licks|lick] her nose']}],
  g6: [{t: 'The lost key', s: ['A little boy lost his key, and his mum [is|are] at work', 'Officer Joy looks under the mat and in the plant pot',
      'The keys [are|is] not on the step or next to the door', 'Then she sees it, the key [is|are] in his own coat pocket', 'The boy laughs, and Officer Joy puts a star sticker on his hand']},
    {t: 'The cat on the roof', s: ['The cat [is|are] stuck on the roof, and the rain [is|are] coming', 'Officer Joy puts a ladder next to the wall',
      'She climbs up, and the cat [is|are] in her arms at last', 'Now the cat [is|are] under a warm blanket on the sofa']}],
  g7: [{t: 'The broken ball', s: ['Ollie broke a [big red|red big] ball, and the toy shop opens soon', 'He paints a [little blue|blue little] car for the window',
      'Then he makes a [tall green|green tall] tree from paper', 'He sews a [soft brown|brown soft] bear with a bow', 'The kids smile at the [new red|red new] ball in the window']},
    {t: 'The new sign', s: ['The sign fell in the mud, and Ollie is upset', 'He cuts a [long yellow|yellow long] board',
      'He paints [big red|red big] letters on it', 'Then he draws a [little white|white little] bear in the corner', 'The new sign is the best one on the street, and Ollie is proud']}],
  g8: [{t: 'A rainy holiday', s: ['On the first day of our holiday, it [rained|rain] and I was sad', 'Aunt Rosa [baked|bake] a cake in the little hut',
      'Then the sun came out and we [went|goed] to the beach', 'We [saw|seed] a crab and we [jumped|jump] in the waves', 'At night we [played|play] cards and I [laughed|laugh] a lot']},
    {t: 'The lost hat', s: ['I [lost|losed] my hat on the boat, and the wind was strong', 'Aunt Rosa [looked|look] under every seat',
      'We [asked|ask] the captain, and he [found|finded] it in a net', 'We [walked|walk] home and I [hugged|hug] my hat all the way']}],
  /* 🌆 ty-r4c — ? ! " ride the plain key below ⚡ (the engine folds them like capitals) */
  g9: [{t: 'The letter with no name', s: ['A letter came with no name on it, and Pip is worried', 'He asks the baker, [does|do] this letter look like yours?',
      'He asks the twins, [are|is] you missing a letter?', 'Then Grandma Pim waves and calls, [is|are] that my letter from Mia?', 'Pip smiles, and Grandma reads it on the bench']},
    {t: 'Questions for the moon', s: ['Mia cannot sleep, so she writes a letter to the moon', 'Where [are|is] you in the day?', '[Do|Does] you see my house?',
      '[Are|Is] the stars your friends?', 'Pip puts the letter on the night train and Mia falls asleep']}],
  g10: [{t: 'The rain at the festival', s: ['It [is|are] raining, and the band [is|are] packing up the drums', 'The kids [are|is] sitting under the big tent, sad and wet',
      'Then Kai [is|are] [tapping|taping] a pot with a spoon', 'Now everyone [is|are] [singing|sing] and [clapping|claping] in the rain']},
    {t: 'The lost dragon', s: ['The paper dragon [is|are] [blowing|blow] away in the wind', 'Kai and his friends [are|is] [running|runing] after it',
      'Now it [is|are] [sitting|siting] on the roof of the mill', 'The baker [is|are] [climbing|climb] up, and the crowd [is|are] [cheering|cheer]']}],
  g11: [{t: 'The smallest pumpkin', s: ['Leo has the [smallest|most small] pumpkin at the fair, and he wants to go home', 'The big pumpkins are [heavier|heavyer] than his dog',
      'But the Mayor says his pumpkin is the [brightest|most bright] orange of all', 'Leo gets a ribbon for the [happiest|happyest] pumpkin in town']},
    {t: 'The tallest tree', s: ['The old tree is the [tallest|most tall] tree in town, and a storm is coming', 'The wind is [stronger|more strong] than last night',
      'Everyone ties ropes to the [biggest|most big] branches', 'In the morning it is still the [tallest|most tall] tree, and the town cheers']}],
  g12: [{t: 'Will anyone come?', s: ['Noor and Nell [are|is] [going to|going] have a party, but they are worried nobody will come', 'They write ten invitations, we [will|wills] have cake and games',
      'The line [will|is] carry the letters to every town', 'At six the bell rings, and everyone [is|are] at the door']},
    {t: 'The surprise for Grandpa', s: ['Grandpa Tam [will|is] be seventy tomorrow, and he thinks we forgot', 'We [are|is] [going to|going] hide in the barn',
      'Mum [will|wills] bake his [favourite|favorit] pie', 'When he opens the door, we [will|wills] shout happy birthday']}],
  g13: [{t: 'The worst day', s: ['Today was hard [because|so] I lost my lunch box', 'I was sad, [but|so] my friend shared her rice',
      'It rained after school, [so|because] I ran home', 'Mum made hot soup [and|but] we read a book together', 'It was a hard day, [but|so] it ended warm']},
    {t: 'The school play', s: ['I was scared [because|so] I had to sing in the play', 'My hands were cold, [but|so] I walked on the stage',
      'I forgot one word, [so|because] I smiled and kept going', 'Everyone clapped, [and|but] Dad gave me a big hug']}],
  g14: [{t: 'The night boat', s: ['The night boat was late, and Grandma [said,|said] "I hope they are safe."', 'The captain [called,|called] "Light the lamps!"',
      'Mia [asked,|asked] "Can I help?"', 'At last a little light came over the water, and everyone [said,|said] "There they are!"', 'Grandma hugged them and [said,|said] "Welcome home."']},
    {t: 'The lost lantern', s: ['Sam [cried,|cried] "My lantern flew away!"', 'Captain Wren [said,|said] "Look up, it is going to the stars."',
      'Sam [asked,|asked] "Will it come back?"', 'The captain smiled and [said,|said] "Every light comes home in a story."']}]};
const tokS = s => s.match(/\[[^\]]+\]|\S+/g).map(t => t[0] === '[' ? S(...t.slice(1, -1).split('|')) : t);
/* page({g, level, seed}) → {text, switches, lines, ends, kind: 'page', title} · 🔦 a short page: worry · one try · warm */
function page(o){
  const gi = Math.max(0, Math.min(LADDER.length - 1, o.g | 0)), R = rng(o.seed || 1), lvl = o.level | 0, list = PAGES[LADDER[gi].id], pg = list[Math.floor(R() * list.length)], s = pg.s;
  const pickS = lvl <= 2 ? [s[0], s[1 + Math.floor(R() * (s.length - 2))], s[s.length - 1]] : s, lines = pickS.map(tokS); lines.kind = 'sentence';
  const b = build(lines); if(lvl < 3) b.text = b.text.replace(/!/g, '.');   /* 🌆 ty-r4c a ! rides ⇧ + 1 — below ⚡ it is a full stop */
  return {text: b.text, switches: b.switches, ends: b.ends, lines: lines.map(plain), kind: 'page', title: pg.t};
}

/* tokens → text: the first letter of a sentence is a capital (fed with the plain key until ⇧) · a switch = {at, len, alt} on the right word */
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
function build(lines){
  let text = ''; const switches = [], ends = [];   /* 📄 ty-r3b ends = where each sentence ends (the 💡 tip folds there) */
  lines.forEach((toks, li) => {
    toks.forEach((tk, ti) => {
      let w = typeof tk === 'string' ? tk : tk.w, alt = typeof tk === 'string' ? null : tk.alt;
      if(ti === 0 && (lines.kind === 'sentence' || li === 0)){ w = cap(w); if(alt) alt = cap(alt); }   /* phrases: one list, one capital */
      if(text) text += ' ';
      if(alt) switches.push({at: text.length, len: w.length, alt});
      text += w;
    });
    if(lines.kind === 'sentence'){ if(!/[.?!"]$/.test(text)) text += '.'; }   /* 🌆 ty-r4c a question / a quote brings its own end */
    else if(li < lines.length - 1) text += ',';
    ends.push(text.length);
  });
  return {text, switches, ends};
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
  const b = build(lines); if(lvl < 3) b.text = b.text.replace(/!/g, '.');   /* 🌆 ty-r4c */
  return {text: b.text, switches: b.switches, ends: b.ends, lines: lines.map(plain), kind};
}

const api = {LADDER, make, art, page, PAGES, VERSION: 'ty-r4c'};
if(typeof window !== 'undefined'){ window.TyponsterText = window.TyponsterText || {}; window.TyponsterText.en = api; } if(typeof module !== 'undefined') module.exports = api;
})();
