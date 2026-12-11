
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
    trash: {icon: '♻️', en: 'Sort the TRASH', th: 'แยกขยะ', where: ['Thai bins', 'ถังขยะ 4 สี']},
    /* 👕 sort-b2 */
    wash: {icon: '🧺', en: 'Sort the WASH', th: 'แยกผ้าซัก', where: ['wash baskets', 'ตะกร้าผ้า']},
    kind: {icon: '🏷️', en: 'Sort by KIND', th: 'แยกตามชนิด', where: ['drawers · shelves', 'ลิ้นชัก · ชั้นวาง']},
    pair: {icon: '🧦', en: 'Find the PAIRS', th: 'จับคู่ถุงเท้า', where: ['washing line', 'ราวตากผ้า']},
    season: {icon: '🌦️', en: 'Sort by WEATHER', th: 'แยกตามอากาศ', where: ['Granny\'s door rack', 'ราวแขวนหน้าบ้านคุณยาย']},
    pattern: {icon: '🔁', en: 'Sort by PATTERN', th: 'แยกตามลาย', where: ['swatch baskets', 'ตะกร้าติดผ้าลาย']},
    /* 🛒 sort-b2 */
    daily: {icon: '🧴', en: 'Stock the DAILY aisle', th: 'จัดชั้นของใช้', where: ['daily products aisle', 'ชั้นของใช้ประจำวัน']},
    size: {icon: '📏', en: 'Line up SMALL → BIG', th: 'เรียงจากเล็กไปใหญ่', where: ['line-up steps', 'ขั้นเรียงของ']}
  };
  const KIND_NAME = {top: ['Tops', 'เสื้อ'], pants: ['Pants', 'กางเกงขายาว'], shorts: ['Shorts', 'กางเกงขาสั้น'], dress: ['Dresses', 'ชุดกระโปรง'], skirt: ['Skirts', 'กระโปรง'],
    fruit: ['Fruit', 'ผลไม้'], veg: ['Vegetables', 'ผัก'], drink: ['Drinks', 'เครื่องดื่ม'], snack: ['Snacks', 'ขนม'], kitchen: ['Kitchen', 'ของใช้ในครัว'], decor: ['Home decor', 'ของแต่งบ้าน'],
    care: ['Personal care', 'ของใช้ส่วนตัว'], clean: ['Cleaning', 'ของทำความสะอาด'], paper: ['Paper', 'กระดาษ'], baby: ['Baby', 'ของใช้เด็กอ่อน']};
  const WASH_NAME = {whites: ['Whites', 'ผ้าขาว'], darks: ['Darks', 'ผ้าสีเข้ม'], colours: ['Colours', 'ผ้าสี']};
  const PATTERN_NAME = {plain: ['Plain', 'สีพื้น'], stripes: ['Stripes', 'ลายทาง'], dots: ['Dots', 'ลายจุด']};
  const SEASON_NAME = {sun: ['Sunny day', 'วันแดดจ้า'], rain: ['Rainy day', 'วันฝนตก'], cold: ['Cold day', 'วันหนาว']};
  const SIZE_NAME = {s: ['Small', 'เล็ก'], m: ['Medium', 'กลาง'], l: ['Big', 'ใหญ่']};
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
    /* 🎨 the menu + cards + HUD skin (Aowu 11:23 "design each game menu and all cards and UI into its own story origin") — page CSS `body.so-w-sea` */
    ui: {start: ['Open the shop', 'เปิดร้าน'], size: ['📦', 'Crate size', 'ขนาดลัง'], fact: '🍾', table: '🪵'},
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
  /* 👕 stop 2 — Grandma's Laundry Day (pitch §3 row 2 + the world spine row: Granny's wooden house, hand-sewn baskets, old washboard ← 🌱 · clean clothes to the right drawer before the rain ← ❓) */
  const laundry = {
    k: 'laundry', n: 2, icon: '👕', en: 'Grandma\'s Laundry Day', th: 'วันซักผ้าของคุณยาย', friend: {k: 'mali', icon: '👵', en: 'Granny Mali + Moji the cat', th: 'คุณยายมะลิ กับแมวโมจิ', short: ['Granny Mali', 'คุณยายมะลิ']},
    story: {en: 'The washing line broke and the family\'s clothes fell in one big pile. Sort them before the rain comes!', th: 'ราวตากผ้าขาด เสื้อผ้าทั้งบ้านกองรวมกัน แยกให้เสร็จก่อนฝนตกนะ!'},
    origin: 'Granny\'s wooden house, hand-sewn baskets, old washboard', feel: 'cosy + busy',
    /* ⏳ sunny morning → rain coming (clouds roll in per level) */
    time: [
      {en: 'Sunny morning', th: 'เช้าแดดใส', sky: ['#9FDDF5', '#EAF8FF'], ground: '#9ED36A', sun: '#FFFFFF', fog: '#E4F5FB', cloud: 0},
      {en: 'Warm late morning', th: 'สายแดดอุ่น', sky: ['#8FD3F2', '#E0F4FB'], ground: '#97CE63', sun: '#FFF8E6', fog: '#DCF0F8', cloud: 0.15},
      {en: 'Breezy noon', th: 'เที่ยงลมพัด', sky: ['#A6CDE6', '#DCEAF2'], ground: '#8DC45E', sun: '#FFFCEF', fog: '#D6E6EF', cloud: 0.35},
      {en: 'Clouds coming', th: 'เมฆเริ่มมา', sky: ['#9AAABB', '#CCD5DD'], ground: '#80B457', sun: '#F0F0EA', fog: '#C5CFD8', cloud: 0.6},
      {en: 'Rain coming', th: 'ฝนใกล้ตก', sky: ['#7D8A9C', '#AEB8C4'], ground: '#719F4E', sun: '#DADDE2', fog: '#A9B3BF', cloud: 0.8},
      {en: 'First drops', th: 'ฝนเม็ดแรก', sky: ['#5E6A7E', '#8E99A8'], ground: '#64904A', sun: '#C2C8D2', fog: '#8E99A8', cloud: 1}
    ],
    rules: ['wash', 'kind', 'pair', 'pattern', 'season'],
    values: {colour: ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'white', 'black', 'brown'], wash: ['whites', 'colours', 'darks'], kind: ['top', 'coat', 'pants', 'shorts', 'dress', 'skirt'], pattern: ['plain', 'stripes', 'dots'], season: ['sun', 'rain', 'cold']},
    alike: {kind: [['pants', 'shorts'], ['dress', 'skirt'], ['top', 'coat']]},
    trait: {}, drop: {wash: 'bin', kind: 'bin', pair: 'peg', pattern: 'bin', season: 'bin'},
    only: {wash: ['top', 'coat', 'pants', 'shorts', 'dress', 'skirt', 'towel', 'scarf']},   /* the wash baskets take clothes + towels (no shoes, hats or umbrellas) */
    paint: ['tee', 'shirt', 'hoodie', 'jacket', 'raincoat', 'shorts', 'dress', 'skirt', 'sock', 'polo', 'tank', 'sweater', 'puffer', 'trousers', 'sundress', 'tutu', 'mitten', 'sneaker', 'rainboot', 'beanie', 'cap', 'scarf', 'towel'],
    patterned: ['tee', 'dress', 'sock', 'tank', 'sundress', 'scarf'],
    pairColours: ['red', 'yellow', 'green', 'blue', 'purple', 'pink', 'white'],
    dress: {wash: 'basket', kind: 'drawer', pair: 'peg', pattern: 'pattern', season: 'rack'},   /* 🌦️ sort-b2c: Granny's 3-hook door rack (☀️ 🌧️ ❄️) */
    table: {en: 'Ironing board', th: 'โต๊ะรีดผ้า', wood: '#EAF2FA', dark: '#8A98A8', cloth: true},
    ui: {start: ['Help Granny', 'ช่วยคุณยาย'], size: ['🧺', 'Laundry pile', 'กองผ้า'], fact: '🧶', table: '👔',
      sizes: {std: ['🧺', 'Today\'s basket', 'ตะกร้าวันนี้'], s: ['🧺'], m: ['🧺'], l: ['🧺'], xl: ['🏠', 'Whole family wash', 'ผ้าทั้งบ้าน']}},   /* 🎨 Granny's house: gingham cloth · stitched linen · pegged cloth tags */
    names: {wash: WASH_NAME, kind: KIND_NAME, pattern: PATTERN_NAME, season: SEASON_NAME},
    souvenir: {icon: '🧶', en: 'Moji\'s yarn ball', th: 'ไหมพรมของโมจิ'},
    thanks: ['Granny Mali says thank you! 👵', 'คุณยายมะลิขอบใจนะ! 👵'], done: ['The laundry is done!', 'ซักผ้าเสร็จแล้ว!'],
    catalog: [
      {id: 'tee', en: 'T-shirt', th: 'เสื้อยืด', traits: {colour: 'red', kind: 'top'}},
      {id: 'shorts', en: 'Shorts', th: 'กางเกงขาสั้น', traits: {colour: 'green', kind: 'shorts'}},
      {id: 'jeans', en: 'Jeans', th: 'กางเกงยีนส์', traits: {colour: 'blue', kind: 'pants', wash: 'darks'}},
      {id: 'dress', en: 'Dress', th: 'ชุดกระโปรง', traits: {colour: 'pink', kind: 'dress'}},
      {id: 'sock', en: 'Sock', th: 'ถุงเท้า', traits: {colour: 'blue', kind: 'sock', pair: 'sock', side: 'L', pattern: 'stripes'}},
      {id: 'raincoat', en: 'Raincoat', th: 'เสื้อกันฝน', traits: {colour: 'yellow', kind: 'coat', season: 'rain'}}
    ]
  };
  /* 🛒 stop 3 — Talat Market Opening (pitch §3 row 3 + 🧴 daily products aisle v3.1: Uncle Kaeng's family shop, 3 generations, hand-painted shelf signs ← 🌱 · customers must find things fast ← ❓) */
  const market = {
    k: 'market', n: 3, icon: '🛒', en: 'Talat Market Opening', th: 'ตลาดเปิดร้าน', friend: {k: 'kaeng', icon: '👨‍🍳', en: 'Uncle Kaeng + Nok', th: 'ลุงแกง กับน้องนก', short: ['Uncle Kaeng', 'ลุงแกง']},
    story: {en: 'The delivery truck tipped everything into the aisle — and the market opens in one hour!', th: 'รถส่งของคว่ำ ของกระจายเต็มทางเดิน ตลาดจะเปิดในอีกชั่วโมงเดียว!'},
    origin: 'Uncle Kaeng\'s family shop, 3 generations, hand-painted shelf signs', feel: 'bright + lively',
    /* ⏳ early morning → doors open (the shutters rise per level ← 📅) */
    time: [
      {en: 'Before sunrise', th: 'ก่อนรุ่งสาง', sky: ['#F7C9A8', '#FFE9D6'], ground: '#F3D9B8', sun: '#FFE2C2', fog: '#FBE3CF', shutter: 0},
      {en: 'Sunrise', th: 'พระอาทิตย์ขึ้น', sky: ['#FFD9A0', '#FFF2DC'], ground: '#F5DDBC', sun: '#FFF0D2', fog: '#FDEBD4', shutter: 0.2},
      {en: 'Trucks arrive', th: 'รถส่งของมาถึง', sky: ['#FFE6B8', '#FFF6E6'], ground: '#F6E0C2', sun: '#FFF8EA', fog: '#FFF0DC', shutter: 0.4},
      {en: 'First customers', th: 'ลูกค้าคนแรก', sky: ['#BFE4F7', '#EEF8FD'], ground: '#F6E2C6', sun: '#FFFFFF', fog: '#E8F4FA', shutter: 0.6},
      {en: 'Doors open', th: 'เปิดประตู', sky: ['#A8DCF5', '#E8F7FF'], ground: '#F5E1C4', sun: '#FFFFFF', fog: '#E2F3FB', shutter: 0.8},
      {en: 'Rush hour', th: 'ชั่วโมงเร่งด่วน', sky: ['#9AD4F2', '#DDF2FC'], ground: '#F3DEC0', sun: '#FFFFFF', fog: '#D8EEF9', shutter: 1}
    ],
    rules: ['kind', 'daily', 'size'],
    values: {colour: ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'], kind: ['fruit', 'veg', 'drink', 'snack', 'kitchen', 'decor'], daily: ['care', 'clean', 'paper', 'baby']},
    alike: {kind: [['fruit', 'veg']], daily: [['care', 'clean']]},
    trait: {daily: 'kind'}, drop: {kind: 'shelf', daily: 'shelf', size: 'lineup'},
    paint: ['mug', 'pot', 'plate', 'bowl', 'spoon', 'vase', 'candle', 'frame', 'plant', 'lollipop'], sizable: ['pot', 'bowl'], patterned: [],
    dress: {kind: 'shelf', daily: 'shelf', size: 'lineup'},
    table: {en: 'Shop counter', th: 'เคาน์เตอร์ร้าน', wood: '#D9A066', dark: '#A8703E'},
    ui: {start: ['Open the market', 'เปิดตลาด'], size: ['🚚', 'Delivery size', 'ขนาดรถส่งของ'], fact: '🏷️', table: '🧾',
      sizes: {std: ['🛒', 'Today\'s order', 'ออร์เดอร์วันนี้'], s: ['🚚'], m: ['🚚'], l: ['🚚'], xl: ['🚛', 'Big truck', 'รถบรรทุกใหญ่']}},   /* 🎨 Uncle Kaeng's shop: striped awning · hand-painted signs · price tags */
    names: {kind: KIND_NAME, daily: KIND_NAME, size: SIZE_NAME},
    souvenir: {icon: '🪧', en: 'Nok\'s painted sign', th: 'ป้ายที่น้องนกวาด'},
    thanks: ['Uncle Kaeng says thank you! 🛒', 'ลุงแกงขอบใจนะ! 🛒'], done: ['The market is open!', 'ตลาดเปิดแล้ว!'],
    catalog: [
      {id: 'mango', en: 'Mango', th: 'มะม่วง', traits: {kind: 'fruit'}},
      {id: 'carrot', en: 'Carrot', th: 'แครอท', traits: {kind: 'veg'}},
      {id: 'milk', en: 'Milk', th: 'นมกล่อง', traits: {colour: 'blue', kind: 'drink', empty: 'recycle'}},
      {id: 'mug', en: 'Mug', th: 'แก้วมัค', traits: {colour: 'red', kind: 'kitchen'}},
      {id: 'pot', en: 'Pot', th: 'หม้อ', traits: {colour: 'blue', kind: 'kitchen', size: 'm'}},
      {id: 'bowl', en: 'Bowl', th: 'ชาม', traits: {colour: 'green', kind: 'kitchen', size: 'm'}},
      {id: 'toothbrush', en: 'Toothbrush', th: 'แปรงสีฟัน', traits: {colour: 'green', kind: 'care', room: 'bathroom', empty: 'general'}},
      {id: 'paste', en: 'Toothpaste', th: 'ยาสีฟัน', traits: {colour: 'red', kind: 'care', room: 'bathroom', empty: 'general'}},
      {id: 'shampooful', en: 'Shampoo', th: 'แชมพู', traits: {colour: 'purple', kind: 'care', room: 'bathroom', empty: 'recycle'}},
      {id: 'toiletroll', en: 'Toilet roll', th: 'กระดาษชำระ', traits: {colour: 'white', kind: 'paper', room: 'bathroom', empty: 'recycle'}},
      {id: 'dishsoap', en: 'Dish soap', th: 'น้ำยาล้างจาน', traits: {colour: 'green', kind: 'clean', room: 'kitchen', empty: 'recycle'}}
    ]
  };
  /* the next 5 stops (pitch §3) — shown on the 🧭 Journey map as closed doors with the friend waving; built in B2 · B3 */
  const soon = (k, n, icon, en, th, friend, fth) => ({k, n, icon, en, th, soon: true, friend: {en: friend, th: fth}});
  const W = {sea, laundry, market,
    toys: soon('toys', 4, '🧸', 'Toy Room Bedtime', 'ห้องของเล่นก่อนนอน', 'Bobo the teddy + Tik', 'หมีโบโบ้ กับติ๊ก'),
    home: soon('home', 5, '🏠', 'Moving Day', 'วันย้ายบ้าน', 'Biscuit the puppy', 'ลูกหมาบิสกิต'),
    space: soon('space', 6, '🚀', 'Space Cargo Dock', 'ท่าสินค้าอวกาศ', 'Zippo + Captain Dao', 'ซิปโป้ กับกัปตันดาว')};
  const order = ['sea', 'laundry', 'market', 'toys', 'home', 'space'];
  return Object.assign(W, {order, get: k => W[k] || sea, COLOURS, COL_NAME, SHAPE_NAME, BINS, SIGN, KIND_NAME, WASH_NAME, PATTERN_NAME, SIZE_NAME, SEASON_NAME});
})();
