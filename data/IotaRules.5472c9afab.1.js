
/* ================= 📜 IotaRules (🔥 Iotaspark chat, is-2, 2027-01-01): the rules of a care visit, no pictures in here (tests/iotavisit.test.mjs runs them in node) =================
   Plan: Drive "Iotas — 10 care things (first slice)" §1 to §4 · "Iotas — one day, care to arena" §2.
     R.CARDS · R.ask(save, rnd) → the three cards he asks for · R.other(card) → what the swap arrow brings · R.finish(save, cards, day) → hearts of this visit · R.feel(card)
     R.poles(rnd) → 12 pads 'N' / 'S' · R.needle(cx, cy, mx, my) → where the red tip points (radians, 0 = north, + = east) · R.fits(list) → squares that can still hide the magnet · R.best(list) → the next square a clever Iota would use
     R.fresh() / R.fix(save) / R.newer(a, b) = the save. Nothing is ever lost by staying away: no streaks, no "you forgot me". */
window.IotaRules = (() => {
const CARDS = {
  noodles: {box: 'food', pet: 'ferrio', t: 'Iron Noodles', th: 'เส้นก๋วยเตี๋ยวเหล็ก', wish: 'I smell iron!', feel: 'Full', warn: ['eat', 'hot']},
  pancake: {box: 'food', pet: 'cuprio', t: 'Copper Pancake', th: 'แพนเค้กทองแดง', wish: 'Something round and golden!', feel: 'Full', warn: ['eat', 'hot']},
  soup: {box: 'food', pet: 'aquio', t: 'Cloud Soup', th: 'ซุปก้อนเมฆ', wish: 'I want to drink a cloud!', feel: 'Full', warn: ['hot']},
  crunch: {box: 'food', pet: 'carbio', t: 'Diamond Crunch', th: 'เพชรกรุบกรอบ', wish: 'Something dark that sparkles!', feel: 'Full', warn: ['eat', 'hot']},
  pretzel: {box: 'food', pet: 'neonio', t: 'Neon Pretzel', th: 'เพรตเซลนีออน', wish: 'I want to drink some light!', feel: 'Full', warn: ['hot', 'spark']},
  cubes: {box: 'food', pet: 'salio', t: 'Salt Cubes', th: 'เกลือลูกเต๋า', wish: 'Something square and salty!', feel: 'Full', warn: ['eat', 'sun']},
  steps: {box: 'play', t: 'Pole Steps', th: 'กระโดดขั้วแม่เหล็ก', wish: 'I want to bounce!', feel: 'Bouncy', warn: ['magnet']},
  hide: {box: 'play', t: 'Hide the Magnet', th: 'ซ่อนแม่เหล็ก', wish: 'Hide and seek?', feel: 'Bouncy', warn: ['magnet']},
  spot: {box: 'touch', t: 'Find the Spot', th: 'หาจุดโปรด', wish: 'Scratch me. Guess where!', feel: 'Warm', warn: []},
  heart: {box: 'touch', t: 'Warm the Heart', th: 'อุ่นหัวใจ', wish: 'Just stay with me.', feel: 'Warm', warn: []}
};
const BOXES = ['food', 'play', 'touch'], IDS = Object.keys(CARDS), inBox = (b, pet) => IDS.filter(c => CARDS[c].box === b && (!CARDS[c].pet || CARDS[c].pet === (pet || 'ferrio')));
/* is-3: the first team (is-6: Carbio joins them, is-7: Neonio and Salio). Each one has an own dish, and the same play feels different with each. A line with the name behind it (steps_cuprio) is only for that one */
const PETS = {
  ferrio: {name: 'Ferrio', th: 'เฟอร์ริโอ', line: 'A puppy made of iron', full: 'His steel is dark and strong.'},
  cuprio: {name: 'Cuprio', th: 'คูปริโอ', line: 'A hopper made of copper', full: 'His copper shines again.'},
  aquio: {name: 'Aquio', th: 'อาควิโอ', line: 'A newt made of water', full: 'His water is deep and blue.'},
  carbio: {name: 'Carbio', th: 'คาร์บิโอ', line: 'A pangolin made of carbon', full: 'His plates are dark and strong.'},
  neonio: {name: 'Neonio', th: 'นีโอนิโอ', line: 'A light sipper made of neon', full: 'His light is bright again.'},
  salio: {name: 'Salio', th: 'ซาลิโอ', line: 'A strong friend made of salt', full: 'His cubes are white and strong.'}
};
/* one true line for the end of a card. Thai finished in the game account (Aowu 2026-12-30 10:02) */
const FACTS = {
  noodles: ['Very hot iron, about 770 °C, stops sticking to magnets. When it cools down, it sticks again.', 'เหล็กที่ร้อนจัดราว 770 องศาเซลเซียส แม่เหล็กจะดูดไม่ติด พอเย็นลงก็ดูดติดอีกครั้ง'],
  pancake: ['Copper melts at about 1,085 °C. Iron needs even more heat: about 1,538 °C.', 'ทองแดงหลอมเหลวที่ราว 1,085 °C ส่วนเหล็กต้องร้อนกว่านั้นอีก คือราว 1,538 °C'],
  soup: ['Real steam is invisible. The white cloud is tiny drops of water.', 'ไอน้ำจริง ๆ มองไม่เห็น ควันขาว ๆ ที่เห็นคือหยดน้ำเล็กจิ๋ว'],
  crunch: ['The grey in your pencil and a diamond are both carbon. Only the way the atoms hold together is different.', 'ไส้ดินสอสีเทากับเพชรมีคาร์บอนเหมือนกัน ต่างกันแค่อะตอมจับตัวกันคนละแบบ'],
  steps_carbio: ['Magnets push graphite away a little. A thin piece of very pure graphite can even float above strong magnets.', 'แม่เหล็กผลักแกรไฟต์ออกเบา ๆ แกรไฟต์บริสุทธิ์แผ่นบาง ๆ จึงลอยอยู่เหนือแม่เหล็กแรง ๆ ได้'],
  hide_carbio: ['The grey part of a pencil is graphite and clay. A magnet does not pick it up.', 'ไส้ดินสอทำจากแกรไฟต์ผสมดินเหนียว แม่เหล็กจึงดูดไม่ติด'],
  spot_carbio: ['Graphite is made of thin layers that slide over each other. That is why it feels so smooth.', 'แกรไฟต์เป็นชั้นบาง ๆ ที่เลื่อนผ่านกันได้ จับแล้วจึงรู้สึกลื่น'],
  heart_carbio: ['Diamond passes warmth on even faster than copper does.', 'เพชรนำความร้อนได้เร็วกว่าทองแดงเสียอีก'],
  pretzel: ['You can’t see neon gas. When an electric current runs through it, it glows orange-red.', 'แก๊สนีออนมองไม่เห็นด้วยตา พอมีกระแสไฟฟ้าไหลผ่าน ก็เรืองแสงเป็นสีส้มแดง'],
  cubes: ['Look at table salt with a magnifying glass. Many of the grains are tiny cubes!', 'ลองใช้แว่นขยายส่องเกลือแกงดู เกลือหลายเม็ดเป็นลูกบาศก์เล็กจิ๋ว!'],
  steps_neonio: ['A magnet can push an electric current to the side. That is how electric motors turn.', 'แม่เหล็กผลักกระแสไฟฟ้าไปด้านข้างได้ มอเตอร์ไฟฟ้าจึงหมุนได้'],
  hide_neonio: ['There is a little neon in the air around you: about 2 litres in 100,000 litres of air. A magnet does not pull it.', 'ในอากาศรอบตัวเรามีนีออนอยู่นิดเดียว ราว 2 ลิตรในอากาศ 100,000 ลิตร และแม่เหล็กดูดไม่ติด'],
  spot_neonio: ['Glass gets soft when it is very hot. Then people can bend it into letters for neon signs.', 'แก้วที่ร้อนจัดจะนิ่มลง ช่างจึงดัดเป็นตัวหนังสือของป้ายนีออนได้'],
  heart_neonio: ['Real neon glows orange-red. Signs in other colours use another gas or coloured glass.', 'นีออนแท้เรืองแสงสีส้มแดง ป้ายสีอื่นใช้แก๊สชนิดอื่นหรือใช้แก้วสี'],
  steps_salio: ['Salt is built from tiny plus and minus parts. They pull each other and line up in squares.', 'เกลือสร้างจากส่วนบวกกับส่วนลบเล็กจิ๋ว สองอย่างนี้ดูดกันและเรียงตัวเป็นตาราง'],
  hide_salio: ['A magnet does not pull salt. So it can pick iron bits out of a pile of salt.', 'แม่เหล็กดูดเกลือไม่ติด จึงใช้แยกผงเหล็กออกจากกองเกลือได้'],
  spot_salio: ['Break a salt cube, and the pieces have flat sides and square corners again.', 'ทุบเกลือก้อนลูกบาศก์ให้แตก ชิ้นเล็ก ๆ ก็ยังมีด้านเรียบและมุมฉากเหมือนเดิม'],
  heart_salio: ['Salt can melt, but only at about 801 °C. In water it does not melt, it dissolves.', 'เกลือหลอมเหลวได้ แต่ต้องร้อนราว 801 °C ส่วนในน้ำ เกลือไม่ได้หลอมเหลว แต่ละลาย'],
  steps_cuprio: ['Turn the current round, and a coil swaps its N and S.', 'ถ้ากลับทิศกระแสไฟฟ้า ขดลวดจะสลับขั้ว N กับ S'],
  hide_cuprio: ['A magnet pulls iron, but it does not pull copper.', 'แม่เหล็กดูดเหล็กได้ แต่ดูดทองแดงไม่ติด'],
  spot_cuprio: ['Old copper turns brown. Polish it, and it shines again.', 'ทองแดงเก่าจะหมองเป็นสีน้ำตาล พอขัดแล้วก็กลับมาเงาอีกครั้ง'],
  spot_aquio: ['Two ripples can run right through each other and go on.', 'คลื่นน้ำสองวงวิ่งผ่านกันได้ แล้วก็ไปต่อ'],
  heart_cuprio: ['Copper carries heat very fast. That is why some good pots are made of copper.', 'ทองแดงนำความร้อนได้เร็วมาก หม้อดี ๆ บางใบจึงทำจากทองแดง'],
  heart_aquio: ['Water warms up slowly, and then it stays warm for a long time.', 'น้ำร้อนช้า แต่พอร้อนแล้วก็อุ่นอยู่ได้นาน'],
  noodles2: ['Some black sand has iron in it. A magnet can pick it up.', 'ทรายสีดำบางชนิดมีแร่เหล็กปนอยู่ แม่เหล็กจึงดูดขึ้นมาได้'],
  north: ['A needle that was rubbed on a magnet turns to north. Sailors in China found their way like this about 900 years ago.', 'เข็มที่ถูกับแม่เหล็กจะหันไปทางทิศเหนือ นักเดินเรือจีนใช้วิธีนี้หาทางเมื่อราว 900 ปีก่อน'],
  steps: ['Same poles push. Different poles pull.', 'ขั้วเหมือนกันผลักกัน ขั้วต่างกันดูดกัน'],
  hide: ['A compass needle is a small magnet. A strong magnet close by can turn it away from north.', 'เข็มของเข็มทิศคือแม่เหล็กอันเล็ก ๆ ถ้ามีแม่เหล็กแรง ๆ อยู่ใกล้ เข็มจะเบนออกจากทิศเหนือ'],
  spot: ['Rub a needle with a magnet, always the same way, and the needle becomes a magnet too.', 'ถูเข็มด้วยแม่เหล็กไปทางเดียวกันซ้ำ ๆ แล้วเข็มจะกลายเป็นแม่เหล็กด้วย'],
  heart: ['In a cool room, metal feels colder than wood, but it is not. It just takes the warmth from your hand faster.', 'ในห้องเย็น ๆ จับโลหะแล้วรู้สึกเย็นกว่าไม้ ทั้งที่เย็นเท่ากัน เพราะโลหะดึงความร้อนจากมือเราไปได้เร็วกว่า']
};
/* shown before the first time, cannot be swiped away */
const SAFE = {
  eat: ['Only Iotas eat rocks and metal. People never do!', 'มีแต่ไอโอตาเท่านั้นที่กินหินกับโลหะได้ คนห้ามกินเด็ดขาด!'],
  hot: ['Hot things: only with a grown-up. Steam burns, even when you can’t see it.', 'ของร้อนต้องมีผู้ใหญ่อยู่ด้วยเสมอ ไอน้ำลวกเราได้ แม้มองไม่เห็น'],
  spark: ['Electricity can hurt you. Never put anything into a socket, and never touch a broken wire.', 'ไฟฟ้าอันตราย ห้ามเอาอะไรแหย่ปลั๊กไฟ และห้ามจับสายไฟที่ขาดหรือชำรุดเด็ดขาด'],
  sun: ['Never look straight at the sun. It can hurt your eyes.', 'ห้ามมองดวงอาทิตย์ตรง ๆ เพราะทำร้ายดวงตาได้'],
  magnet: ['Never put a magnet in your mouth. If someone swallows one, tell a grown-up and get a doctor right away.', 'ห้ามเอาแม่เหล็กเข้าปาก ถ้ามีใครกลืนเข้าไป ให้รีบบอกผู้ใหญ่และไปหาหมอทันที']
};
const FEELS = {Full: 'His steel is dark and strong.', Bouncy: 'His paws can’t keep still.', Warm: 'His light glows longer.'};

/* ---------- the visit ---------- */
const fresh = () => ({v: 1, at: 0, day: '', n: 0, total: 0, last: [], best: 0, safe: {}, rub: {}, rich: .25, feel: '', hides: 'pet', fact: 0, pet: 'ferrio', pets: {}, street: 0, guess: '', cup: 0, mixes: {}, tagN: 0, tagW: 0});
/* is-3: what belongs to one Iota lies open in the save, the others wait in s.pets (an old save is Ferrio's and stays exactly as it was) */
const OWN = ['last', 'best', 'rub', 'rich', 'feel', 'hides'], own = s => OWN.reduce((o, k) => { o[k] = s[k]; return o; }, {});
const turnTo = (s, id) => { if(!PETS[id] || s.pet === id) return s; s.pets[s.pet] = own(s); const f = fresh(), n = s.pets[id] || {}; for(const k of OWN) s[k] = typeof n[k] === typeof f[k] && Array.isArray(n[k]) === Array.isArray(f[k]) && n[k] !== null ? n[k] : f[k]; delete s.pets[id]; s.pet = id; return s; };
const fix = s => { const f = fresh(); s = s && typeof s === 'object' ? s : {}; for(const k in f) if(typeof s[k] !== typeof f[k] || Array.isArray(f[k]) !== Array.isArray(s[k]) || s[k] === null) s[k] = f[k]; if(!PETS[s.pet]) s.pet = 'ferrio'; return s; };
const newer = (a, b) => !a ? b : !b ? a : (b.at || 0) > (a.at || 0) ? b : a;
/* one Food, one Play, one Petting; never the same card two visits in a row (Food has only one card until the friends move in) */
const ask = (s, rnd) => BOXES.map(b => { const all = inBox(b, s.pet), l = all.filter(c => !s.last.includes(c)), from = l.length ? l : all; return s.last.length ? from[Math.floor((rnd || Math.random)() * from.length) % from.length] : all[0]; });
const other = c => { const l = inBox(CARDS[c].box, CARDS[c].pet); return l.length > 1 ? l[(l.indexOf(c) + 1) % l.length] : ''; };
/* hearts 2 + 1 + 1 a day. Later visits are free play: he is full and happy */
const finish = (s, cards, day) => { if(s.day !== day){ s.day = day; s.n = 0; } const h = s.n === 0 ? 2 : s.n < 3 ? 1 : 0; s.n++; s.total += h; s.last = cards.slice(); return h; };
const visitOf = (s, day) => s.day === day ? s.n : 0;
const today = ms => new Date((ms || Date.now()) + 7 * 36e5).toISOString().slice(0, 10);   /* Thai date */

/* ---------- Pole Steps ---------- */
const poles = rnd => { rnd = rnd || Math.random; const l = ['N', 'N', 'S', 'S']; for(let i = 4; i < 12; i++){ let p = rnd() < .5 ? 'N' : 'S'; if(l[i - 1] === p && l[i - 2] === p) p = p === 'N' ? 'S' : 'N'; l.push(p); } return l; };

/* ---------- Hide the Magnet: the real field (care page §3, card 4). Magnet upright under the table, south end up. x = east, y = north, in squares ---------- */
const GRID = 5, CELL = .04, DEEP = .04, EARTH = 41e-6;
const needle = (cx, cy, mx, my) => { const ex = (mx - cx) * CELL, ny = (my - cy) * CELL, d = Math.hypot(ex, ny); if(d < 1e-6) return 0; const B = 3e-7 * DEEP * d / (d * d + DEEP * DEEP) ** 2.5; return Math.atan2(B * ex / d, EARTH + B * ny / d); };
const gap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const cells = []; for(let y = 0; y < GRID; y++) for(let x = 0; x < GRID; x++) cells.push([x, y]);
const fits = list => cells.filter(([x, y]) => list.every(c => c.x === x && c.y === y ? c.top : !c.top && gap(needle(c.x, c.y, x, y), c.a) < .12));
const best = list => { const L = fits(list); if(L.length < 2) return L[0] || [2, 2]; let b = null, k = 1e9; for(const [x, y] of cells){ if(list.some(c => c.x === x && c.y === y)) continue; let n = 0; for(const [u, v] of L) n += fits(list.concat({x, y, top: u === x && v === y, a: needle(x, y, u, v)})).length; n += Math.hypot(x - 2, y - 2) * .01; if(n < k){ k = n; b = [x, y]; } } return b; };
const near = (x, y, mx, my) => Math.hypot(x - mx, y - my) < 2.3;
const factOf = (c, s) => c === 'noodles' ? (s.fact++ % 2 ? 'noodles2' : c) : FACTS[c + '_' + s.pet] ? c + '_' + s.pet : c, feels = (f, s) => f === 'Full' ? PETS[s.pet].full : FEELS[f];
return {PETS, turnTo, factOf, feels, CARDS, BOXES, IDS, FACTS, SAFE, FEELS, GRID, fresh, fix, newer, ask, other, finish, visitOf, today, feel: c => CARDS[c].feel, poles, needle, fits, best, near, gap};
})();
