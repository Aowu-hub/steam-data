
/* 🧩 GOpalm — MAGIC TRICKS book (gp-r5, ⚫⚪ GOpalm chat) — born split: GOpalm_tricks.html (GameParts.need('GOpalm_tricks')).
   Real Go puzzles (tsumego) for kids. Every trick is a small real board: YOU are ⚫ black and play first; 🐦‍⬛ Cawdini (⚪) answers with his best move.
   Goals:  🎯 take  — palm the marked ⚪ stone within k of your moves (he runs, connects, takes back — whatever is best for him)
           🛟 save  — your marked ⚫ group reaches 3 breathing holes within k of your moves (and is never palmed on the way)
           👀 eyes  — your marked ⚫ group gets 2 real eyes (2 points ⚪ can never play) within k of your moves = alive forever
   The JUDGE is a small exact search (minimax over the points near the marked group, every legal answer tried), so ANY right move counts —
   not just the book's answer — and a wrong move is caught at once (he shows why). The same search finds 🐰 Hopdini's hint and Cawdini's answer.
   DOM-free: node tests load this file alone (window = {} is enough).
   📖 gp-r7: a SECOND book per level (BOOKS2, vol 2) — book(lvl, vol) · books(vol) · all() = both books (each trick knows lvl + vol).
   📖 gp-r10: a THIRD book per level (BOOKS3, vol 3) — VOLS = 3 · all() = the 3 books (108 tricks).
   window.GpTricks = {ROUND, VOLS, BOOKS, BOOKS2, BOOKS3, GOALS, all(), byId(id), book(lvl, vol), parse(t), daily(dateKey), judgeFor(t) → {goalMet, lost, wins, good, reply, need}, hooks(t)} */
window.GpTricks = (function(){
  const ROUND = 'gp-r10';
  const GOALS = {
    take: {icon: '🎯', name: 'Take', say: k => 'Palm the glowing ⚪ stone' + (k > 1 ? ' in ' + k + ' moves' : ' in 1 move')},
    save: {icon: '🛟', name: 'Save', say: k => 'Save your glowing ⚫ stones — 3 breathing holes' + (k > 1 ? ' in ' + k + ' moves' : '')},
    eyes: {icon: '👀', name: 'Two eyes', say: k => 'Give your glowing ⚫ group 2 eyes' + (k > 1 ? ' in ' + k + ' moves' : '') + ' — alive forever'}
  };
  // ---------------- the book: rows top → bottom · X = ⚫ you · O = ⚪ Cawdini · x / o = the marked stone (the one the trick is about) · . = empty ----------------
  // lvl = the book (0 🌱 … 5 💀) · k = your moves · tip = Hopdini's line after it is solved (the real Go idea, kid words)
  const BOOKS = [
    {lvl: 0, name: 'First Tricks', tricks: [
      {id: 'b1', goal: 'take', k: 1, name: 'One hole left', tip: 'A stone with 1 breathing hole is in ATARI — fill the hole and it is palmed!', rows: [
        '.....',
        '..X..',
        '.XoX.',
        '.....',
        '.....']},
      {id: 'b2', goal: 'take', k: 1, name: 'Side by side', tip: 'Two stones share their holes — 1 hole left for both, so 1 stone palms both!', rows: [
        '..ooX',
        '.XXX.',
        '.....',
        '.....',
        '.....']},
      {id: 'b3', goal: 'take', k: 1, name: 'Corner trap', tip: 'A corner stone has only 2 holes — the corner is a dangerous place to be.', rows: [
        'o....',
        'X....',
        '.....',
        '.....',
        '.....']},
      {id: 'b4', goal: 'save', k: 1, name: 'Run away!', tip: 'In atari? Stretch out into the open — more breathing holes!', rows: [
        '.....',
        '.....',
        '.OxO.',
        '..O..',
        '.....']},
      {id: 'b5', goal: 'take', k: 1, name: 'The big one', tip: 'Two stones in atari — palm the BIGGER group first!', rows: [
        'X.ooX',
        '.XXX.',
        '.....',
        'OX...',
        'X....']},
      {id: 'b6', goal: 'save', k: 1, name: 'Join the family', tip: 'Connect to your friends — together you have many holes.', rows: [
        '.....',
        '.X.X.',
        '.OxO.',
        '..O..',
        '.....']}
    ]},
    {lvl: 1, name: 'Atari Tricks', tricks: [
      {id: 'j1', goal: 'take', k: 2, name: 'Edge net', tip: 'The edge has no holes — chase him into it!', rows: [
        '......',
        '...X.o',
        '.....X',
        '......',
        '......',
        '......']},
      {id: 'j2', goal: 'take', k: 2, name: 'Bottom trap', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '......',
        '......',
        '......',
        '...OXX',
        '....X.',
        '....o.']},
      {id: 'j3', goal: 'take', k: 2, name: 'Two-step palm', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '..XoO.',
        '....X.',
        '......',
        '......',
        '......',
        '......']},
      {id: 'j4', goal: 'save', k: 1, name: 'Step down', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '...Ox.',
        '..OO..',
        '......',
        '......',
        '......',
        '......']},
      {id: 'j5', goal: 'save', k: 1, name: 'Slide down the side', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        'XO....',
        'x.O...',
        'XO....',
        '......',
        '......',
        '......']},
      {id: 'j6', goal: 'eyes', k: 1, name: 'Three in a row', tip: 'Three empty points in a row: play the MIDDLE — two eyes appear!', rows: [
        '......',
        '......',
        '......',
        'OOOOOO',
        'XXxXXO',
        'X...XO']}
    ]},
    {lvl: 2, name: 'Nets and Chases', tricks: [
      {id: 'i1', goal: 'take', k: 3, name: 'The long chase', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        '....O.X',
        '....X..',
        '.....o.']},
      {id: 'i2', goal: 'take', k: 3, name: 'Edge chase', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        '..O..OX',
        '.......',
        '...Xo..']},
      {id: 'i3', goal: 'save', k: 2, name: 'Run to a friend', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        'OO.....',
        'x......',
        'O......',
        '..X....',
        '.......',
        '.......',
        '.......']},
      {id: 'i4', goal: 'eyes', k: 1, name: 'Kick out the guest', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        '.XxXXXO',
        'X..O.XO']},
      {id: 'i5', goal: 'take', k: 2, name: 'Squeeze', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '......',
        '......',
        '......',
        '....O.',
        '..XOXX',
        '..Xo..']},
      {id: 'i6', goal: 'eyes', k: 1, name: 'Room for two', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '......',
        '......',
        '......',
        'OOOOOO',
        'XXxXXX',
        'X.O..X']}
    ]},
    {lvl: 3, name: 'Deep Reading', tricks: [
      {id: 'h1', goal: 'take', k: 3, name: 'Through the gap', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '......O',
        '....OX.',
        '...XXo.',
        '.......',
        '...X...',
        '.......',
        '.......']},
      {id: 'h2', goal: 'take', k: 3, name: 'Crow in a cage', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        '....O.X',
        '...X.X.',
        '.....o.',
        '.....X.']},
      {id: 'h3', goal: 'save', k: 2, name: 'Out of the box', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        '.......',
        '...OO.O',
        '...O.xO']},
      {id: 'h4', goal: 'eyes', k: 2, name: 'Build a house', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XXxXXXO',
        'X.....X']},
      {id: 'h5', goal: 'save', k: 2, name: 'Top-edge escape', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '..OxO.',
        '..O..X',
        '......',
        '......',
        '......',
        '......']},
      {id: 'h6', goal: 'take', k: 3, name: 'Pinned down', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        '...O..X',
        '....XoO',
        '.......']}
    ]},
    {lvl: 4, name: 'Master Moves', tricks: [
      {id: 'e1', goal: 'take', k: 4, name: 'Four-move palm', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        '..O....',
        'X..O...',
        '.oX....',
        '.......']},
      {id: 'e2', goal: 'take', k: 4, name: 'Grand chase', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '...OX..',
        '..Xo...',
        '.X.....',
        '...X.X.',
        '.......',
        '.......',
        '.......']},
      {id: 'e3', goal: 'save', k: 3, name: 'Great escape', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        '.......',
        '..X.O.O',
        '..O.XxX']},
      {id: 'e4', goal: 'eyes', k: 2, name: 'Corner castle', tip: 'The corner is a free wall — split your room in two and both holes are eyes!', rows: [   // gp-r13: new board (the old one was h4 mirrored); same id, so stars stay
        '.......',
        '.......',
        '.......',
        'OOOOO..',
        'XXXxO..',
        '...XO..',
        '..XXO..']},
      {id: 'e5', goal: 'eyes', k: 2, name: 'Fix the hole', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'Xx.XXXO',
        '.X.O.XO']},
      {id: 'e6', goal: 'save', k: 3, name: 'Corner breakout', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.xO....',
        'O......',
        'OO.O...',
        '.......',
        '.......',
        '.......',
        '.......']}
    ]},
    {lvl: 5, name: 'Grand Illusions', tricks: [
      {id: 'x1', goal: 'take', k: 4, name: 'The vanishing crow', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        'O.o.X..',
        '...XX..',
        'XXO....',
        '.......',
        '.......',
        '.......',
        '.......']},
      {id: 'x2', goal: 'take', k: 4, name: 'Four-step net', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '....X.X',
        '......o',
        '.......',
        '....X..',
        '.......']},
      {id: 'x3', goal: 'eyes', k: 3, name: 'Long house', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'OxXXXXX',
        'X..O..X']},
      {id: 'x4', goal: 'eyes', k: 3, name: 'Two guests', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'Xx.XXXX',
        '.OO...X']},
      {id: 'x5', goal: 'save', k: 3, name: 'Walled in', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.......',
        '.......',
        '.......',
        '....O..',
        '......O',
        '....OxO',
        '....OXO']},
      {id: 'x6', goal: 'save', k: 3, name: 'Corner squeeze', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        'Xx.O...',
        'O......',
        'OO.X...',
        '.......',
        '.......',
        '.......',
        '.......']}
    ]}
  ];

  // 📖 2 — the SECOND trick book per level (gp-r7, Aowu ⭐ 2026-12-04): same 6 levels, 6 new tricks each (ids <letter>7…12) · opens after 4 solved in 📖 1 of that level
  // (picked with Test Harness/rounds/gp-r7/pick_book2.js from gen_tricks / gen_eyes — never a turned / mirrored copy of a 📖 1 board · checked by rounds/gp-r5/verify_tricks.js)
  const BOOKS2 = [
    {lvl: 0, vol: 2, name: 'Sleight of Hand', tricks: [
      {id: 'b7', goal: 'take', k: 1, name: 'Edge snake', tip: 'A long line with 1 hole is still in atari — fill the hole!', rows: [
        '.....',
        '.....',
        '.....',
        'XXX..',
        'ooo.X']},
      {id: 'b8', goal: 'take', k: 1, name: 'No-room move', tip: 'No room for your stone? If it PALMS his stones, it is allowed — his go, yours breathes!', rows: [
        '.....',
        '.....',
        'XX...',
        'oOX..',
        '.OX..']},
      {id: 'b9', goal: 'take', k: 1, name: 'Long tail', tip: 'Count his holes — three stones with 1 hole left are in atari!', rows: [
        '..X..',
        '.XoX.',
        '.XoX.',
        '.XoX.',
        '.....']},
      {id: 'b10', goal: 'take', k: 1, name: 'Pair in a box', tip: 'Two stones, one hole — fill it and both are palmed.', rows: [
        '.....',
        '.XX..',
        'XooX.',
        '.X...',
        '.....']},
      {id: 'b11', goal: 'save', k: 1, name: 'Slide along the edge', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.....',
        '.....',
        '..O..',
        '..OO.',
        '..x..']},
      {id: 'b12', goal: 'save', k: 1, name: 'Which way?', tip: 'Two ways to run? Count the holes each way — pick the one with MORE.', rows: [
        '.....',
        '.O...',
        'O....',
        'Ox.O.',
        '.O.O.']}
    ]},
    {lvl: 1, vol: 2, name: 'Double Lifts', tricks: [
      {id: 'j7', goal: 'take', k: 2, name: 'Corner chase', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '......',
        '....Xo',
        '...XO.',
        '...X.X',
        '......',
        '......']},
      {id: 'j8', goal: 'take', k: 2, name: 'Edge wall', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '......',
        '.....X',
        '.....X',
        '...X.O',
        '....Xo',
        '......']},
      {id: 'j9', goal: 'take', k: 2, name: 'Bottom-row squeeze', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '......',
        '......',
        '......',
        '...XO.',
        '...XX.',
        '...OOo']},
      {id: 'j10', goal: 'save', k: 1, name: 'Drop down', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '...OOO',
        '.....x',
        '...OO.',
        '...O.X',
        '......',
        '......']},
      {id: 'j11', goal: 'save', k: 1, name: 'Down the middle', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.O.xOO',
        '......',
        '.O..OO',
        '......',
        '......',
        '......']},
      {id: 'j12', goal: 'eyes', k: 1, name: 'Middle magic', tip: 'Three empty points in a row: play the MIDDLE — two eyes appear!', rows: [
        '......',
        '......',
        '......',
        'OOOOOO',
        'XxXXXX',
        '...X.X']}
    ]},
    {lvl: 2, vol: 2, name: 'Cups and Balls', tricks: [
      {id: 'i7', goal: 'take', k: 3, name: 'Under the net', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        '....X..',
        '...XXO.',
        '...OXX.',
        '...o.O.']},
      {id: 'i8', goal: 'take', k: 3, name: 'Side squeeze', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        '.....X.',
        '...XXoO',
        '....XO.',
        '...X...']},
      {id: 'i9', goal: 'take', k: 2, name: 'Top trap', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '...XX.',
        '..XoO.',
        '....XX',
        '......',
        '......',
        '......']},
      {id: 'i10', goal: 'save', k: 2, name: 'Climb out', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.......',
        '....X.O',
        '......x',
        '....OXX',
        '....OOO',
        '.....O.',
        '.......']},
      {id: 'i11', goal: 'eyes', k: 1, name: 'Wide house', tip: 'Three empty points in a row: play the MIDDLE — two eyes appear!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XxXXXXX',
        '.XX...X']},
      {id: 'i12', goal: 'eyes', k: 1, name: 'Snug house', tip: 'Three empty points in a row: play the MIDDLE — two eyes appear!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XXxXXXO',
        'XX...XO']}
    ]},
    {lvl: 3, vol: 2, name: 'Mind Reading', tricks: [
      {id: 'h7', goal: 'take', k: 3, name: 'Edge squeeze', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        '.......',
        'XOO....',
        '..X....',
        'oOX....',
        '.X.X...']},
      {id: 'h8', goal: 'take', k: 3, name: 'The ladder', tip: 'A ladder: keep him in atari every move — the edge (or your wall) catches him at the end.', rows: [
        '.......',
        '.......',
        'O......',
        '.XX....',
        'XoO....',
        '..X....',
        '...X...']},
      {id: 'h9', goal: 'take', k: 3, name: 'Top net', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '...O...',
        'Oo.....',
        'XOXX...',
        'XX.....',
        '.......',
        '.......',
        '.......']},
      {id: 'h10', goal: 'save', k: 2, name: 'Corner escape', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '....xO.',
        '....XOX',
        '..OOO..',
        '...O...',
        '.......',
        '.......',
        '.......']},
      {id: 'h11', goal: 'save', k: 2, name: 'Out of the corner', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '....OOx',
        '....X.X',
        '....O.O',
        '....O..',
        '.......',
        '.......',
        '.......']},
      {id: 'h12', goal: 'eyes', k: 2, name: 'Long room', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XxXXXX.',
        '......X']}
    ]},
    {lvl: 4, vol: 2, name: 'Escape Artists', tricks: [
      {id: 'e7', goal: 'take', k: 4, name: 'Top-edge chase', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.oO....',
        '..XO...',
        'OXXXX..',
        '.......',
        '.......',
        '.......',
        '.......']},
      {id: 'e8', goal: 'take', k: 4, name: 'Side chase', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '.......',
        '.......',
        'O......',
        'O......',
        'OXX....',
        'oX.....',
        'XX.....']},
      {id: 'e9', goal: 'save', k: 3, name: 'Wall run', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '.......',
        '.......',
        '.....X.',
        '....O.O',
        '.....OX',
        '....O.x',
        '......X']},
      {id: 'e10', goal: 'save', k: 3, name: 'Up and out', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        'OxX.O..',
        'O.O.O..',
        '..O....',
        '.......',
        '.......',
        '.......',
        '.......']},
      {id: 'e11', goal: 'eyes', k: 2, name: 'Guest in the wall', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XxXXOXX',
        '......X']},
      {id: 'e12', goal: 'eyes', k: 2, name: 'Two rooms', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        '.XxXXXO',
        'X....XO']}
    ]},
    {lvl: 5, vol: 2, name: 'The Final Act', tricks: [
      {id: 'x7', goal: 'take', k: 4, name: 'The disappearing act', tip: 'A ladder: keep him in atari every move — the edge (or your wall) catches him at the end.', rows: [
        'XX.....',
        'o.O....',
        'OXX....',
        '.X.....',
        'O......',
        '.......',
        '.......']},
      {id: 'x8', goal: 'take', k: 4, name: 'Grand net', tip: 'Think from his side — where will he run? Block that way first, then squeeze.', rows: [
        '...X...',
        'OoXX...',
        '.X.O...',
        'O.X....',
        '.......',
        '.......',
        '.......']},
      {id: 'x9', goal: 'eyes', k: 3, name: 'Three-move house', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'Xx.XXXO',
        '.....XO']},
      {id: 'x10', goal: 'eyes', k: 3, name: 'Crowded house', tip: 'Two SEPARATE eyes = alive forever. One big eye is not enough!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XxXXXOO',
        '..O..XO']},
      {id: 'x11', goal: 'save', k: 3, name: 'Top-edge break', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        '...Ox.X',
        '.....O.',
        '..O.OOO',
        '.......',
        '.......',
        '.......',
        '.......']},
      {id: 'x12', goal: 'save', k: 3, name: 'Corner Houdini', tip: 'Count the holes after each move — 3 or more and your stones are free!', rows: [
        'xX.....',
        'X.OO...',
        'O..O...',
        '..O....',
        '.......',
        '.......',
        '.......']}
    ]}
  ];

  // 📖 3 — the THIRD trick book per level (gp-r10, Aowu ⭐ 2026-12-04): same 6 levels, 6 new tricks each (ids <letter>13…18) · opens after 4 solved in 📖 2 of that level
  // (🌱 take-1 hand-made, the rest picked with Test Harness/rounds/gp-r10/pick_book3.js — never a turned / mirrored copy of a 📖 1 / 📖 2 board · checked by rounds/gp-r5/verify_tricks.js)
  const BOOKS3 = [
    {lvl: 0, vol: 3, name: 'Pocket Tricks', tricks: [
      {id: 'b13', goal: 'take', k: 1, name: 'Edge squeeze', tip: 'On the edge a stone has only 3 holes — block 2 and it is in atari!', rows: [
        '.Xo..',
        '..X..',
        '.....',
        '.....',
        '.....']},
      {id: 'b14', goal: 'take', k: 1, name: 'Bent tail', tip: 'Count the holes of the WHOLE group — a bent line can have just 1 left.', rows: [
        '.....',
        '.XX..',
        'XooX.',
        '.XoX.',
        '.....']},
      {id: 'b15', goal: 'take', k: 1, name: 'Take to save', tip: 'Your stone is in atari too? Palm his first — then yours can breathe!', rows: [
        '.....',
        '.OX..',
        'OXoX.',
        '.....',
        '.....']},
      {id: 'b16', goal: 'take', k: 1, name: 'Corner pair', tip: 'Two stones in the corner share one hole — fill it and both are palmed.', rows: [
        'ooX..',
        'X....',
        '.....',
        '.....',
        '.....']},
      {id: 'b17', goal: 'save', k: 1, name: 'Slip away', tip: 'Connect to your friends — a bigger group has more holes.', rows: [
        '.....',
        '..OO.',
        '..O.O',
        '..O.x',
        '.....']},
      {id: 'b18', goal: 'save', k: 1, name: 'Hold hands', tip: 'Count the holes after each move: 3 or more and you are safe.', rows: [
        '.OXxX',
        '...O.',
        '.O.O.',
        '.....',
        '.....']}
    ]},
    {lvl: 1, vol: 3, name: 'Vanishing Coins', tricks: [
      {id: 'j13', goal: 'take', k: 2, name: 'Palm it!', tip: 'Block the side he wants to run to FIRST — then squeeze.', rows: [
        '......',
        '......',
        '..X...',
        '..X...',
        'OXX...',
        'o.X...']},
      {id: 'j14', goal: 'take', k: 2, name: 'Quick hands', tip: 'Look for the move that leaves him only 1 hole, whatever he does.', rows: [
        '....X.',
        '...X..',
        '...XoX',
        '..X...',
        '...O..',
        '......']},
      {id: 'j15', goal: 'take', k: 2, name: 'Close the box', tip: 'Push him toward the edge or your stones — no new holes there.', rows: [
        'oOXX..',
        '.OXX..',
        '..X...',
        '......',
        '......',
        '......']},
      {id: 'j16', goal: 'save', k: 1, name: 'Out of the box', tip: 'Sometimes palming HIS stone is the way out for yours.', rows: [
        '......',
        '......',
        '.OO...',
        'O.....',
        'x.....',
        'X.O...']},
      {id: 'j17', goal: 'save', k: 1, name: 'Find the exit', tip: 'Run toward the open side, away from his stones.', rows: [
        '......',
        '......',
        '......',
        '..O...',
        '..OOX.',
        '..OOxX']},
      {id: 'j18', goal: 'eyes', k: 1, name: 'Two windows', tip: 'A group with TWO eyes can never be palmed — make the second one!', rows: [
        '......',
        '......',
        '......',
        'OOOOOO',
        'XxXXXX',
        '.X...X']}
    ]},
    {lvl: 2, vol: 3, name: 'Linking Rings', tricks: [
      {id: 'i13', goal: 'take', k: 3, name: 'The squeeze', tip: 'He connects? Then count the holes of his bigger group and keep squeezing.', rows: [
        '....XXO',
        '....X.O',
        '.....Oo',
        '.....X.',
        '......X',
        '.......',
        '.......']},
      {id: 'i14', goal: 'take', k: 3, name: 'Nowhere to run', tip: 'Make atari from the side where he cannot get more holes.', rows: [
        '.......',
        '.......',
        '.......',
        '.....XX',
        '....XXX',
        '.....Oo',
        '.....O.']},
      {id: 'i15', goal: 'take', k: 2, name: 'Block the door', tip: 'The best first move often stands one step away, not touching him.', rows: [
        '......',
        '...X.X',
        '...X.O',
        '....Oo',
        '....XX',
        '......']},
      {id: 'i16', goal: 'save', k: 2, name: 'Break free', tip: 'Break through where his stones are weak — they have few holes too.', rows: [
        '....OOx',
        '....X.X',
        '....OO.',
        '.....O.',
        '.......',
        '.......',
        '.......']},
      {id: 'i17', goal: 'eyes', k: 1, name: 'A safe home', tip: 'Take the key point inside your house — it splits one big space into two eyes.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOO..',
        'XxXXO..',
        '...XO..']},
      {id: 'i18', goal: 'eyes', k: 1, name: 'Two holes', tip: 'Make your space wide — then he cannot fill it from inside.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOO.',
        'XxXXXO.',
        '.O..XO.']}
    ]},
    {lvl: 3, vol: 3, name: 'Second Sight', tricks: [
      {id: 'h13', goal: 'take', k: 3, name: 'Snap trap', tip: 'A LADDER! Keep him in atari after every move — he zig-zags into the edge.', rows: [
        '.......',
        'O......',
        '.X.....',
        'OXX....',
        'o......',
        'X......',
        '.OX....']},
      {id: 'h14', goal: 'take', k: 3, name: 'The long chase', tip: 'Ladder time — every move says atari, and he runs out of board.', rows: [
        '.....X.',
        '....X..',
        '....O.o',
        '......X',
        '....XOX',
        '.......',
        '.......']},
      {id: 'h15', goal: 'take', k: 3, name: 'Two-step palm', tip: 'Push him toward the edge or your stones — no new holes there.', rows: [
        '.......',
        '.......',
        'XX.....',
        'O.X....',
        'O......',
        'o......',
        'XX.....']},
      {id: 'h16', goal: 'save', k: 2, name: 'The escape hatch', tip: 'Connect to your friends — a bigger group has more holes.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'O......',
        'OXOO...',
        'XxOO...']},
      {id: 'h17', goal: 'save', k: 2, name: 'Side door', tip: 'Count the holes after each move: 3 or more and you are safe.', rows: [
        '.......',
        '.O.....',
        'O......',
        'XO.....',
        'X......',
        'x......',
        'OO.....']},
      {id: 'h18', goal: 'eyes', k: 2, name: 'Build a house', tip: 'One eye is not enough: he plays inside when it is your last hole.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOO.',
        'XxXX.O.',
        '....XO.']}
    ]},
    {lvl: 4, vol: 3, name: 'Houdini Locks', tricks: [
      {id: 'e13', goal: 'take', k: 4, name: 'Cut him off', tip: 'He connects? Then count the holes of his bigger group and keep squeezing.', rows: [
        '.......',
        '.......',
        '.XO....',
        'X......',
        'o.X....',
        'O.X....',
        '.OX....']},
      {id: 'e14', goal: 'take', k: 4, name: 'Herd him home', tip: 'Make atari from the side where he cannot get more holes.', rows: [
        '.......',
        '.......',
        '....XX.',
        '....X..',
        '....XXo',
        '.....OO',
        '......O']},
      {id: 'e15', goal: 'save', k: 3, name: 'Stay together', tip: 'Sometimes palming HIS stone is the way out for yours.', rows: [
        '.......',
        '.......',
        '.......',
        'OX.....',
        '..O....',
        'xOO....',
        'X.O....']},
      {id: 'e16', goal: 'save', k: 3, name: 'Hidden tunnel', tip: 'Run toward the open side, away from his stones.', rows: [
        '...X.xO',
        '...OO.O',
        '...OO..',
        '.......',
        '.......',
        '.......',
        '.......']},
      {id: 'e17', goal: 'eyes', k: 2, name: 'Room to live', tip: 'A group with TWO eyes can never be palmed — make the second one!', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XxXXXXO',
        '......X']},
      {id: 'e18', goal: 'eyes', k: 2, name: 'The secret eye', tip: 'Take the key point inside your house — it splits one big space into two eyes.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XXxXX.X',
        'X.....X']}
    ]},
    {lvl: 5, vol: 3, name: 'The Grand Prestige', tricks: [
      {id: 'x13', goal: 'take', k: 4, name: 'The last hole', tip: 'The best first move often stands one step away, not touching him.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        '...XXXO',
        '...OX..',
        '..X.oO.']},
      {id: 'x14', goal: 'take', k: 4, name: 'Abracadabra', tip: 'Block the side he wants to run to FIRST — then squeeze.', rows: [
        '.oO....',
        'XXXOO..',
        '.X..X..',
        '.......',
        '.......',
        '.......',
        '.......']},
      {id: 'x15', goal: 'eyes', k: 3, name: 'Twin rooms', tip: 'Make your space wide — then he cannot fill it from inside.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XXx.XXO',
        'X....XO']},
      {id: 'x16', goal: 'eyes', k: 3, name: 'Inside out', tip: 'One eye is not enough: he plays inside when it is your last hole.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        'OOOOOOO',
        'XxXX.XO',
        '...O.XO']},
      {id: 'x17', goal: 'save', k: 3, name: 'The great escape', tip: 'Break through where his stones are weak — they have few holes too.', rows: [
        '.......',
        '.......',
        '.......',
        '.......',
        '...O..O',
        '...OO.X',
        '...O.Xx']},
      {id: 'x18', goal: 'save', k: 3, name: 'Holding on', tip: 'Connect to your friends — a bigger group has more holes.', rows: [
        '.......',
        '.......',
        '.....X.',
        '....OO.',
        '......X',
        '....OOx',
        '....OOX']}
    ]}];


  // ---------------- tiny rules (the same rules as ENG: capture · no suicide · simple ko) ----------------
  const NB = {};
  function nbs(n){ if(NB[n]) return NB[n]; const a = []; for(let i = 0; i < n * n; i++){ const x = i % n, y = (i / n) | 0, l = []; if(x > 0) l.push(i - 1); if(x < n - 1) l.push(i + 1); if(y > 0) l.push(i - n); if(y < n - 1) l.push(i + n); a.push(l); } return NB[n] = a; }
  function group(B, n, i){ const N = nbs(n), c = B[i], seen = new Uint8Array(n * n), lseen = new Uint8Array(n * n), st = [i], stones = [], libs = []; seen[i] = 1;
    while(st.length){ const p = st.pop(); stones.push(p); for(const q of N[p]){ const v = B[q]; if(!v){ if(!lseen[q]){ lseen[q] = 1; libs.push(q); } } else if(v === c && !seen[q]){ seen[q] = 1; st.push(q); } } }
    return {stones, libs}; }
  // a stone on a COPY → {B, ko, cap} or null (taken point · ko · suicide)
  function play(B, n, i, c, ko){ if(B[i] || i === ko) return null; const T = B.slice(), N = nbs(n), o = 3 - c; let cap = 0, last = -1; T[i] = c;
    for(const q of N[i]) if(T[q] === o){ const g = group(T, n, q); if(!g.libs.length){ g.stones.forEach(s => { T[s] = 0; }); cap += g.stones.length; last = g.stones[0]; } }
    const me = group(T, n, i); if(!me.libs.length) return null;
    return {B: T, ko: cap === 1 && me.stones.length === 1 && me.libs.length === 1 ? last : -1, cap}; }

  // ---------------- a trick from its rows ----------------
  function parse(t){
    const n = t.rows.length, B = new Int8Array(n * n); let target = -1;
    t.rows.forEach((r, y) => { if(r.length !== n) throw new Error('trick ' + t.id + ': row ' + y + ' is not ' + n + ' wide');
      for(let x = 0; x < n; x++){ const ch = r[x], i = y * n + x; B[i] = ch === 'X' || ch === 'x' ? 1 : ch === 'O' || ch === 'o' ? 2 : 0; if(ch === 'x' || ch === 'o') target = i; } });
    if(target < 0) throw new Error('trick ' + t.id + ': no marked stone');
    return {id: t.id, n, B, target, me: 1, goal: t.goal, k: t.k, tc: B[target]};
  }
  // ---------------- the judge (exact search near the marked group) ----------------
  function judgeFor(t){
    const P = t.B ? t : parse(t), n = P.n, me = P.me, op = 3 - me, N = nbs(n), memo = new Map();
    // the marked group's stones (still on the board?) — a 'take' target is a ⚪ point, 'save' / 'eyes' a ⚫ one
    const alive = B => B[P.target] === P.tc;
    function eyes(B, g){ let e = 0; for(const p of g.libs) if(!play(B, n, p, op, -1)) e++; return e; }   // a real eye: ⚪ can never play there
    function goalMet(B){ if(P.goal === 'take') return !B[P.target]; if(!alive(B)) return false; const g = group(B, n, P.target);
      return P.goal === 'save' ? g.libs.length >= 3 : eyes(B, g) >= 2; }
    function lost(B){ return P.goal !== 'take' && !alive(B); }
    // the points worth trying: near the marked group (2 steps, diagonals too) + the breathing holes of every group touching it
    function region(B){
      if(!alive(B)) return [];
      const g = group(B, n, P.target), mark = new Uint8Array(n * n), out = [];
      for(const s of g.stones){ const sx = s % n, sy = (s / n) | 0;
        for(let dy = -2; dy <= 2; dy++) for(let dx = -2; dx <= 2; dx++){ const x = sx + dx, y = sy + dy; if(x < 0 || y < 0 || x >= n || y >= n) continue; const i = y * n + x; if(!B[i]) mark[i] = 1; } }
      const seen = new Uint8Array(n * n); g.stones.forEach(s => { seen[s] = 1; });
      for(const s of g.stones) for(const q of N[s]) if(B[q] && !seen[q]){ const h = group(B, n, q); h.stones.forEach(z => { seen[z] = 1; }); h.libs.forEach(l => { mark[l] = 1; }); }
      for(let i = 0; i < n * n; i++) if(mark[i]) out.push(i);
      return out; }
    const key = (B, ko, left, c) => String.fromCharCode.apply(null, B) + '|' + ko + '|' + left + '|' + c;
    // can ⚫ (me) reach the goal within `left` of my moves, side c to move, against the best answers?
    function wins(B, ko, left, c){
      if(c === me && left <= 0) return false;
      const k = key(B, ko, left, c); if(memo.has(k)) return memo.get(k); if(memo.size > 400000) memo.clear();
      let res;
      if(c === me){ res = false;
        for(const i of region(B)){ const r = play(B, n, i, me, ko); if(!r) continue;
          if(goalMet(r.B)){ res = true; break; }
          if(left > 1 && wins(r.B, r.ko, left - 1, op)){ res = true; break; } }
      } else { res = true;
        const tries = region(B).map(i => [i, play(B, n, i, op, ko)]).filter(x => x[1]); tries.push([-1, {B, ko: -1}]);   // ✋ he may pass too
        for(const [, r] of tries){ if(lost(r.B) || !wins(r.B, r.ko, left, me)){ res = false; break; } } }
      memo.set(k, res); return res; }
    // every first move that wins
    function good(B, ko, left){ const out = []; for(const i of region(B)){ const r = play(B, n, i, me, ko); if(!r) continue; if(goalMet(r.B) || (left > 1 && wins(r.B, r.ko, left - 1, op))) out.push(i); } return out; }
    // how many of my moves it still takes (left + 1 = it can't be done)
    function need(B, ko, left, c){ for(let k = 1; k <= left; k++) if(wins(B, ko, k, c)) return k; return left + 1; }
    // 🐦‍⬛ Cawdini's answer: palm the marked group if he can · else the answer that makes it hardest (most of my moves needed / impossible) · near the group first
    function reply(B, ko, left){
      const g = alive(B) ? group(B, n, P.target) : null, near = i => g ? Math.min(...g.stones.map(s => Math.abs(s % n - i % n) + Math.abs(((s / n) | 0) - ((i / n) | 0)))) : 0;
      let best = null;
      for(const i of region(B)){ const r = play(B, n, i, op, ko); if(!r) continue;
        const v = lost(r.B) ? 1e6 : need(r.B, r.ko, left, me) * 1000 - near(i) * 10 + (g && g.libs.indexOf(i) >= 0 ? 5 : 0) - i / 1e4;
        if(!best || v > best.v) best = {i, v}; }
      return best ? best.i : -1; }
    return {P, goalMet, lost, wins, good, reply, need, region, eyes: B => alive(B) ? eyes(B, group(B, n, P.target)) : 0, libs: B => alive(B) ? group(B, n, P.target).libs.length : 0};
  }
  // ---------------- engine hooks (ENG.newMatch cfg.trick): the judge after every move + Cawdini's answer + the hint ----------------
  // judge(M, c) after side c moved (or passed): 'win' · 'lose' · '' (go on). M.trick = {left, miss, J}
  function hooks(t){
    const J = judgeFor(t), P = J.P;
    return {P, J, left: P.k, miss: false, goal: P.goal, target: P.target, k: P.k,
      judge(M, c){ const T = M.trick;
        if(c === P.me){ T.left--;
          if(J.goalMet(M.B)) return 'win';
          if(T.left <= 0 || !J.wins(M.B, M.ko, T.left, 3 - P.me)) T.miss = true;   // a wrong move: he still answers (you see why), then it ends
          return ''; }
        if(J.lost(M.B) || T.miss) return 'lose';
        return ''; },
      reply(M){ return J.reply(M.B, M.ko, Math.max(1, M.trick.left)); },
      hint(M){ const g = J.good(M.B, M.ko, M.trick.left); return g.length ? g[0] : -1; }};
  }
  // ---------------- the book helpers ----------------
  const VOLS = 3, volOf = v => v === 2 || v === 3 ? v : 1;   // 📖 gp-r10: 3 books per level
  const books = vol => [BOOKS, BOOKS2, BOOKS3][volOf(vol) - 1];   // 📖 gp-r7: 📖 1 = BOOKS · 📖 2 = BOOKS2 · 📖 gp-r10: 📖 3 = BOOKS3
  const all = () => BOOKS.concat(BOOKS2, BOOKS3).reduce((a, b) => a.concat(b.tricks.map(t => Object.assign({lvl: b.lvl, vol: volOf(b.vol)}, t))), []);
  const byId = id => all().find(t => t.id === id) || null;
  const book = (lvl, vol) => { const v = volOf(vol); return (books(v).find(b => b.lvl === lvl) || {tricks: []}).tricks.map(t => Object.assign({lvl, vol: v}, t)); };
  // 🌟 the daily trick: the same trick for the whole family on one day (dateKey 'YYYY-MM-DD'), from the books up to `maxLvl`
  function daily(dateKey, maxLvl){ const list = all().filter(t => t.lvl <= (maxLvl == null ? 5 : maxLvl)); let h = 2166136261;
    for(const ch of String(dateKey)){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    return list.length ? list[h % list.length] : null; }
  return {ROUND, VOLS, BOOKS, BOOKS2, BOOKS3, books, GOALS, all, byId, book, parse, judgeFor, hooks, daily, play, group};
})();
GameParts.loaded('GOpalm_tricks', 'gp-r13');
