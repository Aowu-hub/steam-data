
/* 🎨 GAME_ART (each game's c1 / c2 colours + deco + tag) + 💡 NAME_STORY (name stories, **bold** = the word parts) — moved from Gameroom.html
   (🧱 b1b). Gameroom, the 🎬 covers (GameFrame) and the cover art (GameCovers) all read them here: CardArt.ART[id] · CardArt.STORY[id]. */
(function(){
const GAME_ART = {
  'maze':          {c1:'#4FD1A5', c2:'#3D7DD8', deco:['🌿','🔑','⭐','🧱'], tag:'Find the way out'},
  'stacking-sim':  {c1:'#FFB45E', c2:'#EF5F67', deco:['🧱','☁️','🔺','🏁'], name:'Stack It!', tag:'Stack shapes up high'},
  'robot-adventure': {c1:'#4361EE', c2:'#7B5CFA', deco:['🔋','⚡','🚗','🌀'], tag:'Program a robot'},
  'checkers':      {c1:'#E2554F', c2:'#3A2E5C', deco:['🔴','⚫','👑','♟️'], tag:'Jump and crown'},
  'chess':         {c1:'#2B2D42', c2:'#8D6BE8', deco:['♞','♛','👑','♟️'], tag:'Checkmate the king'},
  'pinball':       {c1:'#FF4D8D', c2:'#4B2BBF', deco:['🎯','⭐','🎰','🚀'], tag:'Flip, bounce, score!'},
  'hopper':        {c1:'#5CC45A', c2:'#2B8A8A', deco:['🐸','🚗','🪵','🪙'], name:'Dodgy Hopper', tag:'Hop across roads'},
  'turbo':         {c1:'#FF7A1A', c2:'#C2185B', deco:['🏎️','🏁','⚡','🦘'], name:'Turbo Trail', tag:'Race the clock'},
  'memory':        {c1:'#9B5DE5', c2:'#F15BB5', deco:['🃏','❓','⭐','🎴'], name:'Memories Match', tag:'Flip and find pairs'},
  'number-grid': {c1:'#7C6CF2', c2:'#FF4D8D', deco:['🔢','✏️','⭐','🧩'], name:'Digitinct', tag:'Logic picture grid'},
  'pop-blocks': {c1:'#FF4D8D', c2:'#FF9F1C', deco:['🫧','💣','🌈','🚀'], name:'Pop Blocks', tag:'Pop matching groups'},
  'block-drop': {c1:'#3D8BFD', c2:'#5B4BE0', deco:['🧱','🟦','🟨','🟪'], name:'Block Drop', tag:'Fill whole rows'},
  'double-up': {c1:'#F28C28', c2:'#FF6B8B', deco:['🔀','🥚','🐣','🐔'], name:'Double Up', tag:'Join tiles to double'},
  'sweet-swap': {c1:'#FF4D8D', c2:'#FF9F1C', deco:['🍬','🍓','🧁','🍭'], name:'Sweet Swap', tag:'Swap to match 3'},
  'beat-corner': {c1:'#7A5CFA', c2:'#FF4D8D', deco:['🎵','🥁','🎧','⭐'], name:'BeatCorner', tag:'Beats, piano, drums!'},
  'sla-brall': {c1:'#FF7A1A', c2:'#18B8A6', deco:['🏓','🎾','🏒','🥒'], name:'SlaBrall', tag:'6 racket sports'},
  'blasoff': {c1:'#2DBE6C', c2:'#FF5A1F', deco:['⚽','🥅','🚀','🧤'], name:'BlasOff', tag:'Soccer, blast it in!'},   // ⚽ bo-1
  'wisdeck': {c1:'#3D6BFF', c2:'#13203F', deco:['🃏','🦉','🌍','🦖'], name:'WisDeck', tag:'Learn, quiz, collect!'},
  'artifactory': {c1:'#7C3AED', c2:'#F59E0B', deco:['🏭','🌀','💎','🎨'], name:'Artifactory', tag:'Make it yourself!'},
  'geoscout': {c1:'#14B8A6', c2:'#FF8A3D', deco:['🔢','⚖️','🧱','🔷'], name:'GeoScout', tag:'Numbers you can touch!'},
  'tdstories': {c1:'#FF5C9A', c2:'#7B4FE0', deco:['🏰','🐉','👑','💐'], name:'TD-Stories', tag:'Defend the tower story!'},
  'georead': {c1:'#2F6BEA', c2:'#E8394D', deco:['🔤','📦','🔊','📖'], name:'GeoRead', tag:'Hear, bump, read!'},
  'eyes-brain': {c1:'#FF4F9A', c2:'#7B4DFF', deco:['👀','🧠','🔢','🔥'], name:'Eyes Brain Riot', tag:'Remember the number!'},
  'polyplot': {c1:'#2F8CFF', c2:'#FF4F8B', deco:['⬛','🔺','⬡','✏️'], name:'Polyplot', tag:'Close the shapes!'},
  'soul-bopper': {c1:'#7C4DFF', c2:'#FF7A1A', deco:['👻','💣','💥','🧱'], name:'Soul Bopper', tag:'Bomber maze + ghosts'},
  'sciencetory': {c1:'#2F6FDB', c2:'#22C3A1', deco:['🔬','⚙️','🧪','💥'], name:'Sciencetory', tag:'Test what you made!'},
  'pokadif': {c1:'#4B3FD1', c2:'#FFB020', deco:['🔍','🕵️','🖼️','👆'], name:'Pokadif', tag:'Poke the difference'},   // 🔍 pk-1
  'pyraspike': {c1:'#FF6B1A', c2:'#2F7BEA', deco:['🔥','🏐','💥','🪶'], name:'PyraDive', tag:'Drive · Dink · Dunk'},
  'brawl-buddies': {c1:'#FF4D6D', c2:'#7A5CFA', deco:['🥊','💥','⭐','🌀'], name:'Brawl Buddies', tag:'Cartoon bonk battle'},
  'snakeast': {c1:'#2FB862', c2:'#FFC845', deco:['🐍','🍎','🧭','🏰'], name:'Snakize', tag:'Ride your snake!'},
  'alignext': {c1:'#E63946', c2:'#FFC21A', deco:['🔴','🟡','❌','⭕'], name:'Alignext', tag:'Line them up!'},
  'pose-party': {c1:'#FF4FA3', c2:'#5B3BD6', deco:['📷','🕺','⭐','🪩'], name:'Pose Party', tag:'Strike a pose!'},
  'word-board': {c1:'#3D7DD8', c2:'#2EC4B6', deco:['🔤','📚','✏️','🅰️'], name:'Lettercraft', tag:'Crossword words'},
  'number-board': {c1:'#E07A3F', c2:'#7A5CFA', deco:['➕','🟰','✖️','7️⃣'], name:'Algebros', tag:'Crossword math'},
  'math-quest':    {c1:'#3D7DD8', c2:'#2EC4B6', deco:['🧮','➕','✖️','⭐'], name:'Math Quest', tag:'Math in 5 worlds'},
  'workshop':      {c1:'#F28C28', c2:'#8A5A33', deco:['🪚','🛋️','🎨','🏆'], name:'Furniture Workshop', tag:'Make your furniture'},
  'code-robot':    {c1:'#8C7CF0', c2:'#5B4BC4', deco:['➡️','⭐','🔋','⬆️'], tag:'Arrows to the star'},
  'color-match':   {c1:'#FF8FB1', c2:'#E2557F', deco:['🔴','🟡','🔵','🟢'], tag:'Match the colours'},
  'count-match':   {c1:'#5BC0F8', c2:'#2D7FD3', deco:['1️⃣','2️⃣','3️⃣','🍎'], tag:'Count and match'},
  'trash-pointer': {c1:'#7ED957', c2:'#2FA36B', deco:['♻️','🍃','🥤','🌳'], tag:'Sort the rubbish'},
  'avatarealm': {c1:'#3DBE6A', c2:'#2A6BFF', deco:['🏰','⚔️','🦖','🤖'], name:'AvataRealm', tag:'Build · train · win'},   // 🏰⚔️ ar-r1c-b
  'avateer': {c1:'#FFB21A', c2:'#2E9E6A', deco:['🧳','🐘','🦘','🥭'], name:'Avateer', tag:'Travel with Pudding'},   // 🧳 av-s1c
  'gopalm': {c1:'#2A2233', c2:'#C98A4B', deco:['⚫⚪', '⭐', '✨', '🏆'], name:'GOpalm', tag:'Surround to win'},   // gp-r0
  'closecret': {c1:'#3a8fd9', c2:'#e8452c', deco:['🌡️', '⭐', '✨', '🏆'], name:'Closecret', tag:'Get warmer, find it'},   // cc-r0
  'spellspin': {c1:'#8A4FFF', c2:'#22D3C5', deco:['🌀', '⭐', '✨', '🏆'], name:'SpellSpin', tag:'Swipe letters, fill words'},   // ss-r0
  'imaword': {c1:'#FFB020', c2:'#FF7A59', deco:['🖼️', '⭐', '✨', '🏆'], name:'ImaWord', tag:'Pictures make words'},   // iw-r1
  'crackaword': {c1:'#2F3A5C', c2:'#FFC84A', deco:['🔐', '⭐', '✨', '🏆'], name:'Crackaword', tag:'Crack the word safe'},   // cw-r0
  'paintpult': {c1:'#2B8FD6', c2:'#F5B731', deco:['🏝️', '🎨', '💦', '🏆'], name:'Paintpult', tag:'Splat the hidden fort'},   // paintpult-r0
  'boxstery': {c1:'#7A4A2A', c2:'#E3B54A', deco:['🗝️', '⭐', '✨', '🏆'], name:'Boxstery', tag:'Open the puzzle box'},   // pb-r0
  'dashboree': {c1:'#FF5DA2', c2:'#39C6E8', deco:['🎉', '⭐', '✨', '🏆'], name:'Dashboree', tag:'Run every station'},   // db-r0a
  'flingdom': {c1:'#3FA34D', c2:'#F2B84B', deco:['🎯', '⭐', '✨', '🏆'], name:'Flingdom', tag:'Fling it far!'},   // fl-c2
  'nogshot': {c1:'#3F9B4F', c2:'#FFD23F', deco:['⛳', '⭐', '✨', '🏆'], name:'Nogshot', tag:'Golf for kids'},   // nog-r1
  'taglight': {c1:'#2EC4FF', c2:'#FF4FA3', deco:['💡', '⭐', '✨', '🏆'], name:'Taglight', tag:'Tag with light!'},   // tg-r0
  'sortopus': {c1:'#1fb5a8', c2:'#ff7a59', deco:['🐙', '⭐', '✨', '🏆'], name:'Sortopus', tag:'Put everything home'},   // sort-b1
  'typonster': {c1:'#2f6fb5', c2:'#f2b134', deco:['👾', '⭐', '✨', '🏆'], name:'Typonster', tag:'Feed Qwerty letters'},   // ty-r0
  'gridrone': {c1:'#1f7a8c', c2:'#e8b04b', deco:['🛸', '⭐', '✨', '🏆'], name:'Gridrone', tag:'Spot it, radio its spot'},   // gd-r0
  'creatursue': {c1:'#2e9e5b', c2:'#f2b84b', deco:['🐘', '🦎', '📷', '🌿'], name:'Creatursue', tag:'Snap them, learn them'},   // cs-r0
  'glowkeep': {c1:'#f0a23a', c2:'#2b4a7a', deco:['🏮', '⭐', '✨', '🏆'], name:'Glowkeep TD', tag:'Build the road, keep the glow'},   // gk-r0
  'globearth': {c1:'#c8642d', c2:'#2f7fb8', deco:['🌋', '⭐', '✨', '🏆'], name:'Globearth', tag:'Wake up the clay Earth'},   // ge-r0
  'nurterrace': {c1:'#C4683C', c2:'#4E9A4A', deco:['🪴', '🌸', '🐾', '💗'], name:'Nurterrace', tag:'A little friend in your garden'},   // nur-r1
  'numbrew': {c1:'#C9702C', c2:'#1F6E6A', deco:['🧪', '⭐', '✨', '🏆'], name:'Numbrew 24', tag:'Four brews make 24'},   // nb-r1
  'pultrick': {c1:'#E8A23A', c2:'#2F5D7C', deco:['🪝', '⭐', '✨', '🏆'], name:'Pultrick', tag:'Few wheels, light pull'},   // pul-r0
  'gearide': {c1:'#C2382B', c2:'#D9A441', deco:['⚙️', '🐉', '⚗️', '🏆'], name:'Gearide', tag:'Mix it, fling it, ride on'},   // ff-d9
  'stellore': {c1:'#3A2D8C', c2:'#FFD23E', deco:['☄️', '⭐', '✨', '🏆'], name:'Stellore', tag:'Fuse rocks, build worlds'},   // st-r0
};const NAME_STORY = {
  'gearide': '**Gear** (a wheel with teeth) + **ride**: a ride that runs on gears.',   // ff-d9
  'stellore': '**Stell**ar + **Ore** — ore that came from the stars (stellar = of the stars, ore = rock dug for useful stuff)',   // st-r0
  'pultrick': '**Pultrick** = Pull + Trick: the clever trick of a pulley, pull a little and lift a lot.',   // pul-r0
  'nurterrace': '**Nurterrace** = **nurture** (to care for something while it grows) + **terrace** (a garden on a wide step): the garden where you care for a little friend.',   // nur-r1
  'numbrew': '**Numbrew** = **number** + **brew** (to mix a drink): four numbers mixed into one drink. **24** = 24 karat, pure gold.',   // nb-r1
  'globearth': '**Globearth** = **globe** (a ball-shaped model of our planet) + **earth** (the ground, the land — and our planet\'s name): a globe made of real land, rock and water, not country colours.',   // ge-r0
  'glowkeep': '**Glowkeep** = glow + keep (the strong tower of a castle) — the keep whose lantern glows all winter; **TD** = tower defense: you keep it glowing.',   // gk-r0
  'creatursue': '**Creatursue** = Creature + pursue (to follow something to find it) — you follow every creature\'s trail until it is in your book.',   // cs-r0
  'gridrone': '**Gridrone** = grid + drone: Pip the drone flies the map grid',   // gd-r0
  'typonster': '**Typonster** = **Type** + **Monster**: a friendly typewriter monster who eats every letter you type.',   // ty-r0
  'sortopus': '**Sortopus** = **Sort** + **Octopus** — eight arms, eight bins, one very tidy friend',   // sort-b1
  'taglight': '**Taglight** = tag + light: one tag lights your rival up in your crew colour',   // tg-r0
  'nogshot': '**Nogshot** = Noggy the caddie + a golf shot',   // nog-r1
  'flingdom': '**Flingdom** = Fling + King**dom** — a kingdom where everything is thrown: balls, discs, javelins and arrows.',   // fl-c2
  'dashboree': '**Dash** + jam**boree** — a big happy party where you dash from station to station.',   // db-r0a
  'boxstery': '**Box** + my**stery** — a box full of secrets, one lock at a time.',   // pb-r0
  'paintpult': '**Paint** + cata**pult** — your catapult throws paintballs at the fog to splat the hidden fort.',   // paintpult-r0
  'crackaword': 'Crack + a + word — every guess turns the vault dial',   // cw-r0
  'imaword': '**Ima**ge + **Word** — two pictures clap into one word (and "I\'m a word!")',   // iw-r1
  'spellspin': '**Spell** + **Spin** = spin the magic letter wheel and spell words to make the land bloom',   // ss-r0
  'closecret': '**Close** + **Secret** — get close to the secret word',   // cc-r0
  'gopalm': '**GO** + **palm** — a magician palms the stones: they vanish from the board and reappear in his glove.',   // gp-r0
  'avatarealm': '**Avata**r + **Realm** — a kingdom built by your avatar and its little Minivatars',   // ar-r1c-b
  'avateer': '**Avat**ar + voyag**eer** — your avatar travels the floating islands',   // 🧳 av-s1c
  'number-board': '**Alge**bra + **bros** — crossword maths you play with your buddies',
  'word-board': '**Letter** + **craft** — build words like a builder builds a house',
  'number-grid': '**Digit** + dist**inct** — every number appears only once in its row',
  'polyplot': '**Poly** (many) + **plot** (a piece of land) — claim the most boxes',
  'alignext': '**Align** + **next** — line them up before the next player does',
  'snakeast': '**Snake** + **seize** + **size** — grab the land and grow the biggest',
  'sla-brall': '**Sla**m + **B**all + **rall**y — slam the ball and win the rally',
  'blasoff': '**Blas**t + kick-**off** — kick off and blast the ball into the goal',
  'beat-corner': '**Beats** fly into the four **corners**',
  'soul-bopper': '**Bop** with bombs; get caught and play on as a ghost **soul**',
  'sciencetory': '**Science** + fac**tory** — a lab where your own things get tested',
  'pokadif': '**Pok**e **a** **dif**ference — the detective pokes what changed',
  'pyraspike': '**Pyra** (fire) + **dive** — the flame power dives into you',
  'geoscout': '**Geo** (shapes / land) + **scout** — explore numbers you can touch',
  'tdstories': '**TD** = tower defence + **Stories** — every book is a new way to defend',
  'georead': '**Geo** + **read** — a journey through letters and sounds',
  'wisdeck': '**Wis**dom + **deck** — a deck of cards full of facts',
  'artifactory': '**Artifact** + **factory** — a factory where you make your own things',
  'eyes-brain': 'Your **eyes** see it, your **brain** keeps it — then a **riot** of numbers',
  'brawl-buddies': 'A **brawl** is a silly scuffle; **buddies** bonk just for fun',
  'pose-party': 'Strike a **pose**, copy the shape — a **party** for your whole body',
  'sweet-swap': '**Swap** sweets to match three',
  'double-up': 'Join two tiles and they **double up**',
  'pop-blocks': '**Pop** groups of same-colour **blocks** like bubbles',
  'block-drop': '**Blocks drop** from the sky — fill whole rows',
  'turbo': '**Turbo** speed down a never-ending **trail**',
  'hopper': '**Hop** across and **dodge** everything',
  'pinball': 'The first tables had **pins**, not flippers — the **ball** bounced off them',
  'memory': 'Use your **memory** to **match** the pairs',
  'math-quest': 'A **quest** is a big adventure — solve **maths** to cross 5 worlds',
  'maze': 'A **maze** is a puzzle of paths — find the one way out',
  'stacking-sim': '**Stack** it up high — and don\'t let it topple!',
  'robot-adventure': '**Code** = the steps you give a computer; your robot follows them',
  'checkers': 'Pieces sit on a **checked** (squared) board — jump to win',
  'chess': 'From the Persian word **shah** = king — trap the king!',
  'workshop': 'A **workshop** is where makers build — design your own **furniture**',
  'code-robot': 'Arrows are **code** — tell the robot each step to the star',
  'color-match': '**Match** each **colour** to its twin',
  'count-match': '**Count** the things, then **match** the number',
  'trash-pointer': '**Point** each piece of **trash** to the right bin'
};
if(window.CardArt){ CardArt.ART = GAME_ART; CardArt.STORY = NAME_STORY; }
})();
