
(function(){
'use strict';
/* 📖 the words of a box. hi = Little Tock greets you · goal = what to do, one line · no = what went wrong, kindly (left out where a lock opens by itself) · hint · open · piece + job = what is inside and what it does in the clock · why = the real science */
const STORY = {
  gears: {name: 'Gear box', hi: 'This lid is too heavy for my little spring. Can your gears lift it?',
    goal: 'Make the lid gear turn the same way as the crank.',
    no: {gap: 'Nothing pushes here! A gear can only turn the gear it touches.', turn: 'Oh! The lid went the wrong way. Every gear flips the turn. Try one gear more, or one less.'},
    hint: 'Count the gears in the middle. An odd number, like 1, 3 or 5, turns the lid the right way.',
    open: 'Click, clack, open! I knew you could do it.', piece: 'The gear train', job: 'It turns the hands of the Weather Clock.',
    why: 'When two gears touch, the second one always turns the other way. One more gear flips it back again. Clocks use gears to carry the turn from the spring to the hands.'},
  compass: {name: 'Compass box', hi: 'My needle is lost. Do you know which way the flag gate is?', goal: 'Turn the needle to point at the flag gate.',
    no: 'Not that way. Think of Tam’s map: north is at the top.', hint: 'Here is Tam’s map. You are the arrow. Which way is the flag?',
    open: 'Click! North, south, and home again.', piece: 'The compass needle', job: 'It lets the clock name each wind.',
    why: 'A compass needle is a small magnet. The whole Earth is a magnet too, and it pulls the needle until it points north.'},
  scale: {name: 'Balance box', hi: 'Something heavy sits on my scale. How heavy? The beam will tell you.', goal: 'Put weights on until the scale is level.',
    hint: 'I wrote its weight on the toy. Now make the same number.',
    open: 'Level! Not a crumb more.', piece: 'The falling weight', job: 'It sinks slowly and keeps the clock going.',
    why: 'Gravity pulls harder on heavier things. When both sides weigh the same, the pulls match and the beam stays level.'},
  rod: {name: 'Lightning box', hi: 'Storm coming! Can you give the lightning a safe way down?', goal: 'Turn the copper wire so it runs from the rod to the ground.',
    hint: 'The green tiles are part of the way. Start at the rod and work down.',
    open: 'Zap! Straight into the ground. Nobody got hurt.', piece: 'The copper rod', job: 'It keeps the clock safe in a storm.',
    why: 'Lightning takes an easy way to the ground. Copper carries electricity well, so a thick copper wire leads it past the house and into the earth.'},
  mirrors: {name: 'Mirror box', hi: 'It is dark in here. Can you bring me a sunbeam?', goal: 'Tilt the mirrors so the sunbeam hits the crystal.',
    hint: 'Follow the green dots. That is the way the light should go.',
    open: 'Oh, look at it shine!', piece: 'The little mirror', job: 'It sends sunlight onto the dial.',
    why: 'Light travels in straight lines. A mirror bounces it off at the same angle it came in. That is how a periscope sees round corners.'},
  order: {name: 'Memory box', hi: 'I have seen so much weather! Can you remember it as I do?', goal: 'Watch the signs, then tap them in the same order.',
    no: 'Not that one. Tap Watch again and I will show you.', hint: 'Say the signs out loud as you watch. I will go slower.',
    open: 'What a memory! Better than mine.', piece: 'The memory drum', job: 'It remembers the weather of the last few days.',
    why: 'Your brain can hold a short list for a few seconds. Saying it out loud, or turning it into a little story, helps it stay longer.'},
  thermo: {name: 'Hot and cold box', hi: 'Careful, some of these are hot!', goal: 'Line them up from the hottest to the coldest.',
    no: 'Not quite. Read the red lines and start with the hottest.', hint: 'I put a thermometer on each one. The longer the red line, the hotter it is.',
    open: 'Just right! Not too hot, not too cold.', piece: 'The thermometer tube', job: 'It shows how warm the day is.',
    why: 'The liquid in a thermometer takes up more room when it gets warm, so it climbs the tube. Water freezes at 0 °C and boils at 100 °C.'},
  moon: {name: 'Moon box', hi: 'I love the Moon. Each night it looks a little different.', goal: 'Put the Moons in order, from dark to full.',
    no: 'Not yet. The bright part grows a little every night.', hint: 'Start with the dark one. Next comes the one with the smallest bright part.',
    open: 'The Moon is full! Time to howl like a wolf.', piece: 'The Moon dial', job: 'It shows tonight’s Moon.',
    why: 'The Moon makes no light of its own. The Sun lights half of it, and as the Moon goes round the Earth we see more and more of that half, for about two weeks.'},
  chimes: {name: 'Chime box', hi: 'Listen! Every tube has its own voice.', goal: 'Tap the tubes from the highest note to the lowest.',
    no: 'Listen again. The short tubes sing high.', hint: 'Look at how long they are. Short is high, long is low.',
    open: 'Ding, dong, what a song!', piece: 'The chimes', job: 'They ring on the hour.',
    why: 'A short tube shakes fast, and that makes a high note. A long tube shakes slowly, and that makes a low one. A xylophone works the same way.'},
  magnet: {name: 'Magnet box', hi: 'My magnet is hungry, but it only eats iron.', goal: 'Tap the things a magnet will pull.',
    no: {fell: n => 'The ' + n + ' fell off. It is not made of iron.', more: 'Something made of iron is still on the table.'}, hint: 'Look for hard, shiny metal.',
    open: 'Snap! It holds on tight.', piece: 'The magnet catch', job: 'It keeps the little clock door shut.',
    why: 'Magnets pull iron, and steel is mostly iron. Wood, cloth, glass and plastic are not pulled at all.'},
  life: {name: 'Growing box', hi: 'Everything that grows goes step by step.', goal: 'Put the pictures in order, from the very start.',
    no: 'Not yet. What comes first?', hint: 'Which one is the youngest? Start there.',
    open: 'Look at it grow!', piece: 'The season wheel', job: 'It turns once a year.',
    why: 'Living things grow in steps. A seed becomes a plant that makes new seeds, an egg becomes a hen that lays new eggs. Then it all begins again.'},
  shapes: {name: 'Shape box', hi: 'My box came apart! Each piece only fits when it is turned the right way.', goal: 'Turn each piece until it fits its hole.',
    hint: 'The numbers say how many times to tap.',
    open: 'Every corner fits!', piece: 'The wooden case', job: 'It holds all the pieces together.',
    why: 'Turning a shape does not change it, only the way it faces. Builders turn shapes in their heads to see where they will fit.'},
  jugs: {name: 'Water box', hi: 'I need water, and not one drop too much.', goal: b => 'Get exactly ' + b.goal + (b.goal === 1 ? ' litre' : ' litres') + ' in one jug.',
    hint: 'Fill one jug, pour it into the other, and look at what stays behind.',
    open: 'Not one drop spilled!', piece: 'The rain cup', job: 'It measures the rain.',
    why: 'Two jugs can measure an amount that neither of them shows. Fill one from the other, and what stays behind is the difference.'},
  sundial: {name: 'Sun box', hi: 'No clock? No problem. Ask the Sun!', goal: 'Move the Sun until the shadow points at the right hour.',
    no: 'Not yet. The shadow always points away from the Sun.', hint: 'Move the Sun east in the morning and west in the afternoon. I lit up the hour you need.',
    open: 'Right on time!', piece: 'The shadow pin', job: 'At noon it sets the clock right.',
    why: 'A shadow falls on the side away from the Sun. The Sun rises in the east and sets in the west, so the shadow moves round like the hand of a clock.'},
  rings: {name: 'Word box', hi: 'I know a secret weather word. Can you spell it?', goal: 'Turn the letter rings to spell the word.',
    hint: 'I set the first letter for you.',
    open: 'That is the word! You found it.', piece: 'The word rings', job: 'They spell out the weather.',
    why: 'Letters stand for sounds. Put the sounds together and you get a word. In Thai, rain is ฝน (fǒn) and sun is แดด (dàet).'},
  tracks: {name: 'Footprint box', hi: 'Someone walked past my box last night!', goal: 'Who made each footprint?',
    no: 'Some of them are not right. Look at the toes again.', hint: 'I wrote a name under each print.',
    open: 'You read the mud like a book!', piece: 'The animal ring', job: 'It shows which animals are out today.',
    why: 'A duck has webbed feet for swimming. A cat pulls in its claws when it walks, a dog cannot. A horse walks on one big hoof on each foot.'},
  paint: {name: 'Paint box', hi: 'My sky needs a colour, and I ran out of it.', goal: 'Pick two paints that mix into this colour.',
    no: 'That made a different colour. Try two other pots.', hint: 'Red and yellow make orange. Yellow and blue make green. Red and blue make purple. White makes any colour lighter.',
    open: 'What a beautiful colour!', piece: 'The painted sky', job: 'It is the picture behind the hands.',
    why: 'Red, yellow and blue can be mixed into many new colours. Add white to make a colour lighter, add black to make it darker.'},
  pattern: {name: 'Pattern box', hi: 'My band of pictures has a hole in it.', goal: 'What comes next in the pattern?',
    no: 'Not that one. Look for the part that repeats.', hint: 'The part with the green line is the one that repeats.',
    open: 'And round it goes again!', piece: 'The pattern band', job: 'It helps the clock guess tomorrow.',
    why: 'A pattern is a part that repeats. Once you find that part, you can tell what comes next. Days, seasons and songs all have patterns.'},
  grid: {name: 'Map box', hi: 'Tam left a note in my lid. Can you read this note?', goal: 'Tap the square from Tam’s note.',
    no: 'Not that square. The letter goes across and the number goes down.', hint: b => b.dx == null ? 'Find the letter at the top first. I lit up its column.' : 'Stand on the start square and count the steps one by one.',
    open: 'X marks the spot!', piece: 'The map plate', job: 'It shows where in the maze you are.',
    why: 'A grid gives every square its own name, a letter and a number. Sailors and pilots find their place on Earth in the same way.'},
  tally: {name: 'Counting box', hi: 'I counted the days, but I lost my sum.', goal: 'Count the marks and set the dials.',
    no: 'Not quite. Each bundle is 5.', hint: 'Count the bundles first: 5, 10, 15. Then add the marks left over.',
    open: 'That is exactly right!', piece: 'The day counter', job: 'It counts the days.',
    why: 'Tally marks come in bundles of five, four lines and one across. People have counted with marks for many thousands of years.'}};
const INTRO = {hi: 'Hello! I am Little Tock. Old Tock wound me up to look after this box.',
  p: ['Toymaker Tock was building a Weather Clock for Keeper Tam, but had to leave before it was done.', 'Its 20 pieces are hidden in this maze, one in each lesson box. Learn the trick of a lock, and its piece is yours.', 'When all 20 are back together, the clock will ring for Tam.'], go: 'Let’s open it'};
const KINDS = ['compass', 'scale', 'gears', 'rod', 'mirrors', 'order', 'thermo', 'moon', 'chimes', 'magnet', 'life', 'shapes', 'jugs', 'sundial', 'rings', 'tracks', 'paint', 'pattern', 'grid', 'tally'];
/* 💾 the pieces you own stay on this device, like Tam's book of disasters */
const KEY = p => 'sp_maze3d_clock:' + (p || ''), read = p => { try { const o = JSON.parse(localStorage.getItem(KEY(p)) || '{}'); return {met: !!o.met, rung: !!o.rung, got: (o.got || []).filter(k => KINDS.includes(k))}; } catch(e){ return {met: false, rung: false, got: []}; } }, write = (p, o) => { try { localStorage.setItem(KEY(p), JSON.stringify(o)); } catch(e){} };
const found = p => read(p).got, met = p => read(p).met, meet = p => { const o = read(p); o.met = true; write(p, o); }, rung = p => read(p).rung, ring = p => { const o = read(p); o.rung = true; write(p, o); }, keep = (p, k) => { const o = read(p), fresh = !o.got.includes(k); if(fresh){ o.got.push(k); write(p, o); } return fresh; };

/* ⚙️ a real gear: teeth sit on the pitch circle R, so two gears whose circles touch really mesh. ph = angle of its first tooth */
const GRAD = '<defs><radialGradient id="tkBr" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".5" stop-color="#DDAA45"/><stop offset="1" stop-color="#94681F"/></radialGradient><radialGradient id="tkSt" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#F3F7F8"/><stop offset=".5" stop-color="#AEBBC1"/><stop offset="1" stop-color="#65747C"/></radialGradient><radialGradient id="tkCo" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#FFC7A0"/><stop offset=".5" stop-color="#CC7A48"/><stop offset="1" stop-color="#854420"/></radialGradient></defs>';
function gear(cx, cy, R, N, ph, fill, o){ o = o || {}; const m = 2 * R / N, ro = R + m * 0.8, ri = R - m * 0.95, st = 2 * Math.PI / N, P = (a, r) => (cx + Math.cos(a) * r).toFixed(2) + ' ' + (cy + Math.sin(a) * r).toFixed(2); let d = '';
  for(let k = 0; k < N; k++){ const a = ph + k * st; d += (k ? 'L' : 'M') + P(a - st * 0.3, ri) + 'L' + P(a - st * 0.14, ro) + 'L' + P(a + st * 0.14, ro) + 'L' + P(a + st * 0.3, ri); }
  d += 'Z'; const holes = R > 20 ? 5 : 0; for(let k = 0; k < holes; k++){ const a = ph + k * 2 * Math.PI / holes, hx = cx + Math.cos(a) * R * 0.52, hy = cy + Math.sin(a) * R * 0.52, h = R * 0.17; d += 'M' + (hx - h).toFixed(2) + ' ' + hy.toFixed(2) + 'a' + h + ' ' + h + ' 0 1 0 ' + 2 * h + ' 0a' + h + ' ' + h + ' 0 1 0 ' + (-2 * h) + ' 0Z'; }
  return '<g>' + (o.spin ? '<animateTransform attributeName="transform" type="rotate" from="0 ' + cx + ' ' + cy + '" to="' + o.spin * 360 + ' ' + cx + ' ' + cy + '" dur="' + (R / 28 * 3.2) + 's" repeatCount="indefinite"/>' : '')
    + '<path d="' + d + '" fill="url(#' + fill + ')" fill-rule="evenodd" stroke="#3A2410" stroke-width="1.1" stroke-linejoin="round"/>' + (o.extra || '') + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R * 0.2 + '" fill="#5A3A1C" stroke="#2C190C"/><circle cx="' + cx + '" cy="' + cy + '" r="' + R * 0.08 + '" fill="#F3D48A"/></g>'; }
/* the next gear along a straight row: where its first tooth must be so that a tooth meets a gap */
const mesh = (ph, R, N, R2, N2) => { const p = 2 * Math.PI * R / N, s = ph * R + p / 2; void N2; return Math.PI - s / R2; };
const turnArrow = (cx, cy, r, cw, col, w) => { const a0 = -2.45, a1 = -0.75, A = cw ? a0 : a1, Z = cw ? a1 : a0, x = a => cx + Math.cos(a) * r, y = a => cy + Math.sin(a) * r, t = Z + (cw ? 1 : -1) * Math.PI / 2, h = w * 2.1, p = (a, l) => (x(Z) + Math.cos(a) * l).toFixed(1) + ',' + (y(Z) + Math.sin(a) * l).toFixed(1);
  return '<path d="M' + x(A).toFixed(1) + ' ' + y(A).toFixed(1) + ' A' + r + ' ' + r + ' 0 0 ' + (cw ? 1 : 0) + ' ' + x(Z).toFixed(1) + ' ' + y(Z).toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/><polygon points="' + p(t, h) + ' ' + p(t + Math.PI / 2, h * 0.8) + ' ' + p(t - Math.PI / 2, h * 0.8) + '" fill="' + col + '"/>'; };

/* 🕰️ the Weather Clock: 20 places round the dial, gold = you have that piece. now = the one you just won · run = the hands turn (all 20 are back) */
const hand = (d, sec) => '<path d="' + d + '" stroke="#3A2213" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="' + sec + 's" repeatCount="indefinite"/></path>';
function clock(got, now, size, run){ let s = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#7A5419"/><circle cx="50" cy="50" r="45" fill="#E2B454"/><circle cx="50" cy="50" r="41" fill="#3A2213"/>';
  KINDS.forEach((k, i) => { const a = (i * 18 - 90 - 7) * Math.PI / 180, b = (i * 18 - 90 + 7) * Math.PI / 180, q = (r, t) => (50 + Math.cos(t) * r).toFixed(1) + ' ' + (50 + Math.sin(t) * r).toFixed(1), on = got.includes(k);
    s += '<path d="M' + q(38, a) + 'A38 38 0 0 1 ' + q(38, b) + 'L' + q(27, b) + 'A27 27 0 0 0 ' + q(27, a) + 'Z" fill="' + (k === now ? '#FFF1B8' : on ? '#F0B93F' : '#6B4A2E') + '"' + (k === now ? ' stroke="#FFD24A" stroke-width="2.5"' : '') + '/>'; });
  return s + '<circle cx="50" cy="50" r="23" fill="#FBF1D6"/>' + (run ? hand('M50 50V33', 6) + hand('M50 50L60 56', 72) : '<path d="M50 50V34M50 50L61 56" stroke="#3A2213" stroke-width="4" stroke-linecap="round"/>') + '<circle cx="50" cy="50" r="3.6" fill="#B23A2A"/></svg>'; }

/* 🪆 Little Tock: a wooden wind-up doll on a spring. mood: hi · think · oops · tell · yay */
function doll(mood){
  const M = {hi: {l: [22, 62], r: [100, 44], tilt: -3, eye: 1, mouth: 'M51 58Q60 66 69 58'}, think: {l: [30, 90], r: [74, 66], tilt: 5, eye: 1, look: 2, mouth: 'M55 60H65'}, oops: {l: [38, 56], r: [82, 56], tilt: -7, eye: 1, look: -1, brow: 1, mouth: 'M54 62Q60 57 66 62'}, tell: {l: [26, 92], r: [98, 30], tilt: 3, eye: 1, mouth: 'M53 58Q60 64 67 58', point: 1}, yay: {l: [16, 32], r: [104, 32], tilt: 0, eye: 0, mouth: 'M50 56Q60 72 70 56Z'}}[mood] || {};
  const lk = M.look || 0, arm = (sx, h) => '<path d="M' + sx + ' 88Q' + ((sx + h[0]) / 2 + (sx < 60 ? -7 : 7)) + ' ' + ((88 + h[1]) / 2 + 9) + ' ' + h[0] + ' ' + h[1] + '" fill="none" stroke="#2C190C" stroke-width="9.5" stroke-linecap="round"/><path d="M' + sx + ' 88Q' + ((sx + h[0]) / 2 + (sx < 60 ? -7 : 7)) + ' ' + ((88 + h[1]) / 2 + 9) + ' ' + h[0] + ' ' + h[1] + '" fill="none" stroke="#2F7F78" stroke-width="7" stroke-linecap="round"/><circle cx="' + h[0] + '" cy="' + h[1] + '" r="6.5" fill="#F0C48E" stroke="#2C190C" stroke-width="1.5"/>';
  let spring = ''; for(let k = 0; k < 5; k++) spring += '<ellipse cx="60" cy="' + (114 + k * 6) + '" rx="' + (15 + k * 0.8) + '" ry="4.6" fill="none" stroke="' + (k % 2 ? '#8E9BA2' : '#D5DEE2') + '" stroke-width="3.4"/>';
  const eye = x => M.eye ? '<circle cx="' + x + '" cy="45" r="8.6" fill="#FFFDF5" stroke="#B07E28" stroke-width="3"/><circle cx="' + (x + 0.8 + lk) + '" cy="' + (46 - (lk > 0 ? 2.5 : 0)) + '" r="4" fill="#2C190C"/><circle cx="' + (x + 2.2 + lk) + '" cy="' + (44.4 - (lk > 0 ? 2.5 : 0)) + '" r="1.3" fill="#FFF"/>' : '<circle cx="' + x + '" cy="45" r="8.6" fill="#FFFDF5" stroke="#B07E28" stroke-width="3"/><path d="M' + (x - 4.4) + ' 47Q' + x + ' 40.5 ' + (x + 4.4) + ' 47" fill="none" stroke="#2C190C" stroke-width="2.6" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 120 138" role="img" aria-label="Little Tock"><defs><radialGradient id="tkFace" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#FBDDB0"/><stop offset="1" stop-color="#DDA566"/></radialGradient><linearGradient id="tkCoat" x1="0" x2="1"><stop offset="0" stop-color="#3C968E"/><stop offset="1" stop-color="#22645F"/></linearGradient></defs>' + spring + '<g class="bob">'
    + '<g stroke="#2C190C" stroke-width="1.5"><rect x="84" y="93" width="13" height="5" fill="#D6A445"/><circle cx="101" cy="89" r="5.6" fill="#F0C75F"/><circle cx="101" cy="101" r="5.6" fill="#F0C75F"/><circle cx="101" cy="89" r="1.8" fill="#51301A"/><circle cx="101" cy="101" r="1.8" fill="#51301A"/></g>'   /* the wind-up key */
    + arm(42, M.l) + '<path d="M38 116Q35 78 60 76Q85 78 82 116Q60 124 38 116Z" fill="url(#tkCoat)" stroke="#2C190C" stroke-width="1.6"/><path d="M52 78L60 90L68 78L64 74H56Z" fill="#FFF6DF" stroke="#2C190C" stroke-width="1.2"/><circle cx="60" cy="103" r="8" fill="#F0C75F" stroke="#2C190C" stroke-width="1.5"/><path d="M60 103V98M60 103L63.5 105" stroke="#2C190C" stroke-width="1.7" stroke-linecap="round"/>'
    + '<g transform="rotate(' + M.tilt + ' 60 74)"><g fill="#F4F1EA" stroke="#A79C8C" stroke-width="1.2"><circle cx="33" cy="41" r="7.5"/><circle cx="31" cy="52" r="6.5"/><circle cx="87" cy="41" r="7.5"/><circle cx="89" cy="52" r="6.5"/></g><circle cx="60" cy="47" r="28" fill="url(#tkFace)" stroke="#2C190C" stroke-width="1.6"/>'
    + '<path d="M34 33Q36 10 60 9Q84 10 86 33Q60 24 34 33Z" fill="#B23A2A" stroke="#2C190C" stroke-width="1.6"/><path d="M33 34Q60 23 87 34L86 28Q60 17 34 28Z" fill="#F0C75F" stroke="#2C190C" stroke-width="1.3"/><circle cx="60" cy="8" r="4.5" fill="#F0C75F" stroke="#2C190C" stroke-width="1.4"/>'
    + '<circle cx="42" cy="58" r="4.6" fill="#E8836A" opacity=".6"/><circle cx="78" cy="58" r="4.6" fill="#E8836A" opacity=".6"/>' + eye(49.5) + eye(70.5) + '<path d="M58 45H62" stroke="#B07E28" stroke-width="3"/>' + (M.brow ? '<path d="M42 33L53 30M78 33L67 30" stroke="#CFC7B8" stroke-width="3.6" stroke-linecap="round"/>' : '')
    + '<circle cx="60" cy="53" r="3.6" fill="#D98A5A"/><path d="' + M.mouth + '" fill="' + (mood === 'yay' ? '#7E2A1E' : 'none') + '" stroke="#5A2A16" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>'
    + arm(78, M.r) + (M.point ? '<path d="M98 26V14" stroke="#2C190C" stroke-width="7.4" stroke-linecap="round"/><path d="M98 28V14" stroke="#F0C48E" stroke-width="4.8" stroke-linecap="round"/>' : '') + '</g></svg>'; }

/* the piece you win, big: 110 × 110, brass, steel and walnut like the clock it goes into */
const O = ' stroke="#2C190C" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"', arcs = (r, n, f) => Array.from({length: n}, (_, k) => f(k, 55 + Math.cos(k * 2 * Math.PI / n - Math.PI / 2) * r, 55 + Math.sin(k * 2 * Math.PI / n - Math.PI / 2) * r)).join('');
const cloudP = (x, y, s, c) => '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M11 27a7 7 0 0 1 .6-13.9A10 10 0 0 1 30 12.4 7.4 7.4 0 0 1 30 27Z" fill="' + c + '" stroke="#2C190C" stroke-width="' + 1.6 / s + '"/>';
const ART = {
  gears: () => '<g transform="rotate(-24 55 55)">' + gear(42, 57, 28, 16, 0.1, 'tkBr') + gear(84, 57, 14, 8, mesh(0.1, 28, 16, 14, 8), 'tkSt') + '</g>',
  compass: () => '<g transform="rotate(32 55 55)"><path d="M55 8L67 55H43Z" fill="#D8402F"' + O + '/><path d="M55 8V55H43Z" fill="#F07A66"/><path d="M55 102L67 55H43Z" fill="#5B7FA8"' + O + '/><path d="M55 102V55H43Z" fill="#8FB0D0"/></g><circle cx="55" cy="55" r="10" fill="url(#tkBr)"' + O + '/><circle cx="55" cy="55" r="3" fill="#51301A"/>',
  scale: () => '<path d="M55 6V34" stroke="#C9A25A" stroke-width="4" stroke-dasharray="6 3"/><path d="M45 34H65L63 42H47Z" fill="url(#tkSt)"' + O + '/><rect x="33" y="42" width="44" height="56" rx="8" fill="url(#tkBr)"' + O + '/><path d="M40 48V92" stroke="#FFF3C4" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M34 82H76M34 57H76" stroke="#7A5419" stroke-width="2.5"/>',
  rod: () => '<path d="M55 6L61 24H49Z" fill="url(#tkCo)"' + O + '/><rect x="50.5" y="23" width="9" height="60" fill="url(#tkCo)"' + O + '/><circle cx="55" cy="38" r="9" fill="url(#tkCo)"' + O + '/><path d="M36 84H74L80 98H30Z" fill="url(#tkBr)"' + O + '/><path d="M82 22L70 42H79L73 60L93 36H83L89 22Z" fill="#FFD24A"' + O + '/>',
  mirrors: () => '<g transform="rotate(-18 55 50)"><ellipse cx="55" cy="46" rx="31" ry="36" fill="url(#tkBr)"' + O + '/><ellipse cx="55" cy="46" rx="23" ry="28" fill="#CFEAF4"' + O + '/><path d="M42 54L62 26M50 64L72 34" stroke="#FFF" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="M50 82H60V100H50Z" fill="url(#tkBr)"' + O + '/></g>',
  order: () => '<ellipse cx="55" cy="84" rx="36" ry="13" fill="#7A4A24"' + O + '/><path d="M19 30V84A36 13 0 0 0 91 84V30Z" fill="#E3B679"' + O + '/><ellipse cx="55" cy="30" rx="36" ry="13" fill="url(#tkBr)"' + O + '/><circle cx="55" cy="30" r="5" fill="#51301A"/><circle cx="34" cy="64" r="8" fill="#FFC93C"' + O + '/>' + cloudP(44, 47, 1.05, '#FFF') + '<path d="M22 50Q55 66 88 50M22 86Q55 102 88 86" fill="none" stroke="#7A5419" stroke-width="2"/>',
  thermo: () => '<rect x="43" y="6" width="24" height="76" rx="12" fill="#F4FAFB"' + O + '/><rect x="51" y="34" width="8" height="50" fill="#D8342B"/><circle cx="55" cy="86" r="17" fill="#D8342B"' + O + '/><circle cx="49" cy="80" r="4.5" fill="#FFB3A6"/><path d="M59 20H67M59 32H67M59 44H67M59 56H67" stroke="#2C190C" stroke-width="2.2"/><path d="M40 20H70" stroke="url(#tkBr)" stroke-width="0"/><rect x="38" y="62" width="34" height="8" rx="3" fill="url(#tkBr)"' + O + '/>',
  moon: () => '<circle cx="55" cy="55" r="46" fill="url(#tkBr)"' + O + '/><circle cx="55" cy="55" r="37" fill="#24345C"' + O + '/><circle cx="55" cy="55" r="22" fill="#46557C"/><path d="M55 33A22 22 0 0 1 55 77A10 22 0 0 0 55 33Z" fill="#FFF3C4"/>' + arcs(30, 7, (k, x, y) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.8" fill="#FFF"/>'),
  chimes: () => '<rect x="10" y="14" width="90" height="12" rx="5" fill="#8E5A2C"' + O + '/>' + [34, 46, 58, 70].map((h, k) => '<path d="M' + (24 + k * 20.5) + ' 26V34" stroke="#C9A25A" stroke-width="2"/><rect x="' + (17.5 + k * 20.5) + '" y="33" width="13" height="' + h + '" rx="4" fill="url(#tkSt)"' + O + '/><path d="M' + (21.5 + k * 20.5) + ' 38V' + (28 + h) + '" stroke="#FFF" stroke-width="2.5" stroke-linecap="round"/>').join(''),
  magnet: () => '<path d="M17 14H41V56A14 14 0 0 0 69 56V14H93V56A38 38 0 0 1 17 56Z" fill="#C8352B"' + O + '/><path d="M17 14H41V32H17ZM69 14H93V32H69Z" fill="url(#tkSt)"' + O + '/><path d="M25 40V56A30 30 0 0 0 36 79" fill="none" stroke="#F28A78" stroke-width="5" stroke-linecap="round"/>',
  life: () => '<circle cx="55" cy="55" r="46" fill="url(#tkBr)"' + O + '/><path d="M55 55V17A38 38 0 0 1 93 55Z" fill="#9BD36A"/><path d="M55 55H93A38 38 0 0 1 55 93Z" fill="#FFC93C"/><path d="M55 55V93A38 38 0 0 1 17 55Z" fill="#E0803A"/><path d="M55 55H17A38 38 0 0 1 55 17Z" fill="#CFE6F2"/><circle cx="55" cy="55" r="38" fill="none"' + O + '/><path d="M55 17V93M17 55H93"' + O + '/><path d="M72 46V34M72 40Q64 40 64 31Q72 31 72 40M72 36Q80 36 80 28Q72 28 72 36" fill="#3E8E3E" stroke="#1F5A2A" stroke-width="1.5"/><circle cx="72" cy="72" r="7" fill="#F08A24" stroke="#2C190C" stroke-width="1.5"/><path d="M38 64Q26 70 34 82Q46 78 38 64Z" fill="#B23A2A" stroke="#2C190C" stroke-width="1.5"/><path d="M38 28V46M30 32.5L46 41.5M30 41.5L46 32.5" stroke="#3B8FD0" stroke-width="2.8" stroke-linecap="round"/><circle cx="55" cy="55" r="6" fill="url(#tkBr)"' + O + '/>',
  shapes: () => '<path d="M55 6L98 34H12Z" fill="#8E5A2C"' + O + '/><rect x="18" y="34" width="74" height="66" rx="4" fill="#C58A4E"' + O + '/><path d="M26 34V100M84 34V100" stroke="#8E5A2C" stroke-width="3"/><circle cx="55" cy="64" r="22" fill="#3A2213" stroke="url(#tkBr)" stroke-width="6"/><circle cx="55" cy="64" r="25" fill="none"' + O + '/><circle cx="55" cy="23" r="4" fill="url(#tkBr)"' + O + '/>',
  jugs: () => '<path d="M28 20H82L74 100H36Z" fill="rgba(220,240,248,.35)"' + O + '/><path d="M32.5 56H77.5L73.5 98H36.5Z" fill="#3F97D6"/><path d="M32.5 56H77.5" stroke="#A5DAF7" stroke-width="4"/><path d="M34 34H46M35.5 46H46M38 70H48M39 84H49" stroke="#FFF6DF" stroke-width="3" stroke-linecap="round"/><rect x="22" y="13" width="66" height="10" rx="5" fill="url(#tkBr)"' + O + '/><path d="M58 28Q50 40 58 44Q66 40 58 28Z" fill="#6CC0F0" stroke="#2C190C" stroke-width="1.5"/>',
  sundial: () => '<path d="M55 80L98 92" stroke="#1A0E06" stroke-width="11" stroke-linecap="round" opacity=".5"/><ellipse cx="55" cy="86" rx="42" ry="14" fill="url(#tkBr)"' + O + '/><ellipse cx="55" cy="83" rx="30" ry="8.5" fill="#EBCB9C"' + O + '/><path d="M44 84L58 10L66 84Z" fill="url(#tkBr)"' + O + '/><path d="M58 10L58 84L66 84Z" fill="#94681F"/><g fill="#FFC93C"><circle cx="24" cy="24" r="10"' + O + '/></g>',
  rings: () => ['S', 'U', 'N'].map((t, k) => '<rect x="' + (9 + k * 31.5) + '" y="24" width="29" height="62" rx="9" fill="url(#tkBr)"' + O + '/><rect x="' + (12 + k * 31.5) + '" y="38" width="23" height="33" rx="4" fill="#FFF6DF" stroke="#7A5419" stroke-width="1.5"/><text x="' + (23.5 + k * 31.5) + '" y="63" text-anchor="middle" font-size="25" font-weight="700" fill="#3A2412">' + t + '</text>').join('') + '<path d="M4 55H9M101 55H106" stroke="url(#tkSt)" stroke-width="8"/>',
  tracks: () => '<circle cx="55" cy="55" r="46" fill="url(#tkBr)"' + O + '/><circle cx="55" cy="55" r="35" fill="#A9824F"' + O + '/><g fill="#3E2614"><ellipse cx="55" cy="64" rx="13" ry="11"/><ellipse cx="38" cy="50" rx="5.5" ry="7"/><ellipse cx="48" cy="38" rx="5.5" ry="7"/><ellipse cx="62" cy="38" rx="5.5" ry="7"/><ellipse cx="72" cy="50" rx="5.5" ry="7"/></g>',
  paint: () => '<circle cx="55" cy="55" r="46" fill="url(#tkBr)"' + O + '/><clipPath id="tkSk"><circle cx="55" cy="55" r="38"/></clipPath><g clip-path="url(#tkSk)"><rect width="110" height="110" fill="#F2A25C"/><rect width="110" height="46" fill="#7FC1EE"/><path d="M0 46Q30 36 60 46T110 44V60H0Z" fill="#F6D08A"/><circle cx="72" cy="60" r="11" fill="#FFE27A"/><path d="M0 78Q28 60 56 78T110 74V110H0Z" fill="#4F9A55"/></g>' + cloudP(26, 20, 0.9, '#FFF') + '<circle cx="55" cy="55" r="38" fill="none"' + O + '/>',
  pattern: () => '<ellipse cx="55" cy="38" rx="44" ry="18" fill="#7A5419"' + O + '/><path d="M11 38V72A44 18 0 0 0 99 72V38A44 18 0 0 1 11 38Z" fill="url(#tkBr)"' + O + '/>' + [[22, 65, 0], [38, 71, 1], [55, 73, 0], [72, 71, 1], [88, 65, 0]].map(q => q[2] ? '<path d="M' + q[0] + ' ' + (q[1] - 8) + 'l6 8 -6 8 -6 -8Z" fill="#2F78C4" stroke="#2C190C" stroke-width="1.5"/>' : '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="6" fill="#D8402F" stroke="#2C190C" stroke-width="1.5"/>').join(''),
  grid: () => '<g transform="rotate(-6 55 55)"><rect x="12" y="16" width="86" height="78" rx="6" fill="url(#tkBr)"' + O + '/><rect x="20" y="24" width="70" height="62" fill="#F6ECD2"' + O + '/><path d="M37.5 24V86M55 24V86M72.5 24V86M20 39.5H90M20 55H90M20 70.5H90" stroke="#B8925A" stroke-width="2"/><path d="M29 78V62H46V47H64V32" fill="none" stroke="#2F7F78" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 8"/><path d="M75 41L87 53M87 41L75 53" stroke="#D8342B" stroke-width="5" stroke-linecap="round"/></g>',
  tally: () => '<rect x="10" y="24" width="90" height="62" rx="9" fill="url(#tkBr)"' + O + '/>' + [17, 59].map((x, k) => '<rect x="' + x + '" y="33" width="34" height="44" rx="5" fill="#FFF6DF"' + O + '/><path d="M' + x + ' 55H' + (x + 34) + '" stroke="#D8C08C" stroke-width="1.5"/><text x="' + (x + 17) + '" y="66" text-anchor="middle" font-size="33" font-weight="700" fill="#3A2412">' + (k ? 5 : 2) + '</text>').join('') + '<circle cx="104" cy="55" r="6" fill="url(#tkSt)"' + O + '/>'};
/* now you have it = in colour · not yet = a dark shape on the bench */
function pieceSVG(kind, size, dark){ if(!ART[kind]) return ''; return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 110 110" aria-hidden="true"' + (dark ? ' class="dark"' : '') + '>' + GRAD + (dark ? '' : '<circle cx="55" cy="55" r="53" fill="#FFD979" opacity=".13"/><circle cx="55" cy="55" r="42" fill="#FFD979" opacity=".16"/>') + ART[kind]() + '</svg>'; }
window.Maze3DTock = {version: 'c3-mz11', STORY, INTRO, KINDS, GRAD, gear, mesh, turnArrow, clock, doll, pieceSVG, found, keep, met, meet, rung, ring};
})();
