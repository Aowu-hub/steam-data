
(function(root){
  const HC = ['💀', 'Hardcore', 'points ×3'], TILL = 'Hardcore still locked? Play your highest level.';
  const F = (x, y) => '<g transform="translate(' + x + ' ' + y + ')"><path d="M23 31h.1M37 31h.1" stroke-width="5"/><path d="M25 37q5 5 10 0" fill="none"/></g>';   // the little face (eyes + smile) on a drawn thing
  const GUIDES = {
    'pop-blocks': {   /* src: PopBlocks doMove (n × n × 5 · power 5 / 7 / 10 · blast 15) · settle (chick 100) · applyEvent (combo 2.5 s, up to ×2.5) · finishGame (clear 1000 × level, Hardcore ×3) · FamFaces.MULT */
      by: 'Duck\'s bubble secret', mat: 'foam', raw: 1, show: 'bubbles', hook: 'Save up! 10 toys in one pop = 500',
      art: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 34c5 3 9 2 13-1 2-2 3-4 2-7a13 13 0 1 1 24-6c0 5-2 7-1 10 5 3 8 7 8 12 0 8-9 13-22 13C18 55 8 48 8 34z" fill="#FFD43B" stroke="#7A5200" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 17c5-1 9 0 11 2-1 4-6 6-11 4z" fill="#FF8A1F" stroke="#7A5200" stroke-width="2.2" stroke-linejoin="round"/><circle cx="38" cy="16" r="2.6" fill="#2A1E3A"/><path d="M23 39c5 6 13 6 18 1" fill="none" stroke="#7A5200" stroke-width="2.5" stroke-linecap="round"/></svg>',
      play: [['💀', 'Hardcore', 'points ×3'], ['🙂', 'Faces only', 'points ×1.5']], till: 'Hardcore still locked? Play the deepest water you have open.',
      ptsT: 'One pop is worth', pts: [['', '3 toys', '45', 0], ['', '5 toys', '125', 0.4], ['', '10 toys', '500', 1]],
      tips: [['🧼', 'Pop the small groups in between first. Then the big ones slide together.'], ['🔥', 'Pop again within 2 seconds. A quick chain grows to ×2.5!'], ['🛁', 'Empty the whole tub for a giant bonus: 1,000 or more.']]},
    'turbo': {   /* src: Turbo step (drift 60 a second over 16 m/s · 1 a metre · coin 25 · ramp 75 · close pass 20 + 30 · checkpoint 200) · finish (20 a second left + 500 / 250 / 100) · rival 100 · busySecret 300 · Hardcore mult 3 */
      by: 'Co-driver\'s pace notes', mat: 'pace', raw: 1, show: 'rows', hook: 'Drift the bends: +60 every second',
      art: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 38C7 20 17 9 31 9s23 10 22 27l-1 6H30l-4 8H15c-5-2-7-6-7-12z" fill="#FFFDF5" stroke="#24201C" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 10c-5 6-7 14-7 22M34 9c-5 6-7 15-7 23" fill="none" stroke="#2F6FD0" stroke-width="4"/><path d="M36 20l21-4c2 4 0 6-3 7l-16 3z" fill="#2F6FD0" stroke="#24201C" stroke-width="2.4" stroke-linejoin="round"/><path d="M33 28h20v8c-4 3-8 2-10 0-3 3-8 2-10-1z" fill="#FFB52E" stroke="#24201C" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 34h23" stroke="#24201C" stroke-width="4"/></svg>',
      play: [['💀', 'Hardcore race', 'points ×3, but one crash ends it']], till: 'Hardcore still locked? Drive the longest stage you have open.',
      ptsT: 'What to hunt for', pts: [['🥇', 'Cross the line first', '+500'], ['🗺️', 'Find a secret way', '+300'], ['🏎️', 'Pass a rival racer', '+100'], ['💨', 'Drift, each second', '+60'], ['😱', 'Squeeze past a car', '+50'], ['⏱️', 'Each second left at the end', '+20']],
      tips: [['💨', 'Hold drift and steer in every bend. Go faster than 58 km/h or it won\'t count.'], ['🗺️', 'Look for the openings beside the road. Drive in!']]},
    /* ---------- bs-1 roll-out (Aowu 2026-12-23 "Go, all games") ---------- */
    'sweet-swap': {   /* src: SweetSwap popMatches (60 / 80 / 120 / 150 / 200 / 250) · addScore (chain +50 % a step · Hardcore 3 · SHAPE_MULT · THEME_MULT) · winGame (100 × level a move left) */
      by: 'Secrets from the sweet jar', mat: 'candy', show: 'rows', hook: 'Line up 5 sweets: 200, not 60',
      art: '<path d="M14 18h32l4 8v24q0 5-5 5H15q-5 0-5-5V26z" fill="#E6F7FF"/><rect x="12" y="8" width="36" height="10" rx="3" fill="#F0508A"/><circle cx="19" cy="48" r="5" fill="#FFD23F"/><circle cx="31" cy="49" r="5" fill="#7AD67A"/><circle cx="43" cy="48" r="4.5" fill="#FF8FB8"/>' + F(0, -1),
      play: [HC, ['✖️', 'X or Arrow board', 'points ×2']],
      ptsT: 'One match is worth', pts: [['🍬', '3 in a line', '60'], ['✚', '4 in a line', '120'], ['💥', 'An L or a T', '150'], ['🌈', '5 in a line', '200'], ['✨', '6 or more together', '250']],
      tips: [['⛓️', 'Match low on the board. Sweets that fall and match again pay +50% more each time.'], ['👣', 'Win with moves left. Each one pays 100 × the level.']]},
    'double-up': {   /* src: DoubleUp merge (score += the new tile × family theme) · FamFaces.MULT faces 1.5 · finishGame (Hardcore × 3) */
      by: 'The baker\'s recipe', mat: 'dough', show: 'bubbles', hook: 'Keep your biggest dough in one corner',
      art: '<path d="M8 42q0-15 22-15t22 15-22 14S8 53 8 42z" fill="#FFE2B0"/><path d="M19 28l-1-9q-7-2-4-8 4-5 9-2 7-7 14 0 6-3 9 2 3 6-4 8l-1 9z" fill="#fff"/>' + F(0, 10),
      play: [HC, ['🙂', 'Faces only', 'points ×1.5']],
      ptsT: 'Bake two into one and get', pts: [['', 'a 64', '64', 0], ['', 'a 512', '512', 0.45], ['', 'a 2048', '2,048', 1]],
      tips: [['📐', 'Pick one corner for the biggest tile. Never pull it out of there.'], ['↔️', 'Swipe two ways most of the time, for example left and down.'], ['🍞', 'Keep going after small ones: one 2048 pays more than sixteen 64s.']]},
    'block-drop': {   /* src: BlockDrop onClear (100 / 300 / 500 / 800 × level · 4 rows twice in a row × 1.5) · hardDrop 2 a row · finishGame Hardcore × 3 */
      by: 'The foreman\'s clipboard', mat: 'site', show: 'rows', hook: 'Clear 4 rows at once: 800, not 100',
      art: '<circle cx="30" cy="34" r="19" fill="#F6C79A"/><path d="M11 29Q11 8 30 8t19 21z" fill="#FFC928"/><path d="M26 9h8v13h-8z" fill="#FFE48A"/><path d="M7 29h46" stroke-width="5"/>' + F(0, 6),
      play: [HC],
      ptsT: 'Rows you clear at once', pts: [['1️⃣', '1 row', '100 × level'], ['2️⃣', '2 rows', '300 × level'], ['3️⃣', '3 rows', '500 × level'], ['4️⃣', '4 rows', '800 × level']],
      tips: [['🏗️', 'Leave one empty column at the side. Drop the long bar in it.'], ['🔁', 'Two 4-row clears in a row? The second pays ×1.5.'], ['⬇️', 'Drop fast: +2 for every row it falls.']]},
    'block-drop3d': {   /* src: BlockDrop3DEngine LAYER_PTS (100 / 300 / 500 / 1200 × level) · drop 2 a row · Hardcore × 3 */
      by: 'Dipper\'s punch card', mat: 'punch', show: 'rows', hook: 'Clear 4 layers at once: 1200, not 100',
      art: '<path d="M14 24l16-8 16 8v18l-16 9-16-9z" fill="#5A4650"/><path d="M14 24l16 8 16-8M30 32v19" stroke-width="3"/><path d="M20 21l7 6 4-5 8 4M19 32l5 5-3 7M36 34l6 3-4 7" fill="none" stroke="#FF8A2A" stroke-width="4"/><path d="M30 4v10" stroke-width="4"/>',
      play: [HC],
      ptsT: 'Layers you clear at once', pts: [['1️⃣', '1 layer', '100 × level'], ['2️⃣', '2 layers', '300 × level'], ['3️⃣', '3 layers', '500 × level'], ['4️⃣', '4 layers', '1200 × level']],
      tips: [['🏗️', 'Leave one gap 4 layers deep. Stand the long piece up in it.'], ['⭐', 'Three stars = never let the pit get full.'], ['⬇️', 'Drop fast: +2 for every layer it falls.']]},
    'hopper': {   /* src: Hopper hop (10 a row · coin 25 · gem 100 · checkpoint 200) · close pass 15 · Hardcore mult 3, noCheck */
      by: 'The river noticeboard', mat: 'jetty', show: 'rows', hook: 'Grab gems: 100 each, like 10 hops',
      art: '<path d="M6 37q0-19 24-19t24 19q0 18-24 18T6 37z" fill="#6CCB5F"/><circle cx="17" cy="18" r="9" fill="#6CCB5F"/><circle cx="43" cy="18" r="9" fill="#6CCB5F"/><path d="M17 18h.1M43 18h.1" stroke-width="7"/><path d="M16 38q14 11 28 0" fill="none"/>',
      play: [['💀', 'Hardcore', 'points ×3, but 1 life and no flags']], till: 'Hardcore still locked? Hop the highest level you have open.',
      ptsT: 'What to hop for', pts: [['🏁', 'Checkpoint flag', '+200'], ['💎', 'Gem', '+100'], ['🪙', 'Coin', '+25'], ['😱', 'A car just misses you', '+15'], ['🐸', 'Each new row', '+10']],
      tips: [['👀', 'Look two rows ahead, then hop. A long trip beats a fast one.'], ['💎', 'Step sideways for a gem when the row is safe.']]},
    'memory': {   /* src: Memory MAPS mult (10×10 = 5) × LEVELS mult (Hardcore 2.5) · pair 100 + 50 × (streak − 1) · end: no miss 300 · 5 a second under par · time attack 20 a second */
      by: 'Grandma\'s album note', mat: 'album', show: 'rows', hook: 'Pairs in a row pay +50 more each',
      art: '<circle cx="30" cy="12" r="8" fill="#D9D9E3"/><circle cx="30" cy="34" r="20" fill="#F6C79A"/><path d="M10 33q0-19 20-19t20 19q-9-11-20-11T10 33z" fill="#D9D9E3"/><g fill="#fff"><circle cx="21" cy="35" r="6.5"/><circle cx="39" cy="35" r="6.5"/></g><path d="M27.5 35h5"/><path d="M21 35h.1M39 35h.1" stroke-width="4"/><path d="M24 45q6 4 12 0" fill="none"/>',
      play: [['🟥', '10×10 page', 'points ×5'], ['💀', 'Hardcore', 'points ×2.5']],
      till: 'On a phone? Play 8×8, points ×3.5. Hardcore still locked? Play your highest level.',
      ptsT: 'Pairs you find in a row', pts: [['1️⃣', 'First pair', '100'], ['2️⃣', 'Second in a row', '150'], ['3️⃣', 'Third in a row', '200'], ['💯', 'No miss at all', '+300']],
      tips: [['🧠', 'Turn a new card first. If you know its twin, take the pair.'], ['📖', 'Look at one corner at a time. It is easier to remember.'], ['⏱️', 'Finish quickly: each second saved is +5.']]},
    'maze': {   /* src: Maze mazeScore (200 × level + 150 a star + 5 a second under par × 1.8) × Hardcore 3 × sizeMult (25 = 2) */
      by: 'The explorer\'s page', mat: 'atlas', show: 'rows', hook: 'Giant maze + 3 stars = most points',
      art: '<circle cx="30" cy="30" r="23" fill="#E8C26A"/><circle cx="30" cy="30" r="17" fill="#FFF9E3"/><path d="M30 15l6 15-6 15-6-15z" fill="#fff"/><path d="M30 15l6 15H24z" fill="#D0342C"/>',
      play: [HC, ['🟪', 'Giant map', 'points ×2']],
      ptsT: 'What a finished page pays', pts: [['🧭', 'Getting out', '200 × level'], ['⭐', 'Each star', '+150'], ['⏱️', 'Each second saved', '+5']],
      tips: [['🖐️', 'Lost? Keep one hand on the wall and follow it.'], ['🔙', 'Look back from the goal to you. Dead ends are easier to see.']]},
    'maze3d': {   /* src: Maze3DEngine score (200 × level + stars 150 + wave 120 + box 150 + no hint 50 + shortcut 100 + 5 a second) × 3 × size (25 = 2) */
      by: 'Toymaker Tock\'s walk plan', mat: 'tock', show: 'rows', hook: 'Open Tock\'s boxes: +150 each',
      art: '<path d="M26 4h8l2 7 7-3 6 6-3 7 7 2v8l-7 2 3 7-6 6-7-3-2 7h-8l-2-7-7 3-6-6 3-7-7-2v-8l7-2-3-7 6-6 7 3z" fill="#D9A441"/><circle cx="30" cy="27" r="14" fill="#FFF3CC"/>' + F(0, -5),
      play: [HC, ['🟪', 'Giant map', 'points ×2']],
      ptsT: 'What a finished walk pays', pts: [['🧭', 'Getting out', '200 × level'], ['🧩', 'Solve a lesson box', '+150'], ['⭐', 'Each star', '+150'], ['🌊', 'Sit out a wave on a tower', '+120'], ['🪵', 'Build and cross a shortcut', '+100'], ['⏱️', 'Each second saved', '+5']],
      tips: [['💡', 'Open a box without a hint for +50 more.'], ['🗼', 'Waiting on a tower does not cost you time. Stay safe up there.']]},
    'stacking-sim': {   /* src: StackingSim win: (100 × level + 12 a second under par + 50 a heart) × Hardcore 3 */
      by: 'The toy box champion', mat: 'blocks', show: 'rows', hook: 'Build fast: each second saved is +12',
      art: '<rect x="8" y="12" width="44" height="42" rx="5" fill="#FFC928"/><rect x="14" y="18" width="32" height="30" rx="3" fill="#FFF6DC"/><path d="M16 12l4-7h20l4 7" fill="#E5484D"/>' + F(0, -1),
      play: [HC],
      ptsT: 'What a finished tower pays', pts: [['🏗️', 'Reach the line', '100 × level'], ['❤️', 'Each heart you keep', '+50'], ['⏱️', 'Each second saved', '+12']],
      tips: [['🧱', 'Big flat blocks first. Round and small ones go on top.'], ['🎯', 'Put each block over the middle, then let go right away.']]},
    'stacking-sim3d': {   /* src: StackIt3DEngine score (200 + 4 a second under 2 × par + 150 a metre of water left − 5 a block) + bonus (60 a design, 3 at most · challenge 150) × Hardcore 3 */
      by: 'Grandpa Bo\'s stamp book', mat: 'stamps', show: 'rows', hook: 'See a challenge card? It pays +150',
      art: '<circle cx="30" cy="34" r="19" fill="#F6C79A"/><path d="M12 24q2-14 18-14t18 14z" fill="#1D5C8F"/><path d="M8 25h44" stroke-width="5"/><path d="M30 41q-6-6-13 0 6 6 13 1 7 5 13-1-7-6-13 0z" fill="#fff"/><path d="M22 32h.1M38 32h.1" stroke-width="5"/>',
      play: [HC],
      ptsT: 'What a clean escape pays', pts: [['💧', 'Each metre the water is still below', '+150'], ['⭐', 'The challenge card, in some rooms', '+150'], ['🏅', 'Each design stamp, up to 3', '+60'], ['⏱️', 'Each second saved', '+4'], ['🧱', 'Each block you move', '−5']],
      tips: [['🔺', 'Build a real shape: pyramid steps, a spiral or a bridge earn stamps.'], ['🪜', 'A few good steps beat a big pile.']]},
    'robot-adventure': {   /* src: CodeRobot win (100 × level + 25 a free block, or 15 near the best + 50 a star + 5 a second under par) × Hardcore 3 */
      by: 'Your robot\'s printout', mat: 'print', show: 'rows', hook: 'Fewer blocks + every star = more points',
      art: '<path d="M30 12V5" /><circle cx="30" cy="5" r="3" fill="#FF7A3C"/><rect x="9" y="13" width="42" height="34" rx="9" fill="#8FC3FF"/><rect x="15" y="19" width="30" height="19" rx="6" fill="#17304F"/><path d="M24 28h.1M36 28h.1" stroke="#7CF5C0" stroke-width="6"/><path d="M22 47v7M38 47v7"/>',
      play: [HC],
      ptsT: 'What a clean run pays', pts: [['🏁', 'Reach the goal', '100 × level'], ['⭐', 'Each star on the way', '+50'], ['🧩', 'Each block you did not need', '+15 to +25'], ['⏱️', 'Each second saved', '+5']],
      tips: [['🔁', 'Same step again? Tap it, then press + to repeat it. Opens at Intermediate.'], ['👣', 'Trace the way with your finger first, then build it.']]},
    'checkers': {   /* src: Checkers win (100 × level + 30 a piece left + 20 a king + 10 a taken + 2 a second under par) × Hardcore 3 */
      by: 'Grandpa\'s porch trick', mat: 'gingham', show: 'rows', hook: 'Win and keep your discs: +30 each',
      art: '<ellipse cx="30" cy="42" rx="24" ry="13" fill="#8E1B16"/><ellipse cx="30" cy="35" rx="24" ry="14" fill="#E5342A"/><path d="M16 24l2-15 8 8 4-11 4 11 8-8 2 15z" fill="#FFD23F"/><path d="M23 33h.1M37 33h.1" stroke-width="5"/><path d="M25 40q5 4 10 0" fill="none"/>',
      play: [HC],
      ptsT: 'When you win', pts: [['🏆', 'The win', '100 × level'], ['🔴', 'Each disc you still have', '+30'], ['👑', 'Each king', '+20'], ['🎯', 'Each disc you jumped', '+10'], ['⏱️', 'Each second saved', '+2']],
      tips: [['🛡️', 'Keep your back row home as long as you can. No enemy kings!'], ['🤝', 'Move discs side by side so nobody can jump them.']]},
    'chess': {   /* src: Chess win (150 × level + material ÷ 10 + 5 a move under 60 + 1 a second under par) × Hardcore 3 · material: queen 900 … pawn 100 */
      by: 'The court\'s battle plan', mat: 'court', show: 'rows', hook: 'Checkmate early: +5 a move saved',
      art: '<path d="M14 30L9 11l12 9 9-15 9 15 12-9-5 19z" fill="#FFD23F"/><path d="M13 30h34l3 22q-20 6-40 0z" fill="#F6C79A"/><path d="M12 31h36" stroke-width="5"/>' + F(0, 9),
      play: [HC],
      ptsT: 'When you win', pts: [['♚', 'Checkmate', '150 × level'], ['♛', 'Your queen is still there', '+90'], ['♜', 'Each rook still there', '+50'], ['👣', 'Each move under 60', '+5']],
      tips: [['🏰', 'Big board: castle early. A safe king lets the others attack.'], ['♟️', 'Before you move, ask: can they take it for free?']]},
    'pinball': {   /* src: Pinball BASE (ramp 2,000 …) · SKILL SHOT 10,000 · targets 2,500 · word lanes 5,000 × the lane number, 2 on the first · Lucky Lights 5 = 10,000 + multiball · jackpot 20,000 + 5,000 × level · totalMult ≤ 10 · Hardcore × 3 */
      by: 'The pier\'s high-score sign', mat: 'pier', show: 'rows', hook: 'Hit 10 Lucky Lights for the jackpot',
      art: '<circle cx="30" cy="25" r="20" fill="#C9D4E2"/><path d="M18 17q4-7 11-7" fill="none" stroke="#fff" stroke-width="4"/><path d="M6 46l20 9 2-5-19-9zM54 46l-20 9-2-5 19-9z" fill="#E5342A"/>' + F(0, -5),
      play: [['💀', 'Hardcore', 'points ×3, but only 1 ball']], till: 'Hardcore still locked? More balls help more: play a level with 3 balls.',
      ptsT: 'Aim for these', pts: [['🎰', '10 Lucky Lights: jackpot', '20,000 and up'], ['🎯', 'Skill shot at the start', '+10,000'], ['🍀', '5 Lucky Lights + multiball', '+10,000'], ['🔤', 'Light the whole word', '10,000 and up'], ['🛝', 'Ramp', '+2,000']],
      tips: [['🔗', 'Hit many things without a rest. Your combo makes every point bigger, up to ×10.'], ['✋', 'Hold the flipper up to catch the ball. Then aim.']]},
    'number-grid': {   /* src: NumberGrid finish: max(50, base + 2 × level a second under par − 50 a mistake − 100 a hint) × Hardcore 3 × map (9×9 = 2) */
      by: 'Grandma Dot\'s quilt tip', mat: 'quilt', show: 'rows', hook: 'No hints! Each one costs 100',
      art: '<rect x="7" y="7" width="46" height="46" rx="6" fill="#FFF8F1"/><path d="M8 8h15v15H8z" fill="#F6B8C8"/><path d="M37 8h15v15H37zM8 37h15v15H8z" fill="#A9D8C6"/><path d="M37 37h15v15H37z" fill="#FFE08A"/><path d="M23 7v46M37 7v46M7 23h46M7 37h46" stroke-width="1.6"/>' + F(0, -3),
      play: [HC, ['🟥', '9 × 9 quilt', 'points ×2']],
      ptsT: 'How the points move', pts: [['⏱️', 'Each second saved', '+2 × level'], ['❌', 'Each mistake', '−50'], ['💡', 'Each hint', '−100']],
      tips: [['🧵', 'Start with the row, column or patch that is almost full.'], ['✏️', 'Not sure? Leave it and come back. A guess costs 50.']]},
    'number-board': {   /* src: NumberBoard scoreMove (tile points × squares · BINGO 40 with all 8) · finishGame (+ the lead + 20 × level · Hardcore win × 3) */
      by: 'The Weigh House ledger', mat: 'weigh', show: 'rows', hook: 'Put down all 8 tiles for +40',
      art: '<path d="M30 8v40M18 52h24" stroke-width="4"/><path d="M9 17h42" stroke-width="4"/><path d="M3 34l6-17 7 17q-7 6-13 0z" fill="#E8C26A"/><path d="M44 34l7-17 6 17q-6 6-13 0z" fill="#E8C26A"/><circle cx="30" cy="13" r="6" fill="#E8C26A"/>',
      play: [HC], till: 'Hardcore pays ×3 only when you win. Still locked? Beat the highest level you have open.',
      ptsT: 'Big points', pts: [['✨', 'Use all 8 tiles in one turn', '+40'], ['🟥', 'Square marked ×3 all', '×3'], ['🩷', 'Square marked ×2 all', '×2'], ['🏆', 'Win: your lead counts again', '+ lead'], ['🎚️', 'Win bonus', '20 × level']],
      tips: [['🔢', 'Tiles like 13, 17 and 19 are worth more. Save them for a ×3 tile square.'], ['✖️', 'Cross a line that is already there. You score both ways.']]},
    'word-board': {   /* src: WordBoard scoreMove (PTS Q Z 10, J X 8 × squares · BINGO 40 with all 7) · finishGame (+ the lead + 20 × level · Hardcore win × 3) */
      by: 'The Letter Guild\'s proof sheet', mat: 'guild', show: 'rows', hook: 'Use all 7 letters in one word: +40',
      art: '<path d="M7 47q-1-12 9-12 8 0 9-9 0-17 16-17 13 0 13 14 0 11-11 12-8 1-8 9 0 9-14 9Q8 53 7 47z" fill="#8CD16B"/><circle cx="36" cy="22" r="6" fill="#fff"/><circle cx="48" cy="22" r="5" fill="#fff"/><path d="M36 22h.1M48 22h.1" stroke-width="4.5"/><path d="M38 31q5 3 9-1" fill="none"/>',
      play: [HC], till: 'Hardcore pays ×3 only when you win. Still locked? Beat the highest level you have open.',
      ptsT: 'Big points', pts: [['✨', 'Use all 7 letters in one turn', '+40'], ['🟥', 'Square marked ×3 word', '×3'], ['🔤', 'Q or Z', '10 each'], ['🅰️', 'J or X', '8 each'], ['🏆', 'Win: your lead counts again', '+ lead']],
      tips: [['➕', 'Add an S to a long word and start your own word there.'], ['💎', 'Keep Q, Z, J and X for a ×3 letter square.']]},
    'beat-corner': {   /* src: BeatCorner GRADES 300 / 200 / 100 (big × 2) · hold 150 · slide 250 · addScore × (1 + combo ÷ 200, up to 2) × Hardcore 3 */
      by: 'The drummer\'s set list', mat: 'gig', show: 'rows', hook: 'Don\'t miss! A 200 combo doubles all',
      art: '<path d="M10 24v20q0 9 20 9t20-9V24z" fill="#D7263D"/><ellipse cx="30" cy="24" rx="20" ry="8" fill="#FFF6E6"/><path d="M6 6l19 16M54 6L35 22" stroke="#C98E55" stroke-width="4"/>' + F(0, 8),
      play: [['💀', 'Hardcore', 'points ×3, but 3 misses in a row end it']], till: 'Hardcore still locked? Play the fastest level you can keep a combo on.',
      ptsT: 'Each beat', pts: [['🌟', 'Perfect', '300'], ['👍', 'Great', '200'], ['🙂', 'Good', '100'], ['🔴', 'Big beat', 'pays double'], ['➰', 'Slide to the end', '+250']],
      tips: [['🔥', 'A miss sets your combo back to zero. Safe is better than wild.'], ['👂', 'Listen and tap your foot. Your ears are faster than your eyes.']]},
    'alignext': {   /* src: Alignext finish (500 × level + 4 a second under par + 40 a line + 60 a card + 150 for 3 stars) × Hardcore 3 × BOARD_MULT (biggest = 2) */
      by: 'Secrets from the fair stall', mat: 'fair', show: 'rows', hook: 'Beat Robo on the biggest board: ×2',
      art: '<path d="M8 21L14 6h32l6 15z" fill="#FFF6E6"/><path d="M14 6h8l-3 15H8zM30 6h8l3 15H30z" fill="#E63946"/><rect x="11" y="21" width="38" height="29" rx="8" fill="#B9C6D8"/><path d="M22 32h.1M38 32h.1" stroke-width="7"/><path d="M22 41h16" />',
      play: [HC, ['🟥', 'Biggest board', 'points ×2']],
      ptsT: 'When you win', pts: [['🏆', 'The win', '500 × level'], ['⭐', 'All 3 stars', '+150'], ['🃏', 'Each card you played', '+60'], ['➖', 'Each line you made', '+40'], ['⏱️', 'Each second saved', '+4']],
      tips: [['⬆️', 'Start in the middle. More lines go through it.'], ['✌️', 'Make two lines at the same time. Robo can only stop one.']]},
    'snakeast': {   /* src: Snakize feastScore (food 10 × level · gold × 3 · length × 5 · 4 × level a second under par) · castle win 400 × level, land 20 × level · Hardcore × 3 · SIZE_LOOK Huge = 2 */
      by: 'Grandma\'s seed packet', mat: 'seed', show: 'rows', hook: 'Eat gold food first: it pays ×3',
      art: '<path d="M10 52q26 4 26-8 0-9-13-9-14 0-14-13Q9 6 28 6q22 0 22 13 0 10-13 10" fill="none" stroke="#2A1E3A" stroke-width="15"/><path d="M10 52q26 4 26-8 0-9-13-9-14 0-14-13Q9 6 28 6q22 0 22 13 0 10-13 10" fill="none" stroke="#7DB352" stroke-width="10"/><path d="M24 6h.1M34 6h.1" stroke-width="5"/>',
      play: [HC, ['🟥', 'Huge garden', 'points ×2']],
      ptsT: 'In the garden', pts: [['🍎', 'Each food', '10 × level'], ['🌟', 'Gold food, from Junior', '30 × level'], ['🐍', 'Each bit of your length', '+5'], ['🏰', 'Snakastle: win the garden', '400 × level']],
      tips: [['↩️', 'Follow your own tail when it gets tight. It always moves away.'], ['⏱️', 'Done early? Every second you saved is points too.']]},
    'soul-bopper': {   /* src: SoulBopper scoreFor (win 500 · comeback 150 · catch 120 · robot 60 · chain 40) · stage (800 + 10 a second left + 200 a star) · Hardcore × 3 */
      by: 'The friendly ghost\'s tip', mat: 'ghost', show: 'rows', hook: 'Popped? Float back: comeback +150',
      art: '<path d="M10 54V28Q10 7 30 7t20 21v26l-7-6-6 6-7-6-7 6-6-6z" fill="#F4F0FF"/><circle cx="16" cy="36" r="3.5" fill="#FFB9D2" stroke="none"/><circle cx="44" cy="36" r="3.5" fill="#FFB9D2" stroke="none"/>' + F(0, -3),
      play: [HC],
      ptsT: 'In the maze', pts: [['🗺️', 'Clear a stage', '800 and up'], ['🏆', 'Win a round', '+500'], ['👻', 'Come back from ghost', '+150'], ['🎯', 'Pop a rival', '+120'], ['🤖', 'Pop a robot', '+60'], ['💣', 'Bomb sets off a bomb', '+40']],
      tips: [['💣', 'Put two bombs near each other. One boom starts the next.'], ['⏱️', 'In stages, each second left is +10. Keep all your lives for 2 stars.']]},
    'polyplot': {   /* src: Polyplot valueOf (sides − 1) · scoreFor (map point × 50 · win 500 · catch 20) · Hardcore × 3 */
      by: 'The surveyor\'s blueprint', mat: 'blueprint', show: 'rows', hook: 'More sides, more points: aim for 6',
      art: '<path d="M30 5l22 13v24L30 55 8 42V18z" fill="#8FC8FF"/><path d="M40 6v-1" stroke="none"/><path d="M44 24V3l12 5-12 5" fill="#E5342A"/>' + F(0, 0),
      play: [HC],
      ptsT: 'Close a shape', pts: [['🔺', '3 sides', '100'], ['🟦', '4 sides', '150'], ['⬡', '6 sides', '250'], ['🏆', 'Win the map', '+500']],
      tips: [['✋', 'Never draw the second-to-last side. The next player closes it!'], ['⛓️', 'Save a long chain of shapes for the end and take them all.'], ['✖️', 'See ×2 or ×3 on a plot? Fight for that one.']]},
    'geoscout': {   /* src: GeoScout finishRound (100 × level mult 1–5 × 1 / 0.8 / 0.5 for 3 / 2 / 1 stars × up to 1.2 for speed) */
      by: 'The scout leader\'s trail tip', mat: 'scout', show: 'rows', hook: 'Think, then submit: a miss costs a star',
      art: '<circle cx="30" cy="35" r="19" fill="#F6C79A"/><path d="M16 24q0-17 14-17t14 17z" fill="#8A7A3E"/><path d="M5 26q25 7 50 0" fill="none" stroke-width="6"/><circle cx="30" cy="17" r="4" fill="#E07B28"/><path d="M20 53l10-5 10 5" fill="#E07B28"/>' + F(0, 5),
      play: [['💀', 'Hardcore', 'points ×5']],
      ptsT: 'Each puzzle on Basic', pts: [['🥇', '3 stars', '100'], ['🥈', '2 stars', '80'], ['🥉', '1 star', '50'], ['⚡', 'Quick and right', '+20%']],
      tips: [['👣', 'Use as few moves as you can. That is how you keep 3 stars.'], ['🔍', 'Check your blocks once more before Submit.']]},
    'georead': {   /* src: GeoRead roundPoints (100 / 50 / 20 for 0 / 1 / more misses × level mult 1–6 + 5 a second left) · saying it into the mic up to 50 */
      by: 'The road trip sign', mat: 'road', show: 'rows', hook: 'Right the first time: 100, not 50',
      art: '<path d="M6 40V28l6-3 6-13h24l6 13 6 3v12z" fill="#FF8A3C"/><path d="M19 24l4-8h14l4 8z" fill="#D9F2FF"/><path d="M8 40h44v6H8z" fill="#fff"/><circle cx="17" cy="47" r="6" fill="#3F4148"/><circle cx="43" cy="47" r="6" fill="#3F4148"/><path d="M14 33h.1M46 33h.1" stroke="#FFE48A" stroke-width="7"/><path d="M24 34q6 4 12 0" fill="none"/>',
      play: [['💀', 'Hardcore', 'points ×6']],
      ptsT: 'Each word on Basic', pts: [['🥇', 'No mistakes', '100'], ['🥈', '1 mistake', '50'], ['🥉', 'More mistakes', '20'], ['🎤', 'Say it out loud (mic games)', 'up to +50']],
      tips: [['👂', 'Tap the sound again and listen before you choose.'], ['⏱️', 'On timed levels each second left is +5, but only with no mistakes.']]},
    'wisdeck': {   /* src: WisDeck points (100 × level mult 1–5 · fast × 1.2 · comboMult + 10 % each up to × 2 · hint × 0.5) */
      by: 'Grandpa Owl\'s index card', mat: 'index', show: 'rows', hook: '11 right in a row doubles your points',
      art: '<path d="M10 14l8 4q12-6 24 0l8-4v24q0 17-20 17T10 38z" fill="#A8743F"/><ellipse cx="30" cy="45" rx="11" ry="9" fill="#F0D9AE"/><circle cx="21" cy="27" r="9" fill="#fff"/><circle cx="39" cy="27" r="9" fill="#fff"/><path d="M21 27h.1M39 27h.1" stroke-width="6"/><path d="M27 33h6l-3 6z" fill="#FFB52E"/>',
      play: [['💀', 'Hardcore', 'points ×5, but one miss ends it']], 
      ptsT: 'Each right answer', pts: [['🃏', 'On Basic', '100'], ['⚡', 'Answer fast', '×1.2'], ['🔥', 'Each one right in a row', '+10%, up to ×2'], ['💡', 'With a hint', 'only half']],
      tips: [['📚', 'Learn the cards in WisLearn first, then quiz the same shelf.'], ['🦉', 'Pick a subject you know well. A long streak pays the most.']]},
    'eyes-brain': {   /* src: EyesBrainRiot roundPoints (10 a digit × level mult 1–5 × way mult · perfect 1.5 · speed 1.2 · combo up to 2 · riot 2) · WAYS backwards 1.5 */
      by: 'Professor Neuro\'s read-out', mat: 'neuro', show: 'rows', hook: 'Fill the riot meter: points ×2',
      art: '<path d="M30 9q-6-6-13 0-9 1-8 10-6 6-1 13-1 10 9 12 6 8 13 3 7 5 13-3 10-2 9-12 5-7-1-13 1-9-8-10-7-6-13 0z" fill="#FFA6C8"/><path d="M30 9v9" fill="none"/><g fill="#D9F8FF"><circle cx="21" cy="29" r="7.5"/><circle cx="39" cy="29" r="7.5"/></g><path d="M28.5 29h3M21 29h.1M39 29h.1" stroke-width="4"/><path d="M25 40q5 4 10 0" fill="none"/>',
      play: [['💀', 'Hardcore', 'points ×5'], ['🔁', 'Backwards', 'points ×1.5, from Hard']],
      ptsT: 'Each round', pts: [['🔢', 'Each right digit', '10'], ['💯', 'The whole row right', '×1.5'], ['🔥', 'Perfect rounds in a row', 'up to ×2'], ['🧠', 'Brain riot is on', '×2']],
      tips: [['✂️', 'Cut the number into small bits: 482 · 915 · 7.'], ['🗣️', 'Whisper it like a song while the lights are on.']]},
    'math-quest': {   /* src: MathQuest answer ((100 + 10 × streak up to 20) × level × Hardcore 3 × hint 0.5 × series (mix 1.8) × mode (story, listen 1.3; test 1.4 but always without Mixed) × typed 1.25) · finish 10 × level a second left */
      by: 'The old quest map', mat: 'quest', show: 'rows', hook: 'Story sums + Mixed pay the most',
      art: '<path d="M9 13l14-5 14 5 14-5v39l-14 5-14-5-14 5z" fill="#F6E7C1"/><path d="M23 8v39M37 13v39" stroke-width="1.6"/><path d="M14 38q6-12 14-7t12-8" fill="none" stroke="#C0332A" stroke-dasharray="1 5" stroke-width="3.5"/><path d="M41 17l7 7M48 17l-7 7" stroke="#C0332A" stroke-width="3.5"/>',
      play: [HC, ['🔀', 'Mixed sums', 'points ×1.8']],
      ptsT: 'Make each answer bigger', pts: [['✅', 'A right answer', '100 × level'], ['🔥', 'Each one right in a row', '+10 × level'], ['📖', 'Story or Listen sums', '×1.3'], ['⌨️', 'Type the answer yourself', '×1.25'], ['💡', 'With a hint', 'only half']],
      tips: [['🔥', 'Your streak grows until 20 in a row. Slow and right wins.'], ['⏱️', 'Finish the trail: seconds left are 10 × level each.']]},
    'crackaword': {   /* src: CrackawordEngine score (100 × level × (tries left + 1) × LEN_MULT (7 letters 1.5) × Hardcore 3 − 50 a reveal) */
      by: 'The code cracker\'s file', mat: 'vault', show: 'rows', hook: 'Each try you save adds 100 × level',
      art: '<circle cx="30" cy="30" r="24" fill="#8792A6"/><circle cx="30" cy="30" r="17" fill="#E8EDF4"/><path d="M30 8v5M30 47v5M8 30h5M47 30h5M14 14l4 4M46 14l-4 4M14 46l4-4M46 46l-4-4"/><path d="M30 30l8-11" stroke="#C0332A" stroke-width="4"/><circle cx="30" cy="30" r="5" fill="#FFC84A"/>',
      play: [HC, ['7️⃣', '7-letter words', 'points ×1.5']],
      ptsT: 'When the vault opens', pts: [['🔓', 'On your last try', '100 × level'], ['✌️', 'With 2 tries left', '300 × level'], ['🖐️', 'With 4 tries left', '500 × level'], ['👁️', 'Each letter you peek at', '−50']],
      tips: [['🔤', 'First word: many common letters, like E, A, R, S and T.'], ['🟨', 'A yellow letter is in the word. Move it to a new place next time.']]},
    'closecret': {   /* src: ClosecretEngine score (1,000 × level ÷ guesses − 50 a hint − 30 a peek, at least 50) × Hardcore 3 */
      by: 'Sniffy\'s scent map', mat: 'scent', show: 'bubbles', hook: 'Fewer guesses, more points',
      art: '<path d="M13 20q0-12 17-12t17 12v16q0 17-17 17T13 36z" fill="#E8B77A"/><path d="M14 14Q3 16 6 32q7 3 9-6zM46 14q11 2 8 18-7 3-9-6z" fill="#8A5A2A"/><ellipse cx="30" cy="38" rx="9" ry="7" fill="#FFF3D6"/><ellipse cx="30" cy="34" rx="4.5" ry="3.2" fill="#2A1E3A"/><path d="M22 26h.1M38 26h.1" stroke-width="5"/><path d="M27 43h6v5q-3 4-6 0z" fill="#FF7A8A"/>',
      play: [HC],
      ptsT: 'Find it on level 1 with', pts: [['', '20 guesses', '50', 0], ['', '5 guesses', '200', 0.5], ['', '2 guesses', '500', 1]],
      tips: [['🧭', 'Start with big ideas: animal, food, place, feeling.'], ['🔥', 'Warm word? Stay close. Try things that go with it.'], ['💡', 'A hint costs 50 and a peek costs 30.']]},
    'imaword': {   /* src: ImaWordEngine score ((100 × level + up to 100 fast − 25 a hint) × streak up to 2 × Hardcore 3) · CHAIN_BONUS 50 */
      by: 'Mixo\'s sticker tips', mat: 'sticker', show: 'rows', hook: 'No hints in a row: up to ×2',
      art: '<path d="M30 4l8 16 17 2-12 12 3 18-16-9-16 9 3-18L5 22l17-2z" fill="#fff" stroke-width="2"/><path d="M30 10l6 13 13 1-9 9 2 13-12-7-12 7 2-13-9-9 13-1z" fill="#FFD23F" stroke="none"/>' + F(0, -2),
      play: [HC],
      ptsT: 'Each word', pts: [['👏', 'A right word', '100 × level'], ['⚡', 'Super fast', 'up to +100'], ['🔗', 'Word chain, each step', '+50 more'], ['🔥', 'Each one in a row, no hint', '+10%, up to ×2'], ['💡', 'Each hint', '−25']],
      tips: [['🗣️', 'Say the two pictures out loud, fast. You will hear the word.'], ['🙅', 'A hint also breaks your row. Think a bit longer first.']]},
    'spellspin': {   /* src: SpellspinEngine cast (10 a letter · star word 20 · bonus word 5) × MULT_OF_N (8 letters 2) × Hardcore 3 */
      by: 'The word wizard\'s spell', mat: 'spell', show: 'rows', hook: 'Spin the 8-letter wheel: points ×2',
      art: '<circle cx="30" cy="44" r="14" fill="#F6C79A"/><path d="M30 3l15 36H15z" fill="#7B4FC4"/><path d="M8 40q22-9 44 0-22 12-44 0z" fill="#9B72E0"/><path d="M28 17l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#FFD23F" stroke-width="1.2"/><path d="M22 48h.1M38 48h.1" stroke-width="5"/><path d="M26 53q4 3 8 0" fill="none"/>',
      play: [HC, ['8️⃣', '8 letters', 'points ×2']],
      ptsT: 'Each word you cast', pts: [['🔤', 'Every letter in the puzzle word', '10'], ['🌟', 'The hidden star word', '+25'], ['✨', 'Any extra real word', '+5']],
      tips: [['🔎', 'Find every word on the puzzle, then hunt for extra ones.'], ['➕', 'Found a word? Try it with S, ED or ER at the end.']]},
    'gopalm': {   /* src: GOpalm pointsOf ((20 a stone caught + 5 a land + 500 a win) × size (19×19 = 3) × Hardcore 3) */
      by: 'Hopdini\'s trick card', mat: 'trick', show: 'rows', hook: 'Play the biggest board: points ×3',
      art: '<path d="M20 26Q12 3 19 3t6 20M40 26Q48 3 41 3t-6 20" fill="#fff"/><path d="M12 36q0-15 18-15t18 15-18 13-18-13z" fill="#fff"/><path d="M8 46h44v5H8z" fill="#1E1726"/><path d="M28 38h4l-2 3z" fill="#FF8FB0"/><path d="M22 34h.1M38 34h.1" stroke-width="5"/>',
      play: [HC, ['🏔️', '19 × 19 board', 'points ×3']],
      ptsT: 'On the board', pts: [['🏆', 'Win the show', '+500'], ['🪄', 'Each stone you make vanish', '+20'], ['🏡', 'Each spot of land you own', '+5']],
      tips: [['📐', 'Corners first, then sides, then the middle. Land is cheapest there.'], ['🫁', 'Keep two holes in your group and nobody can catch it.']]},
    'paintpult': {   /* src: Paintpult scoreOf ((win 100 × level × (1 + 0.5 a rival more) + 20 a hit − 5 a miss) × size (12×12 = 2) × Hardcore 3) */
      by: 'The Captain\'s orders', mat: 'splat', show: 'rows', hook: 'Free-for-All: beat 3 rivals for ×2',
      art: '<path d="M11 22h38l-4 32H15z" fill="#C9D4E2"/><ellipse cx="30" cy="22" rx="19" ry="7" fill="#FF7A3C"/><path d="M12 20Q14 3 30 3t18 17" fill="none"/><path d="M18 26q1 12 5 12t4-10z" fill="#FF7A3C"/>' + F(2, 9),
      play: [HC, ['🌋', 'Big isle', 'points ×2']],
      ptsT: 'In the battle', pts: [['🏆', 'Win against 1 rival', '100 × level'], ['👥', 'Win against 3 rivals', '200 × level'], ['🎯', 'Each hit', '+20'], ['💧', 'Each miss', '−5']],
      tips: [['♟️', 'Shoot in a checker pattern. No fort can hide between.'], ['🎯', 'Got a hit? Try the squares right beside it.']]},
    'boxstery': {   /* src: BoxsteryEngine score (100 a lock + 40 a move + 4 a second under par − 30 a hint − 5 a wrong move) × shape (gem 1.6) × Hardcore 3 */
      by: 'Pip the mouse\'s box notes', mat: 'yosegi', show: 'rows', hook: 'Open the Star Gem box: points ×1.6',
      art: '<circle cx="15" cy="16" r="11" fill="#B9A48E"/><circle cx="45" cy="16" r="11" fill="#B9A48E"/><circle cx="15" cy="16" r="5.5" fill="#FFC0CC" stroke="none"/><circle cx="45" cy="16" r="5.5" fill="#FFC0CC" stroke="none"/><path d="M11 32q0-16 19-16t19 16q0 11-19 22-19-11-19-22z" fill="#D8C5AE"/><circle cx="30" cy="51" r="4" fill="#FF7A8A"/><path d="M22 34h.1M38 34h.1" stroke-width="5"/>',
      play: [HC, ['💎', 'Star Gem', 'points ×1.6']], till: 'Star Gem still locked? Open a Hard box first.',
      ptsT: 'At the workbench', pts: [['🔓', 'Each lock you open', '+100'], ['👆', 'Each right move', '+40'], ['⏱️', 'Each second saved', '+4'], ['❌', 'Each wrong move', '−5'], ['💡', 'Each hint', '−30']],
      tips: [['🔄', 'Turn the whole box once first. See where every lock is.'], ['👂', 'Stuck? Try to slide, turn, then press. Moves are cheap, hints are not.']]},
    'dashboree': {   /* src: DashboreeEngine PLACE_PTS 10 7 5 3 … · last stop × 2 · Hardcore 3 · Dashboree MAP_SIZES Grand Tour 1.75 */
      by: 'Dash\'s party plan', mat: 'party', show: 'rows', hook: 'Grand Tour: the last stop counts double',
      art: '<path d="M12 34Q12 8 30 8t18 26-18 20-18-20z" fill="#2F4A7A"/><path d="M18 36q0-15 6-15 4 0 6 4 2-4 6-4 6 0 6 15 0 15-12 15T18 36z" fill="#fff"/><path d="M26 33h8l-4 6z" fill="#FFB52E"/><path d="M24 28h.1M36 28h.1" stroke-width="5"/><path d="M22 10l8-8 8 8z" fill="#FF5DA2"/>',
      play: [HC, ['🏆', 'Grand Tour', '13 stops, points ×1.75']],
      ptsT: 'At each stop', pts: [['🥇', '1st place', '10'], ['🥈', '2nd place', '7'], ['🥉', '3rd place', '5'], ['4️⃣', '4th place', '3'], ['🎆', 'The finale', '×2']],
      tips: [['👀', 'Watch the others. They show you which tiles are traps.'], ['🐢', 'Stay in. Second place at every stop beats one win and three falls.']]},
    'flingdom': {   /* src: FlingdomEngine ev.score (metres × 100 × size × Hardcore 3) · SIZES 6 throws 1.5 · EVENTS goal: hammer 42 m, javelin 39, discus 31, shot 11.5 */
      by: 'The herald\'s scroll', mat: 'herald', show: 'rows', hook: 'Throw the hammer: it flies farthest',
      art: '<path d="M6 32l30-11v22L6 38z" fill="#E8B94A"/><path d="M36 21q16-8 18 11-2 19-18 11z" fill="#FFD977"/><path d="M12 38h18l-3 16-6-5-6 5z" fill="#1F5FA0"/><path d="M8 20l-4-6M18 16l-1-8M29 14l3-7" stroke-width="3"/>',
      play: [HC, ['🔨', '6 hammer throws', 'points ×1.5']],
      ptsT: 'How far heroes throw', pts: [['🔨', 'Hammer', '42 m = 4,200'], ['🗡️', 'Javelin', '39 m = 3,900'], ['🥏', 'Discus', '31 m = 3,100'], ['⚫', 'Shot put', '11 m = 1,100']],
      tips: [['📐', 'Let go a little below 45 degrees. That flies the farthest.'], ['🥇', 'Only your best throw counts. Play safe once, then go big.']]},
    'taglight': {   /* src: TaglightEngine result (100 a tag + win 500 + 50 a Glow Jar tag + 2 a second left) × Hardcore 3 */
      by: 'Glowl\'s bedtime tip', mat: 'dusk', show: 'rows', hook: 'Win fast: +500, and time left counts',
      art: '<path d="M10 16l9 3q11-5 22 0l9-3v24q0 14-20 14T10 40z" fill="#FFD86B"/><circle cx="21" cy="29" r="8.5" fill="#fff"/><circle cx="39" cy="29" r="8.5" fill="#fff"/><path d="M21 29h.1M39 29h.1" stroke-width="6"/><path d="M27 35h6l-3 5z" fill="#FF8A1F"/><path d="M22 47q8 4 16 0" fill="none"/>',
      play: [HC],
      ptsT: 'In the Toy Yard', pts: [['🏆', 'Your crew wins', '+500'], ['✨', 'Each tag you make yourself', '+100'], ['🫙', 'Tag with the Glow Jar', '+50 more'], ['⏱️', 'Each second left when you win', '+2']],
      tips: [['🫙', 'Get to the Glow Jar first. Kick it when a rival is near.'], ['🌳', 'Hide, wait until they shoot, then jump out.']]},
    'sortopus': {   /* src: SortopusEngine (10 a thing · streak 5 or more + 5 · a full set 30) × LEVELS mult (Hardcore 3) × SIZES (Huge 2) */
      by: 'Sortopus\'s shop list', mat: 'shell', show: 'rows', hook: 'Pick the Huge crate: points ×2',
      art: '<path d="M12 28Q12 6 30 6t18 22v8q9 1 7 10-6 5-10-1-2 9-8 8-4-1-4-6-2 7-6 0 0 5-4 6-6 1-8-8-4 6-10 1-2-9 7-10z" fill="#E97BB0"/>' + F(0, -4),
      play: [HC, ['📦', 'Huge crate', 'points ×2']],
      ptsT: 'Tidy up', pts: [['🧺', 'Each thing in the right place', '10 × level bonus'], ['🧩', 'A whole matching set', '30 × level bonus'], ['🔥', '5 or more right in a row', '+5 each']],
      tips: [['🪑', 'Not sure where it goes? Put it on the table and do others first.'], ['✅', 'A wrong place breaks your row. Look at the sign, then drop.']]},
    'typonster': {   /* src: TyponsterEngine score ((10 a right key + 2 × speed over 20) × accuracy × LEVELS mult (Hardcore 3) × length ÷ 30) · SIZES xl 200 */
      by: 'Qwerty\'s train ticket', mat: 'train', show: 'rows', hook: 'Take the Parcel ride: points ×6.7',
      art: '<path d="M10 20q0-6 6-6h28q6 0 6 6v22q0 10-20 10T10 42z" fill="#3A5486"/><path d="M18 4h24v11H18z" fill="#fff"/><path d="M16 38h28v6H16z" fill="#F7EFD9"/><path d="M22 38v6M28 38v6M34 38v6M40 38v6" stroke-width="1.6"/><circle cx="22" cy="26" r="6" fill="#fff"/><circle cx="38" cy="26" r="6" fill="#fff"/><path d="M22 26h.1M38 26h.1" stroke-width="5"/>',
      play: [HC, ['📦', 'Parcel, 200 keys', 'points ×6.7']],
      ptsT: 'Every ride', pts: [['⌨️', 'Each right key', '10'], ['⚡', 'Typing faster than 20 a minute', 'more'], ['🎯', 'All keys right', 'keep 100%'], ['❌', 'Half the keys right', 'keep only 50%']],
      tips: [['🐢', 'Slow and right first. Speed comes by itself.'], ['👀', 'Look at the letters, not at your fingers.']]},
    'sciencetory': {   /* src: Sciencetory qPts (100 / 60 / 30) × SCI_MULT (1 · 1.25 · 1.5 · 2 · 2.5 · Hardcore 7.5) · test bench: right guess + 100 */
      by: 'The lab notebook', mat: 'lab', show: 'rows', hook: 'Right the first time: 100, not 60',
      art: '<path d="M23 5h14v15l14 27q2 8-6 8H15q-8 0-6-8l14-27z" fill="#EAFBFF"/><path d="M16 34h28l7 13q2 8-6 8H15q-8 0-6-8z" fill="#6FE09A"/><path d="M21 5h18" stroke-width="5"/><circle cx="26" cy="27" r="2.5" fill="#6FE09A" stroke-width="1.5"/>' + F(0, 9),
      play: [['💀', 'Hardcore', 'points ×7.5']],
      ptsT: 'Each lab question', pts: [['🥇', 'First try', '100'], ['🥈', 'Second try', '60'], ['🥉', 'Third try', '30'], ['🎯', 'Test bench: a right guess', '+100']],
      tips: [['🤔', 'Guess what will happen before you press Test. Scientists do too.'], ['📖', 'Read the lab card first. The answer is often in it.']]},
    'sla-brall': {   /* src: SlaBrall scoreFor (win 500 · point 100 · ace 50 · perfect 30 · longest rally 20 a hit · smash 15) × Hardcore 3 */
      by: 'The beach club board', mat: 'towel', show: 'rows', hook: 'Long rallies pay: +20 for every hit',
      art: '<circle cx="30" cy="31" r="22" fill="#fff"/><path d="M30 9q-16 8-14 38M30 9q16 8 14 38" fill="none"/><path d="M30 9q-20 2-22 20 4 4 9 5 2-16 13-25z" fill="#FF8A5C"/><path d="M30 9q20 2 22 20-4 4-9 5-2-16-13-25z" fill="#1AA6A6"/><path d="M13 27h34l-3 8q-8 4-11-6h-6q-3 10-11 6z" fill="#2A1E3A"/><path d="M24 43q6 5 12 0" fill="none"/>',
      play: [HC],
      ptsT: 'On the sand', pts: [['🏆', 'Win the match', '+500'], ['🏓', 'Each point', '+100'], ['🚀', 'A serve nobody touches', '+50'], ['🌟', 'A perfect hit', '+30'], ['🔁', 'Longest rally, each hit', '+20'], ['💥', 'Smash', '+15']],
      tips: [['⏱️', 'Hit just as the ball reaches you. That is a perfect.'], ['↔️', 'Send it where they are not standing.']]},
    'brawl-buddies': {   /* src: BrawlBuddies scoreFor (win 1,000 + 5 × health % · 10 × damage · 5 bops in the air 500 · perfect round 300 · throw 80 · power 60) × Hardcore 3 */
      by: 'Whispers from the corner coach', mat: 'pillow', show: 'rows', hook: 'Juggle a buddy 5 times: +500',
      art: '<path d="M14 26q-2-17 16-18 19-1 19 16 0 13-6 18v8H19v-8Q8 40 8 32q0-8 8-7 6 1 5 7" fill="#E5342A"/><path d="M18 45h26v9H18z" fill="#fff"/><path d="M29 22h.1M41 22h.1" stroke-width="5"/><path d="M31 30q4 4 8 0" fill="none"/>',
      play: [HC],
      ptsT: 'In the ring', pts: [['🏆', 'Win the match', '+1,000'], ['❤️', 'Full health at the end', '+500'], ['🌤️', '5 bonks before they land', '+500'], ['💯', 'A round with no hit on you', '+300'], ['🤼', 'A throw', '+80'], ['🥊', 'Each bit of damage', '+10']],
      tips: [['🛡️', 'Block first, then hit back. Your health turns into points.'], ['⬆️', 'Launch them up, then keep bonking before they touch the mat.']]},
    'blasoff': {   /* src: BlasOff scoreFor (win 1,000 · goal 400 + 100 · 250 a goal of lead · assist 150 · nutmeg 150 · volley 120) × Hardcore 3 */
      by: 'The coach\'s team talk', mat: 'pitch', show: 'rows', hook: 'Win big: each goal ahead is +250',
      art: '<circle cx="30" cy="30" r="24" fill="#fff"/><path d="M30 19l10 7-4 12H24l-4-12z" fill="#2A1E3A"/><path d="M30 19V7M40 26l12-4M36 38l8 11M24 38l-8 11M20 26L8 22" />',
      play: [HC],
      ptsT: 'In the match', pts: [['🏆', 'Win', '+1,000'], ['⚽', 'You score a goal', '+500'], ['📈', 'Each goal ahead', '+250'], ['🤝', 'Pass that makes a goal', '+150'], ['🥜', 'Ball through the legs', '+150'], ['🦵', 'Volley from the air', '+120']],
      tips: [['🔥', 'Hold the kick until the power is just right, then let go.'], ['📣', 'Already winning? Keep scoring. The lead counts.']]},
    'pyradive3d': {   /* src: PyraDiveEngine rallyScore (win 1,000 · team point 50 · beat share × 3 · smash 40 · ace 60 · block 60, touch 20 · save 15, 20 at most · Pyra 100) × (1 + 0.25 a level) */
      by: 'Chalked on the fire bowl', mat: 'bowl', show: 'rows', hook: 'Tap on the beat: up to 300 more',
      art: '<path d="M30 3q4 9 10 14t6 13q0 10-16 10T14 30q0-7 6-12 1 5 4 6-1-12 6-21z" fill="#FFB02E"/><path d="M8 38h44l-8 15H16z" fill="#7A3B22"/><path d="M8 38h44" stroke-width="5"/>',
      play: [['🎚️', 'A higher level', 'a quarter more for each']],
      ptsT: 'What a match pays', pts: [['🥇', 'Win the match', '+1,000'], ['🎯', 'Every tap on the beat', '+300'], ['🔥', 'A Pyra hit', '+100'], ['🚀', 'A serve nobody touches', '+60'], ['🧱', 'A perfect block that scores', '+60'], ['💥', 'A smash that scores', '+40']],
      tips: [['🔥', 'Perfect receive, perfect set, perfect spike: that lights the Pyra.'], ['👀', 'Watch where they look, then move your hands there to block.']]},
    'pyraspike': {   /* src: PyraDive scoreOf (win 1,000 · ace 60 · block 60 · kill 40 · Pyra 30 · save 15 · team point 50) × (1 + 0.25 a level) × Hardcore 3 · PyraDive_cups champion 3,000 × 1.5 with 8 teams */
      by: 'Carved on the Pyra stone', mat: 'pyra', show: 'rows', hook: 'Win an 8-team cup: 4,500 and up',
      art: '<path d="M31 3q3 10 11 17t8 18q0 17-20 17T10 38q0-9 7-14 1 5 5 6-2-15 9-27z" fill="#FF7A1F"/><path d="M31 25q8 8 8 16 0 9-9 9t-9-9q0-6 5-9 1 3 3 3 0-6 2-10z" fill="#FFD23F" stroke="none"/>' + F(0, 8),
      play: [HC, ['🏆', '8-team cup', 'points ×1.5']],
      ptsT: 'On the court', pts: [['🏆', 'Cup champion (8 teams)', '4,500'], ['🥇', 'Win one match', '+1,000'], ['🚀', 'A serve nobody touches', '+60'], ['🧱', 'Block their hit', '+60'], ['💥', 'A hit that scores', '+40'], ['🛡️', 'Save the ball', '+15']],
      tips: [['🔥', 'Good touches fill your flame. Use it on the last hit.'], ['🎚️', 'Each level up adds a quarter more points.']]},
    'minigames': {   /* src: SteamPlayground win (100 × stage + up to 300, −5 a second + 50 a star) · speed rounds 25 a right answer */
      by: 'A crayon tip', mat: 'crayon', show: 'rows', hook: 'Play the highest stage you have open',
      art: '<g transform="rotate(38 30 30)"><path d="M20 20h20v34H20z" fill="#FF5C7A"/><path d="M22 20l8-15 8 15z" fill="#FF9EB2"/><path d="M20 26h20M20 48h20"/>' + F(0, 4) + '</g>',
      play: [['🏁', 'Your highest stage', '100 more for each stage']], till: 'Clear the stages one by one. Later ones pay more.',
      ptsT: 'What pays', pts: [['🎨', 'Clear a stage', '100 × stage'], ['⏱️', 'Be quick', 'up to +300'], ['⭐', 'Each star', '+50'], ['⚡', 'Speed stage: each right one', '+25']],
      tips: [['👆', 'In a speed round don\'t stop to think long. Go, go, go!'], ['🐢', 'In other stages a mistake costs a star. Look first.']]},
    'pinball3d': {   /* src: Pinball3DTable_valley rules (hatching moon 15,000 · jackpot 10,000 · story path 3,000 · combo 500 more each · done pieces 300–1,000 · stampede × 2) · RULES Hardcore mult 3, 1 ball */
      by: 'Grandma Pell\'s Back Room secret', mat: 'pell', show: 'rows', hook: 'Follow the story lamps to big points',
      art: '<path d="M30 5q19 6 19 27 0 22-19 22T11 32Q11 11 30 5z" fill="#FFF6DC"/><path d="M12 34l7-6 6 7 6-7 6 7 6-7 5 5" fill="none"/><circle cx="21" cy="18" r="3" fill="#B9D7A6" stroke="none"/><circle cx="37" cy="16" r="4" fill="#B9D7A6" stroke="none"/>' + F(0, 11),
      play: [['💀', 'Hardcore', 'points ×3, but only 1 ball']], till: 'Hardcore still locked? A level with 3 balls gives you the longest game.',
      ptsT: 'In Lost Valley', pts: [['🥚', 'Hatch the moon eggs', '+15,000'], ['💎', 'Stampede jackpot', '+10,000'], ['🗺️', 'Finish the story path', '+3,000'], ['🔗', 'Quick shots, one after another', '+500 more each']],
      tips: [['🎯', 'Catch the ball on a raised flipper, then shoot at the lit lamp.'], ['🦕', 'In a stampede every shot pays double. Keep it going!']]},
    'nogshot': {   /* src: NogshotEngine score ((par + 3 − strokes) × 10 a hole × LV mult) · NogshotEngine LV live basic … hard · HOLES Meadow Loop = 9 holes */
      by: 'Nog\'s score board', mat: 'barn', show: 'rows', hook: 'Play the 9-hole Meadow Loop',
      art: '<image width="60" height="60" href="data:image/webp;base64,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"/>',
      play: [['🏆', 'Meadow Loop', '9 holes, so 9 times the points']], till: 'The holes in the Loop never change. Play it again and beat your card.',
      ptsT: 'Each hole', pts: [['🦅', '2 under par', '50'], ['🐦', '1 under par', '40'], ['⛳', 'Par', '30'], ['🟡', '1 over par', '20'], ['🔵', '3 or more over par', '0']],
      tips: [['🌬️', 'Look at the wind flag, then aim a little into it.'], ['🟢', 'Aim for the middle of the green. Two easy putts make par.']]},
    'glowkeep': {   /* src: Glowkeep scoreNow (10 a warmed Grumbler + 20 a flame left when you win + 2 a second of your longest road) × Hardcore 3 */
      by: 'Old Moss\'s lantern tip', mat: 'lantern', show: 'rows', hook: 'Build the longest road you can',
      art: '<path d="M22 12q0-8 8-8t8 8" fill="none"/><path d="M17 12h26l3 7H14z" fill="#C98A2E"/><path d="M15 19h30v28H15z" fill="#FFE9A8"/><path d="M13 47h34v7H13z" fill="#C98A2E"/><path d="M12 50q6-7 11 0t12-1 12 2v5H12z" fill="#8FB84E"/>' + F(0, 0),
      play: [HC],
      ptsT: 'Each chapter', pts: [['🔥', 'Each flame left when you win', '+20'], ['💗', 'Each Grumbler you warm', '+10'], ['🛤️', 'Each second they walk your road', '+2']],
      tips: [['🐍', 'Bend the road like a snake. More bends, more time to warm them.'], ['🔄', 'Match the elements: water beats heat, heat beats leaf, leaf beats wind, wind beats water.']]},
    'creatursue': {   /* src: CreatursueEngine score ((10 a photo + 5 a star + 100 a finished page) × size (Medium 1.25; Large 1.5 + Huge 2 are not open yet → put them here when they are) × LEVELS mult (Wild Rainforest 2.5, cs-r6)) · photoStars (moving or mid-act = 3) · a finished page is worth 100 in the engine, but Creatursue.html scoreNow sends pages: 0, so it is not told here */
      by: 'The explorer\'s field notes', mat: 'field', show: 'rows', hook: 'Snap 3-star photos: 25 each, not 15',
      art: '<path d="M8 40q-2-22 18-26 20-3 25 12 2 8-6 9 2 14-14 14-6 0-6-5 0-4 5-4" fill="#7DB352"/><path d="M22 14l5-8 6 7 6-6 3 8" fill="#A9D77C"/><circle cx="39" cy="23" r="6.5" fill="#fff"/><path d="M40 23h.1" stroke-width="5"/><path d="M34 34q7 2 13-1" fill="none"/>',
      play: [['🌿', 'Wild Rainforest', 'points ×2.5'], ['🗺️', 'Medium map', 'points ×1.25']],
      ptsT: 'On safari', pts: [['📸', 'A photo with 1 star', '15'], ['🌟', 'A photo with 2 stars', '20'], ['🏅', 'A photo with 3 stars', '25']],
      tips: [['🐾', 'Tiptoe or crouch. Running scares them away.'], ['📷', 'Whole body, in the middle, doing something fun = 3 stars.'], ['🐒', 'Catch an animal while it moves: always 3 stars. Photos never run out!']]},
    'globearth': {   /* src: GlobearthEngine points (first try 100, then 80 · 60 …, −20 a hint, never under 20; a miss up to 40 when close) · ASK 5 · 6 · 8 places a round · play.js questions 50 / 25 / 10, a table or ride done 50 · GlobearthLevels MULT Hard ×1.5 · Extreme ×2 · Hardcore ×3 (ge-r17) · daily.js 100 · 85 · 70 · 55 · 40 */
      by: 'Zirky\'s field note', mat: 'strata', show: 'rows', hook: 'Right place, first flag: 100 points',
      art: '<circle cx="30" cy="32" r="22" fill="#4D9BCB"/><path d="M12 24q8-14 20-12l12 8-6 10-8 2-4 12q-10-6-14-20z" fill="#7DBB57"/><path d="M24 26l7-13 8 13z" fill="#B0805A"/><path d="M28 19l3-6 4 6-3 2z" fill="#fff" stroke-width="1.6"/><path d="M40 44q6-6 9-2" fill="none"/>',
      play: [['🏆', 'Extreme Earth Hunt', 'up to 100 a place'], ['💀', 'Hardcore', 'points ×3, one life']], till: 'Basic has 5 places and hot and cold help. Start there.',
      ptsT: 'On the globe', pts: [['🚩', 'Found with the first flag', '+100'], ['🚩', 'Found with the second flag', '+80'], ['❓', 'Question right, first try', '+50'], ['🧪', 'A table or a ride finished', '+50'], ['🔥', 'Missed, but close', 'up to +40'], ['💡', 'A hint', '−20']],
      tips: [['🔎', 'Come closer before you tap Check here. Small places are easy to miss.'], ['📖', 'Read both clues. They tell you hot or cold, wet or dry, high or low.'], ['🧭', 'Visit places in Explore first. Then you know them in the Hunt.']]},
    'gearide': {   /* src: Flingfort.html pointsOf: arena points × 10 + place 200 · 100 · 50, × level 1 · 1.3 · 1.6 · 2 · 2.5 · 3. Arena points (FlingfortMatch): hit or ram 1 · break 2 · wind down 3 · double in the last 30 seconds. Friends and star rings have no score */
      by: 'The clock smith\'s note', mat: 'gear', show: 'rows', hook: 'Save three shots for the last 30 seconds',
      art: '<path d="M26 4h8l2 7 6 3 7-3 5 7-5 5v7l5 5-5 7-7-3-6 3-2 7h-8l-2-7-6-3-7 3-5-7 5-5v-7l-5-5 5-7 7 3 6-3z" fill="#D9A441"/><circle cx="30" cy="28" r="10" fill="#2E2A6B"/><path d="M30 20v8l5 4" fill="none" stroke="#FFE9AE"/>',
      play: [['⚙️', 'Arena match', 'the only one with a score'], ['💀', 'Hardcore rivals', 'points ×3']], till: 'Play the highest rivals you can still beat. Each level up gives more points.',
      ptsT: 'In the arena', pts: [['🎯', 'A hit or a crash', '+10'], ['🔩', 'You break a part', '+20'], ['🌀', 'Its spring runs down', '+30'], ['⏰', 'The last 30 seconds', 'all ×2'], ['🥇', 'First, second, third', '+200, 100, 50']],
      tips: [['❄️', 'Ice first, then a second hit. Frozen metal breaks at once.'], ['🧂', 'Rust keeps eating by itself. Fling it and ride on to the next rival.'], ['🔧', 'Your own parts broken? Ride through a workshop before you fight again.']]},
    'stellore': {   /* src: Stellore.html scoreNow: 100 a night · 2 a little star home · 20 a world · 100 a star · 300 a nebula · 1,000 a galaxy · won: 100 for each light left · Hardcore ×3 · only Classic 50 is saved (a story chapter never is) */
      by: 'Professor Prisma\'s star log', mat: 'orbit', show: 'rows', hook: 'Fuse a whole galaxy: 1,000 points',
      art: '<circle cx="30" cy="30" r="13" fill="#B79BFF"/><ellipse cx="30" cy="30" rx="25" ry="8" fill="none" transform="rotate(-20 30 30)"/><path d="M48 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFD95A" stroke-width="1.6"/><circle cx="25" cy="26" r="2.6" fill="#fff" stroke="none"/>',
      play: [['🌌', 'Classic 50', 'the only one with a score'], ['💀', 'Hardcore', 'points ×3, one light']], till: 'Learn the maze in the story Follow Pip first. It has no score.',
      ptsT: 'On your sky', pts: [['🌙', 'A night done', '+100'], ['🪐', 'A world', '+20'], ['⭐', 'A star', '+100'], ['☁️', 'A nebula', '+300'], ['🌌', 'A galaxy', '+1,000'], ['❤️', 'A light left when you win', '+100']],
      tips: [['🌀', 'A longer road gives your towers more time. Look at the steps before you ring.'], ['📖', 'Pick a star in the recipe book. Then keep the rocks it needs.'], ['✨', 'Save stardust for new rocks when nothing on your bench fits.']]},
    'numbrew': {   /* src: Numbrew LV (pts 10 · 15 · 20 · 25 · 30 · 40, fast up to 5 · 10 · 15, st = 3 in a row 5 · 10 · 15, hint −5 / −10) + served() · Café rush tip ×2 … ×4 */
      by: 'Olmo\'s sniffed-out secret', mat: 'brew', show: 'rows', hook: 'Brew the Full 20 and keep your streak',
      art: '<path d="M24 8h12v12q12 6 12 20 0 12-12 12H24q-12 0-12-12 0-14 12-20z" fill="#2FB6B0"/><path d="M22 4h16v6H22z" fill="#A8743C"/><rect x="17" y="29" width="26" height="16" rx="3" fill="#FFF4DA"/><path d="M23 34q5-3 4 1l-5 6h6M37 41v-8l-5 5h7" fill="none"/>',
      play: [['☕', 'Classic, Full 20', 'more orders, more points'], ['💀', 'Hardcore', '40 an order']], till: 'Play the highest level where you still get most orders right.',
      ptsT: 'For each order', pts: [['🧪', 'A perfect Basic order', '+10'], ['🧪', 'A perfect Hardcore order', '+40'], ['⚡', 'Fast: under 15 seconds', 'up to +15'], ['🔥', 'Every 3 right in a row', '+5 to +15'], ['💡', 'A hint', '−5 to −10']],
      tips: [['✖️', 'Look for 3 × 8, 4 × 6 or 2 × 12 first. Then build the two parts.'], ['🔥', 'A hint or a skip breaks your streak. Change one sign and try again.'], ['🛒', 'In Café rush pass only what you cannot solve. The tip grows for someone else.']]},
    'pultrick': {   /* src: PultrickEngine score (200 + 400 pull + 400 wheels, both against the best rig) · scoreOf (light = 200 + 800 pull) · guessScore (within 10 % 1,000 · 25 % 700 · −100 a new guess) · Pultrick.html win: rig A / B 1,000 first try, 700 second */
      by: 'Tack\'s rope note', mat: 'rig', show: 'rows', hook: 'Best rig = 1,000 points on every job',
      art: '<path d="M4 6h52v7H4z" fill="#B98350"/><path d="M30 13v7"/><circle cx="30" cy="34" r="15" fill="#E2AE70"/><circle cx="30" cy="34" r="4" fill="#E2B04A"/><path d="M15 34v20M45 34v20" stroke="#D2AC6E" stroke-width="4"/><path d="M24 29h.1M36 29h.1" stroke-width="4"/><path d="M26 42q4 3 8 0" fill="none"/>',
      play: [['🪝', 'Any job', 'every one pays up to 1,000']], till: 'Play a job again to beat your own rig.',
      ptsT: 'For each job', pts: [['🪶', 'As light as the best pull', '+400'], ['🛞', 'As few wheels as the best rig', '+400'], ['📦', 'The load is up', '+200'], ['🅰️', 'Right rig, first try', '1,000'], ['🤔', 'A guess very close to the pull', '1,000']],
      tips: [['🪢', 'Count the ropes that hold the load. More ropes, lighter pull.'], ['📐', 'Hang wheels so the ropes run straight. Crooked ropes pull harder.'], ['🛞', 'Lift it, then try again with one wheel less.']]},
    'gridrone': {   /* src: GridroneEngine score (100 × (1 + 0.5 a level) a right call − 20 a wrong one; Hardcore = 300) · rescue 100, 150 on the two top levels */
      by: 'Grandma Mira\'s chart note', mat: 'chart', show: 'rows', hook: 'Hardcore calls: 300 each, not 100',
      art: '<path d="M13 14L24 26M47 14L36 26" stroke-width="4"/><path d="M4 13h18M38 13h18" stroke="#1F7A8C" stroke-width="5"/><rect x="13" y="23" width="34" height="24" rx="11" fill="#FFD977"/><rect x="18" y="28" width="24" height="12" rx="6" fill="#0F3D46"/><path d="M25 34h.1M35 34h.1" stroke="#8FF0E0" stroke-width="5"/><path d="M20 47l-4 7M40 47l4 7"/>',
      play: [['💀', 'Hardcore', 'each right call 300']], till: 'Every level is open. Practise lower first, then go up.',
      ptsT: 'On the radio', pts: [['📡', 'A right call on level 1', '+100'], ['📡', 'A right call on Hardcore', '+300'], ['🛟', 'Save a raft', '+100 to +150'], ['❌', 'A wrong call', '−20']],
      tips: [['↔️', 'Read across first, then up. Say it: letter, then number.'], ['🔍', 'Fly closer before you call. A wrong call costs 20.']]},
    'avatarealm': {   /* src: AvataRealm showResult (stars × 100 × MULT (L = 2) — only when you pick the map size yourself) · stars: win + House level 2 + under PAR (S 10 · M 14 · L 18 minutes) */
      by: 'The mayor\'s battle orders', mat: 'realm', show: 'rows', hook: 'Pick the Large map: points ×2',
      art: '<path d="M8 10q22-9 44 0v18q0 20-22 28Q8 48 8 28z" fill="#1F418F"/><path d="M17 34l-3-16 9 7 7-12 7 12 9-7-3 16z" fill="#FFD23F"/><path d="M17 40h26" stroke="#FFD23F" stroke-width="4"/>',
      play: [['🗺️', 'Large map', 'points ×2']], till: 'Every level pays the same, so choose one you can win.',
      ptsT: 'Each star is 100', pts: [['🏆', 'Win the realm', '⭐'], ['🏠', 'House at level 2 or more', '⭐'], ['⏱️', 'Large map under 18 minutes', '⭐']],
      tips: [['🏠', 'Upgrade your House early. It is a star and it helps you grow.'], ['⚔️', 'March as soon as your squad is ready. Don\'t wait for the clock.']]},
    'avateer': {   /* src: no points in Avateer (nothing is sent to the score book) — the guide says what fills the journal: AvateerFarmUI quests · fish / bug / bird / plant pages */
      by: 'Pudding\'s journal tip', mat: 'rattan', show: 'rows', top: 'Best way to play', playT: 'There is no score here. Fill your', hook: 'No points here: fill your journal!',
      art: '<path d="M12 20q-10 0-8 14 2 9 10 6M48 20q10 0 8 14-2 9-10 6" fill="#A9BCD6"/><path d="M12 26Q12 7 30 7t18 19q0 12-9 15-1 13-9 13-5 0-5-4 0-3 4-3 1-3 0-6-17-2-17-15z" fill="#BFD0E6"/><path d="M22 24h.1M38 24h.1" stroke-width="5"/>',
      play: [['📔', 'Journal', 'fish, bugs, birds and plants']],
      ptsT: 'What fills it', pts: [['✉️', 'Help someone', 'a quest'], ['🎣', 'Catch a new fish', 'a page'], ['🐞', 'Look at bugs and birds', 'a sketch'], ['🌱', 'Grow and pick plants', 'a sketch']],
      tips: [['🗣️', 'Talk to everyone on the island. They give you the quests.'], ['🐘', 'Take your time. Pudding likes slow walks.']]},
    /* ---------- games with their own menu (no GF.cover): the page includes BestGuide itself, MENUS below puts the note ---------- */
    'tdstories': {   /* src: TDBook_dragon / _farmer (enemy points · a farm wave 40, perfect 80 · won: 25–30 a heart left) × L.mult (Hardcore 3) */
      by: 'The storybook\'s secret page', mat: 'tale', show: 'rows', hook: 'Finish a chapter with all your hearts',
      art: '<path d="M12 38q-2-24 20-28l-2-6 9 5q13 4 13 17-2 6-14 6 5 8 2 20H18q-6-5-6-14z" fill="#E5484D"/><path d="M22 30q7 4 6 22H20q-5-12 2-22z" fill="#FFD977"/><path d="M36 18h.1" stroke-width="6"/><path d="M39 26q6 2 11-1" fill="none"/>',
      play: [HC],
      ptsT: 'In the chapters', pts: [['❤️', 'Each heart left when you win', '+25 to +30'], ['🌟', 'Farm: a perfect wave', '+80'], ['🌊', 'Farm: a wave is over', '+40'], ['👋', 'Each visitor sent home', 'more for big ones']],
      tips: [['🚪', 'Stop them near the start of the path. Your hearts stay safe.'], ['⬆️', 'Make one hero strong first, then help the others.'], ['📖', 'Later chapters have more visitors, so more points.']]},
    'pose-party': {   /* src: PoseParty poseResult (match % × 10 · Hardcore × 3) · dance GRADES 300 / 200 / 100 × comboX (5 = 2 · 10 = 3 · 20 = 4) */
      by: 'The Flashbox photo tip', mat: 'film', show: 'rows', hook: 'Dance chain: 20 in a row pays ×4',
      art: '<rect x="6" y="17" width="48" height="34" rx="7" fill="#8E1430"/><path d="M20 17l4-8h12l4 8z" fill="#E8B94A"/><circle cx="30" cy="34" r="13" fill="#fff"/><circle cx="48" cy="24" r="2.5" fill="#FFE9A0"/>' + F(0, 0),
      play: [['💃', 'Dance chain', 'combos up to ×4'], HC],
      ptsT: 'Each pose', pts: [['🎯', 'Classic: a 90% match', '900'], ['🌟', 'Dance: Perfect', '300'], ['✨', 'Dance: Great', '200'], ['🔥', 'Dance: 5, 10, 20 in a row', '×2, ×3, ×4']],
      tips: [['📏', 'Step back until your whole body is in the picture.'], ['🧊', 'Hold the pose still when it counts down.']]},
    'artifactory': {   /* src: Artifactory AF.scoreFor ((1 − error) × 1,000 × LEVELS mult 1–6 + 2 a second under 120) — blueprint orders only */
      by: 'The workshop blueprint', mat: 'shop', show: 'rows', hook: 'Copy the blueprint: up to 1,000',
      art: '<path d="M34 7l18 18-7 7-6-6-24 27-8-8 27-24-6-6z" fill="#C9D4E2"/><path d="M29 28l6 6-20 20-8-8z" fill="#C97F14"/>',
      play: [['📘', 'Blueprints', 'only these have a score'], ['💀', 'Hardcore', 'points ×6']],
      ptsT: 'Each thing you make', pts: [['🎯', 'Exactly like the plan', '1,000'], ['👌', '90% like the plan', '900'], ['⏱️', 'Each second under 2 minutes', '+2']],
      tips: [['🐢', 'Cut a little at a time. You can take more off, but not put it back.'], ['👀', 'Follow the line on the blueprint, not your guess.']]},
    'pokadif': {   /* src: Pokadif picturePoints (100 a find + 4 a second saved − 15 a wrong poke − 40 a hint) × (1 + 0.25 a level) × Hardcore 3 · arcadeScore (picture 250 · finish 1,000 + 20 a second) */
      by: 'The detective\'s case card', mat: 'case', show: 'rows', hook: 'Finish the Photo Hunt Arcade: +1,000',
      art: '<path d="M37 37l17 17" stroke-width="8"/><circle cx="25" cy="25" r="19" fill="#D9F2FF"/><path d="M13 20q3-7 10-8" fill="none" stroke="#fff" stroke-width="4"/>' + F(-5, -5),
      play: [HC, ['⏱️', 'Photo Hunt Arcade', 'the biggest prizes']],
      ptsT: 'On the case', pts: [['🏁', 'Arcade: reach the finish', '+1,000'], ['🖼️', 'Arcade: each picture done', '+250'], ['🔍', 'Each change you find', '+100'], ['👆', 'A wrong poke', '−15'], ['💡', 'A hint', '−40']],
      tips: [['🧱', 'Look in strips: top to bottom, left to right.'], ['🙅', 'Not sure? Look again. Wild poking costs points.']]}
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const log = k => { try { root.GF && GF.LOG && GF.LOG.push(k); } catch(e){} };
  const face = G => '<span class="bsg-face">' + (G.art ? G.art.indexOf('<svg') === 0 ? G.art : '<svg viewBox="0 0 60 60" aria-hidden="true" stroke="#2A1E3A" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">' + G.art + '</svg>' : esc(G.ic || '🥇')) + '</span>';
  const cls = G => 'bsg-' + G.mat + (G.raw ? '' : ' bsg-p');
  function body(G){
    const till = G.till || (G.play.some(p => p[1] === 'Hardcore') ? TILL : '');
    const pts = G.show === 'bubbles'
      ? '<div class="bsg-bub">' + G.pts.map(p => '<span><b class="bsg-n" style="--s:' + (p[3] || 0) + '">' + esc(p[2]) + '</b>' + esc(p[1]) + '</span>').join('') + '</div>'
      : '<div class="bsg-rows">' + G.pts.map(p => '<div><i>' + esc(p[0]) + '</i><span>' + esc(p[1]) + '</span><b class="bsg-n">' + esc(p[2]) + '</b></div>').join('') + '</div>';
    return '<div class="bsg-hd">' + face(G) + '<h2>' + esc(G.by) + '</h2></div><div class="bsg-cols">' +
      '<div><h3>' + esc(G.playT || 'For your best score, play') + '</h3><div class="bsg-play">' + G.play.map(p => '<span><i>' + esc(p[0]) + '</i><span><b>' + esc(p[1]) + '</b><em>' + esc(p[2]) + '</em></span></span>').join('') + '</div>' + (till ? '<p class="bsg-till">' + esc(till) + '</p>' : '') + '</div>' +
      '<div class="bsg-sec"><h3>' + esc(G.ptsT || 'What gives points') + '</h3>' + pts + '</div>' +
      '<div class="bsg-sec"><ul class="bsg-tips">' + G.tips.map(t => '<li><i>' + esc(t[0]) + '</i><span>' + esc(t[1]) + '</span></li>').join('') + '</ul></div></div>';
  }
  function close(){ document.body.classList.remove('bsg-open'); document.querySelectorAll('.bsg-sheet').forEach(s => { s.remove(); if(s._back) try { s._back.focus({preventScroll: true}); } catch(e){} }); document.removeEventListener('keydown', onKey, true); }
  function onKey(e){ if(e.key === 'Escape'){ e.stopPropagation(); close(); } }
  function open(id, host){
    const G = GUIDES[id]; if(!G) return null; close();
    const s = document.createElement('div'); s.className = 'bsg-sheet ' + cls(G); s._back = document.activeElement;
    s.innerHTML = '<div class="bsg-card ' + cls(G) + '" role="dialog" aria-modal="true" aria-label="' + esc(G.by) + '"><button class="bsg-x" data-sound="tap" aria-label="Close">✕</button>' + body(G) + '</div>';
    s.onclick = e => { if(e.target === s) close(); }; s.querySelector('.bsg-x').onclick = close;
    (host || document.body).appendChild(s); document.body.classList.add('bsg-open'); document.addEventListener('keydown', onKey, true); s.querySelector('.bsg-x').focus({preventScroll: true}); log('bsg:open:' + id); return s;
  }
  function note(k, host){
    const G = GUIDES[k], n = document.createElement('button'); n.type = 'button'; n.className = 'bsg-note ' + cls(G); n.dataset.guide = k; n.setAttribute('data-sound', 'tap'); n.setAttribute('aria-label', (G.top || 'Best score') + ' guide: ' + G.hook);
    n.innerHTML = face(G) + '<span class="bsg-tx"><b>' + esc(G.top || 'Best score') + '</b><small>' + esc(G.hook) + '</small></span><span class="bsg-go">Show me</span>';
    n.onclick = () => open(k, host); return n;
  }
  /* the note on a cover: over the 📖 | 🏆 row; when the panel has no room left it becomes the third button of that row */
  function cover(C, id){
    const el = C.el, row = el.querySelector('.gf-help') && el.querySelector('.gf-help').parentNode, panel = el.querySelector('.gf-panel'); if(!row) return;
    let n = null;
    const fit = () => {
      if(!n || !panel.clientHeight) return;
      row.classList.remove('bsg-3'); row.parentNode.insertBefore(n, row);
      const art = el.querySelector('.gf-art');
      if(el.classList.contains('cl') || el.classList.contains('gf-mcs') || panel.scrollHeight > panel.clientHeight + 1 || panel.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom + 1 || (art && el.clientHeight > el.clientWidth && art.clientHeight < el.clientHeight * 0.42)){ row.classList.add('bsg-3'); row.insertBefore(n, row.lastElementChild); }
    };
    const paint = () => {
      const k = C.gameId || id, G = GUIDES[k]; if(n) n.remove(); n = null; row.classList.remove('bsg-3'); if(!G) return;
      n = note(k, el); fit();
    };
    paint(); let last = C.gameId; C.onChange(() => { if(C.gameId !== last){ last = C.gameId; paint(); } else fit(); });
    const rs = () => { if(C.destroyed || !el.isConnected) root.removeEventListener('resize', rs); else fit(); };
    root.addEventListener('resize', rs); ['saves', 'show'].forEach(k => { const f = C[k]; if(f) C[k] = function(){ const r = f.apply(C, arguments); requestAnimationFrame(fit); return r; }; });   /* a Continue button takes room → fit again */ requestAnimationFrame(fit); try { document.fonts.ready.then(fit); } catch(e){}
    C.guide = () => open(C.gameId || id, el);
  }
  /* 📖 games with their own menu page: the note goes in front of this element (the page includes BestGuide itself, then calls BestGuide.menu(id)) */
  const MENUS = {tdstories: '#scr-menu .rules', 'pose-party': '#scr-menu .card.who ~ .card', artifactory: '#scr-menu .af-areas', pokadif: '#mode-list'};
  function menu(id){ const at = document.querySelector(MENUS[id]); if(!at || document.querySelector('.bsg-menu')) return; const n = note(id, document.body); n.classList.add('bsg-menu'); at.parentNode.insertBefore(n, at); }
  root.BestGuide = {GUIDES, MENUS, open, close, cover, menu, VERSION: 'bs-1'};
})(window);
