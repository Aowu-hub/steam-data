
window.SortopusWorlds = (() => {
  /* 🎨 trait colours (= SortopusItems.COLOURS when that file is on the page; these are the fallback) */
  const COLOURS = {red: '#E8403A', orange: '#FF8A1E', yellow: '#FFD02E', green: '#3DBB4F', blue: '#2F7FE8', purple: '#8E55D9', pink: '#FF7FB8', white: '#F4F4F0', black: '#2B2B33', brown: '#9A6236'};
  const COL_NAME = {red: ['Red', 'แดง'], orange: ['Orange', 'ส้ม'], yellow: ['Yellow', 'เหลือง'], green: ['Green', 'เขียว'], blue: ['Blue', 'น้ำเงิน'], purple: ['Purple', 'ม่วง'], pink: ['Pink', 'ชมพู'], white: ['White', 'ขาว'], black: ['Black', 'ดำ'], brown: ['Brown', 'น้ำตาล']};
  const SHAPE_NAME = {circle: ['Circle', 'วงกลม'], square: ['Square', 'สี่เหลี่ยม'], triangle: ['Triangle', 'สามเหลี่ยม'], star: ['Star', 'ดาว'], heart: ['Heart', 'หัวใจ']};
  /* ♻️ the 4 real Thai bins (Thai Pollution Control Dept colours): 🟢 organic · 🟡 recycle · 🔵 general · 🔴 hazardous */
  const BINS = {
    food: {col: '#2FA84F', icon: '🍌', en: 'Food scraps', th: 'ขยะเปียก', long: ['Food + plant scraps → compost', 'เศษอาหาร เศษพืช → ทำปุ๋ยได้']},
    recycle: {col: '#F2C230', icon: '🧴', en: 'Recycle', th: 'ขยะรีไซเคิล', long: ['Bottles, cans, paper → made into new things', 'ขวด กระป๋อง กระดาษ → นำไปทำของใหม่']},
    general: {col: '#2F6FD6', icon: '🍬', en: 'General', th: 'ขยะทั่วไป', long: ['Snack bags, foam, dirty plastic', 'ซองขนม โฟม พลาสติกเปื้อน']},
    danger: {col: '#E2393A', icon: '🔋', en: 'Danger', th: 'ขยะอันตราย', long: ['Batteries, spray cans, bulbs — never in the sea!', 'ถ่าน กระป๋องสเปรย์ หลอดไฟ — ห้ามทิ้งลงทะเล!']}
  };
  const SIGN = {
    colour: {icon: '🎨', en: 'Sort by COLOUR', th: 'แยกตามสี', where: ['paint jars', 'โถสี']},
    shape: {icon: '🔷', en: 'Sort by SHAPE', th: 'แยกตามรูปทรง', where: ['shell drawers', 'ลิ้นชักเปลือกหอย']},
    trash: {icon: '♻️', en: 'Sort the TRASH', th: 'แยกขยะ', where: ['Thai bins', 'ถังขยะ 4 สี']}
  };
  /* 🌊 stop 1 — the Tide Pool Shop (pitch §3 row 1 + the world spine row) */
  const sea = {
    k: 'sea', n: 1, icon: '🌊', en: 'Tide Pool Shop', th: 'ร้านแอ่งน้ำทะเล', friend: {k: 'hermy', icon: '🐚', en: 'Hermy the hermit crab', th: 'เฮอร์มี่ ปูเสฉวน'},
    story: {en: 'A storm wave washed through the shop and the beach. Lost things must go home — and trash must leave the sea!', th: 'คลื่นพายุซัดเข้าร้านและชายหาด ของหายต้องกลับบ้าน และขยะต้องออกจากทะเล!'},
    origin: 'old cargo-crate shop, buckets + jars the sea brought', feel: 'curious + calm',
    /* ⏳ each level = a later hour of the same day: dawn → stormy sunset (sky top, sky low, sea, light) */
    time: [
      {en: 'Dawn', th: 'รุ่งเช้า', sky: ['#FFD9B8', '#FFF1DE'], sea: '#5FC9C0', sun: '#FFE6B0', fog: '#FCE9D8'},
      {en: 'Morning', th: 'สาย ๆ', sky: ['#9FDDF5', '#E6F8FF'], sea: '#33B7B0', sun: '#FFFFFF', fog: '#DDF3FA'},
      {en: 'Windy noon', th: 'เที่ยงลมแรง', sky: ['#86C8EC', '#D6EEF7'], sea: '#249E9F', sun: '#FFFDF2', fog: '#CFE6EE'},
      {en: 'Afternoon clouds', th: 'บ่ายเมฆครึ้ม', sky: ['#8FA7C4', '#C9D6E2'], sea: '#2B8790', sun: '#F2F0E8', fog: '#BFCBD6'},
      {en: 'Storm sunset', th: 'พายุยามเย็น', sky: ['#E9845A', '#FBC48A'], sea: '#2C6F86', sun: '#FFC27A', fog: '#E8A983'},
      {en: 'Storm night', th: 'คืนพายุ', sky: ['#2E3A66', '#5B6A99'], sea: '#1F4D6B', sun: '#B8C6FF', fog: '#3E4B78'}
    ],
    rules: ['colour', 'shape', 'trash'],
    values: {colour: ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'], shape: ['circle', 'square', 'triangle', 'star', 'heart'], trash: ['food', 'recycle', 'general', 'danger']},
    alike: {colour: [['red', 'pink'], ['blue', 'purple'], ['orange', 'yellow']], shape: [['circle', 'heart']]},   /* 🔦+ look-alike decoys */
    paint: ['pail', 'spade', 'ball', 'mouldsq', 'mouldtri'],   /* SortopusItems ids that take ANY colour as a trait param (one model → many items) */
    /* how each rule's targets are DRESSED here (Why: every target is a real thing in this world) */
    dress: {colour: 'jar', shape: 'drawer', trash: 'thaibin'},
    table: {en: 'Crate lid', th: 'ฝาลังไม้', wood: '#C99A62', dark: '#9C6F3F'},
    bell: false,
    /* fallback catalog = SortopusItems_sea ids + traits (si-1a); the page prefers SortopusItems.list('sea') */
    catalog: [
      {id: 'pail', en: 'Sand pail', th: 'ถังตักทราย', traits: {colour: 'red', kind: 'toy'}},
      {id: 'spade', en: 'Sand spade', th: 'พลั่วตักทราย', traits: {colour: 'yellow', kind: 'toy'}},
      {id: 'ball', en: 'Beach ball', th: 'ลูกบอลชายหาด', traits: {colour: 'blue', shape: 'circle', kind: 'toy'}},
      {id: 'starfish', en: 'Starfish', th: 'ปลาดาว', traits: {colour: 'orange', shape: 'star', kind: 'animal'}},
      {id: 'heartshell', en: 'Heart shell', th: 'เปลือกหอยหัวใจ', traits: {shape: 'heart', kind: 'shell'}},
      {id: 'swimring', en: 'Swim ring', th: 'ห่วงยาง', traits: {shape: 'circle', kind: 'toy'}},
      {id: 'peel', en: 'Banana peel', th: 'เปลือกกล้วย', traits: {colour: 'yellow', kind: 'trash', trash: 'food'}, fact: {en: 'Peels rot into soil food — the green bin.', th: 'เปลือกกล้วยย่อยเป็นปุ๋ยได้ — ถังสีเขียว'}},
      {id: 'bottle', en: 'Plastic bottle', th: 'ขวดพลาสติก', traits: {kind: 'trash', trash: 'recycle'}, fact: {en: 'A bottle can become a new bottle — or a T-shirt!', th: 'ขวดพลาสติกนำไปทำขวดใหม่ หรือเสื้อยืดได้!'}},
      {id: 'can', en: 'Drink can', th: 'กระป๋อง', traits: {colour: 'red', kind: 'trash', trash: 'recycle'}, fact: {en: 'Cans melt down into new cans again and again.', th: 'กระป๋องหลอมทำกระป๋องใหม่ได้ซ้ำ ๆ'}},
      {id: 'snackbag', en: 'Snack bag', th: 'ซองขนม', traits: {colour: 'orange', kind: 'trash', trash: 'general'}, fact: {en: 'Shiny snack bags can\'t be recycled — the blue bin.', th: 'ซองขนมมันวาวรีไซเคิลไม่ได้ — ถังสีน้ำเงิน'}},
      {id: 'battery', en: 'Battery', th: 'ถ่านไฟฉาย', traits: {colour: 'black', kind: 'trash', trash: 'danger'}, fact: {en: 'Batteries leak poison — the red bin, never the sea.', th: 'ถ่านมีสารพิษ — ถังสีแดง ห้ามทิ้งลงทะเล'}}
    ]
  };
  /* the next 5 stops (pitch §3) — shown on the 🧭 Journey map as closed doors with the friend waving; built in B2 · B3 */
  const soon = (k, n, icon, en, th, friend, fth) => ({k, n, icon, en, th, soon: true, friend: {en: friend, th: fth}});
  const W = {sea,
    laundry: soon('laundry', 2, '👕', 'Grandma\'s Laundry Day', 'วันซักผ้าของคุณยาย', 'Granny Mali + Moji the cat', 'คุณยายมะลิ กับแมวโมจิ'),
    market: soon('market', 3, '🛒', 'Talat Market Opening', 'ตลาดเปิดร้าน', 'Uncle Kaeng + Nok', 'ลุงแกง กับน้องนก'),
    toys: soon('toys', 4, '🧸', 'Toy Room Bedtime', 'ห้องของเล่นก่อนนอน', 'Bobo the teddy + Tik', 'หมีโบโบ้ กับติ๊ก'),
    home: soon('home', 5, '🏠', 'Moving Day', 'วันย้ายบ้าน', 'Biscuit the puppy', 'ลูกหมาบิสกิต'),
    space: soon('space', 6, '🚀', 'Space Cargo Dock', 'ท่าสินค้าอวกาศ', 'Zippo + Captain Dao', 'ซิปโป้ กับกัปตันดาว')};
  const order = ['sea', 'laundry', 'market', 'toys', 'home', 'space'];
  return Object.assign(W, {order, get: k => W[k] || sea, COLOURS, COL_NAME, SHAPE_NAME, BINS, SIGN});
})();
