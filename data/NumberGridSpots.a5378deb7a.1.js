
/* ===================================================================
   🧺 Picnic Spots engine (dg-3a) — Digitinct's Avatar-seating mode.
   Rules: N×N lawn, N blankets. Seat N friends: 1 per blanket, 1 per row,
   1 per column, nobody touching (8 sides). Pure logic, no DOM → node tests.
   Board = {n, reg:[cell→blanket], sol:[row→col], given:[cells pre-seated], grade, seed}
   Grade = the deepest kid step the board needs:
     1 singles (a row / column / blanket has one spot left)
     2 blocked (seating here would leave a row / column / blanket with no spot) · one blanket inside one row
     3 two blankets inside two rows (or two rows inside two blankets)
     4 three of them
   =================================================================== */
var Spots = (function(){
  var VERSION = 'dg-3a';
  function rng(seed){ var a = (seed >>> 0) || 1; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function seedOf(s){ var h = 2166136261; s = String(s); for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ri(R, n){ return Math.floor(R() * n); }
  function shuffle(R, a){ for(var i = a.length - 1; i > 0; i--){ var j = ri(R, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(n){ var a = []; for(var i = 0; i < n; i++) a.push(i); return a; }

  // 1 · a valid seating (one per row / column, rows next to each other ≥ 2 columns apart)
  function seating(n, R){
    var p = [], used = [];
    (function go(r){
      if(r === n) return true;
      var cs = shuffle(R, range(n));
      for(var k = 0; k < n; k++){ var c = cs[k]; if(used[c]) continue; if(r > 0 && Math.abs(p[r - 1] - c) < 2) continue;
        p[r] = c; used[c] = 1; if(go(r + 1)) return true; used[c] = 0; }
      return false;
    })(0);
    return p.length === n ? p : null;
  }
  // 2 · blankets grow from the seats (random flood, a little lumpy, never a hole-free guarantee needed)
  function grow(n, p, R){
    var reg = new Array(n * n), fr = [], left = n * n - n, i;
    for(i = 0; i < n * n; i++) reg[i] = -1;
    for(var r = 0; r < n; r++){ reg[r * n + p[r]] = r; fr.push(r * n + p[r]); }
    while(left){
      var k = ri(R, fr.length), c0 = fr[k], y = (c0 / n) | 0, x = c0 % n, nb = [];
      if(y > 0 && reg[c0 - n] < 0) nb.push(c0 - n); if(y < n - 1 && reg[c0 + n] < 0) nb.push(c0 + n);
      if(x > 0 && reg[c0 - 1] < 0) nb.push(c0 - 1); if(x < n - 1 && reg[c0 + 1] < 0) nb.push(c0 + 1);
      if(!nb.length){ fr.splice(k, 1); continue; }
      var t = nb[ri(R, nb.length)]; reg[t] = reg[c0]; fr.push(t); left--;
    }
    return reg;
  }
  // 3 · how many answers (stops at lim)
  function count(n, reg, lim, given){
    var col = [], rg = [], p = [], k = 0, fixed = {};
    (given || []).forEach(function(i){ fixed[(i / n) | 0] = i % n; });
    (function go(r){
      if(k >= lim) return; if(r === n){ k++; if(k === 1) count.first = p.slice(); return; }
      for(var c = 0; c < n; c++){
        if(fixed[r] != null && fixed[r] !== c) continue;
        var g = reg[r * n + c]; if(col[c] || rg[g]) continue; if(r > 0 && Math.abs(p[r - 1] - c) < 2) continue;
        col[c] = rg[g] = 1; p[r] = c; go(r + 1); col[c] = rg[g] = 0;
      }
    })(0);
    return k;
  }
  // units: rows 0..n-1 · columns n..2n-1 · blankets 2n..3n-1
  function units(n, reg){
    var U = [], r, c, i;
    for(r = 0; r < n; r++){ U.push([]); for(c = 0; c < n; c++) U[r].push(r * n + c); }
    for(c = 0; c < n; c++){ U.push([]); for(r = 0; r < n; r++) U[n + c].push(r * n + c); }
    for(i = 0; i < n; i++) U.push([]);
    for(i = 0; i < n * n; i++) U[2 * n + reg[i]].push(i);
    return U;
  }
  function kindOf(n, u){ return u < n ? 'row' : u < 2 * n ? 'column' : 'blanket'; }
  // cells a seat at i rules out
  function shadow(n, reg, i){
    var r = (i / n) | 0, c = i % n, o = [];
    for(var j = 0; j < n * n; j++){ if(j === i) continue; var a = (j / n) | 0, b = j % n;
      if(a === r || b === c || reg[j] === reg[i] || (Math.abs(a - r) < 2 && Math.abs(b - c) < 2)) o.push(j); }
    return o;
  }
  function combos(a, k){ var out = []; (function go(s, pick){ if(pick.length === k){ out.push(pick.slice()); return; } for(var i = s; i < a.length; i++){ pick.push(a[i]); go(i + 1, pick); pick.pop(); } })(0, []); return out; }

  // One kid step on state s (0 open · 1 ✖ · 2 seated). Returns {kind:'seat'|'x', cells, grade, why, unit, units}
  function step(B, s, maxGrade){
    var n = B.n, reg = B.reg, U = B.U || (B.U = units(n, reg)), u, i, k;
    var open = function(u){ return U[u].filter(function(j){ return s[j] === 0; }); };
    var done = function(u){ return U[u].some(function(j){ return s[j] === 2; }); };
    // 0 · a seated friend clears their row / column / blanket / 8 neighbours
    for(i = 0; i < n * n; i++) if(s[i] === 2){ var sh = shadow(n, reg, i).filter(function(j){ return s[j] === 0; }); if(sh.length) return {kind: 'x', cells: sh, grade: 1, why: 'clear', from: i}; }
    // 1 · singles
    for(u = 0; u < 3 * n; u++){ if(done(u)) continue; var op = open(u); if(op.length === 1) return {kind: 'seat', cells: op, grade: 1, why: 'single', unit: u}; }
    if(maxGrade < 2) return null;
    // 2a · seating here would empty another unit
    for(i = 0; i < n * n; i++){ if(s[i]) continue; var shd = shadow(n, reg, i), set = {}; shd.forEach(function(j){ set[j] = 1; });
      for(u = 0; u < 3 * n; u++){ if(done(u) || U[u].indexOf(i) >= 0) continue; var o2 = open(u); if(o2.length && o2.every(function(j){ return set[j]; })) return {kind: 'x', cells: [i], grade: 2, why: 'block', unit: u}; } }
    // 2b..4 · k units of one kind squeezed into k lines of another kind → the rest of those lines is clear
    for(k = 1; k <= 3 && k + 1 <= maxGrade; k++){
      var g = k === 1 ? 2 : k + 1;
      var fams = [[2, 0], [2, 1], [0, 2], [1, 2]];   // blankets→rows · blankets→columns · rows→blankets · columns→blankets
      for(var f = 0; f < fams.length; f++){
        var A = fams[f][0], Bk = fams[f][1], live = [];
        for(u = A * n; u < A * n + n; u++) if(!done(u)) live.push(u);
        if(live.length < k) continue;
        var cs = combos(live, k);
        for(var q = 0; q < cs.length; q++){
          var lines = {}, cellsIn = {};
          cs[q].forEach(function(u){ open(u).forEach(function(j){ cellsIn[j] = 1; var r = (j / n) | 0, c = j % n; lines[Bk === 0 ? r : Bk === 1 ? n + c : 2 * n + reg[j]] = 1; }); });
          var L = Object.keys(lines); if(L.length !== k) continue;
          var hit = [];
          L.forEach(function(l){ open(+l).forEach(function(j){ if(!cellsIn[j]) hit.push(j); }); });
          if(hit.length) return {kind: 'x', cells: hit, grade: g, why: 'squeeze', units: cs[q], lines: L.map(Number)};
        }
      }
    }
    return null;
  }
  // replay kid steps from the givens → grade (9 = needs more than our steps)
  function grade(B, maxGrade){
    var n = B.n, s = []; for(var i = 0; i < n * n; i++) s[i] = 0;
    (B.given || []).forEach(function(j){ s[j] = 2; });
    var g = 1, st;
    for(var guard = 0; guard < 4 * n * n; guard++){
      st = step(B, s, maxGrade || 4); if(!st) break;
      if(st.grade > g) g = st.grade;
      st.cells.forEach(function(j){ s[j] = st.kind === 'seat' ? 2 : 1; });
    }
    var seated = s.filter(function(v){ return v === 2; }).length;
    return seated === n ? g : 9;
  }

  // 🎚️ level → what we want: [grade, pre-seated]
  var WANT = [[1, 2], [1, 1], [1, 0], [2, 0], [3, 0], [3, 0]];   // 💀 = the 🌋 boards with no help (grade 4 is too rare: 3 in 30 000)
  var BANK = {};   // filled by the bank block below: BANK[n][grade] = ['abc…', …] (blanket letters, row by row)

  /* 🏦 BANK (dg-3a, made in node with this engine: 40 unique boards per difficulty; each game turns / mirrors one + new blanket colours) */
  BANK[7] = BANK[7] || {}; BANK[7][3] = 'abbbbbbbbbbbbbbbbbcceddbbbbedddgggefffggggffggggg bbbbbbadbbbbbadbbbbcaddddccafddeccafddegggfddeggg bbbbccabbbbccagdddcccgddddffgeeffffgefffffgffffff bddaaacbdddcccbdddcffgdddfffgggefffgggggffggggggf baaccccbeccdddbeecdddeeeedddeeffdddfffffddffffggg bbbcaaabbccaaabbcccddcccccddeeecccdeeeeeefgeeeeef bbeeaaabeeeeaaedeeecfedeeecfeeeeeffeegffffgggffff bbaaaadbbbcccdbbbcccdffffeedffffeegffffeggffffggg aaaaabbaaaabbbdcccebedddcebedddeeeeddeeggfddeeggf bbbbbbabbbbbbabbddccceeddddceedddddeefdgddegggggd bbbbaaabbbbbaabbbbbacdddddccddeeeecdeeggffeeeggff ddaaabbddaaabbddeeccfdgeffffggeffffgggggffggggfff aaaaaccabaaaccddddcccdddddccddddeccffeeegcffeeggc aabbcccbbbbcccbbbbbccbbbddccbddddecffddgeeffddgee aaaacccaaaeccbeeeeccceeddccceeddffceddfffgdddfggg baaaagdbbaaagdbffccgdfffcegdffffeggffffeggfffgggg ddaaabbddaaabbddacaaaddeaaaageeegffgggggffgggggff bbaaccebcacccecccccceccccdeecfffgeeffffggeffggggg aaaabbbccaabbbcaaabbbccddeeecccdeeeccccgffcccggff ddaaabbddabbbbddcdbbbddddbbbdddddeedddgfeeggggffe caabbbdccabbbdccabbgdeeeeggdggegggggggggfggggggff aabbbbbacbbbbbaccbbbbaceedbbaaeedbbaaegddfaaeggdf cccaabbcccaabbgccaadbgccdddbgecdddfggggggfgggggff bbbbbaabbbbbbacfbbbbacffffddffffeedfffgeeefffgeee eeeaabbeeeaabbddeacccddeaaccgdeggccgggggfcgggggff bbbbbaabbbbcdabbbbcddfbgeccdffgeeccffggeccffgggcc aaaaaabaaaabbbaeaccbbeeddbbbeeeeebbgeeeeffgggeeff accdddbaccdddbccddddecddddeecffdeeefffgggeffffgge aaaabeeaaabbeecffbbeeffffddeffffggefffggggffffggg bbbbaaabbbbccabbbbcccbbbddccbbeggccfbeggggffegggg ccaaaaacbbaaaacbdddddcbdddddcddddeeffdeeegfffeeeg bbaaaddbccaadddccdddddddddddddddddeffgggeefffgggg ccccaaaccbbaaaccccaaaccccdddfffgeedfffgeggfffgggg aaabbbbaacbbbbaacbbbdeegbbbdeggbbfdeggffffggggfff cccaaabccccaabceeedddceeedddeeeeeeeeeeffeeegefffe aabbbbbafffbbbdddffccddeffffeeeffffeeeffffeeegfff bbcaaaabfcaaaabfcccdabffccddbffceggfffffggffffggg bbbccaabddccaabddccccdddecccdddecccddgeeefdggeeef beeccafbeeecafbdeecffddeefffddgeeffgggggffgggggff eebbbcaebbbbccebbbccceeeddccefffddcefffddcefffggg'.split(' ');
  BANK[8] = BANK[8] || {}; BANK[8][1] = 'aaacccccacccbbbbacccbbbbacccbdffaeeebfffeeebbfffegffbfffggfffffh aaaaaaaacccbaaaaccccdaaaccccddddceeddddfcceddfffcceddffghcccffgg abbccccfbbbccccfbdccccffdddfffffdddfffefdddfffffdddfffggdddffhhg aaaaaaadaacaadbdaccccdddachhhhddacffehhdhfffehhhhhhghhhhhhhhhhhh dddaaaaadbbcccaadddccccadddfccchddeffffhdhhffhhhhhhhhhghhhhhhhhh acbbbdeeccbbddeeccbddeeeggdddeeeggggeeeeggggffeegggggghhgggggghh bbbcccaebbbbcccehhbbcccedhbheeeehhhheeeehhfhheeehhhhgeeehhhheeee aaaaaaabaaaaabbbaaacabbdaeeeebbdeeeeeeeeefeeeeeeefeeegeeeeheeeee bbbbbbacbbbbbbccbgbbbbccdggbbfffggegffffggggffffgggfffffggghffff bcccaaaabbccaaaabbcccccadcccccffdgcgefffgggggfffgggggfffgggggghf ccffffafccbddfffcccddffecgdddffegggffffegggfffffgggfffffgggfhfff gccccaaaggcccccbggccccccgggcccdcgegfccccgggfccccgggfccccgghccccc cccccaaacccbeaaacccceeeecccceedefccceeeefceeeeeefceeeggefcheegge aabbbcccabbbccccadddccccddddcccfeddgccffdddgggffggggggffggggfffh dddddabbddddddbbddddccbbddddhfffeddhhfffggghhfffggghhhhhhhhhhhhh ffaaabbbfaaaabbbfddacbbbfdddbbbbfdddbbbeffffggggffffggggfhfffggg eeebbaaaeeebbaaaeeeeeacceeeeedccgeeeeeeegeegffeegggggeeegghhggee bbbbbaaabbbeeaaabbbecdddbeeeedddeeeeeeddheeeeddfhhgedddfhhhhhhhh bbbbbcacbbbbbcccbbbbbccceehbdccceehhhcffhhhhffffhhghffffhhhhffff ddddcccaffdbccccffdcccccffddccccffddceccfffggggcfffgggggfhfggggg ccccacdeccbaacdeccccccdeccfffddeccfffeeecfffffeecffhhfgecffhhhhh bbbbbbafbbbbbbffcbbbbfffcbfdffffggfffffegggfffffgggggfffgggghfff abbbddccbbbdddccddddddccgdddddhcggggdhheggghfhhegghhhhhhgghhhhhh ccccaaaaccccabaaffccaaaaffcceadafffgeeggfffgggggfffggggghffggggg dddeeabbdddeeebbddddcebbddddeeeeddddeeeeddfhheeeghhhheeeghhhhhee aaaaccccaaabcccceeadcccceedddccceeeeeeeeeeeeggefeeeggggheegggghh eecccaaaeccccbaaeeeccccdeeecccddeeeeffffeeefffffgggfffffhggfffff bbbedddabcceedddcccegdddeeeegdddeeeegdffeeeggdffhehggggghhhggggg bbbaacccbbbfccccbbffccccbdffccegffffcgegffffggggfffffgggffffhggg aaadddddaabdddcfaaadddcfeeaddfffeeefffffeeefffffeeefffggeehhffgg dddddabbddcdbbbbddcdbbffddddffffdddeffffdddfffffdgggffffggghhfff aaaaaaaaeeaaaabaceeeaaddeeeeefddeeeeefffeeeeffffheegffffhhggffff bbbbbaaebbbbbeeebbbbbecebbbbdeeebbbffeeebgfffeeeggggheeeggghhhee faaaaaagfeccccbgfeeccddgfeeeeddgffeeegggffffggggffffggggfhhggggg adddddbbdddddebbddddcebbdddffeeedddffeegdggfgggggggggggggggggghg ffbbccacffbbccccffccccccdffcccccffffeeccfffffffcfffffffgffhfffgg eeeaaaaaeeebbbaaeeecbbbaeeeebbdaeeeebbbbgehffbbbghhhhhhhhhhhhhhh bbacccccbbccccccbbcccccebdecceeebeeeeeeeeeefeeeeffffegehffffhhhh gggaaaaaggggbaaacgggbbaacgdfffafcggffeffgggfffffggggffffgggggghf acccccbbccccccdbccccccddccccccddcecccdddcccfgdddcchgggddcchhggdd'.split(' ');
  BANK[8] = BANK[8] || {}; BANK[8][2] = 'ddbbbbaaddbbbbaadddddbacdddgebbbdfggeeebdfggeeeeffggeeeehfggggee aaaaaaddaaccbdddadccddddddddddddddddddeefdddddeefddddggefdhhdgee eeeebbaaeeeebbdceeeddddceeeedddceeeeffddeeeffffdgghffffdgghhhhff aaaabbbbaaaabbbbecadbbbbeeedbbbbeeddddbbeeeedffheeegghhheeehhhhh cccccaaabbcccaaadccdddaadddddddddeeddddhdeegghfhdeegghhhgggggghh aadbbbbbdddbbbbbddcbbbbbdeeeebbfeeeeefffeeeeeeefggggeeeeggghhhee accccchhcccbchhhcccdhhhhcccddhhecccddheeccfhhheehffhhhgghhhhhhhh aaaaacccbaaaecccbaeeecccddeeeffcgggeeeffggggggffggggggggggghgggg aaaaabbbaaaaaaabaaacccbbaddddebbddddeeeeffddeeeeffggeeeefhhgeeee aaaaabbbaaabbbbbdaccbbbbdaccbbbbdddeeffbddddhffgdddhhhhgdddhhhhh aaadddbbdddddddbedcdddddedddddddeddhfdgghhhhfdgghhhhhggghhhhhhhh abbcddddebbccdddeecccffdeeegfffdeeegfffdegggghffggggghhhggggghhh beeccccabeecccccbbecccccbeedddcceeeffccceeeffgcceeefggcceehffgcc eeebbbaaeeeddbbbceefddddceffddddeefffdddeefffdggfffffdggffhhfdgg aaaaaabbcccaaabbeccccbbbeedcbbbbeeebbfffhhgfffffhhggffffhhhhffff eabbbeeeeeebbeeceeeeeecceeeeedcceeeeeffceeeeefffgggeeeefggheeeef cccccacbcccccccbddccccccddddccccdddddceefdgggeeehhggggeehhgggggg caaaaaabcccccccbcccccccbeeccccddeeccfcccggccfcccggggfccchgggcccc bbbbbbaaeebbbbaadebbbbcadeeegggaeeeegfffhhhggfffhhhggggghhhhhggg faabbcccfffbbbccfffdddccfffdddccfffedddcfffddddcffddddgchfdddddd ddddccaabdcdcaaaddccccccdddccecedffeeeeedffeeehedffffghhdfffffhh aadddbbdaadddbddcddddddfddddddffddeeddffdddddffhdddgghhhhhhhhhhh ccbbbbabccccbbbbcccccbeeccccddeecccceeeecfcceeeehggggggehhgggggg abbbbbbbacbbbbbbacbbbbbdbbbbbeedbbbbgeeebbfggeeebbggghhhbbhhhhhh ccaabbbgcccabbbgccccdbdgcddddddgfdddggegfdggggggfhggggggfhgggggg eeeeabbbeeeeccbbeeeeccbbdeeeeeebeeeeefffeeegggffhhhggggfhhhhgggf bbbbbaadcccbbbbdeccdddddecccddddeeccddddeeffgggdeeeeeggdheeeeggd addeccbbdddeccbbdddecceedddeeeeedddeeeeeddfeeeeeddfheeeghhhhheeg adcccccbddcccccbddccccccedddcccceecccccceeffffgceehhhhgchhhhhhhh bbbbaaaabeebbaaaeeeeeeaceeeeedaceeeeeeeeeeefeeeegghfffeehhhhffff cccaaabfccccccbfcccccdffcccccdffeeccddffeeccdfffgcccdfffcccchfff baaaddeebccdddeebfcddeeeffeedeeeffeeeeeeffeeeeeeffegggeeffgggghh caabbbbbcaabbbbbcaaabbbbaadbbbbbaaaeeeeeaaaeeeffaaaeegffaahhhfff haaaaaabhaaaaaabhccccaaahfdceeeehfffeeeehfffeeeehhhgeeeehhheeeee ccaaaaaacccbffaacccfffffccddffgfccdfffgeccfffgggccfffggghhhffggg eeaaaaaceeebbaaceeeeccccdeeeccccgggeggggffggggggfffgggggffhhgggg bbbbbaccbbbdbcccdddddcccdddddhhcddehhhhgddhhfffgdhhhhhhgdhhhhhhh bbbaaeeebbbbbbeebbbbfeecdbbbffeegggfffeeggggffhhgggghhhhgggghhhh dddaaaaaddddbaaadddddacaddddddaaeeddddddegdddffdeggdhfffegghhfff eeebbaaaeeebbbcceeeeebcceeeegddceeeeggccffeegggcfeeeggccfhgggggc'.split(' ');
  BANK[8] = BANK[8] || {}; BANK[8][3] = 'aaccccccaaccbbbeaccccbbeddgggeeegggggffegggggfffggggghhhgggggghh aaaeecddabbeccddgeeeccddgeeeeccdggeeecffgggggcffggggggffggggghhf accdddddccccbbddccccddddcccdddddeecdddddeedddffdhhhddffghhhhhffg bbbaaaaabbbdddaabbbbbdacbbbbddddbbeeddddeeehfdddgeehfffdgghhfffd bbbbaaaabbbbaaaabddbcaaabddccaaabdeeeaaabggeeaffbbgeffffbbeefffh ddbbbaaaddbbbaaaddddccddddddddddddeeedddfggeedddhgggeeedhhhheeee ddaabcccdddbbbccdddbbcccdddddcccfeeedcccffhhdggghhhhgggghhhhgggg aabbbbbbaabbbbbbacbbebbdabbbeeedagbbeeedggeeeeffgggghhffgggghhhh bbbaccccbggacccfddggccffddggccffdgggheffgggghfffhgghhfffhhhhhhhh aaaaacccaabacccfaccccccfddccceffgdgcgeffgggggfffgggggghhgggggghh bbbaaaddbbaaaadfbbeaccdfbeeeeedfeeeegggfeeeggggfeeeeegggheeeeggg ccccbbaaccccbbddccccddddcccccdddecccddddeccdddfdhchggffdhhhggfff aaaaabbbccaadbbdcccfddddefffdddgeffgggdgfffggggghhhhgggghhhhgggg aaabbbeeaabbbbeecaaabeeecaaaeeddcchaeeffccheegffhhheeggghhhheeeg ccccaaaabbcccaaabbcccccadbccccccddeeeeeedeeffffffeeffhhgfffffhhg hhaaacbbhcccccbbhddeecebhhdeeeeehhfeeeeehffgeeeehgggeeeehggggeee aaabbbbbaccbbbbbcccfeeebcddfeeebffffhehhffffhhhghfffhhhghhhhhhgg dcccccaaddbbccaadddccccceddccccceecccccceeegcccfgggggggfghgggggf ccbbbbabccbbbbbbccccceeecccddeeeccceeeeefceeeeeefceheeegffhhhggg cdddaaaacdddbbaaccddddfaeeffdfffefffffffeeffffffeeefffggeehfffff aaaaaaaaaaaaabbbaaccebbdccceegbdfffeggbbfhfggggbfhhggggghhhggggg eebbbccaebbbbccceeddbccceeddggcceeedggggeefdggggheeggggghhhggggg eeeaaabbeeeccccbeecccccbeeddfffbeeeggfffeggggfffgggggfffhgggggff eeeebbaaeeeebbbaceebbbgdceeegggdeeeeggggeeeffggghhhggggghhhhgggg bbbaaaacbbbaacccbbbeecccbbbedcccffeedddcffeedddcffeggddcfeegghdd eebcccaaeebbbccaeeddcccaeeedcccaeffffggghffggggghhhggggghhhggggg cceaaaaacceaaabbcceabbbbeeeebbdbeeeeebbbeeeefbbbgehhffffgehhhfff eebbbbaaebbbbcaaeeeeecaaefffegddefffggggfffgggggfffggggghhfggggg aaaaacddaabbbcddbbbbccddffbbddddffbeddddhfffgggghfffgggghhhhgggg ffaaabbbffaaaabbdfffccbedffhhchefffhhhhefhfhhhgghhhhhggghhhhhggg aaabbbbbaabbbbbbdaabbddcddddddccdddffeeedddffhgedddhhhgedddhhhgg ccaadbbbcccddfbbceefdffbeeefdfffeeefffffeeefffffeeffffggehffffff ccccccaaccbcccccccccccddfcccfeddfffffeeehfffffffhfggffffhhggffff ccddbaaacccdbbdacccdddddcfffedddgfffefffgfffffffggffffffgghhhhff ccccaabbcccccgbbdfeccggbdfegggggdfeeggggffeegggghhhhgggghhhhgggg ddaaaaaadddaaaabddccaaabfddaaaeeffaaeeeeffffeeeefhffgeeehhfggeee aaadefccaabdeffcaaddeffcddddeffcggggefffgggggfffggggghffgggghhff bcccccagbddcccagdddeecggdddeeeggheeeeegghhfheggghhhheegghhhhhggg aaaaacccbbabbbccbbbbeeccbbbdeeeefbeeeeeeffeeeeeehffegeeehffggeee ghhddabbghhddddbgehcdddbgehcfddbgehhfffbghhfffffghhfffffhhhfffff'.split(' ');
  BANK[9] = BANK[9] || {}; BANK[9][1] = 'ddaaaaaaaddaaaaaabdddaaacccdddaaacccdddddecccdddddeeffdiigdeeffhiigdeeffiiiideeef ebbbbbbaaebbbbbbaaebbbbbbcaeeeddbbcaeeedggggaeeefgggggeeeegggggiehegggggiiiiggggg dddcccccadbecccccaddeccccccdeecccccceeecffcccggggffcccggggfcccciiggiiihhiiiiiiiii aaaaaccccbaaaacccceeeeccccceeeeedccceeeeeeccceeeeeeecfeeegeeecfhhhheeccfhhhhhiicc aaaaaaaaabdaaaaaccddeaeefcfddeeeefffdeeefffffdhhefffffhhhegffffhhhhhhfffhhhhhhffi ddccccccaddccbccccddcccccccddcccccccddcccceccdfgggceccddgggccccdgggghcccddigghccc aabbbbbbbaacbbbbbbaccbbbbbbacfffbbdbfcfffegbbfffffggbbffffiggbbffhiigggbffiiiiggb bbbacccccbbbbcccccbbcccccccdbeeeechieeeeeehhieeeegghfieeeegihhieeeeiihiieeeeiiiii bbbccccacegbbccccceggbccccceggfdcccceggffffccgggfffffcgggfffffcggffffffhgffiffffh eeebbbaddeeebeecddeeeeeccddeeeeeeeddeeeeeeeddeeeeeeefdggeeehhffghhhhhhhhihhhhhhhh eeecccaaaebecccccaeeeeecccaeeeeddccaeeeeccccceeeeefccceegiiiihheeiiiiihieeiiiiiii ccaddddddccadddddbcccddddddccccdddddcehdddddgcehfhhhggchhhhhgggchhhhhhggcchhhhhii abbccccddccbcccdddccccccdddcccccddddccceeedddcgccefdddggccdddiicccciiiihccciiiiii cccaacccbcccccccbbeecccccbbeeeeccccdeeeeccccchfieccgcchhiicgggchhiiiggggiiiiggggg aaaccbbbdccccebbbdccccebbddcceeeeeddcceeeeeedieeeeeffdigeefffffiiiffffhfiifffffff daaaabbbbddcccbbbbddccccebbddddceebbddddceebbdddfeeeeedgeeeeeeedgeeeeeehdgiieeeeh cccccbbbaccccccbbbccccccccbcccffffddeegfffdddgggfffdhhgggfffhhhgggffhhhhigghhhhhh aaaacccccaaaccccbbcacccccccccccccccdecccccccdgcchfccccggchfccccghhhhhcccghhhhhicc caaaaaaeecaaaeebbecccceeeeeccdeeeeeeeeeeeeeeeeeeeeeeffeeeegggggegghgggggggggggggi aabbbbbffaabbbbbffacbbbbbffahhbbdfffhhhebdfffhhhhhffffhhhhhhgffhhhhhhiifhhhhhhiii aaaaaccccdbbaaccccddddcccccddddcccccddddcfccedddhhffeedddhggffeddhhggffeddhhgiffe fdddddaaafdddddaabfcedddddbfeeddddddfeeddddddfffgdddddfffgihdhhfffiihhhhffiiihhhh ddddddaaaddddbdaaaddddddaceddddddaeeddddddeeeggfddeeeegghheeeeegghhheeeegiihheeee fbaaaaaaafbbaaaaaafddddaaceffffdfeeeffffffeeehfffffeeehghfffeeehhhhffeeeihhhffeee bbbbaaaaabbbbbaaaabbbbaacccdbbaaaaacdgbaaaaeegggggfgeegggggggeeiggggggheiiggggggg eaaaabbddeebbbbddceeeddddcceeeddddcceeeddddcceeeddddfcegghhddfceghhhddfcegihhhddd ccccccaaacccccbaaaccccceeeecdccceeeeccccceeeegffggeeeeggggggeeeggggggeehiiggggeeh aaaaaaaaaaabaaaaacaaaaaaaecadffeeeeefffffeeeefffffeeeefffffegeehffffeiiihfffffiii gfffffaaaggffffbaaggccdffffgggcddfffggecddfffggggfffffggggfffffgggghffffigggggfff aaabbbbbbaaabbbbbbecddbbbbbeeddbbbbbeeeddbbbbeeedfgggbeeddhhgggeeddhhgggeeddhhggi eeeeecabbeeeeecbbbddeeeccbbfdeeeeeeefeeeeeeeeffeeeeeehiiigeeehhiiiiihhhhiiiiiihhh ccccaebbicccceebeicccceeeeiddccceeeidccceeeeifcccceegihhhheeggihhhhhiiiihhhhhiiii aaaccccccadbccccccdddccccccdddfcicccddffficehdfffiihhhiiiiighhhiiiiiihhhiiiiiihhh bccccacccbdcccccccddcccccccddcccccccdccceeccfdcccccccfdhhhhggiihhhhiiiiihhhhiiiii daaadbbbbddddddbbbdddcddbbbdddcdbbbbddcceeiiiddfiiiiiidiiiigiihiiiiiiiihiiiiiiiii baaaaaaaabbaaaaaaabbddacaaebbdfaafeefffffffeefffffffeefffffffegffffhheegfifffhhgg bbbbbbacgbbbbbcccgbbbbbbccgbbddbggggeddgggghhdddfgggghdggggggghggggggghhgggiighhh ccccccaaacccccbaaaccccddffaccccdfffacccchfffeichhhffffighhhhhffiiihhhhhfiiiiihhhh bbacceeeebbccceeeebbffcfeeebddfffeeebhhffffeehhhhffffehhhhhiigehhhhhhiiihhhhhiiii fafccccbdffffcccbdfffffccddfffffccddffffffeddfffffffffgffiiiiiihhhiiiiiihhiiiiiii'.split(' ');
  BANK[9] = BANK[9] || {}; BANK[9][2] = 'bbaccccccbbcccccccddcccccccddccccceedcccceeeediigggfeeiiigghhheiiiighhhhiiiiggghh dddaaaaabdddaaaaabddddacaabdddeeeaaaddeeeaaaadgeffaaaadgeeffaaagggefffhhgggiiifff dddddaaabdddddaaabdddddcaabdddddaaaedddddeeeeddffgieeedddggieeehddiiiiiehiiiiiiii fffffaacbffffffccbffffffccbefffdfcccefffffcgcfffffggggfffffgggghhhhigggghhhiiiggg aaaabbbbbaaabbbbbbaacbbbbbdabbbbbebdgeeeeeeddgggeeefhdgggeeehhdiggeeeehhigggggghh ffbbbaaagffebbaaagffeeccccgffeedcgggffeggcgggfffggggggfhhgggggghhhgggggghhgggggig aabbbbeddaabbbbeddacbbbbeddeeeeeeeddeeeeeeeddeeeeefhgieeeehhhgieeeehhiiieeeiiiiii acbbbbdddccbbbddddcccbbddddeeeedddddeeeddddddeeeeffddheeeeggghheeieiiihhiiiiiiihh caaeebbbbccceefffbcccceffffcdddeffffeeeeeffffeeeeeeffieeeggeffieegghhhhieggghhhii aabbbffffbbbbbfffcbbbbbfffcggbbdfffcggebfffffgggbfffffgfffffiiiffffhhiiifffiiiiii abbbbbbbbbbbbbbbbbbccbbbbbbeeccbdbbbeebbbffggeebbbfffgebbhhhiighhhhhiiiihhhhhiiii gbbbbbaaegggbbbbbegggcbhbeedigggheeeiigghhheeiiggfhheeiigghhhhhiighhhhhhiiiihhhhh bbbbabbbbbbbbbbbcbbbcccccccbbccddcccbeecdddddbeeddddgfbeeeggggfbeehgggifeeeiiiiii aaccccddbccccccddbccccccdddcccceeeddcccceeeedcgeeeefedcgeeeeeeecghheeeeeggeeeiiii ddcccabbbddcccebbbdccceeeehdddeeeehhffeeeehhhfffeeehhhfffegghhhhhhhhhhhhhhhhhhhhi eeeaabbbbeeeaabbbbeeeecbbbbeeeebbdbbeeebbbbbbfeeeebbbgfeeeeebeghhieeeeeehhiiiieee aacccccggaccbeggggeceeegggdeeeeegggdeeeeeegggeeeeefgggeeeeehiggeeeehhiiieeiiiiiii ccacccccbcccccccdbccccccddbcccccdddbcfcccggeeffccccgggfffccggggfffchggggiffchgggg bbbbbddaabbbbbdaaabbbbddacefhhbddaeeffhbhheeeffhhhhhheffhhggghefffhhhhhefifhhhhhh ebbbbcccaeebbbcccceeeeecccdgggeeeeddgggeeeeeeggffeehheggghhhhhhggiihhhhhiiiihhhhh addddccbbdddddccbbdddddccccdddddcceeddffffeeeddfffgggefffggggggfffggigghffiiiiggg accbbddddcccbbddddcccbdddddcccbbddddcceeeddddcceifddddcciiiigddiiiiiigdhiiiiiiidh accccccbbccccccccbcccccceeecccdccceeccffffceeccffffceecchffggeecchhiieeeciiiiiiee aaaaaabbbaaaaabbbbaaaacbbbbccccccdbbfccccddbeffgchhhbbiigihhhbbiiiihhhbbiiihhhhbb bbaccccccbaaccccccbcccccccfccccddddfcecccdddfeeeggddffeeeegdfffeeeeddhhheeeeddihh bbbaaaaaabbbbbaaaacbdbbaaaacddbbaaaedddhhhheedfdhhhhheffhhhhhgefhhhhhhiihhhhhhiii aaabbddddabbbbbbfdacbbbfffdbbbbbfffdbeebbffffbbbbfffffbbbbgfffhbbbggifhhbbbggifhh bbaccceeebbbbcceeebdddccceeddddddceedddddfceeddddfffeedddddffgeiddhfffgeiiiifffee aabbbbbbbaaceeebbbccceeebbbccceeeeedcceeeeeffghhheehfhghhhhhhhhhhhhhhhhhhhhihhhhh aaaaaaaadccaaabdddccfffbdddccfffddddccffffddeccffffdddiihfffdggiihfffddgiiiiffddg aaaaaaaddbbaaaaaddeeacaaaddeeeeeadddeeeeeeggdeeeeefggdeeegegggdehegggiideeeggiiid gggaabbddgggcabbddgggcdddddggdddddehggfeeeeehggffhhhhhgggihhhhhgigiihhhhgiiihhhhh caeeeeeeecaeebeeddceeeeeeedccceeedddcceeeefddcceeeefddccgeeeeddccgiiiidhccgiiiiii ccccccccaccccccbccccccccbbbecccccbdbecccccccbeggfhcccbeggfhhcchggihhhhhhggihhhhhh bbbbbbbaabbbbbbbbaeeecbbbbbeeeebbddheeeehhhhhgeeehhhhfgeeehhhhhggeehhhhhiihhhhhhh cccgggddaccccggbddccffggdddccfffgdddcefffggggfffffggggfhffggggghhhhggggghhhiigggg bddadccccbddddccccddddddcccdddddggggffdeeggggffdeeggggfhhhhgggghhhhhhhgghhhhhhhig ccaaaaaaabccccaaaacccccaaaacccccddaaceccchhhaheffhhhhhhhhhhhhgghhhhhhhhhhhhhihhhh bbeeeeaaabeeeeeaaaeeeeeedacggeeefdddggeeeffffgggggffffhggggggffhhhgggggghhhiiiigg aaccbbbbeaccbbbbeeacccbeeeeaccfdeeeeacfffeeeefffffeeeeffffffgggfffffhggifffgggggi'.split(' ');
  BANK[9] = BANK[9] || {}; BANK[9][3] = 'cccaabbbbccccbbbbbcccccbeebcccdeeegbcffeeegggcffeeegggcggggggggccggggghhigggggghh aaabeeeefccbbeeeefccbbeeeffccddeeeffeeeeeefffeffffffffhhfffhhfghhhffhifihhhhhhiii aaaabbcccfabbbbcccfbbbeedccffeeeddddfffeeggggfffgggggghhhgggggghhhgggggghhigggggg ddaaabbbbdddaaeebbidcceeeebiddeeeeeeiifeeeeeeiiffeeeeeiiiieeegeiiiiihegeiiiiiiiie cccacdddbhcccccddbhhccccddbhffcccdddhffcceggghfhgggggghhhgggggghiiigggggiiiiggggg bbaaaaaccebbbaaacceeeaacccceeeeeddcceeeeeecccfeeeeeccciigeeeccciiggghhhciiggghhhc accfbbbbeacffhbbeefcffhbbeefffhhhddeffffghheefffggghhhiiigghhhhiiiiiihhhiiiiiihhh adbbbbbbeddbbcceeeddccceeeeddddeeeeeddddeeeefdddeeeeffdddddegffdddhhhgiidddhhhgii fdbaabbbcfdbbbbbecfddbeeeecfddeeeeeefffgeeeeeffggeeeeeffggeeeeihfggggeeihfggggiii eaaaaaaddeccaabbddeccccddddeffcdddggeffcgggggfffcgggggfffggggggfhgggggggfhggggggi aaccbbeegaaccbeeegddcceeeggddceeeeggddceeggggdddddggffdddddggfhddddggiihddddiiiih fccccaddbfccccaddbffcccddddffeecggddffeefggddfffffggggffhfgggggffhfgggggifffggggg bbbaaaaaabbaaaaaaabbaadacaabbbddddaabfggdddaebfggdddahiiigddddhiiiiddhhhiiiiddhhh bbccaaaacbbcccccccfffccccccgffdccceegffcccceeggfffccccgggfffchhgggfffhhhggggffhii eaaaaabbbeaadaabbbecddddbbbeeddddbbbeeddddfffeeddfffffeeedhffgfeeedhhgggeeedhhigg aaaaaaaggaaaabccggdddaaccggdddddeeggddeeeeeggdfeeeeeighheeeiiighhiiiiiiihhhiiiiii ffbbbaaadffbfbfaadffffffcddfffffffddeeefffffdeghfffffdighhfffffiihhhffffiiihhhfff dddbbbbbadddbbbbbbddcbbbeffddceeeeffddeeeefffddeegffffddeegffffdhhegffffdhhegffif ccccaaaabfffcaabbbfffcbbbbbffffhbbbdffffhheeeffffhhhhhgffihhhhhiiiiihhhhiiiihhhhh aabbbbbbbebbbbbbbbeedcceebbeedcceeehgeeeeehhhgfffeehhhgffeehhhhfffiiihhhfffiiiihh aabbbbcccbbbbcccccdddccccccdddgggeecdgggggeeedgggggffehgggggggghggggiggghhgggiigg bbbbaabccbbbbbbbccbbbbddcccbbbbbdcccbbfeeccccfffecccggiffeeggggifhhhggggiiihhhggg bcccaeeeebcccaeeeeddccfeeeedddffeeeefffffeeeefffffeeeefffffgeehffffiiihhffffiiihh ccccceaaaccfceebaacffceebaacffeeehdacffeehhhaffffhhhhhfffghhhhhiiiihhhhhiiiihhhhh aaebbddddaeeebddddacceeddddeeeeedfffgeeeeffffggeiehffhgeeiihhhhgeeiihhhhggeiiiihh bbbaccccgbbaacccggbaacccdggbaacdddggffehhhgggffhhhhggghhhhhhggghhhhhhiighhhhiiiig cccceeeaaccceebbaaccceeeeeeccdeeeeeeceeeeeeeeffeeeeeeeffeeeegehffeeiiihhffiiiiihh aaaaaabbbaaaaaabbbgggccabbdggggcbbbdggeehbbbdfggihhhhdgggihhhhhiiiihhhhhiiiihhhhh bbdddcccabddddcccaddddddcccddddddeccddddddecfddddfffffdgddhhfffdgdhhhhhfdiihhhhhf aacccddbbcaccddddbcccedddddeeeedddddeeeedddddefeedddddfffidghdhfffiiihhhffiiiihhh bbbbeeaaaebbbeecaaeebeeecaaeeeedddaaeeeeefaaaggeeeffffggeeefeeeggeeeeeehigeeeeeee baaaacccdbbaaacdddbaaaccdddeaaaaddddeaaaaddddeeeeaggfdeeeiaggfdeiiiiggfhiiiiiigff aaafffcccbbafffcccddffffcccddffffcccddffffeccdffffggggdffiiggghiiiiiiiihiiiiiihhh aaaccccccaaaaccbccaaaaccccceedcccccceeecccccceeeggffhheegggihhheegiiihhhgggiiiiii eeeeeeeeaeeeeeebeacceeeeeddcceeeeeddggeefeeedggfffeeeegiifeeeeeiiihheeeeiiiieeeee caaaccbbbcccccbbbbcccccbbbeccddeeeeeccceeeeeecceeeefffcceeeegffcchhgggiihhhhhggii ddbbbbaaaddbbbbbacddffffbfcddfffffffddffffeffdffffffffhgggfffffhhggfffffiiiifffff dddddffbaddddefbbbddceeffffddeeeefffddeeeefffddeeefffgheeeffggghhhhfgggghhhhiiigg eebbcaccceebbccccceebbccccceedddcccceeedddddgffeddddgghhdddddgghhdddddgghhhddddgi bbbbbbdaabbbbbddcabbbbbddcaeebedddcceeeeeddccfeeeeedcieeeehgiiieehhhhiiihhhhhhiii'.split(' ');

  function fromSol(n, reg, sol, R, pre){
    var cells = sol.map(function(c, r){ return r * n + c; });
    return shuffle(R, cells).slice(0, pre).sort(function(a, b){ return a - b; });
  }
  // 🌀 the 8 turns / mirrors (rules don't care) + blanket colours shuffled
  function dress(n, reg, R){
    var t = ri(R, 8), out = new Array(n * n);
    for(var r = 0; r < n; r++) for(var c = 0; c < n; c++){
      var a = r, b = c;
      if(t & 1){ var z = a; a = b; b = z; }
      if(t & 2) a = n - 1 - a;
      if(t & 4) b = n - 1 - b;
      out[a * n + b] = reg[r * n + c];
    }
    var perm = shuffle(R, range(n)); return out.map(function(g){ return perm[g]; });
  }
  function solOf(n, reg){ count(n, reg, 1); return count.first.slice(); }

  // make a board. opt: {n, level (0..5), seed}. Tries live first, bank when the wanted grade is rare.
  function make(opt){
    var n = opt.n, lvl = opt.level || 0, seed = opt.seed != null ? opt.seed : Math.floor(Math.random() * 4294967296);
    var R = rng(seed), want = WANT[lvl], g = want[0], pre = want[1], t0 = Date.now(), tries = 0, budget = opt.budget || 1500;
    var bank = BANK[n] && BANK[n][g];
    if(bank && bank.length && (n >= 8 || g >= 3 && n >= 7)){   // 8×8 / 9×9 always from the bank (live 9×9 ≈ 0.25 s a board in node, slower on a phone)
      var row = bank[ri(R, bank.length)], reg0 = row.split('').map(function(ch){ return ch.charCodeAt(0) - 97; });
      var reg1 = dress(n, reg0, R), B1 = {n: n, reg: reg1, seed: seed, level: lvl, from: 'bank'};
      B1.sol = solOf(n, reg1); B1.given = fromSol(n, reg1, B1.sol, R, pre); B1.grade = grade({n: n, reg: reg1, given: []}); return B1;
    }
    var best = null;
    while(Date.now() - t0 < budget){
      tries++;
      var p = seating(n, R); if(!p) continue;
      var reg = grow(n, p, R);
      if(count(n, reg, 2) !== 1) continue;
      var B = {n: n, reg: reg, sol: p, seed: seed, level: lvl, tries: tries, from: 'live'};
      B.given = fromSol(n, reg, p, R, pre);
      B.grade = grade({n: n, reg: reg, given: []});
      if(B.grade === g) return B;
      if(B.grade < 9 && (!best || Math.abs(B.grade - g) < Math.abs(best.grade - g) || (B.grade <= g && best.grade > g))) best = B;
    }
    return best;
  }

  // ✅ check a seating the player made: list of problems [{cells:[a,b], why}]
  function clashes(B, seats){
    var n = B.n, out = [];
    for(var x = 0; x < seats.length; x++) for(var y = x + 1; y < seats.length; y++){
      var a = seats[x], b = seats[y], ra = (a / n) | 0, rb = (b / n) | 0, ca = a % n, cb = b % n;
      var why = ra === rb ? 'row' : ca === cb ? 'column' : B.reg[a] === B.reg[b] ? 'blanket' : (Math.abs(ra - rb) < 2 && Math.abs(ca - cb) < 2) ? 'touch' : '';
      if(why) out.push({cells: [a, b], why: why});
    }
    return out;
  }
  function isSolved(B, seats){ if(seats.length !== B.n) return false; return !clashes(B, seats).length; }
  function rightSeat(B, i){ return B.sol[(i / B.n) | 0] === i % B.n; }

  // 💡 hint = ONE forced cell + the reason. Uses only what is surely true (right seats + ✖ on non-answer cells).
  // marks: array cell → 0 grass · 1 ✖ · 2 seated
  function hint(B, marks){
    var n = B.n, s = [];
    for(var i = 0; i < n * n; i++){ var m = marks[i] || 0; s[i] = m === 2 ? (rightSeat(B, i) ? 2 : 0) : m === 1 ? (rightSeat(B, i) ? 0 : 1) : 0; }
    (B.given || []).forEach(function(j){ s[j] = 2; });
    var wrong = []; for(i = 0; i < n * n; i++) if((marks[i] === 2 && !rightSeat(B, i)) || (marks[i] === 1 && rightSeat(B, i))) wrong.push(i);
    if(wrong.length) return {kind: 'oops', cells: [wrong[0]], why: marks[wrong[0]] === 2 ? 'wrongseat' : 'wrongx'};
    for(var guard = 0; guard < 4 * n * n; guard++){
      var st = step(B, s, 4);
      if(!st){ // our steps ran out: give the answer cell of the first empty row (never happens on graded boards)
        for(var r = 0; r < n; r++){ var c = r * n + B.sol[r]; if(s[c] !== 2) return {kind: 'seat', cells: [c], why: 'deep'}; }
        return null;
      }
      var fresh = st.cells.filter(function(j){ return st.kind === 'seat' ? marks[j] !== 2 : marks[j] !== 1; });
      if(fresh.length){ st.cell = fresh[0]; return st; }
      st.cells.forEach(function(j){ s[j] = st.kind === 'seat' ? 2 : 1; });
    }
    return null;
  }
  var COLOURS = ['red', 'blue', 'yellow', 'teal', 'purple', 'orange', 'pink', 'tan', 'cream'];   // = SpotsView.CLOTH names
  // the kid line for a hint
  function why(B, h, name){
    if(!h) return '';
    var n = B.n, u = h.unit, nm = function(u){ var k = kindOf(n, u); return k === 'row' ? 'row ' + (u + 1) : k === 'column' ? 'column ' + (u - n + 1) : 'the ' + COLOURS[u - 2 * n] + ' blanket'; };
    if(h.why === 'clear') return 'A friend sits here, so their row, column, blanket and the 8 spots around stay clear.';
    if(h.why === 'single') return 'Only one grass spot is left in ' + nm(u) + ' — someone must sit there.';
    if(h.why === 'block') return 'If someone sat here, ' + nm(u) + ' would have no spot left. Keep it clear.';
    if(h.why === 'squeeze'){ var a = h.units.map(nm).join(' and '), l = h.lines.map(nm).join(' and ');
      return (h.units.length === 1 ? a + ' only fits in ' + l : a + ' only fit in ' + l) + ', so the rest of ' + l + ' stays clear.'; }
    if(h.why === 'wrongseat') return 'This friend is in a spot that breaks a rule. Move them.';
    if(h.why === 'wrongx') return 'This ✖ is on a spot someone needs. Clear it.';
    return 'Try here.';
  }
  function daily(d){ d = d || new Date(); var key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); return seedOf('picnic|' + key); }
  return {version: VERSION, rng: rng, seedOf: seedOf, seating: seating, grow: grow, count: count, units: units, shadow: shadow, step: step, grade: grade,
    make: make, clashes: clashes, isSolved: isSolved, rightSeat: rightSeat, hint: hint, why: why, daily: daily, dress: dress, WANT: WANT, BANK: BANK, COLOURS: COLOURS};
})();

/* ---------- 🎨 the lawn — dg-3a look (dg-3a2: one SVG quilt per blanket, rounded on every corner · grid lines · whole-head faces); dg-3b wires play to it ----------
   const V = SpotsView.mount(host, B, {cs, time: 'morning'|'noon'|'sunset', face: blanket → image URL, owners: true});
   V.paint(marks, {auto: [cells], clash: [cells], hint: cell}) · V.cell(i) · V.destroy()
   SpotsView.face(av, name, px) = a head-and-shoulders picture (data URL) with room for hair, hats and crowns (AvatarKit drawAvatar).   */
var SpotsView = (function(){
  // 9 quilt cloths (Grandma's patchwork): fill · stitch · pattern
  var CLOTH = [
    {name: 'red',    c: '#F59A93', d: '#B84A45', pat: 'gingham'},
    {name: 'blue',   c: '#93C4F0', d: '#3D72A8', pat: 'stripes'},
    {name: 'yellow', c: '#FBDD78', d: '#B08A1C', pat: 'dots'},
    {name: 'teal',   c: '#86D6CF', d: '#2F8A82', pat: 'gingham'},
    {name: 'purple', c: '#C6AEF2', d: '#6E4FB0', pat: 'dots'},
    {name: 'orange', c: '#FFBE85', d: '#C06A22', pat: 'stripes'},
    {name: 'pink',   c: '#F7B2D6', d: '#B04E86', pat: 'gingham'},
    {name: 'tan',    c: '#DDBE9C', d: '#8A6440', pat: 'stripes'},
    {name: 'cream',  c: '#F6EFDD', d: '#9C8B66', pat: 'dots'}];
  var CSS = '\
.sp-lawn{position:relative;padding:var(--gap);border-radius:18px;background:var(--grass);box-shadow:inset 0 0 0 4px var(--hedge),0 6px 18px rgba(40,60,20,.25);touch-action:none;user-select:none;-webkit-user-select:none}\
.sp-lawn::before{content:"";position:absolute;inset:0;border-radius:18px;pointer-events:none;background:repeating-linear-gradient(115deg,rgba(255,255,255,.07) 0 3px,transparent 3px 9px),radial-gradient(120% 90% at 15% 0%,var(--sun),transparent 60%)}\
.sp-lawn::after{content:"";position:absolute;inset:0;border-radius:18px;pointer-events:none;background:var(--tint);z-index:2}\
.sp-quilt{position:absolute;left:var(--gap);top:var(--gap);pointer-events:none;overflow:visible}\
.sp-grid{position:relative;display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);z-index:1}\
.sp-c{position:relative}\
.sp-x{position:absolute;left:50%;top:50%;width:38%;height:30%;transform:translate(-50%,-45%);border-radius:50% 46% 52% 44%;background:radial-gradient(70% 60% at 35% 30%,#E9E6E0,#A9A39A);box-shadow:0 2px 0 rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font:800 calc(var(--cs)*.2)/1 Nunito,sans-serif;color:#6B645A;pointer-events:none}\
.sp-x.auto{opacity:.42;transform:translate(-50%,-45%) scale(.8)}\
.sp-seat{position:absolute;left:7%;top:7%;width:86%;height:86%;border-radius:50%;background:#fff center/contain no-repeat;border:3px solid var(--d);box-shadow:0 3px 0 rgba(0,0,0,.18),0 0 0 2px rgba(255,255,255,.8);pointer-events:none}\
.sp-seat.given::after{content:"🧺";position:absolute;right:-14%;bottom:-12%;font-size:calc(var(--cs)*.26);filter:drop-shadow(0 1px 0 #fff)}\
.sp-own{position:absolute;left:5%;top:5%;width:38%;height:38%;border-radius:50%;background:#fff center/contain no-repeat;border:2px solid var(--d);opacity:.95;box-shadow:0 1px 0 rgba(0,0,0,.2);pointer-events:none}\
.sp-c.clash .sp-seat{border-color:#E5484D;border-width:4px;box-shadow:0 0 0 3px rgba(229,72,77,.5);animation:spShake .4s}\
.sp-c.clash::after{content:"😣";position:absolute;right:-6%;top:-8%;font-size:calc(var(--cs)*.34);z-index:4;pointer-events:none}\
.sp-c.hint::before{content:"";position:absolute;inset:-2px;border-radius:12px;border:4px solid #FFD23F;box-shadow:0 0 0 2px #fff,0 0 16px 6px rgba(255,200,69,.95);z-index:3;animation:spGlow 1.2s ease-in-out infinite alternate;pointer-events:none}\
.sp-lantern{position:absolute;font-size:calc(var(--cs)*.42);z-index:3;filter:drop-shadow(0 0 8px rgba(255,170,60,.9));pointer-events:none}\
@keyframes spShake{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}\
@keyframes spGlow{from{opacity:.55}to{opacity:1}}';
  var TIME = {
    morning: {grass: 'linear-gradient(160deg,#9AD873,#74BD55)', hedge: '#4E9A3A', sun: 'rgba(255,250,210,.55)', tint: 'transparent', line: 'rgba(40,70,20,.28)'},
    noon:    {grass: 'linear-gradient(160deg,#8CCF63,#64AE47)', hedge: '#438A33', sun: 'rgba(255,255,230,.35)', tint: 'transparent', line: 'rgba(40,70,20,.28)'},
    sunset:  {grass: 'linear-gradient(160deg,#7FA350,#57803A)', hedge: '#3E5E2A', sun: 'rgba(255,190,110,.55)', tint: 'linear-gradient(170deg,rgba(255,140,60,.20),rgba(120,50,110,.18))', line: 'rgba(50,30,40,.32)'}};
  var NS = 'http://www.w3.org/2000/svg';
  function css(){ if(document.getElementById('sp-css')) return; var s = document.createElement('style'); s.id = 'sp-css'; s.textContent = CSS; document.head.appendChild(s); }
  // 🧵 outline loops of one blanket (corner points only, clockwise on screen, blanket on the right-hand side)
  function loops(n, reg, g){
    var E = {}, key = function(x, y){ return x + ',' + y; }, add = function(x1, y1, x2, y2, nx, ny){ (E[key(x1, y1)] = E[key(x1, y1)] || []).push({x1: x1, y1: y1, x2: x2, y2: y2, nx: nx, ny: ny}); };
    for(var i = 0; i < n * n; i++){ if(reg[i] !== g) continue; var r = (i / n) | 0, c = i % n;
      if(r === 0 || reg[i - n] !== g) add(c, r, c + 1, r, 0, 1);
      if(c === n - 1 || reg[i + 1] !== g) add(c + 1, r, c + 1, r + 1, -1, 0);
      if(r === n - 1 || reg[i + n] !== g) add(c + 1, r + 1, c, r + 1, 0, -1);
      if(c === 0 || reg[i - 1] !== g) add(c, r + 1, c, r, 1, 0); }
    var out = [];
    for(var k in E){ while(E[k].length){
      var e = E[k].shift(), path = [e], guard = 0;
      while(guard++ < 4 * n * n){ var nx = E[key(e.x2, e.y2)]; if(!nx || !nx.length) break;
        // at a pinch take the right turn (stay on this blanket's side)
        var pick = 0; if(nx.length > 1) for(var q = 0; q < nx.length; q++){ var dx = e.x2 - e.x1, dy = e.y2 - e.y1, ex = nx[q].x2 - nx[q].x1, ey = nx[q].y2 - nx[q].y1; if(dx * ey - dy * ex > 0){ pick = q; break; } }
        e = nx.splice(pick, 1)[0]; path.push(e); }
      // corners only: where the walking direction turns
      var pts = [];
      for(var j = 0; j < path.length; j++){ var a = path[j], b = path[(j + 1) % path.length]; if(a.nx !== b.nx || a.ny !== b.ny) pts.push({x: a.x2, y: a.y2, nx: a.nx + b.nx, ny: a.ny + b.ny, turn: (a.x2 - a.x1) * (b.y2 - b.y1) - (a.y2 - a.y1) * (b.x2 - b.x1)}); }
      out.push(pts); } }
    return out;
  }
  // a loop pulled inward by `ins` px and rounded: convex corners rOut, inside corners rIn
  function pathOf(L, cs, ins, rOut, rIn){
    var P = L.map(function(p){ return {x: p.x * cs + p.nx * ins, y: p.y * cs + p.ny * ins, cv: p.turn > 0}; }), d = '';
    for(var i = 0; i < P.length; i++){ var a = P[(i + P.length - 1) % P.length], p = P[i], b = P[(i + 1) % P.length];
      var la = Math.hypot(p.x - a.x, p.y - a.y), lb = Math.hypot(b.x - p.x, b.y - p.y), r = Math.min(p.cv ? rOut : rIn, la / 2, lb / 2);
      var s = {x: p.x + (a.x - p.x) / la * r, y: p.y + (a.y - p.y) / la * r}, t = {x: p.x + (b.x - p.x) / lb * r, y: p.y + (b.y - p.y) / lb * r};
      d += (i ? 'L' : 'M') + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + 'Q' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' ' + t.x.toFixed(1) + ' ' + t.y.toFixed(1); }
    return d + 'Z';
  }
  function patternSvg(id, cl, cs){
    var s = Math.round(cs / 2), m = '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="' + s + '" height="' + s + '"><rect width="' + s + '" height="' + s + '" fill="' + cl.c + '"/>';
    if(cl.pat === 'gingham') m += '<rect width="' + s / 2 + '" height="' + s + '" fill="' + cl.d + '" opacity=".14"/><rect width="' + s + '" height="' + s / 2 + '" fill="' + cl.d + '" opacity=".14"/>';
    else if(cl.pat === 'stripes') m += '<path d="M0 ' + s + 'L' + s + ' 0M' + (-s / 2) + ' ' + s / 2 + 'L' + s / 2 + ' ' + (-s / 2) + 'M' + s / 2 + ' ' + (s * 1.5) + 'L' + (s * 1.5) + ' ' + s / 2 + '" stroke="' + cl.d + '" stroke-opacity=".16" stroke-width="' + (s / 4) + '"/>';
    else m += '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + (s * .13) + '" fill="' + cl.d + '" opacity=".28"/>';
    return m + '</pattern>';
  }
  var FACES = {};
  function face(av, name, px){
    px = px || 96; var k = (name || '') + '|' + px + '|' + JSON.stringify(av || {}); if(FACES[k]) return FACES[k];
    // dg-3a2 (Aowu 10:06 "check the cut"): draw the whole body tall, find the top of the hair / hat / crown, then cut the chip from just above it
    var kk = px / 45, H = px * 3, tall = document.createElement('canvas'); tall.width = px; tall.height = H; var t = tall.getContext('2d');
    try{ drawAvatar(t, {name: name || '', av: av, dir: 1, walkT: 0}, px / 2, H - 4, kk, {t: 0, still: true}); }catch(e){}
    var top = 0; try{ var data = t.getImageData(0, 0, px, H).data; top = H; for(var y = 0; y < H && top === H; y++) for(var x = 0; x < px; x++) if(data[(y * px + x) * 4 + 3] > 40){ top = y; break; } }catch(e){ top = H - px * 2.04; }
    var cv = document.createElement('canvas'); cv.width = cv.height = px; var g = cv.getContext('2d');
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, px, px); g.drawImage(tall, 0, Math.max(0, top - px * .1), px, px, 0, 0, px, px);
    return (FACES[k] = cv.toDataURL('image/png'));
  }
  function mount(host, B, o){
    o = o || {}; css();
    var n = B.n, cs = o.cs || 40, T = TIME[o.time] || TIME.morning, faceOf = o.face || function(){ return ''; };
    var gut = Math.max(2, Math.round(cs * .07)), W = n * cs;
    var lawn = document.createElement('div'); lawn.className = 'sp-lawn';
    lawn.style.cssText = '--n:' + n + ';--cs:' + cs + 'px;--gap:' + Math.round(cs * .22) + 'px;--grass:' + T.grass + ';--hedge:' + T.hedge + ';--sun:' + T.sun + ';--tint:' + T.tint;
    // 🧺 the quilt layer: one rounded blanket per region (pattern runs on across cells) + its stitched hem + the grid
    var defs = '', body = '', seen = {};
    for(var i = 0; i < n * n; i++){ var g = B.reg[i]; if(seen[g]) continue; seen[g] = 1; var cl = CLOTH[g % CLOTH.length];
      defs += patternSvg('spp' + g, cl, cs);
      var L = loops(n, B.reg, g), dOut = L.map(function(l){ return pathOf(l, cs, gut, cs * .24, cs * .1); }).join(''), dSt = L.map(function(l){ return pathOf(l, cs, gut + Math.max(3, cs * .09), cs * .18, cs * .06); }).join('');
      body += '<path d="' + dOut + '" fill="url(#spp' + g + ')" fill-rule="evenodd" stroke="' + cl.d + '" stroke-opacity=".35" stroke-width="1"/>' +
              '<path d="' + dSt + '" fill="none" fill-rule="evenodd" stroke="' + cl.d + '" stroke-opacity=".6" stroke-width="1.6" stroke-dasharray="' + (cs * .12).toFixed(1) + ' ' + (cs * .08).toFixed(1) + '" stroke-linecap="round"/>'; }
    var gl = ''; for(var q = 1; q < n; q++) gl += 'M' + q * cs + ' 0V' + W + 'M0 ' + q * cs + 'H' + W;
    body += '<path d="' + gl + '" stroke="' + T.line + '" stroke-width="1.2" stroke-dasharray="2 3"/>';
    lawn.insertAdjacentHTML('beforeend', '<svg class="sp-quilt" xmlns="' + NS + '" width="' + W + '" height="' + W + '" viewBox="0 0 ' + W + ' ' + W + '"><defs>' + defs + '</defs>' + body + '</svg>');
    var grid = document.createElement('div'); grid.className = 'sp-grid'; lawn.appendChild(grid);
    var first = {}, cells = [];
    for(i = 0; i < n * n; i++){ var gg = B.reg[i], c2 = CLOTH[gg % CLOTH.length]; if(first[gg] == null) first[gg] = i;
      var d = document.createElement('div'); d.className = 'sp-c'; d.dataset.i = i; d.style.cssText = '--d:' + c2.d; grid.appendChild(d); cells.push(d); }
    if(o.time === 'sunset'){ [[-.02, -.04], [.93, -.04], [-.02, .92], [.93, .92]].forEach(function(p){ var l = document.createElement('div'); l.className = 'sp-lantern'; l.textContent = '🏮'; l.style.left = (p[0] * 100) + '%'; l.style.top = (p[1] * 100) + '%'; lawn.appendChild(l); }); }
    host.appendChild(lawn);
    var V = {lawn: lawn, cells: cells, first: first, cloth: function(g){ return CLOTH[g % CLOTH.length]; }};
    V.cell = function(i){ return cells[i]; };
    V.paint = function(marks, p){
      p = p || {}; var auto = {}, clash = {}, seatedIn = {}, given = {};
      (p.auto || []).forEach(function(j){ auto[j] = 1; }); (p.clash || []).forEach(function(j){ clash[j] = 1; }); (B.given || []).forEach(function(j){ given[j] = 1; });
      for(var i = 0; i < n * n; i++) if(marks[i] === 2 || given[i]) seatedIn[B.reg[i]] = 1;
      for(i = 0; i < n * n; i++){
        var d = cells[i], m = given[i] ? 2 : (marks[i] || (auto[i] ? 1 : 0)), g = B.reg[i], html = '';
        if(m === 1) html += '<div class="sp-x' + (auto[i] && !marks[i] ? ' auto' : '') + '">✕</div>';
        if(m === 2) html += '<div class="sp-seat' + (given[i] ? ' given' : '') + '" style="background-image:url(' + faceOf(g) + ')"></div>';
        else if(o.owners !== false && first[g] === i && !seatedIn[g]) html += '<div class="sp-own" style="background-image:url(' + faceOf(g) + ')"></div>';
        if(d._h !== html){ d.innerHTML = html; d._h = html; }
        d.classList.toggle('clash', !!clash[i]); d.classList.toggle('hint', p.hint === i);
      }
    };
    V.destroy = function(){ lawn.remove(); };
    return V;
  }
  return {mount: mount, face: face, loops: loops, CLOTH: CLOTH, TIME: TIME};
})();
