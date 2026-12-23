
// 🎭 BLOCKS START (AvatarActs — game blocks, part 2)
// 🎭 BLOCK beatcorner (🧱 baseline chat · 🎵 beatcorner) START
// 🎵 BeatCorner — the avatar's actions on the 🎬 beat timeline (🧱 b3b4, 2026-11-18). ready → anticipation → contact → follow-through → settle.
// The notes are KNOWN before they arrive, so the wind-up starts ≈ 0.2 s before the next note; CONTACT = the player's real press (a late press
// skips the wind-up, no press lets it go, a miss = a stumble). 🕺 corner dancer: punch up (top corners) / stomp + point down (bottom corners),
// mirrored for the left side · 💃 centre pad: a leap whose contact = the landing in the middle · 🎹 piano: the hand lifts over the coming key,
// presses (contact), bounces · 🥁 drums: the stick goes up on that side, strikes (contact), rebounds; kick = a body bounce, cymbal = a big swing.
// The groove / head-nod loops stay as they are (idle loops don't count). The drummer's 🥢 is added by the page (pose item), not in these poses.
Acting.add({poses: {
  // 🕺 dancer (front view; mirrored with dir -1 for the left corners)
  'bc.groove':   {armL: 0.45, armR: 0.45, elbowL: 0.4, elbowR: 0.4, kneeL: 0.2, kneeR: 0.2, dy: 1},
  'bc.coilUp':   {armL: 0.6, elbowL: 0.6, armR: 0.8, elbowR: 1.8, kneeL: 0.5, kneeR: 0.5, dy: 4, sy: 0.93, rot: -0.06},
  'bc.punchUp':  {armL: 0.5, elbowL: 0.3, armR: 2.75, elbowR: -0.05, legR: -0.25, kneeR: 0.1, dy: -4, sy: 1.07, sx: 0.96, rot: 0.08},
  'bc.punchHold':{armL: 0.55, elbowL: 0.5, armR: 2.4, elbowR: 0.4, legR: -0.12, dy: -1, rot: 0.04},
  'bc.coilDown': {armL: 0.7, elbowL: 0.4, armR: 2.2, elbowR: 1.1, dy: -2, sy: 1.04, rot: -0.05},
  'bc.stomp':    {armL: 0.9, elbowL: 0.2, armR: 1.15, elbowR: -0.1, legR: -0.5, kneeR: 0.35, footR: -0.3, kneeL: 0.3, dy: 3, sy: 0.92, rot: 0.1},
  'bc.stompHold':{armL: 0.7, elbowL: 0.3, armR: 1.0, elbowR: 0.4, legR: -0.25, kneeR: 0.2, dy: 1, rot: 0.04},
  'bc.crouch':   {armL: 0.3, armR: 0.3, elbowL: 0.9, elbowR: 0.9, kneeL: 0.8, kneeR: 0.8, dy: 7, sy: 0.88, sx: 1.06},
  'bc.burst':    {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.4, footR: 0.4, dy: -12, sy: 1.1, sx: 0.94},
  'bc.fists':    {armL: 2.8, armR: 2.8, elbowL: 1.1, elbowR: 1.1, dy: -3, sy: 1.04},
  'bc.trip':     {armL: 2.4, armR: 1.6, elbowL: 0.3, elbowR: 0.6, legL: 0.6, kneeL: 0.4, rot: -0.32, sy: 0.95, dy: 2},
  'bc.wobble':   {armL: 1.2, armR: 0.8, elbowL: 0.4, elbowR: 0.5, rot: 0.15, kneeL: 0.25, kneeR: 0.25},
  'bc.tuck':     {armL: 2.2, armR: 2.2, elbowL: 0.5, elbowR: 0.5, legL: 0.8, kneeL: 1.2, legR: 0.5, kneeR: 1.2, dy: -8},
  'bc.land':     {armL: 1.3, armR: 1.3, elbowL: 0.3, elbowR: 0.3, kneeL: 0.8, kneeR: 0.8, dy: 6, sy: 0.86, sx: 1.1},
  'bc.tada':     {armL: 2.3, armR: 2.3, elbowL: -0.1, elbowR: -0.1, dy: -2, sy: 1.04},
  // 🎹 piano (sitting behind the keys, front view)
  'bc.pRest':    {armL: 1.3, armR: 1.3},
  'bc.pLiftR':   {armL: 1.3, armR: 1.8, elbowR: 0.55, dy: -1},
  'bc.pPressR':  {armL: 1.25, armR: 1.05, elbowR: -0.15, dy: 2, sy: 0.97, rot: 0.04},
  'bc.pBounceR': {armL: 1.3, armR: 1.45, elbowR: 0.2, dy: -1},
  'bc.pLiftL':   {armR: 1.3, armL: 1.8, elbowL: 0.55, dy: -1},
  'bc.pPressL':  {armR: 1.25, armL: 1.05, elbowL: -0.15, dy: 2, sy: 0.97, rot: -0.04},
  'bc.pBounceL': {armR: 1.3, armL: 1.45, elbowL: 0.2, dy: -1},
  'bc.pRaise':   {armL: 2.5, armR: 2.5, elbowL: 0.6, elbowR: 0.6, dy: -3, sy: 1.05},
  'bc.pSlam':    {armL: 1.0, armR: 1.0, elbowL: -0.2, elbowR: -0.2, dy: 3, sy: 0.94},
  'bc.pFlourish':{armL: 2.8, armR: 2.8, elbowL: -0.1, elbowR: -0.1, dy: -5, sy: 1.06},
  'bc.pOops':    {armL: 1.7, armR: 1.7, elbowL: 1.2, elbowR: 1.2, dy: -1, rot: -0.1},
  // 🥁 drums (sticks: the right hand holds the 🥢)
  'bc.dRest':    {armL: 1.5, armR: 1.5},
  'bc.dUpR':     {armL: 1.5, armR: 2.45, elbowR: 0.7, dy: -1},
  'bc.dHitR':    {armL: 1.45, armR: 1.0, elbowR: -0.2, dy: 2, sy: 0.96, rot: 0.05},
  'bc.dRebR':    {armL: 1.5, armR: 1.75, elbowR: 0.35},
  'bc.dUpL':     {armR: 1.5, armL: 2.45, elbowL: 0.7, dy: -1},
  'bc.dHitL':    {armR: 1.45, armL: 1.0, elbowL: -0.2, dy: 2, sy: 0.96, rot: -0.05},
  'bc.dRebL':    {armR: 1.5, armL: 1.75, elbowL: 0.35},
  'bc.dUpBoth':  {armL: 2.4, armR: 2.4, elbowL: 0.7, elbowR: 0.7, dy: -2},
  'bc.dHitBoth': {armL: 1.0, armR: 1.0, elbowL: -0.2, elbowR: -0.2, dy: 2, sy: 0.95},
  'bc.dRebBoth': {armL: 1.75, armR: 1.75, elbowL: 0.35, elbowR: 0.35},
  'bc.dKickUp':  {armL: 1.6, armR: 1.6, dy: -3, sy: 1.04},
  'bc.dKick':    {armL: 1.4, armR: 1.4, dy: 3, sy: 0.92, sx: 1.05},
  'bc.dWind':    {armL: 1.5, armR: 2.95, elbowR: 1.0, dy: -3, sy: 1.04, rot: -0.08},
  'bc.dCrash':   {armL: 1.6, armR: 0.8, elbowR: -0.3, dy: 2, sy: 0.94, rot: 0.1},
  'bc.dRing':    {armL: 1.7, armR: 1.9, elbowR: 0.2, rot: 0.03},
  'bc.dOops':    {armL: 1.9, armR: 1.9, elbowL: 1.2, elbowR: 1.2, rot: 0.1}
}, acts: {
  'beatcorner.up':     {tags: ['dance', 'beat'], share: true, about: '🕺 a top-corner beat — coil down, punch up on the hit, hold', beats: [
    {pose: 'bc.groove', face: 'focused', ms: 30}, {pose: 'bc.coilUp', face: 'determined', ms: 160},
    {pose: 'bc.punchUp', face: 'joy', ms: 70, contact: true}, {pose: 'bc.punchHold', face: 'happy', ms: 170, ease: 'backOut'}, {pose: 'bc.groove', face: 'happy', ms: 120}]},
  'beatcorner.down':   {tags: ['dance', 'beat'], share: true, about: '🕺 a bottom-corner beat — rise, stomp + point down on the hit', beats: [
    {pose: 'bc.groove', face: 'focused', ms: 30}, {pose: 'bc.coilDown', face: 'determined', ms: 160},
    {pose: 'bc.stomp', face: 'joy', ms: 70, contact: true, tricks: ['dust']}, {pose: 'bc.stompHold', face: 'happy', ms: 170, ease: 'backOut'}, {pose: 'bc.groove', face: 'happy', ms: 120}]},
  'beatcorner.cheer':  {tags: ['win', 'dance', 'beat'], share: true, about: '🔥 a big combo — crouch, burst up, fists', beats: [
    {pose: 'bc.groove', face: 'happy', ms: 20}, {pose: 'bc.crouch', face: 'excited', ms: 120},
    {pose: 'bc.burst', face: 'star-eyes', ms: 80, contact: true, marks: ['sparkles']}, {pose: 'bc.fists', face: 'joy', ms: 300, ease: 'backOut', marks: ['sparkles']},
    {pose: 'bc.groove', face: 'happy', ms: 160}]},
  'beatcorner.stumble':{tags: ['miss', 'beat'], share: true, about: '😅 a miss — trip, wobble, back on the beat', beats: [
    {name: 'ready', pose: 'bc.groove', face: 'neutral', ms: 20}, {name: 'contact', pose: 'bc.trip', face: 'gasp', ms: 70, contact: true, marks: ['big-sweat']},
    {name: 'follow', pose: 'bc.wobble', face: 'embarrassed', ms: 260, ease: 'elasticOut'}, {name: 'settle', pose: 'bc.groove', face: 'embarrassed', ms: 160}]},
  'beatcorner.leap':   {tags: ['dance', 'move', 'beat'], share: true, about: '💃 the centre pad — jump in, land in the middle, ta-da', beats: [
    {pose: 'bc.crouch', face: 'excited', ms: 60}, {pose: 'bc.tuck', face: 'joy', ms: 250},
    {pose: 'bc.land', face: 'determined', ms: 70, contact: true, tricks: ['dust'], marks: ['sparkles']}, {pose: 'bc.tada', face: 'star-eyes', ms: 220, ease: 'backOut', marks: ['sparkles']},
    {pose: 'bc.groove', face: 'joy', ms: 100}]},
  'beatcorner.keyR':   {tags: ['music', 'beat'], share: true, about: '🎹 right hand — lift over the coming key, press, bounce', beats: [
    {pose: 'bc.pRest', face: 'focused', ms: 30}, {pose: 'bc.pLiftR', face: 'focused', ms: 150},
    {pose: 'bc.pPressR', face: 'happy', ms: 60, contact: true}, {pose: 'bc.pBounceR', face: 'happy', ms: 140, ease: 'backOut'}, {pose: 'bc.pRest', face: 'happy', ms: 110}]},
  'beatcorner.keyL':   {tags: ['music', 'beat'], share: true, about: '🎹 left hand — lift over the coming key, press, bounce', beats: [
    {pose: 'bc.pRest', face: 'focused', ms: 30}, {pose: 'bc.pLiftL', face: 'focused', ms: 150},
    {pose: 'bc.pPressL', face: 'happy', ms: 60, contact: true}, {pose: 'bc.pBounceL', face: 'happy', ms: 140, ease: 'backOut'}, {pose: 'bc.pRest', face: 'happy', ms: 110}]},
  'beatcorner.chord':  {tags: ['music', 'win', 'beat'], share: true, about: '✨ the big chord — both hands up, slam, flourish', beats: [
    {pose: 'bc.pRest', face: 'excited', ms: 30}, {pose: 'bc.pRaise', face: 'determined', ms: 200},
    {pose: 'bc.pSlam', face: 'joy', ms: 70, contact: true, marks: ['sparkles']}, {pose: 'bc.pFlourish', face: 'star-eyes', ms: 260, ease: 'backOut', marks: ['sparkles']},
    {pose: 'bc.pRest', face: 'happy', ms: 150}]},
  'beatcorner.pOops':  {tags: ['miss', 'music', 'beat'], share: true, about: '😅 a missed note at the piano — hands up, oops, back down', beats: [
    {name: 'anticipation', pose: 'bc.pRest', face: 'neutral', ms: 20}, {name: 'contact', pose: 'bc.pOops', face: 'embarrassed', ms: 70, contact: true}, {name: 'follow', pose: 'bc.pRest', face: 'nervous', ms: 220}]},
  'beatcorner.drumR':  {tags: ['music', 'beat'], share: true, about: '🥁 right side — stick up, strike, rebound', beats: [
    {pose: 'bc.dRest', face: 'focused', ms: 30}, {pose: 'bc.dUpR', face: 'determined', ms: 150},
    {pose: 'bc.dHitR', face: 'happy', ms: 60, contact: true}, {pose: 'bc.dRebR', face: 'happy', ms: 140, ease: 'backOut'}, {pose: 'bc.dRest', face: 'happy', ms: 110}]},
  'beatcorner.drumL':  {tags: ['music', 'beat'], share: true, about: '🥁 left side — stick up, strike, rebound', beats: [
    {pose: 'bc.dRest', face: 'focused', ms: 30}, {pose: 'bc.dUpL', face: 'determined', ms: 150},
    {pose: 'bc.dHitL', face: 'happy', ms: 60, contact: true}, {pose: 'bc.dRebL', face: 'happy', ms: 140, ease: 'backOut'}, {pose: 'bc.dRest', face: 'happy', ms: 110}]},
  'beatcorner.drumC':  {tags: ['music', 'beat'], share: true, about: '🥁 middle — both sticks up, strike, rebound', beats: [
    {pose: 'bc.dRest', face: 'focused', ms: 30}, {pose: 'bc.dUpBoth', face: 'determined', ms: 150},
    {pose: 'bc.dHitBoth', face: 'happy', ms: 60, contact: true}, {pose: 'bc.dRebBoth', face: 'happy', ms: 140, ease: 'backOut'}, {pose: 'bc.dRest', face: 'happy', ms: 110}]},
  'beatcorner.kick':   {tags: ['music', 'beat'], share: true, about: '🦶 the kick drum — bob up, thump down, settle', beats: [
    {pose: 'bc.dRest', face: 'focused', ms: 20}, {pose: 'bc.dKickUp', face: 'determined', ms: 120},
    {pose: 'bc.dKick', face: 'happy', ms: 60, contact: true}, {pose: 'bc.dRest', face: 'happy', ms: 160, ease: 'backOut'}]},
  'beatcorner.cymbal': {tags: ['music', 'beat'], share: true, about: '💥 a cymbal — big wind-up, crash, let it ring', beats: [
    {pose: 'bc.dRest', face: 'focused', ms: 30}, {pose: 'bc.dWind', face: 'determined', ms: 200},
    {pose: 'bc.dCrash', face: 'joy', ms: 70, contact: true, marks: ['sparkles']}, {pose: 'bc.dRing', face: 'cool', ms: 220, ease: 'backOut'}, {pose: 'bc.dRest', face: 'happy', ms: 130}]},
  'beatcorner.dOops':  {tags: ['miss', 'music', 'beat'], share: true, about: '😅 a missed beat at the drums — sticks up, oops', beats: [
    {name: 'anticipation', pose: 'bc.dRest', face: 'neutral', ms: 20}, {name: 'contact', pose: 'bc.dOops', face: 'embarrassed', ms: 70, contact: true}, {name: 'follow', pose: 'bc.dRest', face: 'nervous', ms: 220}]}
}, pools: {'beatcorner': ['beatcorner.up', 'beatcorner.down', 'beatcorner.cheer', 'beatcorner.stumble', 'beatcorner.leap', 'beatcorner.keyR', 'beatcorner.keyL',
  'beatcorner.chord', 'beatcorner.pOops', 'beatcorner.drumR', 'beatcorner.drumL', 'beatcorner.drumC', 'beatcorner.kick', 'beatcorner.cymbal', 'beatcorner.dOops']}},
{by: '🧱 baseline chat', block: 'beatcorner', game: 'beatcorner', date: '2026-11-18'});
// 🎭 BLOCK beatcorner END

// 🎭 BLOCK slabrall (🧱 baseline chat · 🏓 slabrall) START
// 🏓 SlaBrall — every swing on the 🎬 beat timeline (🧱 b3b5, 2026-11-18). ready → anticipation → contact → follow-through → settle.
// The ENGINE owns contact (its 'hit' / 'serve' event = the contact tick): the page sees the ball coming and starts the wind-up ≈ 0.25 s
// before it reaches the player's reach (held there until the hit; let go if the ball never arrives). Side view, facing right: armR + =
// forward, holdRot = the racket's angle in the hand (+ back, − through). Shots: drive (forehand) · back (backhand) · smash · lob · drop ·
// slice · jump smash (contact at the top of the jump) · dive (the game tips the body, the act reaches) · serves over / under · 🏒 paddle push ·
// a whiff · point won (fist) / lost (slump).
Acting.add({poses: {
  'sb.ready':     {armR: 0.6, elbowR: 0.4, armL: 0.5, elbowL: 0.6, holdRot: 0.2, kneeL: 0.15, kneeR: 0.15},
  'sb.back':      {armR: -0.9, elbowR: 0.5, armL: 1.0, elbowL: 0.4, holdRot: 0.7, rot: -0.1, legL: 0.25, kneeL: 0.25, kneeR: 0.2},
  'sb.drive':     {armR: 1.6, elbowR: -0.1, armL: 0.3, holdRot: -0.6, bend: 0.1, rot: 0.06, legL: 0.3, kneeL: 0.15, legR: -0.15},
  'sb.across':    {armR: 2.6, elbowR: 0.7, armL: 0.2, holdRot: -1.4, rot: 0.1, legL: 0.25, legR: -0.2},
  'sb.bhWind':    {armR: 1.2, elbowR: 1.8, armL: 1.3, elbowL: 1.0, holdRot: 1.2, rot: -0.12, legR: -0.25, kneeR: 0.2},
  'sb.bhHit':     {armR: 1.5, elbowR: 0, armL: -0.2, holdRot: -0.2, bend: 0.08, rot: 0.04, legR: -0.3},
  'sb.bhFollow':  {armR: 2.3, elbowR: -0.3, armL: -0.5, holdRot: -0.6, rot: 0.08, legR: -0.2},
  'sb.smWind':    {armR: 2.9, elbowR: 1.6, armL: 2.7, elbowL: 0.1, holdRot: 1.0, rot: -0.16, legR: -0.25, kneeL: 0.2, kneeR: 0.2},
  'sb.smHit':     {armR: 2.6, elbowR: -0.1, armL: 1.0, holdRot: -0.8, bend: 0.15, dy: -2, sy: 1.04},
  'sb.smFollow':  {armR: 0.6, elbowR: 0.3, armL: 0.4, holdRot: -1.6, bend: 0.3, rot: 0.1},
  'sb.lobWind':   {armR: -0.4, elbowR: 0.2, armL: 0.8, holdRot: 0.6, kneeL: 0.6, kneeR: 0.6, dy: 4, sy: 0.95},
  'sb.lobHit':    {armR: 1.2, elbowR: 0, armL: 0.6, holdRot: -0.4, dy: 1},
  'sb.lobFollow': {armR: 3.0, elbowR: -0.1, armL: 0.8, holdRot: -1.0, dy: -2, sy: 1.04},
  'sb.dropWind':  {armR: 0.3, elbowR: 0.4, armL: 0.7, holdRot: 0.4, bend: 0.05},
  'sb.dropHit':   {armR: 1.1, elbowR: 0, armL: 0.5, holdRot: -0.2, bend: 0.1},
  'sb.dropHold':  {armR: 1.2, elbowR: 0, armL: 0.5, holdRot: -0.25, bend: 0.12},
  'sb.slWind':    {armR: 2.2, elbowR: 0.8, armL: 0.9, holdRot: 0.9, rot: -0.08},
  'sb.slHit':     {armR: 1.2, elbowR: 0, armL: 0.5, holdRot: 0.3, bend: 0.1},
  'sb.slFollow':  {armR: 0.2, elbowR: 0.4, armL: 0.4, holdRot: 0.6, bend: 0.18},
  'sb.jTuck':     {armR: 3.0, elbowR: 1.6, armL: 2.8, holdRot: 1.0, legL: 0.8, kneeL: 1.2, legR: 0.5, kneeR: 1.0, rot: -0.12},
  'sb.jHit':      {armR: 2.5, elbowR: -0.1, armL: 0.9, holdRot: -1.0, bend: 0.2, legL: 0.3, legR: -0.2},
  'sb.jFollow':   {armR: 0.4, elbowR: 0.3, armL: 0.5, holdRot: -1.6, bend: 0.35, legL: 0.4, kneeL: 0.4, legR: -0.2, kneeR: 0.4},
  'sb.jLand':     {armR: 0.6, elbowR: 0.4, armL: 0.5, holdRot: 0.1, kneeL: 0.6, kneeR: 0.6, dy: 4, sy: 0.9, sx: 1.06},
  'sb.lunge':     {armR: 1.4, elbowR: 0.3, armL: 0.6, holdRot: 0.3, bend: 0.4, legR: -0.6, kneeR: 0.4},
  'sb.reach':     {armR: 2.0, elbowR: -0.1, armL: 2.2, holdRot: -0.6, bend: 0.2},
  'sb.sprawl':    {armR: 2.2, armL: 2.4, holdRot: -0.2},
  'sb.getup':     {armR: 0.8, armL: 0.8, kneeL: 0.6, kneeR: 0.6, dy: 3, sy: 0.94},
  'sb.svStance':  {armR: 0.4, elbowR: 0.4, armL: 1.3, elbowL: 0.2, holdRot: 0.3, legL: 0.25, kneeL: 0.1},
  'sb.svToss':    {armR: 2.8, elbowR: 1.6, armL: 2.9, elbowL: 0, holdRot: 1.0, rot: -0.15, kneeL: 0.4, kneeR: 0.4, dy: 2},
  'sb.svHit':     {armR: 2.6, elbowR: -0.1, armL: 1.0, holdRot: -0.8, dy: -3, sy: 1.05},
  'sb.svFollow':  {armR: 0.3, elbowR: 0.3, armL: 0.6, holdRot: -1.6, bend: 0.3},
  'sb.suWind':    {armR: -0.8, elbowR: 0.2, armL: 1.4, elbowL: 0.3, holdRot: 0.5, bend: 0.15, kneeL: 0.2, kneeR: 0.2},
  'sb.suHit':     {armR: 1.3, elbowR: 0, armL: 1.0, holdRot: -0.3, bend: 0.12},
  'sb.suFollow':  {armR: 2.4, elbowR: 0.2, armL: 0.6, holdRot: -0.9, bend: 0.05},
  'sb.pkPull':    {armR: 0.8, elbowR: 0.9, armL: 0.8, elbowL: 0.9, bend: -0.05, shift: -2},
  'sb.pkPush':    {armR: 1.5, elbowR: 0, armL: 1.5, elbowL: 0, bend: 0.25, shift: 3},
  'sb.pkAfter':   {armR: 1.4, elbowR: 0.2, armL: 1.4, elbowL: 0.2, bend: 0.15, shift: 1},
  'sb.whWind':    {armR: -0.6, elbowR: 0.3, armL: 1.0, holdRot: 0.6, rot: -0.08},
  'sb.whiff':     {armR: 2.3, elbowR: 0.2, armL: 0.3, holdRot: -1.2, rot: 0.25, legL: 0.3},
  'sb.wobble':    {armR: 1.2, elbowR: 0.4, armL: 1.6, holdRot: 0.2, rot: -0.15, kneeL: 0.2},
  'sb.crouch':    {armR: 0.5, elbowR: 0.8, armL: 0.5, elbowL: 0.9, holdRot: 0.3, kneeL: 0.6, kneeR: 0.6, dy: 4, sy: 0.93},
  'sb.fist':      {armR: 2.4, elbowR: 0.4, armL: 2.9, elbowL: 1.2, holdRot: -0.3, dy: -4, sy: 1.06},
  'sb.fistDown':  {armR: 1.8, elbowR: 0.6, armL: 2.0, elbowL: 1.7, holdRot: -0.1, dy: -1},
  'sb.slump':     {armR: 0.1, elbowR: 0.1, armL: 0.1, holdRot: 0.6, bend: 0.35, dy: 2, sy: 0.95},
  'sb.sigh':      {armR: 0.2, elbowR: 0.2, armL: 0.2, holdRot: 0.4, bend: 0.2, dy: 1},
  // 🎾 b3b6 serves with a real toss (one per sport) — the free hand (armL) tosses / drops, the racket (armR) waits, then the engine's contact tick
  'sb.tsToss':    {armR: -0.5, elbowR: 0.3, armL: 2.9, elbowL: 0, holdRot: 0.6, kneeL: 0.15, kneeR: 0.15, legL: 0.2},
  'sb.trophy':    {armR: 2.3, elbowR: 2.0, armL: 2.7, elbowL: 0.1, holdRot: 1.6, rot: -0.18, kneeL: 0.45, kneeR: 0.45, legL: 0.25, dy: 3, sy: 0.96},
  'sb.tsHit':     {armR: 3.0, elbowR: -0.05, armL: 1.0, elbowL: 0.3, holdRot: -0.6, rot: 0.05, dy: -5, sy: 1.06},
  'sb.tsFollow':  {armR: 0.4, elbowR: 0.4, armL: 0.3, holdRot: -1.7, bend: 0.35, legR: -0.35, kneeR: 0.3, shift: 2},
  'sb.ptToss':    {armR: 0.0, elbowR: 0.6, armL: 1.7, elbowL: 0.1, holdRot: 0.7, bend: 0.18, kneeL: 0.25, kneeR: 0.25},
  'sb.ptBack':    {armR: -0.3, elbowR: 0.5, armL: 1.3, elbowL: 0.3, holdRot: 0.9, bend: 0.22, kneeL: 0.3, kneeR: 0.3},
  'sb.ptBrush':   {armR: 1.1, elbowR: 0.2, armL: 0.8, elbowL: 0.4, holdRot: -0.5, bend: 0.2, kneeL: 0.25, kneeR: 0.25},
  'sb.ptFollow':  {armR: 1.9, elbowR: 0.4, armL: 0.6, elbowL: 0.5, holdRot: -0.9, bend: 0.12},
  'sb.fdHold':    {armR: -0.7, elbowR: 0.2, armL: 1.4, elbowL: 0.2, holdRot: 0.6, bend: 0.1},
  'sb.fdLetGo':   {armR: -0.9, elbowR: 0.2, armL: 0.9, elbowL: 0.7, holdRot: 0.8, bend: 0.15, kneeL: 0.15, kneeR: 0.15},
  'sb.fdHit':     {armR: 1.0, elbowR: 0, armL: 0.6, elbowL: 0.4, holdRot: -0.2, bend: 0.15},
  'sb.fdFollow':  {armR: 2.6, elbowR: 0.1, armL: 0.5, holdRot: -0.9, bend: 0.02, legR: -0.15},
  'sb.dsDrop':    {armR: -0.3, elbowR: 0.3, armL: 1.1, elbowL: 0.2, holdRot: 0.4, bend: 0.15},
  'sb.dsWait':    {armR: -0.9, elbowR: 0.2, armL: 0.9, elbowL: 0.4, holdRot: 0.6, bend: 0.25, kneeL: 0.35, kneeR: 0.35, dy: 2},
  'sb.dsScoop':   {armR: 1.2, elbowR: 0, armL: 0.7, elbowL: 0.4, holdRot: -0.4, bend: 0.15, kneeL: 0.2, kneeR: 0.2},
  'sb.dsFollow':  {armR: 2.4, elbowR: 0.2, armL: 0.6, holdRot: -1.0, legR: -0.2, dy: -1},
  'sb.wtToss':    {armR: 0.6, elbowR: 1.0, armL: 2.0, elbowL: 0.2, holdRot: 0.6, legL: 0.15},
  'sb.wtBack':    {armR: 2.4, elbowR: 1.8, armL: 1.4, elbowL: 0.3, holdRot: 1.2, rot: -0.12, kneeL: 0.2, kneeR: 0.15},
  'sb.wtHit':     {armR: 1.7, elbowR: 0, armL: 0.6, holdRot: -0.6, bend: 0.1, legL: 0.3},
  'sb.wtFollow':  {armR: 2.7, elbowR: 0.7, armL: 0.3, holdRot: -1.4, rot: 0.1, legR: -0.2}
}, acts: {
  'slabrall.drive':  {tags: ['sport', 'beat'], share: true, about: '🏓 a forehand — racket back, swing through, across the body', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 30}, {pose: 'sb.back', face: 'determined', ms: 200},
    {pose: 'sb.drive', face: 'effort', ms: 60, contact: true}, {pose: 'sb.across', face: 'determined', ms: 220, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.back':   {tags: ['sport', 'beat'], share: true, about: '🏓 a backhand — racket across the chest, whip out, follow', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 30}, {pose: 'sb.bhWind', face: 'determined', ms: 200},
    {pose: 'sb.bhHit', face: 'effort', ms: 60, contact: true}, {pose: 'sb.bhFollow', face: 'determined', ms: 220, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.smash':  {tags: ['sport', 'beat'], share: true, about: '💥 a smash — racket behind the head, other arm points, snap down', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 30}, {pose: 'sb.smWind', face: 'fierce', ms: 230},
    {pose: 'sb.smHit', face: 'effort', ms: 60, contact: true, tricks: ['impact-flash']}, {pose: 'sb.smFollow', face: 'fierce', ms: 260, ease: 'backOut'}, {pose: 'sb.ready', face: 'proud', ms: 150}]},
  'slabrall.lob':    {tags: ['sport', 'beat'], share: true, about: '🌈 a lob — knees bend, racket low, lift, high finish', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 30}, {pose: 'sb.lobWind', face: 'focused', ms: 200},
    {pose: 'sb.lobHit', face: 'happy', ms: 60, contact: true}, {pose: 'sb.lobFollow', face: 'happy', ms: 260, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.drop':   {tags: ['sport', 'beat'], share: true, about: '🪶 a drop shot — a short soft swing that stops and holds', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 30}, {pose: 'sb.dropWind', face: 'sneaky', ms: 160},
    {pose: 'sb.dropHit', face: 'sneaky', ms: 60, contact: true}, {pose: 'sb.dropHold', face: 'cheeky', ms: 240, ease: 'cubicOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.slice':  {tags: ['sport', 'beat'], share: true, about: '🔪 a slice — racket high and open, chop down', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 30}, {pose: 'sb.slWind', face: 'determined', ms: 200},
    {pose: 'sb.slHit', face: 'effort', ms: 60, contact: true}, {pose: 'sb.slFollow', face: 'cool', ms: 220, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.jumpsmash': {tags: ['sport', 'move', 'beat'], share: true, about: '🦘 a jump smash — tuck in the air, hit at the top, land', beats: [
    {pose: 'sb.ready', face: 'determined', ms: 30}, {pose: 'sb.jTuck', face: 'fierce', ms: 240},
    {pose: 'sb.jHit', face: 'effort', ms: 60, contact: true, tricks: ['impact-flash']}, {pose: 'sb.jFollow', face: 'fierce', ms: 240, ease: 'backOut'}, {pose: 'sb.jLand', face: 'proud', ms: 180}]},
  'slabrall.dive':   {tags: ['sport', 'move', 'beat'], share: true, about: '🤸 a dive — lunge, reach out flat, sprawl, get up', beats: [
    {pose: 'sb.ready', face: 'determined', ms: 20}, {pose: 'sb.lunge', face: 'determined', ms: 120},
    {pose: 'sb.reach', face: 'effort', ms: 60, contact: true}, {pose: 'sb.sprawl', face: 'gasp', ms: 280}, {pose: 'sb.getup', face: 'relieved', ms: 220}]},
  'slabrall.serve':  {tags: ['sport', 'beat'], share: true, about: '🎾 an overhand serve — toss up, racket back, reach up and hit, follow down', beats: [
    {pose: 'sb.svStance', face: 'focused', ms: 40}, {pose: 'sb.svToss', face: 'determined', ms: 240},
    {pose: 'sb.svHit', face: 'effort', ms: 60, contact: true}, {pose: 'sb.svFollow', face: 'determined', ms: 240, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.under':  {tags: ['sport', 'beat'], share: true, about: '🥒 an underhand serve — ball low, racket back, scoop through', beats: [
    {pose: 'sb.svStance', face: 'focused', ms: 40}, {pose: 'sb.suWind', face: 'focused', ms: 220},
    {pose: 'sb.suHit', face: 'happy', ms: 60, contact: true}, {pose: 'sb.suFollow', face: 'happy', ms: 220, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.push':   {tags: ['sport', 'beat'], share: true, about: '🏒 a paddle push — pull back, shove forward, follow', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 20}, {pose: 'sb.pkPull', face: 'determined', ms: 150},
    {pose: 'sb.pkPush', face: 'effort', ms: 60, contact: true}, {pose: 'sb.pkAfter', face: 'determined', ms: 200, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 130}]},
  'slabrall.whiff':  {tags: ['sport', 'miss', 'beat'], share: true, about: '😵 a swing at nothing — over-spin, wobble', beats: [
    {pose: 'sb.ready', face: 'focused', ms: 20}, {pose: 'sb.whWind', face: 'determined', ms: 80},
    {pose: 'sb.whiff', face: 'shock', ms: 70, contact: true}, {pose: 'sb.wobble', face: 'embarrassed', ms: 260, ease: 'elasticOut'}, {pose: 'sb.ready', face: 'embarrassed', ms: 160}]},
  'slabrall.yes':    {tags: ['win', 'happy', 'beat'], share: true, about: '✊ point won — crouch, fist up, shake', beats: [
    {pose: 'sb.ready', face: 'happy', ms: 30}, {pose: 'sb.crouch', face: 'excited', ms: 140},
    {pose: 'sb.fist', face: 'joy', ms: 80, contact: true, marks: ['sparkles']}, {pose: 'sb.fistDown', face: 'proud', ms: 280, ease: 'backOut'}, {pose: 'sb.ready', face: 'happy', ms: 200}]},
  // 🎾 b3b6 the five serves (ready = the toss / drop, anticipation = held until the ball comes down — Acting.play stretches it to the engine's contact)
  'slabrall.toss':  {tags: ['sport', 'beat'], share: true, about: '🎾 a tennis toss serve — toss up, trophy pose, reach up and hit, land forward', beats: [
    {pose: 'sb.tsToss', face: 'focused', ms: 220}, {pose: 'sb.trophy', face: 'determined', ms: 380, ease: 'sineOut'},
    {pose: 'sb.tsHit', face: 'effort', ms: 60, contact: true, tricks: ['impact-flash']}, {pose: 'sb.tsFollow', face: 'determined', ms: 260, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 160}]},
  'slabrall.ptoss': {tags: ['sport', 'beat'], share: true, about: '🏓 a palm toss serve — ball up from the flat hand, bat back low, brush under', beats: [
    {pose: 'sb.ptToss', face: 'focused', ms: 160}, {pose: 'sb.ptBack', face: 'sneaky', ms: 300, ease: 'sineOut'},
    {pose: 'sb.ptBrush', face: 'cheeky', ms: 60, contact: true}, {pose: 'sb.ptFollow', face: 'happy', ms: 220, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 140}]},
  'slabrall.feather': {tags: ['sport', 'beat'], share: true, about: '🏸 a feather drop serve — hold the feathers, let go, hit below the waist, racket up', beats: [
    {pose: 'sb.fdHold', face: 'focused', ms: 60}, {pose: 'sb.fdLetGo', face: 'focused', ms: 250},
    {pose: 'sb.fdHit', face: 'happy', ms: 60, contact: true}, {pose: 'sb.fdFollow', face: 'happy', ms: 240, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.dropserve': {tags: ['sport', 'beat'], share: true, about: '🥒 a drop serve — drop the ball, watch it bounce, scoop it underhand', beats: [
    {pose: 'sb.dsDrop', face: 'focused', ms: 140}, {pose: 'sb.dsWait', face: 'focused', ms: 380, ease: 'sineOut'},
    {pose: 'sb.dsScoop', face: 'happy', ms: 60, contact: true}, {pose: 'sb.dsFollow', face: 'happy', ms: 240, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.wtoss': {tags: ['sport', 'beat'], share: true, about: '🧱 a squash serve — short side toss, racket cocked, hit at the front wall', beats: [
    {pose: 'sb.wtToss', face: 'focused', ms: 160}, {pose: 'sb.wtBack', face: 'determined', ms: 330, ease: 'sineOut'},
    {pose: 'sb.wtHit', face: 'effort', ms: 60, contact: true}, {pose: 'sb.wtFollow', face: 'determined', ms: 230, ease: 'backOut'}, {pose: 'sb.ready', face: 'focused', ms: 150}]},
  'slabrall.aww':    {tags: ['miss', 'sad', 'beat'], share: true, about: '😩 point lost — slump, sigh, back to ready', beats: [
    {name: 'ready', pose: 'sb.ready', face: 'neutral', ms: 30}, {name: 'contact', pose: 'sb.slump', face: 'disappointed', ms: 90, contact: true},
    {name: 'follow', pose: 'sb.sigh', face: 'sad', ms: 360, ease: 'cubicOut'}, {name: 'settle', pose: 'sb.ready', face: 'determined', ms: 220}]}
}, pools: {'slabrall': ['slabrall.drive', 'slabrall.back', 'slabrall.smash', 'slabrall.lob', 'slabrall.drop', 'slabrall.slice', 'slabrall.jumpsmash', 'slabrall.dive',
  'slabrall.serve', 'slabrall.under', 'slabrall.push', 'slabrall.whiff', 'slabrall.yes', 'slabrall.aww',
  'slabrall.toss', 'slabrall.ptoss', 'slabrall.feather', 'slabrall.dropserve', 'slabrall.wtoss']}},
{by: '🧱 baseline chat', block: 'slabrall', game: 'slabrall', date: '2026-11-18'});
// 🎭 BLOCK slabrall END

// 🎭 BLOCK soulbopper (🧱 baseline chat · 👻💣 soulbopper) START
// 👻💣 Soul Bopper — every action on the 🎬 beat timeline (🧱 b3b7, 2026-11-18). ready → anticipation → contact → follow-through → settle.
// The ENGINE owns contact (its event = the contact tick). Taps (plant · kick · toss · 🏏 bat · dash · 🪤 trap) can't be known early, so
// the page plays them FROM contact (anticipation skipped — the beats are kept for pictures, crowds, comics). Where the game holds or the page
// sees it coming there is a real wind-up: 🏋️ the 0.22 s hold before a lift · ✨ a power-up 1 cell ahead · 😱 a pop next to you (brace).
// Side view facing right: armR + = forward (π = straight up), armL + = back, legR − = forward, bend + = lean in, dy + = lower, holdRot = the bat.
Acting.add({poses: {
  'bp.ready':     {armR: 0.35, elbowR: 0.3, armL: 0.35, elbowL: 0.3},
  'bp.squat':     {armR: 0.9, elbowR: 0.5, armL: 0.6, elbowL: 0.4, bend: 0.1, kneeL: 0.7, kneeR: 0.7, dy: 6, sy: 0.92},
  'bp.place':     {armR: 1.0, elbowR: 0.2, armL: 0.8, elbowL: 0.2, bend: 0.18, kneeL: 0.9, kneeR: 0.9, dy: 9, sy: 0.88},
  'bp.pat':       {armR: 0.9, elbowR: 0.9, armL: 0.4, bend: 0.15, kneeL: 0.3, kneeR: 0.3, dy: 2},
  'bp.kWind':     {legR: 0.7, kneeR: 0.9, armR: -0.4, armL: 0.9, rot: -0.08},
  'bp.kick':      {legR: -1.3, kneeR: 0.05, footR: -0.3, armR: 0.7, armL: 1.2, rot: -0.12},
  'bp.kFollow':   {legR: -1.6, kneeR: -0.1, footR: -0.2, armR: 0.4, armL: 1.5, rot: -0.18, dy: -4},
  'bp.tWind':     {armR: 3.5, elbowR: 1.4, armL: 1.2, elbowL: 0.3, rot: -0.15, kneeL: 0.2, kneeR: 0.2, sy: 1.02},
  'bp.toss':      {armR: 2.2, elbowR: -0.1, armL: 0.6, bend: 0.15, rot: 0.1, dy: -2, sy: 1.03},
  'bp.tFollow':   {armR: 1.0, elbowR: 0.2, armL: 0.3, bend: 0.3, rot: 0.12},
  'bp.batWind':   {armR: -0.9, elbowR: 0.5, armL: 1.0, elbowL: 0.4, holdRot: 0.9, rot: -0.12, legL: 0.25, kneeL: 0.25, kneeR: 0.2},
  'bp.batHit':    {armR: 1.6, elbowR: -0.1, armL: 0.4, holdRot: -0.7, bend: 0.12, rot: 0.08, legL: 0.3, kneeL: 0.15, legR: -0.15},
  'bp.batFollow': {armR: 2.8, elbowR: 0.6, armL: 0.2, holdRot: -1.6, rot: 0.14, legL: 0.25, legR: -0.2},
  'bp.grip':      {armR: 0.8, elbowR: 0.3, armL: 0.7, elbowL: 0.3, bend: 0.15, kneeL: 1.0, kneeR: 1.0, dy: 10, sy: 0.88},
  'bp.lift':      {armR: 2.9, elbowR: 0.1, armL: 2.9, elbowL: 0.1, dy: -3, sy: 1.05},
  'bp.carry':     {armR: 2.95, armL: 2.95, kneeL: 0.15, kneeR: 0.15, dy: 1},
  'bp.reach':     {armR: 1.45, elbowR: 0.1, armL: 0.5, bend: 0.25},
  'bp.grab':      {armR: 1.25, elbowR: 0.9, armL: 0.6, bend: 0.3, kneeL: 0.2, kneeR: 0.2, dy: 2},
  'bp.hold':      {armR: 3.0, elbowR: 0.3, armL: 0.6, dy: -6, sy: 1.05},
  'bp.coil':      {armR: -0.6, armL: 0.9, bend: 0.3, kneeL: 0.6, kneeR: 0.6, dy: 4},
  'bp.lunge':     {armR: 1.5, armL: 1.2, bend: 0.45, legR: -0.6, kneeR: 0.3, legL: 0.5, kneeL: 0.4},
  'bp.skid':      {armR: 0.8, armL: 1.6, rot: -0.15, legR: -0.4, kneeR: 0.2, legL: 0.2},
  'bp.duck':      {armR: 2.6, elbowR: 1.8, armL: 2.6, elbowL: 1.8, kneeL: 0.5, kneeR: 0.5, bend: 0.15, dy: 5, sy: 0.93},
  'bp.cover':     {armR: 2.9, elbowR: 2.2, armL: 2.9, elbowL: 2.2, kneeL: 0.8, kneeR: 0.8, bend: 0.3, dy: 8, sy: 0.88},
  'bp.peek':      {armR: 1.6, elbowR: 1.5, armL: 2.4, elbowL: 1.8, kneeL: 0.3, kneeR: 0.3, dy: 3},
  'bp.flinch':    {armR: 1.2, elbowR: 1.0, armL: 1.2, elbowL: 1.0, kneeL: 0.3, kneeR: 0.3, dy: 3, sy: 0.95},
  'bp.snap':      {rot: -0.35, armR: 2.4, elbowR: 0.3, armL: 2.6, elbowL: 0.3, dy: -2, sy: 1.06},
  'bp.dazed':     {rotFull: 6.283, rot: 0.2, armR: 0.5, armL: 0.5, kneeL: 0.4, kneeR: 0.4, dy: 4, sy: 0.94},
  'bp.slump':     {rotFull: 6.283, bend: 0.15, armR: 0.1, armL: 0.1, kneeL: 0.5, kneeR: 0.5, dy: 6, sy: 0.9},
  'bp.trapWind':  {armR: -0.5, elbowR: 0.6, armL: 0.8, rot: -0.1},
  'bp.trapThrow': {armR: 1.9, elbowR: -0.1, armL: 0.4, bend: 0.15},
  'bp.point':     {armR: 1.6, elbowR: 0, armL: 0.3},
  'bp.swirl':     {rotFull: -0.28, armR: 2.5, armL: 2.5, sy: 0.9},
  'bp.pop':       {armR: 2.9, elbowR: 0, armL: 2.9, elbowL: 0, dy: -6, sy: 1.08},
  'bp.yes':       {armR: 2.4, elbowR: 0.4, armL: 2.9, elbowL: 1.2, dy: -2},
  'bp.crouch':    {armR: 0.5, elbowR: 0.8, armL: 0.5, elbowL: 0.9, kneeL: 0.6, kneeR: 0.6, dy: 5, sy: 0.92},
  'bp.jumpUp':    {armR: 2.9, elbowR: 0.1, armL: 2.9, elbowL: 0.2, kneeL: 0.3, kneeR: 0.3, dy: -14, sy: 1.08},
  'bp.land':      {armR: 2.2, armL: 2.4, kneeL: 0.4, kneeR: 0.4, dy: 3, sy: 0.95},
  'bp.fistUp':    {armR: 2.6, elbowR: 0.5, armL: 0.4}
}, acts: {
  'soulbopper.plant': {tags: ['action', 'beat'], share: true, about: '💣 put a bomb down — squat, place it, a pat, stand', beats: [
    {pose: 'bp.ready', face: 'focused', ms: 20}, {pose: 'bp.squat', face: 'sneaky', ms: 140},
    {pose: 'bp.place', face: 'cheeky', ms: 70, contact: true}, {pose: 'bp.pat', face: 'smug', ms: 220, ease: 'backOut'}, {pose: 'bp.ready', face: 'focused', ms: 140}]},
  'soulbopper.kick': {tags: ['action', 'beat'], share: true, about: '👟 kick a bomb away — foot back, kick out, hop on the follow-through', beats: [
    {pose: 'bp.ready', face: 'focused', ms: 20}, {pose: 'bp.kWind', face: 'determined', ms: 150},
    {pose: 'bp.kick', face: 'effort', ms: 70, contact: true}, {pose: 'bp.kFollow', face: 'fierce', ms: 220, ease: 'backOut'}, {pose: 'bp.ready', face: 'focused', ms: 150}]},
  'soulbopper.toss': {tags: ['action', 'throw', 'beat'], share: true, about: '🤾 toss a bomb over the walls — arm back over the head, throw, follow down', beats: [
    {pose: 'bp.ready', face: 'focused', ms: 20}, {pose: 'bp.tWind', face: 'determined', ms: 180},
    {pose: 'bp.toss', face: 'effort', ms: 70, contact: true}, {pose: 'bp.tFollow', face: 'happy', ms: 240, ease: 'backOut'}, {pose: 'bp.ready', face: 'focused', ms: 150}]},
  'soulbopper.bat': {tags: ['action', 'sport', 'beat'], share: true, about: '🏏 bat a bomb 4 cells — bat back, swing THROUGH, follow round', beats: [
    {pose: 'bp.ready', face: 'focused', ms: 20}, {pose: 'bp.batWind', face: 'determined', ms: 200},
    {pose: 'bp.batHit', face: 'effort', ms: 60, contact: true, tricks: ['impact-flash']}, {pose: 'bp.batFollow', face: 'fierce', ms: 260, ease: 'backOut'}, {pose: 'bp.ready', face: 'proud', ms: 160}]},
  'soulbopper.lift': {tags: ['action', 'beat'], share: true, about: '🏋️ lift a bomb over the head — squat + grip while you hold, heave up, carry', beats: [
    {pose: 'bp.ready', face: 'focused', ms: 20}, {pose: 'bp.grip', face: 'effort', ms: 220},
    {pose: 'bp.lift', face: 'determined', ms: 80, contact: true}, {pose: 'bp.carry', face: 'determined', ms: 200, ease: 'backOut'}, {pose: 'bp.carry', face: 'focused', ms: 120}]},
  'soulbopper.grab': {tags: ['action', 'happy', 'beat'], share: true, about: '✨ grab a power-up — reach as you walk in, snatch, hold it up', beats: [
    {pose: 'bp.ready', face: 'excited', ms: 20}, {pose: 'bp.reach', face: 'excited', ms: 180},
    {pose: 'bp.grab', face: 'delighted', ms: 70, contact: true}, {pose: 'bp.hold', face: 'joy', ms: 280, ease: 'backOut', marks: ['sparkles']}, {pose: 'bp.ready', face: 'happy', ms: 160}]},
  'soulbopper.dash': {tags: ['action', 'move', 'beat'], share: true, about: '💨 dash 2 cells — coil, lunge, skid to a stop', beats: [
    {pose: 'bp.ready', face: 'determined', ms: 20}, {pose: 'bp.coil', face: 'determined', ms: 120},
    {pose: 'bp.lunge', face: 'effort', ms: 70, contact: true}, {pose: 'bp.skid', face: 'cool', ms: 220, ease: 'backOut'}, {pose: 'bp.ready', face: 'focused', ms: 140}]},
  'soulbopper.brace': {tags: ['miss', 'close', 'beat'], share: true, about: '😱 a pop next to you — duck, cover your head on the bang, peek up', beats: [
    {pose: 'bp.ready', face: 'worried', ms: 20}, {pose: 'bp.duck', face: 'scared', ms: 200},
    {pose: 'bp.cover', face: 'panic', ms: 80, contact: true, marks: ['shiver']}, {pose: 'bp.peek', face: 'relieved', ms: 300, ease: 'backOut', marks: ['sweat']}, {pose: 'bp.ready', face: 'relieved', ms: 180}]},
  'soulbopper.caught': {tags: ['miss', 'hit', 'beat'], share: true, about: '💫 caught in a pop — snap back, spin, slump dizzy (the game freezes 90 ms on the hit)', beats: [
    {pose: 'bp.ready', face: 'shock', ms: 20}, {pose: 'bp.flinch', face: 'scared', ms: 80},
    {pose: 'bp.snap', face: 'shock', ms: 80, contact: true}, {pose: 'bp.dazed', face: 'dizzy', ms: 400, ease: 'cubicOut', marks: ['dizzy-stars']}, {pose: 'bp.slump', face: 'dizzy', ms: 320, marks: ['dizzy-stars']}]},
  'soulbopper.trap': {tags: ['action', 'throw', 'beat'], share: true, about: '🪤 a ghost throws its trap — wind back, fling, point', beats: [
    {pose: 'bp.ready', face: 'sneaky', ms: 20}, {pose: 'bp.trapWind', face: 'sneaky', ms: 150},
    {pose: 'bp.trapThrow', face: 'cheeky', ms: 70, contact: true}, {pose: 'bp.point', face: 'smug', ms: 260, ease: 'backOut'}, {pose: 'bp.ready', face: 'cheeky', ms: 140}]},
  'soulbopper.swap': {tags: ['win', 'happy', 'beat'], share: true, about: '👻 soul swap — swirl in, pop out arms up, fist', beats: [
    {pose: 'bp.ready', face: 'excited', ms: 20}, {pose: 'bp.swirl', face: 'amazed', ms: 180},
    {pose: 'bp.pop', face: 'joy', ms: 80, contact: true, marks: ['sparkles']}, {pose: 'bp.yes', face: 'proud', ms: 300, ease: 'backOut'}, {pose: 'bp.ready', face: 'happy', ms: 160}]},
  'soulbopper.cheer': {tags: ['win', 'happy', 'beat'], share: true, about: '🎉 back in / a big moment — crouch, fist up, settle', beats: [
    {pose: 'bp.ready', face: 'happy', ms: 20}, {pose: 'bp.crouch', face: 'excited', ms: 140},
    {pose: 'bp.yes', face: 'joy', ms: 80, contact: true, marks: ['sparkles']}, {pose: 'bp.fistUp', face: 'proud', ms: 280, ease: 'backOut'}, {pose: 'bp.ready', face: 'happy', ms: 180}]},
  'soulbopper.win': {tags: ['win', 'happy', 'sig', 'beat'], share: true, about: '🏆 round won — crouch, jump arms up, land, fist (then the dance)', beats: [
    {pose: 'bp.ready', face: 'happy', ms: 20}, {pose: 'bp.crouch', face: 'excited', ms: 180},
    {pose: 'bp.jumpUp', face: 'joy', ms: 90, contact: true, marks: ['sparkles']}, {pose: 'bp.land', face: 'delighted', ms: 260, ease: 'bounceOut'}, {pose: 'bp.fistUp', face: 'proud', ms: 260}]}
}, pools: {'soulbopper': ['soulbopper.plant', 'soulbopper.kick', 'soulbopper.toss', 'soulbopper.bat', 'soulbopper.lift', 'soulbopper.grab', 'soulbopper.dash',
  'soulbopper.brace', 'soulbopper.caught', 'soulbopper.trap', 'soulbopper.swap', 'soulbopper.cheer', 'soulbopper.win']}},
{by: '🧱 baseline chat', block: 'soulbopper', game: 'soulbopper', date: '2026-11-18'});
// 🎭 BLOCK soulbopper END

// 🎭 BLOCK snakize (🧱 baseline chat · 🐍 snakize) START
// 🐍 Snakize riders — every rider action on the 🎬 beat timeline (🧱 b3b8, 2026-11-18). ready → anticipation → contact → follow-through → settle.
// The rider sits on the snake's head: the LEGS stay in the ride pose (legL 0.75 · legR −0.75 in every pose), arms · lean · head · a little bounce act.
// The ENGINE owns contact (its event = the contact tick). On the grid modes (🍎 Snakeast · 🏰 Snakastle) the page sees the next step coming
// (the queued turn, the food / wall / flag / trail in the next cell) and winds up before it; taps (🎯 skill) play FROM contact.
// ⭐ Aowu's picks (b3b7p): 🍎 a small nod for every food, the full reach-grab-hold only for ✨ gold / ⚡ power / big food / 🐍 +10 · no hit-stop.
// Side view facing right: armR + = forward (π = straight up), armL + = back, rot + = lean forward, bend + = lean in from the hips, dy + = lower.
Acting.add({poses: {
  'sn.ride':      {legL: 0.75, legR: -0.75, armL: 0.95, armR: 1.05},
  'sn.leanBack':  {legL: 0.75, legR: -0.75, armL: 1.15, armR: 1.3, elbowR: 0.3, rot: -0.12},
  'sn.leanIn':    {legL: 0.75, legR: -0.75, armL: 0.6, armR: 1.85, elbowR: 0.05, rot: 0.24, bend: 0.12},
  'sn.leanOut':   {legL: 0.75, legR: -0.75, armL: 0.85, armR: 1.35, rot: 0.06},
  'sn.open':      {legL: 0.75, legR: -0.75, armL: 1.0, armR: 1.25, elbowR: 0.4, rot: -0.1, dy: -1},
  'sn.chomp':     {legL: 0.75, legR: -0.75, armL: 0.9, armR: 1.1, rot: 0.08, bend: 0.2, dy: 1, sy: 0.97},
  'sn.pat':       {legL: 0.75, legR: -0.75, armL: 0.9, armR: 0.55, elbowR: 1.5, rot: 0.02},
  'sn.reach':     {legL: 0.75, legR: -0.75, armL: 0.6, armR: 1.55, elbowR: 0.05, rot: 0.12, bend: 0.28},
  'sn.grab':      {legL: 0.75, legR: -0.75, armL: 0.7, armR: 1.3, elbowR: 0.9, rot: 0.08, bend: 0.3, dy: 1},
  'sn.holdUp':    {legL: 0.75, legR: -0.75, armL: 0.9, armR: 3.0, elbowR: 0.2, rot: -0.04, dy: -3, sy: 1.04},
  'sn.yuck':      {legL: 0.75, legR: -0.75, armL: 0.9, armR: 2.5, elbowR: 2.1, rot: -0.16, bend: -0.05},
  'sn.shake':     {legL: 0.75, legR: -0.75, armL: 1.1, armR: 1.2, elbowR: 0.4, rot: 0.08},
  'sn.brace':     {legL: 0.75, legR: -0.75, armL: 2.4, elbowL: 1.0, armR: 2.6, elbowR: 1.0, rot: -0.22},
  'sn.bonk':      {legL: 0.75, legR: -0.75, armL: 2.8, elbowL: 0.4, armR: 2.9, elbowR: 0.4, rot: -0.32, dy: 2, sy: 0.9},
  'sn.flail':     {legL: 0.75, legR: -0.75, armL: 0.4, elbowL: 0.5, armR: 2.3, elbowR: 0.6, rot: 0.16},
  'sn.dizzy':     {legL: 0.75, legR: -0.75, armL: 1.2, armR: 1.2, rot: 0.08, bend: 0.15},
  'sn.flinch':    {legL: 0.75, legR: -0.75, armL: 1.4, elbowL: 1.0, armR: 1.4, elbowR: 1.0, sy: 0.95},
  'sn.fly':       {legL: 0.4, legR: -0.4, armL: 2.9, armR: 2.9, dy: -2, sy: 1.06},
  'sn.tumble':    {legL: 0.9, legR: -0.9, armL: 0.6, armR: 2.2, rotFull: 6.283},
  'sn.sit':       {legL: 1.4, legR: -1.4, kneeL: 0.2, kneeR: 0.2, armL: 0.6, armR: 0.6, bend: 0.1, dy: 6, rotFull: 6.283},
  'sn.castWind':  {legL: 0.75, legR: -0.75, armL: 1.6, armR: -0.4, elbowR: 0.6, rot: -0.1},
  'sn.cast':      {legL: 0.75, legR: -0.75, armL: 0.8, armR: 2.2, elbowR: -0.1, rot: 0.12, bend: 0.1},
  'sn.castFollow':{legL: 0.75, legR: -0.75, armL: 0.9, armR: 1.6, rot: 0.06},
  'sn.flagUp':    {legL: 0.75, legR: -0.75, armL: 1.0, armR: 3.0, elbowR: 0.2, rot: -0.08, dy: -2},
  'sn.plant':     {legL: 0.75, legR: -0.75, armL: 0.8, armR: 1.2, rot: 0.15, bend: 0.3},
  'sn.wave':      {legL: 0.75, legR: -0.75, armL: 0.9, armR: 2.8, elbowR: 0.8},
  'sn.slashWind': {legL: 0.75, legR: -0.75, armL: 1.2, armR: -0.6, elbowR: 0.5, rot: -0.12},
  'sn.slash':     {legL: 0.75, legR: -0.75, armL: 0.6, armR: 2.0, elbowR: -0.1, rot: 0.18, bend: 0.2},
  'sn.slashFollow':{legL: 0.75, legR: -0.75, armL: 0.7, armR: 2.7, rot: 0.1},
  'sn.look':      {legL: 0.75, legR: -0.75, armL: 1.1, armR: 1.2, rot: -0.1},
  'sn.headHold':  {legL: 0.75, legR: -0.75, armL: 2.9, elbowL: 2.2, armR: 2.9, elbowR: 2.2, rot: -0.12},
  'sn.droop':     {legL: 0.75, legR: -0.75, armL: 0.5, armR: 0.5, bend: 0.2}
}, acts: {
  'snakize.turn': {tags: ['action', 'move', 'beat'], share: true, ride: 'keep', about: '↪️ steer a snake round a corner — a small lean the other way, lean INTO the turn, settle', beats: [
    {pose: 'sn.ride', face: 'focused', ms: 20}, {pose: 'sn.leanBack', face: 'focused', ms: 120},
    {pose: 'sn.leanIn', face: 'determined', ms: 70, contact: true}, {pose: 'sn.leanOut', face: 'happy', ms: 180, ease: 'backOut'}, {pose: 'sn.ride', face: 'happy', ms: 120}]},
  'snakize.nod': {tags: ['action', 'happy', 'beat'], share: true, ride: 'keep', about: '🍎 the snake eats — open wide, a chomp nod, pat the tummy', beats: [
    {pose: 'sn.ride', face: 'happy', ms: 20}, {pose: 'sn.open', face: 'excited', ms: 110},
    {pose: 'sn.chomp', face: 'delighted', ms: 60, contact: true}, {pose: 'sn.pat', face: 'content', ms: 180, ease: 'backOut'}, {pose: 'sn.ride', face: 'happy', ms: 120}]},
  'snakize.grab': {tags: ['action', 'happy', 'beat'], share: true, ride: 'keep', about: '✨ golden food / ⚡ a power / 🐍 +10 — reach out, grab it, hold it up high', beats: [
    {pose: 'sn.ride', face: 'excited', ms: 20}, {pose: 'sn.reach', face: 'excited', ms: 180},
    {pose: 'sn.grab', face: 'delighted', ms: 70, contact: true}, {pose: 'sn.holdUp', face: 'joy', ms: 300, ease: 'backOut', marks: ['sparkles']}, {pose: 'sn.ride', face: 'proud', ms: 160}]},
  'snakize.yuck': {tags: ['miss', 'funny', 'beat'], share: true, ride: 'keep', about: '🤢 bad food — open, bleh (hand to mouth), shake it off', beats: [
    {pose: 'sn.ride', face: 'happy', ms: 20}, {pose: 'sn.open', face: 'excited', ms: 110},
    {pose: 'sn.yuck', face: 'yuck', ms: 70, contact: true}, {pose: 'sn.shake', face: 'sick', ms: 240, ease: 'backOut'}, {pose: 'sn.ride', face: 'sulky', ms: 140}]},
  'snakize.bump': {tags: ['miss', 'hit', 'beat'], share: true, ride: 'keep', about: '🧱 a wall / a snake ahead — brace (lean back, arms up), bonk, dizzy', beats: [
    {pose: 'sn.ride', face: 'worried', ms: 20}, {pose: 'sn.brace', face: 'scared', ms: 160},
    {pose: 'sn.bonk', face: 'shock', ms: 80, contact: true, tricks: ['impact-flash']}, {pose: 'sn.flail', face: 'dizzy', ms: 420, ease: 'backOut', marks: ['dizzy-stars']}, {pose: 'sn.dizzy', face: 'dizzy', ms: 320, marks: ['dizzy-stars']}]},
  'snakize.popped': {tags: ['miss', 'hit', 'beat'], share: true, ride: 'keep', about: '💥 popped in 🧭 Snakigate — fly up off the snake, tumble, land sitting', beats: [
    {pose: 'sn.ride', face: 'shock', ms: 20}, {pose: 'sn.flinch', face: 'scared', ms: 60},
    {pose: 'sn.fly', face: 'shock', ms: 80, contact: true, tricks: ['impact-flash']}, {pose: 'sn.tumble', face: 'dizzy', ms: 520, ease: 'cubicOut', marks: ['dizzy-stars']}, {pose: 'sn.sit', face: 'dizzy', ms: 420, ease: 'bounceOut', marks: ['dizzy-stars']}]},
  'snakize.cast': {tags: ['action', 'beat'], share: true, ride: 'keep', about: '🎯 use a skill — arm back, cast it forward, follow', beats: [
    {pose: 'sn.ride', face: 'focused', ms: 20}, {pose: 'sn.castWind', face: 'determined', ms: 150},
    {pose: 'sn.cast', face: 'excited', ms: 70, contact: true, marks: ['sparkles']}, {pose: 'sn.castFollow', face: 'proud', ms: 240, ease: 'backOut'}, {pose: 'sn.ride', face: 'happy', ms: 140}]},
  'snakize.claim': {tags: ['action', 'win', 'beat'], share: true, ride: 'keep', about: '🚩 close a loop in 🏰 Snakastle — lift the flag, plant it, wave', beats: [
    {pose: 'sn.ride', face: 'excited', ms: 20}, {pose: 'sn.flagUp', face: 'excited', ms: 200},
    {pose: 'sn.plant', face: 'determined', ms: 70, contact: true}, {pose: 'sn.wave', face: 'joy', ms: 360, ease: 'backOut', marks: ['sparkles']}, {pose: 'sn.ride', face: 'proud', ms: 160}]},
  'snakize.slash': {tags: ['action', 'win', 'beat'], share: true, ride: 'keep', about: '✂️ cut a rival’s trail — arm back, slash, follow round', beats: [
    {pose: 'sn.ride', face: 'sneaky', ms: 20}, {pose: 'sn.slashWind', face: 'sneaky', ms: 160},
    {pose: 'sn.slash', face: 'determined', ms: 60, contact: true, tricks: ['smear']}, {pose: 'sn.slashFollow', face: 'cheeky', ms: 240, ease: 'backOut'}, {pose: 'sn.ride', face: 'smug', ms: 140}]},
  'snakize.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🙈 your trail got cut — look back, hands on the head, droop', beats: [
    {pose: 'sn.ride', face: 'worried', ms: 20}, {pose: 'sn.look', face: 'worried', ms: 120},
    {pose: 'sn.headHold', face: 'embarrassed', ms: 80, contact: true}, {pose: 'sn.droop', face: 'sad', ms: 320, ease: 'backOut'}, {pose: 'sn.ride', face: 'embarrassed', ms: 180}]}
}, pools: {'snakize': ['snakize.turn', 'snakize.nod', 'snakize.grab', 'snakize.yuck', 'snakize.bump', 'snakize.popped', 'snakize.cast', 'snakize.claim', 'snakize.slash', 'snakize.oops']}},
{by: '🧱 baseline chat', block: 'snakize', game: 'snakize', date: '2026-11-18'});
// 🎭 BLOCK snakize END

// 🎭 BLOCK brawl (🧱 baseline chat · 🥊 brawlbuddies) START
// 🥊 Brawl Buddies + 🗺️ Brawenture — every fight action on the 🎬 beat timeline (🧱 b3b9, 2026-11-18). ready → anticipation → contact → follow-through → settle.
// ⭐ Aowu's picks (b3b7p): Brawl's OWN punch shapes (the page's KF wind-up / strike, generated by rounds/b3b9/gen_b3b9_block.py), re-timed + a settle +
// a trailing back arm (overlap armL 60 ms) · hit-stop 35 / 70 ms stays the game's own (it freezes the engine clock = the contact pose holds).
// The ENGINE owns contact: a strike's contact = its active start (MOVES st), the strike pose is held through the active frames, follow + settle
// = the recovery (the page maps the act onto st / ac / rc). Hits / blocks / get-ups play FROM contact (the event tick). 🦘 jump: contact = the landing.
// Side view facing right, AvatarKit space: armR + = forward (π = up), armL − = forward guard, legL − = back foot back, rot + = lean in.
// `ext` (on a beat) = how far the glove reaches out — Brawl's own field, not a pose field; the page eases it.
Acting.add({poses: {
  "bb.stance": {"armR": 1.15, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": 0},
  "bb.boop.w": {"armR": 0.65, "armL": -1.05, "legL": -0.25, "legR": -0.12, "rot": -0.07},
  "bb.boop.s": {"armR": 1.62, "armL": -1.05, "legL": -0.38, "legR": -0.32, "rot": 0.1, "sx": 1.04},
  "bb.boop.f": {"armR": 1.766, "armL": -1.05, "legL": -0.38, "legR": -0.32, "rot": 0.15, "sx": 1.02},
  "bb.lowboop.w": {"armR": 0.85, "armL": -1.2, "legL": -0.9, "legR": -0.9, "rot": 0, "sy": 0.74},
  "bb.lowboop.s": {"armR": 1.58, "armL": -1.2, "legL": -0.95, "legR": -0.95, "rot": 0.12, "sy": 0.72},
  "bb.lowboop.f": {"armR": 1.69, "armL": -1.2, "legL": -0.95, "legR": -0.95, "rot": 0.17, "sy": 0.72},
  "bb.bonk.w": {"armR": 3.05, "armL": -1.6, "legL": -0.1, "legR": -0.38, "rot": -0.22, "sy": 1.04},
  "bb.bonk.s": {"armR": 0.85, "armL": -1.85, "legL": -0.48, "legR": -0.3, "rot": 0.26, "sy": 0.95},
  "bb.bonk.f": {"armR": 0.52, "armL": -1.888, "legL": -0.48, "legR": -0.3, "rot": 0.31, "sy": 0.95},
  "bb.power.w": {"armR": 0.45, "armL": -0.45, "legL": -0.15, "legR": -0.3, "rot": -0.16, "sy": 0.92},
  "bb.power.s": {"armR": 1.7, "armL": -1.7, "legL": -0.45, "legR": -0.4, "rot": 0.2, "sx": 1.06},
  "bb.power.f": {"armR": 1.887, "armL": -1.887, "legL": -0.45, "legR": -0.4, "rot": 0.25, "sx": 1.03},
  "bb.jboop.w": {"armR": 0.8, "armL": -1.05, "legL": -0.75, "legR": -0.2, "rot": 0},
  "bb.jboop.s": {"armR": 1.65, "armL": -1.05, "legL": -0.85, "legR": -0.45, "rot": 0.16},
  "bb.jboop.f": {"armR": 1.777, "armL": -1.05, "legL": -0.85, "legR": -0.45, "rot": 0.21},
  "bb.jbonk.w": {"armR": 3.1, "armL": -2.1, "legL": -0.6, "legR": -0.6, "rot": 0, "rotFull": -0.3},
  "bb.jbonk.s": {"armR": 1.0, "armL": -1.05, "legL": -0.85, "legR": -0.2, "rot": 0, "rotFull": 0.65},
  "bb.jbonk.f": {"armR": 0.685, "armL": -1.05, "legL": -0.85, "legR": -0.2, "rot": 0.05, "rotFull": 0.764},
  "bb.jpower.w": {"armR": 2.6, "armL": -2.6, "legL": -0.5, "legR": -0.5, "rot": 0, "rotFull": -0.25},
  "bb.jpower.s": {"armR": 1.65, "armL": -1.65, "legL": 0.3, "legR": -0.55, "rot": 0, "rotFull": 0.95},
  "bb.jpower.f": {"armR": 1.507, "armL": -1.507, "legL": 0.3, "legR": -0.55, "rot": 0.05, "rotFull": 1.094},
  "bb.lowbonk.w": {"armR": 1.35, "armL": -1.2, "legL": -0.95, "legR": 0.45, "rot": 0, "sy": 0.74},
  "bb.lowbonk.s": {"armR": 0.8, "armL": -1.5, "legL": -0.95, "legR": -1.6, "rot": 0.16, "sy": 0.7},
  "bb.lowbonk.f": {"armR": 0.718, "armL": -1.545, "legL": -0.95, "legR": -1.6, "rot": 0.21, "sy": 0.7},
  "bb.upper.w": {"armR": 0.35, "armL": -1.2, "legL": -0.95, "legR": -0.95, "rot": 0.12, "sy": 0.66},
  "bb.upper.s": {"armR": 3.05, "armL": -1.05, "legL": -0.15, "legR": -0.55, "rot": -0.14, "dy": -9, "sy": 1.1},
  "bb.upper.f": {"armR": 3.455, "armL": -1.05, "legL": -0.15, "legR": -0.55, "rot": -0.19, "dy": -9, "sy": 1.1},
  "bb.dboop.w": {"armR": 0.6, "armL": -1.05, "legL": -0.6, "legR": -0.5, "rot": 0.32},
  "bb.dboop.s": {"armR": 1.7, "armL": -1.05, "legL": -0.65, "legR": -0.65, "rot": 0.32, "sx": 1.06},
  "bb.dboop.f": {"armR": 1.865, "armL": -1.05, "legL": -0.65, "legR": -0.65, "rot": 0.37, "sx": 1.03},
  "bb.dbonk.w": {"armR": 3.05, "armL": -1.4, "legL": -0.6, "legR": -0.5, "rot": 0.12},
  "bb.dbonk.s": {"armR": 0.85, "armL": -1.05, "legL": -0.7, "legR": -0.6, "rot": 0.42, "sy": 0.94},
  "bb.dbonk.f": {"armR": 0.52, "armL": -1.05, "legL": -0.7, "legR": -0.6, "rot": 0.47, "sy": 0.94},
  "bb.grab.w": {"armR": 1.45, "armL": -1.45, "legL": -0.3, "legR": -0.3, "rot": 0.14},
  "bb.grab.s": {"armR": 1.85, "armL": -1.85, "legL": -0.45, "legR": -0.4, "rot": 0.24},
  "bb.grab.f": {"armR": 1.91, "armL": -1.91, "legL": -0.45, "legR": -0.4, "rot": 0.29},
  "bb.gbreak.w": {"armR": 3.35, "armL": -2.7, "legL": -0.2, "legR": -0.16, "rot": -0.32, "sy": 1.06},
  "bb.gbreak.s": {"armR": 0.7, "armL": -1.2, "legL": -0.55, "legR": -0.45, "rot": 0.48, "sy": 0.88},
  "bb.gbreak.f": {"armR": 0.302, "armL": -0.975, "legL": -0.55, "legR": -0.45, "rot": 0.53, "sy": 0.88},
  "bb.cboop.w": {"armR": 0.5, "armL": -1.05, "legL": -0.65, "legR": -0.55, "rot": 0.36},
  "bb.cboop.s": {"armR": 1.75, "armL": -1.05, "legL": -0.7, "legR": -0.7, "rot": 0.38, "sx": 1.08},
  "bb.cboop.f": {"armR": 1.938, "armL": -1.05, "legL": -0.7, "legR": -0.7, "rot": 0.43, "sx": 1.04},
  "bb.cbonk.w": {"armR": 3.1, "armL": -1.5, "legL": -0.65, "legR": -0.55, "rot": 0.16},
  "bb.cbonk.s": {"armR": 0.8, "armL": -1.05, "legL": -0.75, "legR": -0.65, "rot": 0.48, "sy": 0.92},
  "bb.cbonk.f": {"armR": 0.455, "armL": -1.05, "legL": -0.75, "legR": -0.65, "rot": 0.53, "sy": 0.92},
  "bb.takeoff": {"armR": 2.2, "armL": -2.0, "legL": -0.75, "legR": -0.15, "rot": 0, "sx": 0.94, "sy": 1.08},
  "bb.tuck": {"armR": 1.6, "armL": -1.5, "legL": -0.45, "legR": -0.5, "rot": 0.06},
  "bb.land": {"armR": 1.3, "armL": -1.2, "legL": -0.45, "legR": -0.45, "rot": 0, "dy": 3, "sx": 1.12, "sy": 0.84},
  "bb.rebound": {"armR": 1.1, "armL": -1.0, "legL": -0.25, "legR": -0.2, "rot": 0, "sx": 0.98, "sy": 1.04},
  "bb.flinch": {"armR": 1.4, "armL": -1.3, "legL": -0.2, "legR": -0.16, "rot": 0.05, "sy": 0.97},
  "bb.snap": {"armR": 0.65, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": -0.42},
  "bb.recoil": {"armR": 1.25, "armL": -1.15, "legL": -0.2, "legR": -0.16, "rot": 0.1},
  "bb.snapLow": {"armR": 1.15, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": 0.38, "sy": 0.9},
  "bb.recoilLow": {"armR": 1.15, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": -0.08, "sy": 1.03},
  "bb.knock": {"armR": 2.35, "armL": -2.25, "legL": -0.2, "legR": -0.16, "rot": -0.62},
  "bb.knockBack": {"armR": 1.0, "armL": -0.9, "legL": -0.2, "legR": -0.16, "rot": 0.14},
  "bb.brace": {"armR": 1.15, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": 0.04, "sx": 1.03},
  "bb.blockHit": {"armR": 1.15, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": -0.16, "sx": 0.95},
  "bb.push": {"armR": 1.15, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": 0.06, "sx": 1.02},
  "bb.dTuck": {"armR": 2.2, "armL": -2.2, "legL": -1.1, "legR": -1.1, "rot": 0, "rotFull": 0.5, "sy": 0.8},
  "bb.dSpin": {"armR": 2.2, "armL": -2.2, "legL": -1.1, "legR": -1.1, "rot": 0, "rotFull": 4.4, "sy": 0.8},
  "bb.dOut": {"armR": 1.3, "armL": -1.2, "legL": -0.4, "legR": -0.3, "rot": 0, "rotFull": 6.38, "sy": 0.95},
  "bb.dSettle": {"armR": 1.15, "armL": -1.05, "legL": -0.2, "legR": -0.16, "rot": 0, "rotFull": 6.283},
  "bb.downPush": {"armR": 0.8, "armL": -0.6, "legL": -0.2, "legR": -0.16, "rot": -0.5, "sy": 0.7},
  "bb.upStretch": {"armR": 1.3, "armL": -1.2, "legL": -0.2, "legR": -0.16, "rot": 0.08, "sy": 1.06},
  "bb.lift": {"armR": 0.2, "armL": 0.3, "legL": -0.55, "legR": -0.5, "rot": 0.3, "sy": 0.82},
  "bb.overhead": {"armR": 3.1, "armL": -2.9, "legL": -0.2, "legR": -0.16, "rot": -0.18, "sy": 1.03},
  "bb.throw": {"armR": 1.5, "armL": -1.3, "legL": -0.4, "legR": -0.35, "rot": 0.22},
  "bb.throwOn": {"armR": 0.9, "armL": -0.8, "legL": -0.45, "legR": -0.4, "rot": 0.3}
}, acts: {
  "brawl.boop": {"tags": ["action", "fight", "beat"], "share": true, "about": "👊 Boop — a quick jab (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.boop.w", "face": "determined", "ms": 110}, {"pose": "bb.boop.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "ext": 1}, {"pose": "bb.boop.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.8}, {"pose": "bb.stance", "face": "focused", "ms": 110}]},
  "brawl.lowboop": {"tags": ["action", "fight", "beat"], "share": true, "about": "👊 Low boop — a jab from a duck (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.lowboop.w", "face": "determined", "ms": 110}, {"pose": "bb.lowboop.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "ext": 1}, {"pose": "bb.lowboop.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.8}, {"pose": "bb.stance", "face": "focused", "ms": 110}]},
  "brawl.bonk": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "💥 Big Bonk — arm up high, swing DOWN (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.bonk.w", "face": "determined", "ms": 110}, {"pose": "bb.bonk.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 0.65}, {"pose": "bb.bonk.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.52}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.power": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "🌀 Power Push — both arms back, BIG two-hand push (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.power.w", "face": "determined", "ms": 110}, {"pose": "bb.power.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 1.1}, {"pose": "bb.power.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.88}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.jboop": {"tags": ["action", "fight", "beat"], "share": true, "about": "👊 Jump boop — a jab in the air (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.jboop.w", "face": "determined", "ms": 110}, {"pose": "bb.jboop.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "ext": 1}, {"pose": "bb.jboop.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.8}, {"pose": "bb.stance", "face": "focused", "ms": 110}]},
  "brawl.jbonk": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "💥 Jump Big Bonk — arm back in the air, spike down (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.jbonk.w", "face": "determined", "ms": 110}, {"pose": "bb.jbonk.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 0.6}, {"pose": "bb.jbonk.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.48}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.jpower": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "🌠 Diving Push — curl up in the air, dive with both arms (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.jpower.w", "face": "determined", "ms": 110}, {"pose": "bb.jpower.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 1.1}, {"pose": "bb.jpower.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.88}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.lowbonk": {"tags": ["action", "fight", "beat"], "share": true, "about": "🦶 Low bonk — sweep kick from a duck (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.lowbonk.w", "face": "determined", "ms": 110}, {"pose": "bb.lowbonk.s", "face": "brave", "ms": 90, "tr": 30, "contact": true}, {"pose": "bb.lowbonk.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}}, {"pose": "bb.stance", "face": "focused", "ms": 110}]},
  "brawl.upper": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "🚀 Uppercut — crouch low, punch UP (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.upper.w", "face": "determined", "ms": 110}, {"pose": "bb.upper.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 0.85}, {"pose": "bb.upper.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.68}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.dboop": {"tags": ["action", "fight", "beat"], "share": true, "about": "💨 Dash boop — a running jab (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.dboop.w", "face": "determined", "ms": 110}, {"pose": "bb.dboop.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "ext": 1.15}, {"pose": "bb.dboop.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.92}, {"pose": "bb.stance", "face": "focused", "ms": 110}]},
  "brawl.dbonk": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "💨 Dash bonk — a running overhead bonk (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.dbonk.w", "face": "determined", "ms": 110}, {"pose": "bb.dbonk.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 0.75}, {"pose": "bb.dbonk.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.6}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.grab": {"tags": ["action", "fight", "beat"], "share": true, "about": "🤼 Grapple — both arms out, grab (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.grab.w", "face": "determined", "ms": 110}, {"pose": "bb.grab.s", "face": "excited", "ms": 90, "tr": 30, "contact": true, "ext": 0.65}, {"pose": "bb.grab.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.52}, {"pose": "bb.stance", "face": "focused", "ms": 110}]},
  "brawl.gbreak": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "🔨 Guard breaker — the charged arm comes crashing down (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "determined", "ms": 20}, {"pose": "bb.gbreak.w", "face": "determined", "ms": 110}, {"pose": "bb.gbreak.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 0.95}, {"pose": "bb.gbreak.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.76}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.cboop": {"tags": ["action", "fight", "beat"], "share": true, "about": "⚡ Counter boop — a snap counter jab (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.cboop.w", "face": "determined", "ms": 110}, {"pose": "bb.cboop.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "ext": 1.2}, {"pose": "bb.cboop.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.96}, {"pose": "bb.stance", "face": "focused", "ms": 110}]},
  "brawl.cbonk": {"tags": ["action", "fight", "beat", "big"], "share": true, "about": "⚡ Counter bonk — a snap counter bonk (ready → wind-up → strike held → follow-through, back arm trails → settle)", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.cbonk.w", "face": "determined", "ms": 110}, {"pose": "bb.cbonk.s", "face": "brave", "ms": 90, "tr": 30, "contact": true, "tricks": ["smear"], "ext": 0.85}, {"pose": "bb.cbonk.f", "face": "proud", "ms": 140, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.68}, {"pose": "bb.stance", "face": "determined", "ms": 110}]},
  "brawl.jump": {"tags": ["action", "move", "beat"], "share": true, "about": "🦘 jump — take-off stretch, tuck in the air, LAND (squash), bounce up, settle", "beats": [{"pose": "bb.takeoff", "face": "excited", "ms": 120}, {"pose": "bb.tuck", "face": "determined", "ms": 200}, {"pose": "bb.land", "face": "determined", "ms": 70, "tr": 30, "contact": true}, {"pose": "bb.rebound", "face": "brave", "ms": 110, "ease": "backOut"}, {"pose": "bb.stance", "face": "focused", "ms": 90}]},
  "brawl.hit": {"tags": ["hit", "fight", "beat"], "share": true, "about": "💥 get boop-ed — the head snaps back, recoil past the stance, settle", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.flinch", "face": "worried", "ms": 60}, {"pose": "bb.snap", "face": "hurt", "ms": 70, "tr": 15, "contact": true}, {"pose": "bb.recoil", "face": "hurt", "ms": 190, "ease": "backOut"}, {"pose": "bb.stance", "face": "determined", "ms": 140}]},
  "brawl.hitLow": {"tags": ["hit", "fight", "beat"], "share": true, "about": "💥 a low hit — bend over, bounce back up, settle", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.flinch", "face": "worried", "ms": 60}, {"pose": "bb.snapLow", "face": "hurt", "ms": 70, "tr": 15, "contact": true}, {"pose": "bb.recoilLow", "face": "hurt", "ms": 190, "ease": "backOut"}, {"pose": "bb.stance", "face": "determined", "ms": 140}]},
  "brawl.hitBig": {"tags": ["hit", "fight", "beat", "big"], "share": true, "about": "💥 a BIG hit — knocked back, arms fly, swing back past the stance, settle", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.flinch", "face": "scared", "ms": 60}, {"pose": "bb.knock", "face": "shock", "ms": 90, "tr": 15, "contact": true}, {"pose": "bb.knockBack", "face": "dizzy", "ms": 230, "ease": "backOut"}, {"pose": "bb.stance", "face": "determined", "ms": 160}]},
  "brawl.block": {"tags": ["action", "fight", "beat"], "share": true, "about": "🛡️ block — brace, the guard snaps on the hit, push it back, settle", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.brace", "face": "determined", "ms": 60}, {"pose": "bb.blockHit", "face": "determined", "ms": 50, "tr": 10, "contact": true}, {"pose": "bb.push", "face": "brave", "ms": 110, "ease": "backOut"}, {"pose": "bb.stance", "face": "focused", "ms": 90}]},
  "brawl.dodge": {"tags": ["action", "move", "beat"], "share": true, "about": "🌀 dodge roll — tuck, spin through, pop out, settle", "beats": [{"pose": "bb.stance", "face": "focused", "ms": 20}, {"pose": "bb.dTuck", "face": "determined", "ms": 40}, {"pose": "bb.dSpin", "face": "determined", "ms": 150, "tr": 150, "contact": true, "ease": "sineInOut"}, {"pose": "bb.dOut", "face": "brave", "ms": 110, "ease": "backOut"}, {"pose": "bb.dSettle", "face": "proud", "ms": 80}]},
  "brawl.getup": {"tags": ["action", "move", "beat"], "share": true, "about": "😵 get up — push off the floor, stand up tall, settle", "beats": [{"pose": "bb.stance", "face": "dizzy", "ms": 20}, {"pose": "bb.downPush", "face": "determined", "ms": 80}, {"pose": "bb.downPush", "face": "determined", "ms": 60, "tr": 10, "contact": true}, {"pose": "bb.upStretch", "face": "determined", "ms": 170, "ease": "backOut"}, {"pose": "bb.stance", "face": "brave", "ms": 130}]},
  "brawl.toss": {"tags": ["action", "throw", "beat"], "share": true, "about": "🎒 toss (Brawenture) — lift it up over the head, THROW, follow through, settle", "beats": [{"pose": "bb.lift", "face": "determined", "ms": 40}, {"pose": "bb.overhead", "face": "determined", "ms": 120}, {"pose": "bb.throw", "face": "brave", "ms": 70, "tr": 25, "contact": true, "ext": 0.8}, {"pose": "bb.throwOn", "face": "proud", "ms": 150, "ease": "backOut", "overlap": {"armL": 60}, "ext": 0.4}, {"pose": "bb.stance", "face": "happy", "ms": 110}]}
}, pools: {"brawl": ["brawl.block", "brawl.bonk", "brawl.boop", "brawl.cbonk", "brawl.cboop", "brawl.dbonk", "brawl.dboop", "brawl.dodge", "brawl.gbreak", "brawl.getup", "brawl.grab", "brawl.hit", "brawl.hitBig", "brawl.hitLow", "brawl.jbonk", "brawl.jboop", "brawl.jpower", "brawl.jump", "brawl.lowbonk", "brawl.lowboop", "brawl.power", "brawl.toss", "brawl.upper"]}},
{by: '🧱 baseline chat', block: 'brawl', game: 'brawlbuddies', date: '2026-11-18'});
// 🎭 BLOCK brawl END

// 🎭 BLOCK motion (🎬 Motion chat · shared motion acts) START
// 🎬 Motion — shared model acts on the new motion layer (🎬 Motion chat, mo-1 + mo-3 spins, 2026-11-18). Any game may play them or copy one into its own block.
// They use AvatarMotion (weight presets · phase eases · 🖐️ wrist · 💨 smear on the strike · 📳 heavy shake); without AvatarMotion they still play (plain eases).
// Side view facing right: armR + = forward (π = straight up, − = behind), holdRot = the held thing's turn at the hand (0 ≈ pointing up), wristR adds to it.
Acting.add({poses: {
  // 🗡️ light rising slash (Steel Blade): the blade starts low behind the hip, sweeps forward and up
  'mo.slash-ready':  {armR: 1.0, elbowR: 1.0, holdRot: 0.3, armL: 0.7, elbowL: 1.5, legL: 0.35, legR: 0.3, kneeL: 0.25, kneeR: 0.3, dy: 2},
  'mo.slash-coil':   {armR: -0.9, elbowR: 0.3, holdRot: 3.63, wristR: 0.32, armL: 1.55, elbowL: 0.1, bend: -0.12, rot: -0.1, legL: 0.35, legR: 0.3, kneeL: 0.45, kneeR: 0.55, dy: 6},
  'mo.slash-hit':    {armR: 1.75, elbowR: 0.05, holdRot: 1.1, wristR: -0.48, armL: 0.4, elbowL: 1.5, bend: 0.15, rot: 0.08, legL: 0.6, legR: 0.3, kneeL: 0.35, kneeR: 0.3, shift: 5},
  'mo.slash-over':   {armR: 2.7, elbowR: 0.25, holdRot: -0.65, wristR: -0.4, armL: 0.3, elbowL: 1.4, bend: -0.05, rot: 0.1, legL: 0.5, legR: 0.3, kneeL: 0.1, kneeR: 0.1, dy: -2, shift: 6},
  // ⚔️ heavy overhead slam (Greatsword): dragged low → lifted over the top (the apex slows) → smashed down in one strike → stays LOW
  'mo.slam-drag':    {armR: -0.6, elbowR: 0.2, holdRot: 4.12, armL: 1.2, elbowL: 0.3, bend: -0.1, legL: 0.35, legR: 0.3, kneeL: 0.65, kneeR: 0.65, dy: 8},
  'mo.slam-lift':    {armR: -2.7, elbowR: -0.2, holdRot: 4.5, armL: 2.0, elbowL: 0.4, bend: -0.22, legL: 0.35, legR: 0.3, kneeL: 0.1, kneeR: 0.15, dy: -2},
  'mo.slam-hit':     {armR: -4.983, elbowR: 0.1, holdRot: 8.483, armL: 1.0, elbowL: 0.4, bend: 0.42, legL: 0.6, legR: 0.3, kneeL: 0.75, kneeR: 0.75, dy: 9, sy: 0.95, sx: 1.04, shift: 6},
  'mo.slam-low':     {armR: -5.133, elbowR: 0.1, holdRot: 8.683, armL: 0.9, elbowL: 0.5, bend: 0.46, legL: 0.6, legR: 0.3, kneeL: 0.8, kneeR: 0.8, dy: 10, shift: 7},
  'mo.slam-stand':   {armR: -5.283, elbowR: 0.9, holdRot: 6.483, armL: 0.7, elbowL: 1.5, legL: 0.35, legR: 0.3, kneeL: 0.25, kneeR: 0.3, dy: 2},
  // 🔱 medium thrust: pulled back, then STRAIGHT forward (a straight smear)
  'mo.thrust-coil':  {armR: 1.5, elbowR: 0, holdRot: 1.3, armL: 0.9, elbowL: 1.6, bend: 0.05, legL: 0.3, legR: 0.4, kneeL: 0.35, kneeR: 0.5, dy: 4, shift: -8},
  'mo.thrust-hit':   {armR: 1.5, elbowR: 0, holdRot: 1.3, armL: 0.2, elbowL: 1.2, bend: 0.05, legL: 0.7, legR: 0.3, kneeL: 0.45, kneeR: 0.2, dy: 4, shift: 10},
  'mo.thrust-over':  {armR: 1.52, elbowR: 0, holdRot: 1.28, armL: 0.15, elbowL: 1.2, bend: 0.08, legL: 0.75, legR: 0.3, kneeL: 0.5, kneeR: 0.2, dy: 4, shift: 12},
  // 👊 light jab with a fist swoosh
  'mo.jab-coil':     {armR: 0.9, elbowR: 2.2, armL: 1.1, elbowL: 1.9, rot: -0.1, bend: -0.06, legL: 0.3, legR: 0.35, kneeL: 0.3, kneeR: 0.4, dy: 3},
  // 🌀 mo-3 spin slash (yaw = the turn: 0 = today's picture, − = turned toward the camera first). The turn itself is filled by AvatarMotion (act field spin)
  'mo.spin-ready':  {armR: 1.0, elbowR: 0.9, holdRot: 0.3, armL: 0.6, elbowL: 1.4, legL: 0.3, legR: 0.3, kneeL: 0.3, kneeR: 0.3, dy: 3},
  'mo.spin-coil':   {armR: -1.0, elbowR: 0.3, holdRot: 3.7, armL: 1.3, elbowL: 0.4, rot: -0.12, bend: -0.1, legL: 0.35, legR: 0.3, kneeL: 0.5, kneeR: 0.5, dy: 5, yaw: -0.6},
  'mo.spin-hit':    {armR: 1.75, elbowR: 0.05, holdRot: 0.62, armL: 0.4, elbowL: 1.4, bend: 0.12, legL: 0.45, legR: 0.3, kneeL: 0.45, kneeR: 0.45, dy: 3},
  'mo.spin-over':   {armR: 2.2, elbowR: 0.15, holdRot: -0.2, armL: 0.35, elbowL: 1.4, bend: 0.12, legL: 0.45, legR: 0.3, kneeL: 0.45, kneeR: 0.45, dy: 3, yaw: 0.3},
  'mo.spin-end':    {armR: 2.3, elbowR: 0.2, holdRot: -0.4, armL: 0.4, elbowL: 1.4, bend: 0.1, legL: 0.4, legR: 0.3, kneeL: 0.5, kneeR: 0.5, dy: 4},
  'mo.spinm-coil':  {armR: -1.1, elbowR: 0.3, holdRot: 3.8, armL: 1.3, elbowL: 0.4, rot: -0.14, bend: -0.12, legL: 0.35, legR: 0.3, kneeL: 0.6, kneeR: 0.6, dy: 6, yaw: -0.7},
  'mo.spinm-over':  {armR: 2.2, elbowR: 0.15, holdRot: -0.2, armL: 0.35, elbowL: 1.4, bend: 0.12, legL: 0.45, legR: 0.3, kneeL: 0.5, kneeR: 0.5, dy: 4, yaw: 0.35},
  'mo.spinh-coil':  {armR: -1.2, elbowR: 0.25, holdRot: 3.9, armL: 1.4, elbowL: 0.3, rot: -0.16, bend: -0.14, legL: 0.4, legR: 0.35, kneeL: 0.75, kneeR: 0.75, dy: 9, yaw: -0.8},
  'mo.spinh-hit':   {armR: 1.7, elbowR: 0.05, holdRot: 0.7, armL: 0.5, elbowL: 1.2, bend: 0.16, legL: 0.55, legR: 0.35, kneeL: 0.7, kneeR: 0.7, dy: 7},
  'mo.spinh-over':  {armR: 2.1, elbowR: 0.1, holdRot: -0.1, armL: 0.5, elbowL: 1.2, bend: 0.16, legL: 0.55, legR: 0.35, kneeL: 0.7, kneeR: 0.7, dy: 7, yaw: 0.22},
  'mo.jab-hit':      {armR: 1.62, elbowR: 0.02, armL: 0.8, elbowL: 2.0, rot: 0.08, bend: 0.14, legL: 0.45, legR: 0.3, kneeL: 0.25, kneeR: 0.25, shift: 3},
}, acts: {
  'motion.slash.light': {tags: ['fight', 'slash', 'motion', 'beat'], share: true, weight: 'light', drag: false, about: 'Rising sword slash with wrist + smear', beats: [
    {pose: 'mo.slash-ready', face: 'focused', ms: 60}, {pose: 'mo.slash-coil', face: 'determined', ms: 120},
    {pose: 'mo.slash-hit', face: 'determined', ms: 60, contact: true, smear: true}, {pose: 'mo.slash-over', face: 'determined', ms: 160}, {pose: 'mo.slash-ready', face: 'focused', ms: 100}]},
  'motion.slam.heavy': {tags: ['fight', 'slam', 'motion', 'beat'], share: true, weight: 'heavy', drag: false, stop: 90, about: 'Overhead two-hand slam: drag, lift, SMASH, stay low', beats: [
    {pose: 'mo.slam-drag', face: 'determined', ms: 80}, {pose: 'mo.slam-lift', face: 'determined', ms: 250},
    {pose: 'mo.slam-hit', face: 'determined', ms: 100, contact: true, smear: true}, {pose: 'mo.slam-low', face: 'determined', ms: 300}, {pose: 'mo.slam-stand', face: 'focused', ms: 200}]},
  'motion.thrust.medium': {tags: ['fight', 'thrust', 'motion', 'beat'], share: true, weight: 'medium', drag: false, lag: false, about: 'Straight thrust with a straight smear', beats: [
    {pose: 'mo.slash-ready', face: 'focused', ms: 70}, {pose: 'mo.thrust-coil', face: 'determined', ms: 200},
    {pose: 'mo.thrust-hit', face: 'determined', ms: 80, contact: true, smear: 'light'}, {pose: 'mo.thrust-over', face: 'determined', ms: 220}, {pose: 'mo.slash-ready', face: 'focused', ms: 150}]},
  'motion.jab.light': {tags: ['fight', 'punch', 'motion', 'beat'], share: true, weight: 'light', drag: false, lag: false, about: 'Snappy jab with a fist swoosh', beats: [
    {pose: 'fx.guard', face: 'focused', ms: 60}, {pose: 'mo.jab-coil', face: 'determined', ms: 120},
    {pose: 'mo.jab-hit', face: 'determined', ms: 60, contact: true, smear: 'light'}, {pose: 'fx.guard', face: 'focused', ms: 160}, {pose: 'fx.guard', face: 'focused', ms: 100}]},
  // 🌀 mo-3 spins (Motion.spin({weight, turns}) → the key; a 2-turn copy is made on demand): ONE contact when the front comes round
  'motion.spin.light': {tags: ['fight', 'spin', 'slash', 'motion', 'beat'], share: true, drag: false, spin: {turns: 1, coil: 0.6, ring: 110}, about: 'Spin slash: hold, coil, one fast turn, hit, hold', beats: [
    {pose: 'mo.spin-ready', face: 'focused', ms: 200, ease: 'sineInOut'}, {pose: 'mo.spin-coil', face: 'determined', ms: 150, ease: 'cubicOut'},
    {pose: 'mo.spin-hit', face: 'determined', ms: 220, tr: 160, contact: true, ease: 'linear'}, {pose: 'mo.spin-over', face: 'determined', ms: 160, ease: 'sineOut'}, {pose: 'mo.spin-end', face: 'happy', ms: 200, ease: 'sineInOut'}]},
  'motion.spin.medium': {tags: ['fight', 'spin', 'slash', 'motion', 'beat'], share: true, drag: false, spin: {turns: 1, coil: 0.7, ring: 120}, about: 'Spin swing (spear / staff / axe)', beats: [
    {pose: 'mo.spin-ready', face: 'focused', ms: 220, ease: 'sineInOut'}, {pose: 'mo.spinm-coil', face: 'determined', ms: 220, ease: 'cubicOut'},
    {pose: 'mo.spin-hit', face: 'determined', ms: 300, tr: 220, contact: true, ease: 'linear'}, {pose: 'mo.spinm-over', face: 'determined', ms: 240, ease: 'sineOut'}, {pose: 'mo.spin-end', face: 'happy', ms: 200, ease: 'sineInOut'}]},
  'motion.spin.heavy': {tags: ['fight', 'spin', 'slam', 'motion', 'beat'], share: true, drag: false, stop: 90, shake: 6, spin: {turns: 1, coil: 0.8, ring: 140, size: 1.25}, about: 'Heavy spin (greatsword / club / hammer): low, one turn, big ring, shake', beats: [
    {pose: 'mo.spin-ready', face: 'focused', ms: 250, ease: 'sineInOut'}, {pose: 'mo.spinh-coil', face: 'determined', ms: 300, ease: 'cubicOut'},
    {pose: 'mo.spinh-hit', face: 'determined', ms: 380, tr: 280, contact: true, ease: 'linear'}, {pose: 'mo.spinh-over', face: 'determined', ms: 340, ease: 'sineOut'}, {pose: 'mo.spin-end', face: 'focused', ms: 220, ease: 'sineInOut'}]},
}}, {by: '🎬 Motion chat', block: 'motion', game: '', date: '2026-11-18'});
// 🦴 mo-7b body language (Motion Bible §2.6 · R5): the whole body says the feeling — the new rig fields (neck · shrug · twist · hands) on top of today's.
// Any game / comic / crowd may play them: Acting.draw(g, who, x, y, k, 'motion.mood.happy', {t}). Check new poses with Motion.poseCheck(P).
Acting.add({poses: {
  'mo.mood-happy':  {armR: 2.35, armL: 2.35, elbowR: -0.25, elbowL: -0.25, dy: -5, legL: 0.25, kneeL: 0.6, shrugL: 0.6, shrugR: 0.6, nod: -0.15, handR: 'open', handL: 'open'},
  'mo.mood-proud':  {bend: -0.14, armR: 0.35, elbowR: -1.9, armL: 0.35, elbowL: 1.9, nod: -0.22, twist: -0.15, handR: 'fist', handL: 'fist', legL: 0.12, legR: 0.12},
  'mo.mood-shy':    {bend: 0.12, armR: 0.5, elbowR: 2.2, armL: 0.1, legR: -0.12, legL: -0.05, neckTilt: 0.25, nod: 0.25, shrugR: 0.7, shrugL: 0.5, twist: 0.2, handR: 'open'},
  'mo.mood-sad':    {bend: 0.28, armR: 0.05, armL: 0.05, sy: 0.97, nod: 0.35, neckTilt: 0.12, legL: 0.04, legR: 0.04},
  'mo.mood-angry':  {bend: 0.2, armR: 0.5, elbowR: 1.4, armL: -0.4, elbowL: -1.3, legL: 0.3, legR: -0.2, shrugL: 0.6, shrugR: 0.6, nod: 0.18, handR: 'fist', handL: 'fist'},
  'mo.mood-scared': {bend: -0.22, armR: 1.9, elbowR: 1.3, armL: -1.9, elbowL: -1.1, legR: 0.35, shrugL: 0.9, shrugR: 0.9, neckTurn: -0.4, nod: 0.1, handR: 'open', handL: 'open'},
  'mo.mood-tired':  {bend: 0.38, armR: 0.02, armL: 0.02, kneeL: 0.3, kneeR: 0.3, legL: 0.12, legR: -0.12, dy: 2, neckTilt: 0.3, nod: 0.3},
  'mo.mood-sneaky': {bend: 0.42, legL: 0.6, kneeL: 1.0, legR: -0.35, kneeR: 0.9, armR: 1.3, elbowR: 1.1, dy: 6, twist: 0.3, neckTurn: 0.45, handR: 'point'},
}, acts: {
  'motion.mood.happy':  {pose: 'mo.mood-happy', face: 'joy', marks: ['sparkles'], ride: 'keep', tags: ['mood', 'happy', 'joy', 'win'], share: true, about: 'Happy: open, up, bouncy — shoulders pop, open hands'},
  'motion.mood.proud':  {pose: 'mo.mood-proud', face: 'proud', ride: 'keep', tags: ['mood', 'pride', 'win'], share: true, about: 'Proud: chest out, chin up, fists on the hips'},
  'motion.mood.shy':    {pose: 'mo.mood-shy', face: 'shy', ride: 'keep', tags: ['mood', 'shy', 'calm'], share: true, about: 'Shy: small and inward — head tilts down, shoulder up, hand at the face'},
  'motion.mood.sad':    {pose: 'mo.mood-sad', face: 'sad', marks: ['gloom-cloud'], tags: ['mood', 'sadness', 'lose'], share: true, about: 'Sad: head down, arms hang, everything droops'},
  'motion.mood.angry':  {pose: 'mo.mood-angry', face: 'angry', marks: ['anger'], tags: ['mood', 'anger'], share: true, about: 'Angry: leans in, fists, shoulders up, chin down'},
  'motion.mood.scared': {pose: 'mo.mood-scared', face: 'scared', marks: ['shiver'], tags: ['mood', 'fear', 'miss'], share: true, about: 'Scared: pulls back, shoulders up, looks away, open hands'},
  'motion.mood.tired':  {pose: 'mo.mood-tired', face: 'tired', marks: ['zzz'], ride: 'keep', tags: ['mood', 'calm', 'tired'], share: true, about: 'Tired: slumped, head tilted and nodding, knees soft'},
  'motion.mood.sneaky': {pose: 'mo.mood-sneaky', face: 'sneaky', tags: ['mood', 'funny', 'sneaky'], share: true, about: 'Sneaky: low on tiptoe, chest turned, looking ahead, pointing the way'},
}}, {by: '🎬 Motion chat', block: 'motion', game: '', date: '2026-11-19'});
// 🎭 BLOCK motion END

// 🎭 BLOCK starter (🧱 baseline chat · 🧩 starter) START
// ⭐ Star Catch = the 🧩 GameStarter demo (🧱 B4a, 2026-11-18) — the avatar's actions on the 🎬 beat timeline. A NEW game copies this block
// (new_game.py renames `starter.` → `<game>.`) and changes poses / times, keeping the beat names. ready → anticipation → contact → follow → settle.
// CONTACT = the moment the game scores: the star reaches the hands (catch) · the top of the leap (big star) · the rain drop lands (oops).
Acting.add({poses: {
  'sc.stand':  {armL: 0.15, armR: 0.15},
  'sc.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'sc.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'sc.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'sc.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'sc.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'sc.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'sc.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'sc.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'sc.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'sc.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'sc.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'sc.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'sc.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'starter.catch': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '⭐ eyes up, reaches, snatches a falling star, hugs it', beats: [
    {pose: 'sc.look', face: 'happy', ms: 40}, {pose: 'sc.reach', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'sc.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'sc.hug', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'sc.stand', face: 'happy', ms: 140}]},
  'starter.leap': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🌟 crouch, leap, grab the big star at the top, land squash', beats: [
    {pose: 'sc.crouch', face: 'determined', ms: 90}, {pose: 'sc.launch', face: 'determined', ms: 150, ease: 'quartOut'},
    {pose: 'sc.apex', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'sc.land', face: 'happy', ms: 200, ease: 'bounceOut'}, {pose: 'sc.stand', face: 'happy', ms: 120}]},
  'starter.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🌧️ a rain drop lands on the head — flinch, splat, dizzy', beats: [
    {pose: 'sc.stand', face: 'neutral', ms: 20}, {pose: 'sc.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'sc.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'sc.daze', face: 'dizzy', ms: 420, ease: 'cubicOut'}, {pose: 'sc.stand', face: 'embarrassed', ms: 160}]},
  'starter.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 goal! crouch, burst up, fists high', beats: [
    {pose: 'sc.stand', face: 'happy', ms: 30}, {pose: 'sc.crouch', face: 'determined', ms: 120},
    {pose: 'sc.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'sc.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'sc.stand', face: 'happy', ms: 160}]}
}, pools: {'starter': ['starter.catch', 'starter.leap', 'starter.oops', 'starter.cheer']}},
{by: '🧱 baseline chat', block: 'starter', game: 'starter', date: '2026-11-18'});
// 🎭 BLOCK starter END

// 🎭 BLOCK gopalm (⚫⚪ GOpalm chat · ⚫⚪ gopalm) START
// ⚫⚪ GOpalm (gp-r0, ⚫⚪ GOpalm chat, 2026-11-29) — the avatar's actions on the 🎬 beat timeline: ready → anticipation → CONTACT → follow-through → settle.
// CONTACT = the moment the game acts: the stone snaps onto its point (place) · the stones vanish into the palm (palm) · my stones get palmed (oops) ·
// the hat is tipped (pass) · the win (cheer). 🎩 place / palm are stand-ins for the 🎬 Motion chat's palm trick + vanish-reappear (📨 gp-0) — swap by name.
Acting.add({poses: {
  'gopalm.p.stand':  {armL: 0.15, armR: 0.15},
  'gopalm.p.palmup': {armR: 1.25, elbowR: -0.9, armL: 0.25, bend: -0.03},
  'gopalm.p.close':  {armR: 0.85, elbowR: 1.35, armL: 0.35, rot: 0.04, bend: 0.06, sx: 0.98},
  'gopalm.p.flick':  {armR: 1.85, elbowR: -0.25, armL: 0.4, rot: -0.05, bend: -0.06, sy: 1.03},
  'gopalm.p.flour':  {armR: 2.55, elbowR: 0.55, armL: 0.6, elbowL: 0.4, rot: -0.02, sy: 1.02},
  'gopalm.p.reach':  {armR: 1.6, elbowR: 0.9, armL: 0.6, elbowL: 0.6, bend: 0.08},
  'gopalm.p.snap':   {armR: 2.25, elbowR: -0.15, armL: 0.9, elbowL: 0.4, sy: 1.04, dy: -2},
  'gopalm.p.pocket': {armR: 0.35, elbowR: 1.3, armL: 0.2, kneeL: 0.15, kneeR: 0.15, sy: 0.98},
  'gopalm.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'gopalm.p.gasp':   {armL: 2.4, armR: 2.6, elbowL: 1.9, elbowR: 1.9, bend: -0.15, sy: 0.9, sx: 1.08, dy: 3},
  'gopalm.p.slump':  {armL: 0.4, armR: 0.4, elbowL: 0.3, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, bend: 0.18, sy: 0.95},
  'gopalm.p.shrug':  {armL: 0.9, armR: 0.9, elbowL: 1.5, elbowR: 1.5, dy: -2, sy: 1.02},
  'gopalm.p.tip':    {armR: 2.75, elbowR: 1.85, armL: 0.5, elbowL: 0.6, bend: 0.1, rot: 0.03},
  'gopalm.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'gopalm.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'gopalm.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'gopalm.place': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🎩 palm up, the hand closes and turns away, FLICK — the stone snaps on its point, glove flourish', beats: [
    {pose: 'gopalm.p.palmup', face: 'happy', ms: 40}, {pose: 'gopalm.p.close', face: 'determined', ms: 110, ease: 'cubicOut'},
    {pose: 'gopalm.p.flick', face: 'joy', ms: 50, contact: true, marks: ['sparkles']},
    {pose: 'gopalm.p.flour', face: 'happy', ms: 220, ease: 'backOut'}, {pose: 'gopalm.p.stand', face: 'happy', ms: 160}]},
  'gopalm.palm': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🪙 reach, SNAP — the captured stones vanish into the palm, then into the pocket', beats: [
    {pose: 'gopalm.p.stand', face: 'happy', ms: 30}, {pose: 'gopalm.p.reach', face: 'determined', ms: 120, ease: 'cubicOut'},
    {pose: 'gopalm.p.snap', face: 'joy', ms: 60, contact: true, marks: ['sparkles']},
    {pose: 'gopalm.p.pocket', face: 'star-eyes', ms: 240, ease: 'backOut'}, {pose: 'gopalm.p.stand', face: 'happy', ms: 140}]},
  'gopalm.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '😮 my stones get palmed — gasp, slump, shake it off', beats: [
    {pose: 'gopalm.p.stand', face: 'neutral', ms: 20}, {pose: 'gopalm.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'gopalm.p.gasp', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'gopalm.p.slump', face: 'embarrassed', ms: 380, ease: 'cubicOut'}, {pose: 'gopalm.p.stand', face: 'neutral', ms: 160}]},
  'gopalm.pass': {tags: ['beat'], share: true, ride: 'keep', about: '✋ shrug, TIP the hat — your turn', beats: [
    {pose: 'gopalm.p.stand', face: 'neutral', ms: 30}, {pose: 'gopalm.p.shrug', face: 'neutral', ms: 140, ease: 'cubicOut'},
    {pose: 'gopalm.p.tip', face: 'happy', ms: 70, contact: true},
    {pose: 'gopalm.p.shrug', face: 'happy', ms: 200, ease: 'backOut'}, {pose: 'gopalm.p.stand', face: 'happy', ms: 140}]},
  'gopalm.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 the win! crouch, burst up, fists high', beats: [
    {pose: 'gopalm.p.stand', face: 'happy', ms: 30}, {pose: 'gopalm.p.crouch', face: 'determined', ms: 120},
    {pose: 'gopalm.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gopalm.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'gopalm.p.stand', face: 'happy', ms: 160}]}
}, pools: {'gopalm': ['gopalm.place', 'gopalm.palm', 'gopalm.oops', 'gopalm.pass', 'gopalm.cheer']}},
{by: '⚫⚪ GOpalm chat', block: 'gopalm', game: 'gopalm', date: '2026-11-29'});
// 🎭 BLOCK gopalm END

// 🎭 BLOCK closecret (🌡️ Closecret chat · 🌡️ closecret) START
// ⭐ Star Catch = the 🧩 GameStarter demo (🧱 B4a, 2026-11-18) — the avatar's actions on the 🎬 beat timeline. A NEW game copies this block
// (new_game.py renames `starter.` → `<game>.`) and changes poses / times, keeping the beat names. ready → anticipation → contact → follow → settle.
// CONTACT = the moment the game scores: the star reaches the hands (catch) · the top of the leap (big star) · the rain drop lands (oops).
Acting.add({poses: {
  'closecret.p.stand':  {armL: 0.15, armR: 0.15},
  'closecret.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'closecret.p.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'closecret.p.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'closecret.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'closecret.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'closecret.p.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'closecret.p.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'closecret.p.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'closecret.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'closecret.p.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'closecret.p.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'closecret.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'closecret.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'closecret.catch': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '⭐ eyes up, reaches, snatches a falling star, hugs it', beats: [
    {pose: 'closecret.p.look', face: 'happy', ms: 40}, {pose: 'closecret.p.reach', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'closecret.p.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'closecret.p.hug', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'closecret.p.stand', face: 'happy', ms: 140}]},
  'closecret.leap': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🌟 crouch, leap, grab the big star at the top, land squash', beats: [
    {pose: 'closecret.p.crouch', face: 'determined', ms: 90}, {pose: 'closecret.p.launch', face: 'determined', ms: 150, ease: 'quartOut'},
    {pose: 'closecret.p.apex', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'closecret.p.land', face: 'happy', ms: 200, ease: 'bounceOut'}, {pose: 'closecret.p.stand', face: 'happy', ms: 120}]},
  'closecret.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🌧️ a rain drop lands on the head — flinch, splat, dizzy', beats: [
    {pose: 'closecret.p.stand', face: 'neutral', ms: 20}, {pose: 'closecret.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'closecret.p.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'closecret.p.daze', face: 'dizzy', ms: 420, ease: 'cubicOut'}, {pose: 'closecret.p.stand', face: 'embarrassed', ms: 160}]},
  'closecret.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 goal! crouch, burst up, fists high', beats: [
    {pose: 'closecret.p.stand', face: 'happy', ms: 30}, {pose: 'closecret.p.crouch', face: 'determined', ms: 120},
    {pose: 'closecret.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'closecret.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'closecret.p.stand', face: 'happy', ms: 160}]}
}, pools: {'closecret': ['closecret.catch', 'closecret.leap', 'closecret.oops', 'closecret.cheer']}},
{by: '🌡️ Closecret chat', block: 'closecret', game: 'closecret', date: '2026-11-29'});
// 🎭 BLOCK closecret END

// 🎭 BLOCK spellspin (🌀 Spellspin chat · 🌀 spellspin) START
// ss-r2: + spellspin.shuffle (🌀 letters swap ON contact) · spellspin.bloom (🌸 the islet piece pops in / wakes ON contact)
// 🌀 SpellSpin (🌀 Spellspin chat, ss-r0 2026-11-29) — the young word wizard's actions on the 🎬 beat timeline (ready → anticipation → contact → follow → settle).
// The right arm is the wand arm. CONTACT = the moment the game acts: the flick that sends a word into the grid (cast · bigcast), the toss into the
// ✨ bonus jar (bonus), the dud pop of a word that is not there (fizzle), the burst of a cleared level (cheer). The engine applies the word ON contact.
Acting.add({poses: {
  'spellspin.p.stand':   {armL: 0.15, armR: 0.25},
  'spellspin.p.ready':   {armL: 0.3, armR: 2.1, elbowR: 0.7, bend: -0.04},
  'spellspin.p.pull':    {armL: 0.55, armR: 2.95, elbowR: 1.35, bend: -0.12, sy: 1.02, kneeL: 0.12, kneeR: 0.12},
  'spellspin.p.flick':   {armL: 0.85, armR: 1.55, elbowR: -0.1, bend: 0.14, dy: -2, sx: 1.03, footR: 0.25},
  'spellspin.p.follow':  {armL: 0.45, armR: 1.15, elbowR: 0.25, bend: 0.06},
  'spellspin.p.nod':     {armL: 0.3, armR: 0.65, elbowR: 0.4, bend: 0.12, sy: 0.98},
  'spellspin.p.crouch':  {legL: 0.4, kneeL: 0.85, legR: -0.4, kneeR: 0.85, armL: -0.4, armR: 2.6, elbowR: 1.2, dy: 6, sy: 0.86, sx: 1.08, bend: 0.16},
  'spellspin.p.bigflick':{legL: -0.2, legR: 0.3, footL: 0.5, footR: 0.5, armL: 2.5, armR: 1.8, elbowR: -0.1, dy: -10, sy: 1.1, sx: 0.94},
  'spellspin.p.armsup':  {armL: 2.9, armR: 2.95, elbowL: -0.1, elbowR: -0.1, dy: -4, sy: 1.04},
  'spellspin.p.catch':   {armL: 1.7, armR: 1.9, elbowL: 0.6, elbowR: 0.6, bend: -0.06},
  'spellspin.p.toss':    {armL: 0.6, armR: 2.7, elbowR: -0.1, bend: 0.1, dy: -3, sy: 1.04},
  'spellspin.p.wink':    {armL: 0.3, armR: 0.9, elbowR: 1.4, bend: 0.04},
  'spellspin.p.sputter': {armL: 0.9, armR: 1.4, elbowR: 0.9, bend: -0.16, rot: -0.06, sy: 0.95},
  'spellspin.p.shrug':   {armL: 1.1, armR: 1.1, elbowL: 1.7, elbowR: 1.7, bend: 0.04, sy: 0.97},
  'spellspin.p.burst':   {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'spellspin.p.fist':    {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'spellspin.p.twirl':   {armL: 0.35, armR: 2.55, elbowR: 1.05, bend: -0.05, rot: -0.04},   // ss-r2 🌀 wand drawing a circle high
  'spellspin.p.twirl2':  {armL: 0.45, armR: 2.15, elbowR: -0.35, bend: 0.04, rot: 0.05, sy: 1.02},
  'spellspin.p.spin':    {armL: 0.9, armR: 1.75, elbowR: -0.15, bend: 0.1, dy: -2, sx: 1.03, footL: 0.2},
  'spellspin.p.look':    {armL: 0.2, armR: 0.35, elbowR: 0.3, bend: -0.1, rot: -0.07, sy: 1.01},   // ss-r2 🌸 turns to look back at the islet
  'spellspin.p.point':   {armL: 0.2, armR: 1.85, elbowR: -0.1, bend: 0.06, rot: -0.03, footR: 0.15},
  'spellspin.p.hop':     {armL: 1.2, armR: 1.6, elbowL: 0.5, elbowR: 0.4, footL: 0.4, footR: 0.4, dy: -7, sy: 1.05, sx: 0.97}
}, acts: {
  'spellspin.cast': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🪄 wand up, pull back, FLICK — the word flies into the grid, proud nod', beats: [
    {pose: 'spellspin.p.ready', face: 'determined', ms: 40}, {pose: 'spellspin.p.pull', face: 'determined', ms: 140, ease: 'cubicOut'},
    {pose: 'spellspin.p.flick', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'spellspin.p.follow', face: 'happy', ms: 220, ease: 'backOut'}, {pose: 'spellspin.p.nod', face: 'happy', ms: 160}]},
  'spellspin.bigcast': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🌪️ a long word: crouch with the wand high, leap into a BIG flick, arms up', beats: [
    {pose: 'spellspin.p.ready', face: 'determined', ms: 30}, {pose: 'spellspin.p.crouch', face: 'determined', ms: 170, ease: 'cubicOut'},
    {pose: 'spellspin.p.bigflick', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'spellspin.p.armsup', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'spellspin.p.stand', face: 'happy', ms: 160}]},
  'spellspin.bonus': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '✨ a bonus word: catch the sparkle, wind up, toss it into the jar, wink', beats: [
    {pose: 'spellspin.p.ready', face: 'happy', ms: 30}, {pose: 'spellspin.p.catch', face: 'determined', ms: 130, ease: 'cubicOut'},
    {pose: 'spellspin.p.toss', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'spellspin.p.wink', face: 'happy', ms: 200, ease: 'backOut'}, {pose: 'spellspin.p.stand', face: 'happy', ms: 140}]},
  'spellspin.fizzle': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '💨 not a word here: the flick sputters like a dud firework, shrug', beats: [
    {pose: 'spellspin.p.ready', face: 'determined', ms: 30}, {pose: 'spellspin.p.pull', face: 'determined', ms: 110, ease: 'cubicOut'},
    {pose: 'spellspin.p.sputter', face: 'shock', ms: 60, contact: true, stop: 50, tricks: ['shake']},
    {pose: 'spellspin.p.shrug', face: 'embarrassed', ms: 340, ease: 'cubicOut'}, {pose: 'spellspin.p.stand', face: 'neutral', ms: 160}]},
  'spellspin.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 the land is in bloom! crouch, burst up, fists high', beats: [
    {pose: 'spellspin.p.stand', face: 'happy', ms: 30}, {pose: 'spellspin.p.crouch', face: 'determined', ms: 120},
    {pose: 'spellspin.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'spellspin.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'spellspin.p.stand', face: 'happy', ms: 160}]},
  'spellspin.shuffle': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🌀 twirl the wand round — Whirly spins the wheel, the letters swap ON contact', beats: [
    {pose: 'spellspin.p.ready', face: 'happy', ms: 30}, {pose: 'spellspin.p.twirl', face: 'determined', ms: 130, ease: 'cubicOut'}, {pose: 'spellspin.p.twirl2', face: 'determined', ms: 90},
    {pose: 'spellspin.p.spin', face: 'joy', ms: 70, contact: true, marks: ['sparkles']}, {pose: 'spellspin.p.stand', face: 'happy', ms: 200, ease: 'backOut'}]},
  'spellspin.bloom': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🌸 look back at the islet, point — the piece pops in / wakes ON contact, happy hop', beats: [
    {pose: 'spellspin.p.follow', face: 'happy', ms: 30}, {pose: 'spellspin.p.look', face: 'curious', ms: 120, ease: 'cubicOut'},
    {pose: 'spellspin.p.point', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'spellspin.p.hop', face: 'star-eyes', ms: 200, ease: 'backOut'}, {pose: 'spellspin.p.stand', face: 'happy', ms: 150}]}
}, pools: {'spellspin': ['spellspin.cast', 'spellspin.bigcast', 'spellspin.bonus', 'spellspin.fizzle', 'spellspin.cheer', 'spellspin.shuffle', 'spellspin.bloom']}},
{by: '🌀 Spellspin chat', block: 'spellspin', game: 'spellspin', date: '2026-11-29'});
// 🎭 BLOCK spellspin END

// 🎭 BLOCK imaword (🖼️ ImaWord chat · 🖼️ imaword) START
// 🖼️ ImaWord (iw-r1, 2026-11-29) — the avatar's actions on the 🎬 beat timeline: ready → anticipation → contact → follow-through → settle.
// CONTACT = the moment the game reacts: 👏 clap = the two pictures squash into the NEW one (score · "ding!" · word spoken) · 🤷 fumble = the
// pictures bounce apart (slots shake, letters hop home) · 🤔 think = "aha!", the hint shows · 🎉 cheer = the run is done.
// The pictures ride the hands: the page reads Motion.rigPoints(pose).handL / handR every frame (no new rig points needed).
Acting.add({poses: {
  'imaword.p.stand':  {armL: 0.15, armR: 0.15},
  'imaword.p.hold':   {armL: 1.05, armR: 1.05, elbowL: 0.55, elbowR: 0.55, sy: 1.01},
  'imaword.p.wide':   {armL: 2.05, armR: 2.05, elbowL: 0.12, elbowR: 0.12, bend: -0.14, kneeL: 0.12, kneeR: 0.12, sy: 1.04, sx: 0.98},
  'imaword.p.clap':   {armL: 1.45, armR: 1.35, elbowL: 1.15, elbowR: 1.15, bend: 0.06, kneeL: 0.2, kneeR: 0.2, dy: 1.5, sy: 0.95, sx: 1.04},
  'imaword.p.raise':  {armL: 2.75, armR: 2.75, elbowL: -0.15, elbowR: -0.15, footL: 0.3, footR: 0.3, dy: -5, sy: 1.07, sx: 0.96},
  'imaword.p.proud':  {armL: 0.55, elbowL: 1.7, armR: 2.85, elbowR: -0.1, legL: 0.12, legR: -0.12, bend: -0.05},
  'imaword.p.miss':   {armL: 1.6, armR: 1.2, elbowL: 0.9, elbowR: 1.4, bend: 0.12, rot: 0.05, dy: 1, sy: 0.96},
  'imaword.p.wobble': {armL: 2.2, armR: 0.6, elbowL: 0.3, elbowR: 0.4, rot: -0.12, kneeL: 0.25, sy: 0.98},
  'imaword.p.shrug':  {armL: 0.85, armR: 0.85, elbowL: -1.25, elbowR: -1.25, dy: -1, sy: 1.02},
  'imaword.p.chin':   {armL: 0.2, armR: 2.1, elbowR: 2.45, bend: 0.05, rot: 0.04},
  'imaword.p.lean':   {armL: 0.3, armR: 2.2, elbowR: 2.55, bend: 0.14, rot: 0.08, kneeL: 0.15, kneeR: 0.15, sy: 0.97},
  'imaword.p.aha':    {armL: 0.25, armR: 2.95, elbowR: -0.2, footR: 0.25, dy: -4, sy: 1.06, sx: 0.97},
  'imaword.p.nod':    {armL: 0.2, armR: 0.5, elbowR: 0.6, bend: 0.06},
  'imaword.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'imaword.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'imaword.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'imaword.clap': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '👏 holds 2 pictures, swings wide, CLAPS them into a new picture, holds it up proud', beats: [
    {pose: 'imaword.p.hold', face: 'happy', ms: 70}, {pose: 'imaword.p.wide', face: 'determined', ms: 220, ease: 'cubicOut'},
    {pose: 'imaword.p.clap', face: 'joy', ms: 80, contact: true, stop: 40, marks: ['sparkles']},
    {pose: 'imaword.p.raise', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'imaword.p.proud', face: 'proud', ms: 200}]},
  'imaword.fumble': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🤷 tries to clap — the pictures bounce apart, a wobble and a shrug', beats: [
    {pose: 'imaword.p.hold', face: 'happy', ms: 50}, {pose: 'imaword.p.wide', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'imaword.p.miss', face: 'shock', ms: 70, contact: true, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'imaword.p.wobble', face: 'oops', ms: 240, ease: 'backOut'}, {pose: 'imaword.p.shrug', face: 'embarrassed', ms: 200}]},
  'imaword.think': {tags: ['think', 'beat'], share: true, ride: 'keep', about: '🤔 scratches the chin, leans in, "aha!" — the hint pops out', beats: [
    {pose: 'imaword.p.chin', face: 'thinking', ms: 60}, {pose: 'imaword.p.lean', face: 'thinking', ms: 180, ease: 'inout'},
    {pose: 'imaword.p.aha', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'imaword.p.nod', face: 'happy', ms: 200, ease: 'backOut'}]},
  'imaword.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 all the words made! crouch, burst up, fists high', beats: [
    {pose: 'imaword.p.stand', face: 'happy', ms: 30}, {pose: 'imaword.p.crouch', face: 'determined', ms: 120},
    {pose: 'imaword.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'imaword.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'imaword.p.stand', face: 'happy', ms: 160}]}
}, pools: {'imaword': ['imaword.clap', 'imaword.fumble', 'imaword.think', 'imaword.cheer']}},
{by: '🖼️ ImaWord chat', block: 'imaword', game: 'imaword', date: '2026-11-29'});
// 🎭 BLOCK imaword END

// 🎭 BLOCK crackaword (🔐 Crackaword chat · 🔐 crackaword) START
// 🔐 Crackaword (cw-r0, 🔐 Crackaword chat) — the treasure explorer at the vault door, on the 🎬 beat timeline (ready → anticipation → contact → follow → settle).
// CONTACT = the moment the game shows it: the dial clicks = the guess row's first tile flips (dial) · the bolts slide = the door opens (wheel) ·
// the answer card shows (slump) · a letter lights gold (peek). One contact each; the page checks the guess at once and APPLIES it on contact.
Acting.add({poses: {
  'crackaword.p.stand':  {armL: 0.15, armR: 0.15},
  'crackaword.p.ear':    {armL: 0.35, armR: 1.2, elbowL: 0.3, elbowR: 1.5, bend: 0.12},
  'crackaword.p.lean':   {armL: 0.3, armR: 0.9, elbowL: 0.3, elbowR: 0.6, bend: -0.08, sy: 1.02},
  'crackaword.p.turn':   {armL: 0.3, armR: 1.55, elbowL: 0.3, elbowR: 0.35, bend: 0.06},
  'crackaword.p.turn2':  {armL: 0.3, armR: 1.75, elbowL: 0.3, elbowR: 0.9, bend: 0.05},
  'crackaword.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'crackaword.p.pull':   {armL: 1.5, armR: 1.6, elbowL: 0.3, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, bend: -0.12, dy: 2},
  'crackaword.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'crackaword.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'crackaword.p.sigh':   {armL: 0.05, armR: 0.05, bend: 0.16, dy: 3, sy: 0.95},
  'crackaword.p.shrug':  {armL: 1.1, armR: 1.1, elbowL: 1.5, elbowR: 1.5, dy: -2},
  'crackaword.p.wave':   {armL: 0.15, armR: 2.7, elbowR: 0.4},
  'crackaword.p.peek':   {armL: 0.3, armR: 1.4, elbowL: 0.3, elbowR: 1.7, bend: 0.16, sy: 0.98}
}, acts: {
  'crackaword.dial': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🔐 ear to the door, lean back, turn the dial (click!), settle', beats: [
    {pose: 'crackaword.p.ear', face: 'determined', ms: 60}, {pose: 'crackaword.p.lean', face: 'determined', ms: 120, ease: 'cubicOut'},
    {pose: 'crackaword.p.turn', face: 'happy', ms: 70, contact: true},
    {pose: 'crackaword.p.turn2', face: 'happy', ms: 200, ease: 'backOut'}, {pose: 'crackaword.p.stand', face: 'happy', ms: 140}]},
  'crackaword.wheel': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🗝️ grab the big wheel, pull — the bolts slide, the door swings — cheer', beats: [
    {pose: 'crackaword.p.crouch', face: 'determined', ms: 90}, {pose: 'crackaword.p.pull', face: 'determined', ms: 180, ease: 'quartOut'},
    {pose: 'crackaword.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'crackaword.p.fist', face: 'star-eyes', ms: 280, ease: 'backOut'}, {pose: 'crackaword.p.stand', face: 'happy', ms: 160}]},
  'crackaword.slump': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🔒 out of tries — look at Lockjaw, sigh, shrug, wave "next!"', beats: [
    {pose: 'crackaword.p.stand', face: 'neutral', ms: 40}, {pose: 'crackaword.p.sigh', face: 'embarrassed', ms: 160, ease: 'cubicOut'},
    {pose: 'crackaword.p.shrug', face: 'neutral', ms: 90, contact: true},
    {pose: 'crackaword.p.wave', face: 'happy', ms: 320, ease: 'cubicOut'}, {pose: 'crackaword.p.stand', face: 'happy', ms: 160}]},
  'crackaword.peek': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '💡 hand to ear, lean close, eyes wide — a letter lights gold', beats: [
    {pose: 'crackaword.p.ear', face: 'neutral', ms: 60}, {pose: 'crackaword.p.peek', face: 'determined', ms: 140, ease: 'cubicOut'},
    {pose: 'crackaword.p.peek', face: 'star-eyes', ms: 60, contact: true, marks: ['sparkles']},
    {pose: 'crackaword.p.stand', face: 'happy', ms: 200, ease: 'cubicOut'}]}
}, pools: {'crackaword': ['crackaword.dial', 'crackaword.wheel', 'crackaword.slump', 'crackaword.peek']}},
{by: '🔐 Crackaword chat', block: 'crackaword', game: 'crackaword', date: '2026-11-29'});
// 🎭 BLOCK crackaword END

// 🎭 BLOCK paintpult (🏝️ Paintpult chat · 🏝️ paintpult) START
// 🏝️ Paintpult (🏝️ Paintpult chat, paintpult-r0, 2026-11-29) — the avatar's actions on the 🎬 beat timeline. ready → anticipation → contact → follow → settle.
// CONTACT = the game moment: the lever is pulled = the ball LEAVES the catapult (throw) · the ball lands = splat (cheer) / splash (oops) · Pinchy splats YOUR piece (duck).
// `throw` is the stand-in for 🎬 motion.crankLever (📨 asked pp-0) — swapped by name when the Motion lane ships it.
Acting.add({poses: {
  'paintpult.p.stand':  {armL: 0.15, armR: 0.15},
  'paintpult.p.hold':   {armL: 1.0, armR: 1.25, elbowL: 1.3, elbowR: 1.2, bend: 0.04},
  'paintpult.p.crank':  {armL: 0.7, armR: 2.2, elbowL: 0.9, elbowR: 0.5, bend: -0.16, rot: -0.06, kneeL: 0.2, kneeR: 0.15, sx: 1.03},
  'paintpult.p.lever':  {armL: 0.5, armR: 0.35, elbowL: 0.6, elbowR: 0.05, bend: 0.24, rot: 0.06, dy: 4, kneeL: 0.35, kneeR: 0.3, sy: 0.92, sx: 1.06},
  'paintpult.p.watch':  {armL: 2.25, armR: 0.3, elbowL: 2.1, elbowR: 0.2, bend: -0.14, nod: -0.2},
  'paintpult.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'paintpult.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'paintpult.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'paintpult.p.look':   {armL: 0.4, armR: 0.5, elbowL: 0.3, elbowR: 0.3, bend: -0.06},
  'paintpult.p.palmup': {armL: 0.3, armR: 1.9, elbowL: 0.2, elbowR: 1.6, bend: 0.02},
  'paintpult.p.palm':   {armL: 0.25, armR: 2.45, elbowL: 0.2, elbowR: 2.5, bend: 0.12, nod: 0.25, sy: 0.97},
  'paintpult.p.shrug':  {armL: 1.1, armR: 1.1, elbowL: 1.7, elbowR: 1.7, dy: -2, sy: 1.02},
  'paintpult.p.duck':   {armL: 2.7, armR: 2.7, elbowL: 2.3, elbowR: 2.3, legL: 0.4, kneeL: 0.9, legR: -0.4, kneeR: 0.9, bend: 0.3, dy: 8, sy: 0.8, sx: 1.1},
  'paintpult.p.peek':   {armL: 2.0, armR: 2.5, elbowL: 2.0, elbowR: 2.2, kneeL: 0.4, kneeR: 0.4, bend: 0.12, dy: 3, sy: 0.92},
  // pp-r3a: 📦 place (carry a piece → set it down → pat it) · 🚩 win (paint-flag wave) · 😞 lose (slump, sigh)
  'paintpult.p.carry':  {armL: 1.4, armR: 1.4, elbowL: 1.1, elbowR: 1.1, bend: -0.06, dy: -2},
  'paintpult.p.set':    {armL: 0.9, armR: 0.9, elbowL: 0.4, elbowR: 0.4, bend: 0.32, kneeL: 0.5, kneeR: 0.45, dy: 7, sy: 0.88, sx: 1.06},
  'paintpult.p.pat':    {armL: 0.2, armR: 1.0, elbowL: 0.2, elbowR: 0.7, bend: 0.18, kneeL: 0.25, kneeR: 0.2, dy: 3, sy: 0.95},
  'paintpult.p.wave1':  {armL: 0.3, armR: 3.0, elbowL: 0.2, elbowR: 0.55, dy: -4, sy: 1.05, rot: 0.05},
  'paintpult.p.wave2':  {armL: 0.3, armR: 2.55, elbowL: 0.2, elbowR: -0.45, dy: -2, sy: 1.03, rot: -0.05},
  'paintpult.p.slump':  {armL: -0.1, armR: -0.1, elbowL: 0.1, elbowR: 0.1, bend: 0.3, nod: 0.35, dy: 5, sy: 0.9, kneeL: 0.25, kneeR: 0.25}
}, acts: {
  'paintpult.throw': {tags: ['move', 'beat'], share: true, ride: 'keep', about: '🎯 lifts the paintball in, cranks the arm back, PULLS the lever, shades the eyes to watch it fly', beats: [
    {pose: 'paintpult.p.hold', face: 'determined', ms: 90}, {pose: 'paintpult.p.crank', face: 'determined', ms: 260, ease: 'cubicOut'},
    {pose: 'paintpult.p.lever', face: 'determined', ms: 70, contact: true},
    {pose: 'paintpult.p.watch', face: 'happy', ms: 420, ease: 'backOut'}, {pose: 'paintpult.p.stand', face: 'happy', ms: 160}]},
  'paintpult.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎨 SPLAT! crouch, burst up, fists high', beats: [
    {pose: 'paintpult.p.stand', face: 'happy', ms: 30}, {pose: 'paintpult.p.crouch', face: 'determined', ms: 110},
    {pose: 'paintpult.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'paintpult.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'paintpult.p.stand', face: 'happy', ms: 160}]},
  'paintpult.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🤦 sploosh — looks, hand rises, slaps the forehead, shrugs', beats: [
    {pose: 'paintpult.p.look', face: 'neutral', ms: 40}, {pose: 'paintpult.p.palmup', face: 'shock', ms: 110, ease: 'cubicOut'},
    {pose: 'paintpult.p.palm', face: 'embarrassed', ms: 70, contact: true, tricks: ['shake']},
    {pose: 'paintpult.p.shrug', face: 'embarrassed', ms: 300, ease: 'cubicOut'}, {pose: 'paintpult.p.stand', face: 'neutral', ms: 160}]},
  'paintpult.duck': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🙈 Pinchy splats YOUR piece — duck, hands over the head, shiver, peek, stand', beats: [
    {pose: 'paintpult.p.stand', face: 'shock', ms: 20},
    {pose: 'paintpult.p.duck', face: 'shock', ms: 60, contact: true, marks: ['exclaim']},
    {pose: 'paintpult.p.duck', face: 'scared', ms: 280, tricks: ['shake']},
    {pose: 'paintpult.p.peek', face: 'embarrassed', ms: 220, ease: 'cubicOut'}, {pose: 'paintpult.p.stand', face: 'neutral', ms: 160}]},
  'paintpult.place': {tags: ['move', 'beat'], share: true, ride: 'keep', about: '📦 carries a piece over, SETS it down (squash), pats it', beats: [
    {pose: 'paintpult.p.carry', face: 'determined', ms: 90}, {pose: 'paintpult.p.carry', face: 'focused', ms: 160, ease: 'cubicOut'},
    {pose: 'paintpult.p.set', face: 'focused', ms: 70, contact: true, tricks: ['dust']},
    {pose: 'paintpult.p.pat', face: 'proud', ms: 260, ease: 'backOut'}, {pose: 'paintpult.p.stand', face: 'happy', ms: 160}]},
  'paintpult.win': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🚩 YOU WIN — crouch, burst up, wave the paint flag', beats: [
    {pose: 'paintpult.p.stand', face: 'happy', ms: 40}, {pose: 'paintpult.p.crouch', face: 'excited', ms: 130},
    {pose: 'paintpult.p.burst', face: 'star-eyes', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'paintpult.p.wave1', face: 'joy', ms: 260, ease: 'backOut'}, {pose: 'paintpult.p.wave2', face: 'proud', ms: 300, ease: 'cubicOut'}]},
  'paintpult.lose': {tags: ['lose', 'beat'], share: true, ride: 'keep', about: '😞 your island is all painted — looks, slumps, sighs, stands up again', beats: [
    {pose: 'paintpult.p.look', face: 'worried', ms: 60}, {pose: 'paintpult.p.palmup', face: 'shock', ms: 140, ease: 'cubicOut'},
    {pose: 'paintpult.p.slump', face: 'sad', ms: 90, contact: true, marks: ['gloom-cloud']},
    {pose: 'paintpult.p.slump', face: 'sulky', ms: 420}, {pose: 'paintpult.p.stand', face: 'neutral', ms: 220}]}
}, pools: {'paintpult': ['paintpult.throw', 'paintpult.cheer', 'paintpult.oops', 'paintpult.duck', 'paintpult.place', 'paintpult.win', 'paintpult.lose']}},
{by: '🏝️ Paintpult chat', block: 'paintpult', game: 'paintpult', date: '2026-12-04'});
// 🎭 BLOCK paintpult END

// 🎭 BLOCK boxstery (🧩 Puzzle Box chat · 🗝️ boxstery) START
// 🗝️ Boxstery (pb-r0, 🧩 Puzzle Box chat, 2026-12-04) — the avatar's actions on the 🎬 beat timeline (cover · result card · 2D flip-books).
// In the 3D play screen the ThreeChibi plays the same moments (click = pet · open = cheer · jam = hurt · think = look · treasure = cheer + hop).
// ready → anticipation → CONTACT → follow-through → settle. CONTACT = the engine event: lockStep · lockOpen · wrongMove · hint · boxOpen.
Acting.add({poses: {
  'boxstery.p.stand':  {armL: 0.15, armR: 0.15},
  'boxstery.p.lean':   {armL: 0.6, armR: 1.1, elbowL: 0.4, elbowR: 0.5, bend: 0.14},
  'boxstery.p.poke':   {armL: 0.5, armR: 1.75, elbowL: 0.4, elbowR: -0.05, bend: 0.2},
  'boxstery.p.nod':    {armL: 0.4, armR: 0.9, elbowL: 0.4, elbowR: 0.8, bend: 0.06, dy: 1},
  'boxstery.p.gasp':   {armL: 1.4, armR: 1.4, elbowL: 1.7, elbowR: 1.7, sy: 1.03, dy: -1},
  'boxstery.p.pop':    {armL: 2.9, armR: 2.2, elbowL: -0.1, elbowR: 0.4, footL: 0.4, footR: 0.4, dy: -8, sy: 1.08, sx: 0.95},
  'boxstery.p.fist':   {armL: 2.9, armR: 0.3, elbowL: 1.2, elbowR: 0.2, dy: -2, sy: 1.03},
  'boxstery.p.reach':  {armL: 0.4, armR: 1.6, elbowL: 0.3, elbowR: 0.2, bend: 0.12},
  'boxstery.p.bonk':   {armL: 1.9, armR: 2.6, elbowL: 1.4, elbowR: 2.0, bend: -0.1, sy: 0.92, sx: 1.06, dy: 3},
  'boxstery.p.rub':    {armL: 0.3, armR: 2.7, elbowL: 0.3, elbowR: 2.2, rot: 0.06},
  'boxstery.p.shrug':  {armL: 0.9, armR: 0.9, elbowL: 1.8, elbowR: 1.8, sy: 0.97},
  'boxstery.p.chin':   {armL: 0.3, armR: 1.3, elbowL: 0.3, elbowR: 2.3, bend: 0.04},
  'boxstery.p.side':   {armL: 0.3, armR: 1.3, elbowL: 0.3, elbowR: 2.3, rot: -0.08},
  'boxstery.p.idea':   {armL: 0.3, armR: 3.0, elbowL: 0.3, elbowR: -0.1, dy: -3, sy: 1.05},
  'boxstery.p.point':  {armL: 0.2, armR: 1.6, elbowL: 0.3, elbowR: 0.0, bend: 0.05},
  'boxstery.p.drum':   {armL: 1.0, armR: 1.0, elbowL: 1.3, elbowR: 1.3, bend: 0.1, sy: 0.98},
  'boxstery.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'boxstery.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'boxstery.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'boxstery.p.wave':   {armL: 0.2, armR: 2.9, elbowL: 0.3, elbowR: 0.6}
}, acts: {
  'boxstery.click': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🗝️ lean in, poke the lock — click! — nod, stand', beats: [
    {pose: 'boxstery.p.lean', face: 'determined', ms: 60}, {pose: 'boxstery.p.poke', face: 'determined', ms: 120, ease: 'cubicOut'},
    {pose: 'boxstery.p.poke', face: 'happy', ms: 50, contact: true, marks: ['sparkles']},
    {pose: 'boxstery.p.nod', face: 'happy', ms: 180, ease: 'backOut'}, {pose: 'boxstery.p.stand', face: 'happy', ms: 120}]},
  'boxstery.open': {tags: ['happy', 'win', 'beat'], share: true, ride: 'keep', about: '🔓 gasp, lean in, the lock pops open, fist up', beats: [
    {pose: 'boxstery.p.gasp', face: 'shock', ms: 70}, {pose: 'boxstery.p.lean', face: 'determined', ms: 110},
    {pose: 'boxstery.p.pop', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'boxstery.p.fist', face: 'star-eyes', ms: 240, ease: 'backOut'}, {pose: 'boxstery.p.stand', face: 'happy', ms: 140}]},
  'boxstery.jam': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🙃 reach for a locked one — bonk — rub head, shrug', beats: [
    {pose: 'boxstery.p.reach', face: 'neutral', ms: 60}, {pose: 'boxstery.p.bonk', face: 'shock', ms: 60, contact: true, stop: 50, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'boxstery.p.rub', face: 'embarrassed', ms: 260, ease: 'cubicOut'}, {pose: 'boxstery.p.shrug', face: 'embarrassed', ms: 200}, {pose: 'boxstery.p.stand', face: 'neutral', ms: 120}]},
  'boxstery.think': {tags: ['beat'], share: true, ride: 'keep', about: '💡 hand on chin, look aside, idea!, point at the lock', beats: [
    {pose: 'boxstery.p.chin', face: 'curious', ms: 160}, {pose: 'boxstery.p.side', face: 'curious', ms: 220},
    {pose: 'boxstery.p.idea', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'boxstery.p.point', face: 'happy', ms: 260, ease: 'backOut'}, {pose: 'boxstery.p.stand', face: 'happy', ms: 120}]},
  'boxstery.treasure': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎁 drum fingers, crouch — the lid flies — hug the curio, wave', beats: [
    {pose: 'boxstery.p.drum', face: 'determined', ms: 160}, {pose: 'boxstery.p.crouch', face: 'determined', ms: 120},
    {pose: 'boxstery.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'boxstery.p.hug', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'boxstery.p.wave', face: 'happy', ms: 180}]}
}, pools: {'boxstery': ['boxstery.click', 'boxstery.open', 'boxstery.jam', 'boxstery.think', 'boxstery.treasure']}},
{by: '🧩 Puzzle Box chat', block: 'boxstery', game: 'boxstery', date: '2026-12-04'});
// 🎭 BLOCK boxstery END

// 🎭 BLOCK dashboree (🎉 Dashboree chat · 🎉 dashboree) START
// 🎉 Dashboree (db-r0a, 🎉 Dashboree chat, 2026-12-04) — the 2D acts for the 🎬 cover + cards (the 3D run plays the same beats on the ThreeChibi rig).
// ready → anticipation → contact → follow → settle. CONTACT: hop = arrive on the next base · jump = take off · stumble = the bonk · win = the burst.
Acting.add({poses: {
  'dashboree.p.stand':  {armL: 0.15, armR: 0.15},
  'dashboree.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'dashboree.p.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'dashboree.p.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'dashboree.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'dashboree.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'dashboree.p.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'dashboree.p.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'dashboree.p.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'dashboree.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'dashboree.p.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'dashboree.p.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'dashboree.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'dashboree.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'dashboree.hop': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🦘 looks at the next base, reaches, lands on it, hugs the win', beats: [
    {pose: 'dashboree.p.look', face: 'happy', ms: 40}, {pose: 'dashboree.p.reach', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'dashboree.p.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'dashboree.p.hug', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'dashboree.p.stand', face: 'happy', ms: 140}]},
  'dashboree.jump': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '⤴ crouch, take off, tuck at the top, land squash', beats: [
    {pose: 'dashboree.p.crouch', face: 'determined', ms: 90}, {pose: 'dashboree.p.launch', face: 'determined', ms: 150, ease: 'quartOut'},
    {pose: 'dashboree.p.apex', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'dashboree.p.land', face: 'happy', ms: 200, ease: 'bounceOut'}, {pose: 'dashboree.p.stand', face: 'happy', ms: 120}]},
  'dashboree.stumble': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🌧️ a pillow lands on the head — flinch, bonk, dizzy, bounce up', beats: [
    {pose: 'dashboree.p.stand', face: 'neutral', ms: 20}, {pose: 'dashboree.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'dashboree.p.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'dashboree.p.daze', face: 'dizzy', ms: 420, ease: 'cubicOut'}, {pose: 'dashboree.p.stand', face: 'embarrassed', ms: 160}]},
  'dashboree.win': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 party won! crouch, burst up, fists high', beats: [
    {pose: 'dashboree.p.stand', face: 'happy', ms: 30}, {pose: 'dashboree.p.crouch', face: 'determined', ms: 120},
    {pose: 'dashboree.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'dashboree.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'dashboree.p.stand', face: 'happy', ms: 160}]}
}, pools: {'dashboree': ['dashboree.hop', 'dashboree.jump', 'dashboree.stumble', 'dashboree.win']}},
{by: '🎉 Dashboree chat', block: 'dashboree', game: 'dashboree', date: '2026-12-04'});
// 🎭 BLOCK dashboree END

// 🎭 BLOCK flingdom (🎯 Flingdom chat · 🎯 flingdom) START
// 🎯 Flingdom (fl-c2, 🎯 Flingdom chat, 2026-12-04) — the 2D avatar's javelin acts on the 🎬 beat timeline (cover lineup · cards · 📣 later).
// The 3D field has its own rig poses (FlingdomField.html POSE / DELIV); these are the same beats for the flat avatar.
// CONTACT = the moment the game scores: the javelin leaves the hand (throw) · the fists go up (cheer) · the toe crosses the arc (oops = foul).
Acting.add({poses: {
  'flingdom.p.stand':   {armL: 0.15, armR: 2.6, elbowR: 1.9},
  'flingdom.p.carry':   {armL: 0.5, armR: 2.7, elbowR: 2.0, elbowL: 0.4, kneeL: 0.15, kneeR: 0.15},
  'flingdom.p.draw':    {armL: 1.6, armR: -0.9, elbowR: 0.1, elbowL: 0.4, legL: -0.35, legR: 0.35, kneeR: 0.3, bend: -0.12, rot: -0.06},
  'flingdom.p.block':   {armL: 1.2, armR: -1.1, elbowR: 0.15, legL: -0.6, kneeL: 0.05, legR: 0.55, kneeR: 0.7, bend: -0.25, dy: 3, sx: 1.04},
  'flingdom.p.whip':    {armL: -0.3, armR: 3.0, elbowR: -0.1, legL: -0.4, legR: 0.4, kneeR: 0.5, bend: 0.2, sy: 1.05, sx: 0.96},
  'flingdom.p.follow':  {armL: -0.4, armR: 1.4, elbowR: 0.4, legL: -0.2, legR: -0.5, kneeR: 0.6, bend: 0.35, rot: 0.06, dy: 2},
  'flingdom.p.crouch':  {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'flingdom.p.burst':   {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'flingdom.p.fist':    {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'flingdom.p.wobble':  {armL: 2.2, armR: 1.8, elbowL: 0.3, elbowR: 0.3, legL: -0.5, legR: 0.6, bend: 0.3, rot: 0.12, sy: 0.96},
  'flingdom.p.oops':    {armL: 1.0, armR: 1.1, elbowL: 1.5, elbowR: 1.5, bend: 0.25, sy: 0.92, sx: 1.06, dy: 3}
}, acts: {
  'flingdom.throw': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🗡️ carry, draw the javelin back, plant the front leg, WHIP it out, follow through', beats: [
    {pose: 'flingdom.p.carry', face: 'determined', ms: 120}, {pose: 'flingdom.p.draw', face: 'determined', ms: 180, ease: 'cubicOut'},
    {pose: 'flingdom.p.block', face: 'determined', ms: 90, ease: 'quartOut'},
    {pose: 'flingdom.p.whip', face: 'joy', ms: 70, contact: true, tricks: ['shake'], marks: ['sparkles']},
    {pose: 'flingdom.p.follow', face: 'happy', ms: 240, ease: 'backOut'}, {pose: 'flingdom.p.stand', face: 'happy', ms: 160}]},
  'flingdom.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🚩 too fast — the toe slips over the arc, wobble, oops', beats: [
    {pose: 'flingdom.p.follow', face: 'neutral', ms: 40}, {pose: 'flingdom.p.wobble', face: 'shock', ms: 90, ease: 'cubicOut'},
    {pose: 'flingdom.p.wobble', face: 'shock', ms: 60, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'flingdom.p.oops', face: 'embarrassed', ms: 320, ease: 'cubicOut'}, {pose: 'flingdom.p.stand', face: 'embarrassed', ms: 160}]},
  'flingdom.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 a big throw! crouch, burst up, fists high', beats: [
    {pose: 'flingdom.p.stand', face: 'happy', ms: 30}, {pose: 'flingdom.p.crouch', face: 'determined', ms: 120},
    {pose: 'flingdom.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'flingdom.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'flingdom.p.stand', face: 'happy', ms: 160}]}
}, pools: {'flingdom': ['flingdom.throw', 'flingdom.oops', 'flingdom.cheer']}},
{by: '🎯 Flingdom chat', block: 'flingdom', game: 'flingdom', date: '2026-12-04'});
// 🎭 BLOCK flingdom END

// 🎭 BLOCK nogshot (⛳ Golf chat · ⛳ nogshot) START
// ⛳ Nogshot (nog-r1, ⛳ Golf chat, 2026-12-05) — the 2D avatar's golf acts on the 🎬 beat timeline (cover lineup · cards · 📣 later).
// The 3D hole has its own rig poses (NogshotField.html POSE: address · backswing · impact · follow · putt · cheer · sad); these are the same beats for the flat avatar.
// CONTACT = the moment the game scores: the club meets the ball (swing · putt) · the ball drops in the cup (cheer) · the ball splashes in the sand (oops).
Acting.add({poses: {
  'nogshot.p.address': {armL: 0.55, armR: 0.45, elbowL: 0.1, elbowR: 0.2, kneeL: 0.2, kneeR: 0.2, bend: 0.22, dy: 2},
  'nogshot.p.back':    {armL: 2.4, armR: 2.7, elbowL: 0.2, elbowR: 1.2, kneeL: 0.3, kneeR: 0.15, bend: 0.12, rot: -0.1},
  'nogshot.p.hit':     {armL: 0.5, armR: 0.4, elbowL: 0, elbowR: 0.1, legL: -0.2, kneeR: 0.35, bend: 0.2, sx: 1.03},
  'nogshot.p.finish':  {armL: -2.5, armR: -2.2, elbowL: 1.0, elbowR: 0.6, legL: -0.15, legR: 0.25, footR: 0.5, bend: -0.1, rot: 0.12, sy: 1.04},
  'nogshot.p.putback': {armL: 0.75, armR: 0.65, elbowL: 0.15, elbowR: 0.2, kneeL: 0.2, kneeR: 0.2, bend: 0.32, dy: 3},
  'nogshot.p.putthru': {armL: 0.3, armR: 0.25, elbowL: 0.15, elbowR: 0.2, kneeL: 0.2, kneeR: 0.2, bend: 0.3, dy: 3},
  'nogshot.p.crouch':  {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'nogshot.p.burst':   {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'nogshot.p.fist':    {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'nogshot.p.peek':    {armL: 1.6, armR: 1.7, elbowL: 1.3, elbowR: 1.3, bend: 0.1, sy: 0.97},
  'nogshot.p.slump':   {armL: 0.2, armR: 0.2, bend: 0.3, kneeL: 0.15, kneeR: 0.15, dy: 3, sy: 0.93, sx: 1.04}
}, acts: {
  'nogshot.swing': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🏌️ address the ball, swing back, HIT, wrap round to a high finish', beats: [
    {pose: 'nogshot.p.address', face: 'determined', ms: 140}, {pose: 'nogshot.p.back', face: 'determined', ms: 260, ease: 'cubicOut'},
    {pose: 'nogshot.p.hit', face: 'joy', ms: 60, contact: true, tricks: ['shake'], marks: ['sparkles']},
    {pose: 'nogshot.p.finish', face: 'happy', ms: 260, ease: 'backOut'}, {pose: 'nogshot.p.finish', face: 'happy', ms: 200}]},
  'nogshot.putt': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '⛳ bend over the ball, a small rock back, tap — then watch it roll', beats: [
    {pose: 'nogshot.p.address', face: 'determined', ms: 120}, {pose: 'nogshot.p.putback', face: 'determined', ms: 220, ease: 'sineInOut'},
    {pose: 'nogshot.p.putthru', face: 'happy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'nogshot.p.putthru', face: 'happy', ms: 320}, {pose: 'nogshot.p.address', face: 'happy', ms: 160}]},
  'nogshot.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🏖️ the ball lands in the sand — peek through the fingers, slump', beats: [
    {pose: 'nogshot.p.finish', face: 'neutral', ms: 40}, {pose: 'nogshot.p.peek', face: 'shock', ms: 110, ease: 'cubicOut'},
    {pose: 'nogshot.p.peek', face: 'shock', ms: 60, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'nogshot.p.slump', face: 'embarrassed', ms: 320, ease: 'cubicOut'}, {pose: 'nogshot.p.address', face: 'determined', ms: 160}]},
  'nogshot.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 in the cup! crouch, burst up, fists high', beats: [
    {pose: 'nogshot.p.address', face: 'happy', ms: 30}, {pose: 'nogshot.p.crouch', face: 'determined', ms: 120},
    {pose: 'nogshot.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'nogshot.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'nogshot.p.address', face: 'happy', ms: 160}]}
}, pools: {'nogshot': ['nogshot.swing', 'nogshot.putt', 'nogshot.oops', 'nogshot.cheer']}},
{by: '⛳ Golf chat', block: 'nogshot', game: 'nogshot', date: '2026-12-05'});
// 🎭 BLOCK nogshot END

// 🎭 BLOCK taglight (🏷️ Tagout chat · 💡 taglight) START
// 💡 Taglight (tg-r0, 🏷️ Tagout chat, 2026-12-05) — the 2D avatar acts for the cover + card + result (the 3D match uses ThreeChibi poses).
// ready → anticipation → contact → follow → settle · ONE contact each: the tip leaves the hand (throw) · the light goes out (tagged) · the glow comes back (relight) · the fists go up (cheer).
Acting.add({poses: {
  'taglight.p.stand':  {armL: 0.15, armR: 0.15},
  'taglight.p.aim':    {armL: 1.3, armR: 0.6, elbowL: 0.2, elbowR: 0.9, legL: 0.15, legR: -0.15, bend: 0.06, rot: 0.06},
  'taglight.p.draw':   {armL: 1.4, armR: -1.2, elbowL: 0.1, elbowR: 1.5, legL: 0.25, legR: -0.25, bend: -0.06, rot: -0.14, sx: 1.03},
  'taglight.p.release':{armL: 0.6, armR: 2.6, elbowL: 0.6, elbowR: -0.1, legL: -0.3, legR: 0.35, footR: 0.4, bend: 0.14, rot: 0.16, sy: 1.04},
  'taglight.p.follow': {armL: 0.2, armR: 1.4, elbowL: 0.8, elbowR: 0.3, legL: -0.15, legR: 0.2, bend: 0.2, rot: 0.08},
  'taglight.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'taglight.p.zap':    {armL: 2.7, armR: 2.7, elbowL: 0.3, elbowR: 0.3, footL: 0.3, footR: 0.3, bend: -0.22, dy: -4, sy: 1.08, sx: 0.94},
  'taglight.p.slump':  {armL: -0.2, armR: -0.2, elbowL: 0.2, elbowR: 0.2, kneeL: 0.3, kneeR: 0.3, bend: 0.32, dy: 5, sy: 0.9, sx: 1.04},
  'taglight.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'taglight.p.glow':   {armL: 2.2, armR: 2.2, elbowL: 0.9, elbowR: 0.9, dy: -6, sy: 1.1, sx: 0.95, bend: -0.12},
  'taglight.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'taglight.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'taglight.throw': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🏹 aim, draw the tip back, let go — a light trail flies off', beats: [
    {pose: 'taglight.p.aim', face: 'determined', ms: 80}, {pose: 'taglight.p.draw', face: 'determined', ms: 220, ease: 'cubicOut'},
    {pose: 'taglight.p.release', face: 'joy', ms: 60, contact: true, marks: ['sparkles']},
    {pose: 'taglight.p.follow', face: 'happy', ms: 200, ease: 'cubicOut'}, {pose: 'taglight.p.stand', face: 'happy', ms: 140}]},
  'taglight.tagged': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '😵 a tip lands — zap of light, the glow goes out, slump', beats: [
    {pose: 'taglight.p.stand', face: 'neutral', ms: 20}, {pose: 'taglight.p.flinch', face: 'shock', ms: 50, ease: 'hold'},
    {pose: 'taglight.p.zap', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'taglight.p.slump', face: 'sad', ms: 420, ease: 'cubicOut'}, {pose: 'taglight.p.stand', face: 'embarrassed', ms: 160}]},
  'taglight.relight': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '✨ back on the blanket — crouch, the glow fills up, stretch tall', beats: [
    {pose: 'taglight.p.slump', face: 'sad', ms: 60}, {pose: 'taglight.p.crouch', face: 'determined', ms: 160},
    {pose: 'taglight.p.glow', face: 'star-eyes', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'taglight.p.burst', face: 'joy', ms: 200, ease: 'backOut'}, {pose: 'taglight.p.stand', face: 'happy', ms: 140}]},
  'taglight.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🏆 the jar is full! crouch, burst up, fists high', beats: [
    {pose: 'taglight.p.stand', face: 'happy', ms: 30}, {pose: 'taglight.p.crouch', face: 'determined', ms: 120},
    {pose: 'taglight.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'taglight.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'taglight.p.stand', face: 'happy', ms: 160}]}
}, pools: {'taglight': ['taglight.throw', 'taglight.tagged', 'taglight.relight', 'taglight.cheer']}},
{by: '🏷️ Tagout chat', block: 'taglight', game: 'taglight', date: '2026-12-05'});
// 🎭 BLOCK taglight END

// 🎭 BLOCK sortopus (🐙 Sortopus chat · 🐙 sortopus) START
// ⭐ Star Catch = the 🧩 GameStarter demo (🧱 B4a, 2026-11-18) — the avatar's actions on the 🎬 beat timeline. A NEW game copies this block
// (new_game.py renames `starter.` → `<game>.`) and changes poses / times, keeping the beat names. ready → anticipation → contact → follow → settle.
// CONTACT = the moment the game scores: the star reaches the hands (catch) · the top of the leap (big star) · the rain drop lands (oops).
Acting.add({poses: {
  'sortopus.p.stand':  {armL: 0.15, armR: 0.15},
  'sortopus.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'sortopus.p.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'sortopus.p.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'sortopus.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'sortopus.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'sortopus.p.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'sortopus.p.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'sortopus.p.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'sortopus.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'sortopus.p.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'sortopus.p.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'sortopus.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'sortopus.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'sortopus.catch': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '⭐ eyes up, reaches, snatches a falling star, hugs it', beats: [
    {pose: 'sortopus.p.look', face: 'happy', ms: 40}, {pose: 'sortopus.p.reach', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'sortopus.p.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'sortopus.p.hug', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'sortopus.p.stand', face: 'happy', ms: 140}]},
  'sortopus.leap': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🌟 crouch, leap, grab the big star at the top, land squash', beats: [
    {pose: 'sortopus.p.crouch', face: 'determined', ms: 90}, {pose: 'sortopus.p.launch', face: 'determined', ms: 150, ease: 'quartOut'},
    {pose: 'sortopus.p.apex', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'sortopus.p.land', face: 'happy', ms: 200, ease: 'bounceOut'}, {pose: 'sortopus.p.stand', face: 'happy', ms: 120}]},
  'sortopus.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🌧️ a rain drop lands on the head — flinch, splat, dizzy', beats: [
    {pose: 'sortopus.p.stand', face: 'neutral', ms: 20}, {pose: 'sortopus.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'sortopus.p.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'sortopus.p.daze', face: 'dizzy', ms: 420, ease: 'cubicOut'}, {pose: 'sortopus.p.stand', face: 'embarrassed', ms: 160}]},
  'sortopus.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 goal! crouch, burst up, fists high', beats: [
    {pose: 'sortopus.p.stand', face: 'happy', ms: 30}, {pose: 'sortopus.p.crouch', face: 'determined', ms: 120},
    {pose: 'sortopus.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'sortopus.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'sortopus.p.stand', face: 'happy', ms: 160}]}
}, pools: {'sortopus': ['sortopus.catch', 'sortopus.leap', 'sortopus.oops', 'sortopus.cheer']}},
{by: '🐙 Sortopus chat', block: 'sortopus', game: 'sortopus', date: '2026-12-11'});
// 🎭 BLOCK sortopus END

// 🎭 BLOCK digitinct (🔢 Digitinct chat · 🔢 digitinct) START
// 🧺 Picnic Spots (dg-3b, 2026-12-11) — a friend on their own picnic blanket. ready → anticipation → contact → follow → settle.
// sit: hop in, land, SIT DOWN (contact = the seat tick), a little wave · grumble: sit, look at the too-close friend, arms crossed (contact = ❤️ −1), shuffle off
// stretch (board solved): arms up (contact), yawn, happy · photo (result card): squeeze in, ✌️ at the 📸 flash (contact), wave.
Acting.add({poses: {
  'digitinct.p.stand':  {armL: 0.15, armR: 0.15},
  'digitinct.p.crouch': {kneeL: 0.6, kneeR: 0.6, armL: -0.35, armR: -0.35, elbowL: 0.3, elbowR: 0.3, dy: 5, sy: 0.9, sx: 1.06, bend: 0.1},
  'digitinct.p.hop':    {legL: 0.35, kneeL: 0.6, legR: -0.35, kneeR: 0.6, armL: 2.3, armR: 2.3, elbowL: 0.2, elbowR: 0.2, dy: -11, sy: 1.06, sx: 0.96},
  'digitinct.p.land':   {kneeL: 0.8, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.4, elbowR: 0.4, dy: 6, sy: 0.88, sx: 1.08},
  'digitinct.p.sit':    {legL: 1.45, legR: -1.45, kneeL: 0.35, kneeR: 0.35, dy: 17, bend: 0.12, armL: -0.5, elbowL: 0.5, armR: 0.5, elbowR: 0.5},
  'digitinct.p.wave':   {legL: 1.45, legR: -1.45, kneeL: 0.35, kneeR: 0.35, dy: 17, bend: 0.08, armL: -0.5, elbowL: 0.5, armR: 2.7, elbowR: 0.35},
  'digitinct.p.look':   {legL: 1.45, legR: -1.45, kneeL: 0.35, kneeR: 0.35, dy: 17, bend: -0.06, rot: -0.08, armL: -0.4, elbowL: 0.5, armR: 0.4, elbowR: 0.6},
  'digitinct.p.cross':  {legL: 1.45, legR: -1.45, kneeL: 0.35, kneeR: 0.35, dy: 16, bend: -0.04, armL: 1.15, armR: 1.15, elbowL: 1.95, elbowR: 1.95, sy: 1.02},
  'digitinct.p.shuffle':{legL: 0.45, kneeL: 0.35, legR: -0.1, armL: 0.5, armR: 0.3, elbowL: 0.5, elbowR: 0.6, rot: 0.1, dy: 2, shift: 10},
  'digitinct.p.away':   {legL: -0.4, kneeL: 0.2, legR: 0.45, kneeR: 0.3, armL: 0.2, armR: 0.6, elbowL: 0.6, elbowR: 0.4, rot: 0.06, dy: 1, shift: 26},
  'digitinct.p.reach':  {legL: 1.45, legR: -1.45, kneeL: 0.35, kneeR: 0.35, dy: 15, armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, sy: 1.06},
  'digitinct.p.yawn':   {legL: 1.45, legR: -1.45, kneeL: 0.35, kneeR: 0.35, dy: 16, bend: -0.1, armL: 2.6, armR: 2.6, elbowL: 1.0, elbowR: 1.0},
  'digitinct.p.squeeze':{armL: 1.9, armR: 1.9, elbowL: 1.7, elbowR: 1.7, kneeL: 0.2, kneeR: 0.2, dy: 2, sx: 0.94, bend: 0.05},
  'digitinct.p.peace':  {armL: 1.3, armR: 2.85, elbowL: 1.5, elbowR: 0.15, footL: 0.2, footR: 0.2, dy: -2, sy: 1.04},
  'digitinct.p.bye':    {armL: 0.2, armR: 2.6, elbowR: 0.4, dy: 0}
}, acts: {
  'digitinct.sit': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🧺 hop onto the blanket, land, sit down, little wave', beats: [
    {pose: 'digitinct.p.crouch', face: 'excited', ms: 90}, {pose: 'digitinct.p.hop', face: 'happy', ms: 150, ease: 'cubicOut'},
    {pose: 'digitinct.p.sit', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'digitinct.p.wave', face: 'happy', ms: 320, ease: 'backOut'}, {pose: 'digitinct.p.sit', face: 'content', ms: 200}]},
  'digitinct.grumble': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '😣 sit, look at the too-close friend, arms crossed, shuffle off', beats: [
    {pose: 'digitinct.p.sit', face: 'neutral', ms: 60}, {pose: 'digitinct.p.look', face: 'thinking', ms: 220},
    {pose: 'digitinct.p.cross', face: 'sulky', ms: 90, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'digitinct.p.shuffle', face: 'sulky', ms: 300, ease: 'cubicOut'}, {pose: 'digitinct.p.away', face: 'embarrassed', ms: 260}]},
  'digitinct.stretch': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🌞 picnic solved: arms up, yawn, smile', beats: [
    {pose: 'digitinct.p.sit', face: 'happy', ms: 40}, {pose: 'digitinct.p.reach', face: 'joy', ms: 160, contact: true, ease: 'backOut'},
    {pose: 'digitinct.p.yawn', face: 'sleepy', ms: 420}, {pose: 'digitinct.p.sit', face: 'content', ms: 260}]},
  'digitinct.photo': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '📸 group photo: squeeze in, ✌️ at the flash, wave', beats: [
    {pose: 'digitinct.p.stand', face: 'happy', ms: 120}, {pose: 'digitinct.p.squeeze', face: 'excited', ms: 260},
    {pose: 'digitinct.p.peace', face: 'star-eyes', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'digitinct.p.peace', face: 'joy', ms: 700}, {pose: 'digitinct.p.bye', face: 'happy', ms: 360, ease: 'backOut'}]}
}, pools: {'digitinct': ['digitinct.sit', 'digitinct.grumble', 'digitinct.stretch', 'digitinct.photo']}},
{by: '🔢 Digitinct chat', block: 'digitinct', game: 'digitinct', date: '2026-12-11'});
// 🎭 BLOCK digitinct END

// 🎭 BLOCK typonster (👾 Typonster chat · 👾 typonster) START
// 👾 Typonster (ty-r1, 👾 Typonster chat) — the Avatar rides Qwerty's first mail car and feeds it: the acts on the 🎬 beat timeline, one CONTACT each.
// CONTACT = the moment the game scores: the word flies into Qwerty's mouth (feed) · the letter-coal goes in (stoke) · the yucky letter bumps the car (bump) · the letter is handed over (deliver).
Acting.add({poses: {
  'typonster.p.stand':  {armL: 0.15, armR: 0.15},
  'typonster.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'typonster.p.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'typonster.p.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'typonster.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'typonster.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'typonster.p.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'typonster.p.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'typonster.p.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'typonster.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'typonster.p.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'typonster.p.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'typonster.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'typonster.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'typonster.p.scoop':  {armL: 0.9, armR: 1.0, elbowL: 0.4, elbowR: 0.4, kneeL: 0.35, kneeR: 0.35, bend: 0.22, dy: 3, sy: 0.94},
  'typonster.p.toss':   {armL: 0.5, armR: 2.7, elbowL: 0.3, elbowR: -0.1, bend: -0.1, footR: 0.3, sy: 1.05},
  'typonster.p.offer':  {armL: 1.5, armR: 1.6, elbowL: 0.15, elbowR: 0.15, bend: 0.08},
  'typonster.p.wave':   {armL: 0.2, armR: 2.6, elbowL: 0.2, elbowR: 0.9, sy: 1.02},
  // ty-r2: 🔀 the switch lever · 🥚 the egg basket · ⚡ the race start
  'typonster.p.grip':   {armL: 1.3, armR: 1.4, elbowL: 0.5, elbowR: 0.5, kneeL: 0.2, kneeR: 0.2, bend: 0.12, sy: 0.97},
  'typonster.p.pull':   {armL: 0.7, armR: 0.8, elbowL: 0.2, elbowR: 0.2, legL: -0.2, legR: 0.25, bend: -0.22, rot: -0.06, dy: 1, sx: 1.03},
  'typonster.p.thumb':  {armL: 0.2, armR: 2.0, elbowL: 0.2, elbowR: 1.5, sy: 1.02},
  'typonster.p.shrug':  {armL: 0.9, armR: 0.9, elbowL: 1.6, elbowR: 1.6, dy: -1, sy: 1.02},
  'typonster.p.lunge':  {legL: 0.5, kneeL: 0.6, legR: -0.4, kneeR: 0.3, armL: 1.5, armR: 1.6, elbowL: 0.1, elbowR: 0.1, bend: 0.3, dy: 4, sy: 0.92, sx: 1.06},
  'typonster.p.cup':    {armL: 1.1, armR: 1.1, elbowL: 0.9, elbowR: 0.9, kneeL: 0.45, kneeR: 0.45, bend: 0.25, dy: 5, sy: 0.9, sx: 1.06},
  'typonster.p.lift':   {armL: 2.5, armR: 2.5, elbowL: 0.7, elbowR: 0.7, kneeL: 0.15, kneeR: 0.15, sy: 1.04},
  'typonster.p.wipe':   {armL: 0.2, armR: 2.4, elbowL: 0.2, elbowR: 2.0, bend: -0.05, sy: 1.01},
  'typonster.p.lean':   {legL: 0.35, kneeL: 0.5, legR: -0.35, kneeR: 0.5, armL: 0.6, armR: 0.6, elbowL: 1.0, elbowR: 1.0, bend: 0.32, dy: 4, sy: 0.9},
  'typonster.p.point':  {armL: 0.3, armR: 1.6, elbowL: 0.6, elbowR: 0.05, bend: 0.15, footL: 0.2, sy: 1.0}
}, acts: {
  'typonster.feed': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '👾 scoop the typed word, toss it into Qwerty\'s mouth, pat', beats: [
    {pose: 'typonster.p.stand', face: 'happy', ms: 30}, {pose: 'typonster.p.scoop', face: 'determined', ms: 90, ease: 'cubicOut'},
    {pose: 'typonster.p.toss', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'typonster.p.look', face: 'happy', ms: 160, ease: 'backOut'}, {pose: 'typonster.p.stand', face: 'happy', ms: 120}]},
  'typonster.stoke': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🔥 5 words in a row: grab letter-coal, throw it in, fists up', beats: [
    {pose: 'typonster.p.stand', face: 'happy', ms: 30}, {pose: 'typonster.p.reach', face: 'determined', ms: 120, ease: 'cubicOut'},
    {pose: 'typonster.p.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'typonster.p.fist', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'typonster.p.stand', face: 'happy', ms: 140}]},
  'typonster.bump': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🤢 a yucky letter: the car jolts, flinch, wobble, grin', beats: [
    {pose: 'typonster.p.stand', face: 'neutral', ms: 20}, {pose: 'typonster.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'typonster.p.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'typonster.p.land', face: 'embarrassed', ms: 260, ease: 'cubicOut'}, {pose: 'typonster.p.stand', face: 'happy', ms: 140}]},
  'typonster.deliver': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '📮 at the station: hold the letter, hand it over, wave', beats: [
    {pose: 'typonster.p.stand', face: 'happy', ms: 30}, {pose: 'typonster.p.hug', face: 'happy', ms: 140},
    {pose: 'typonster.p.offer', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'typonster.p.wave', face: 'star-eyes', ms: 320, ease: 'backOut'}, {pose: 'typonster.p.stand', face: 'happy', ms: 160}]},
  // ty-r2 — 🔀 lever: the right tunnel → grab the switch lever, PULL (contact = the rail clacks over), thumbs up · loop: the wrong tunnel's gate shuts → shrug, grin
  'typonster.lever': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🔀 the right tunnel: grab the switch lever, pull it over, thumbs up', beats: [
    {pose: 'typonster.p.stand', face: 'focused', ms: 30}, {pose: 'typonster.p.grip', face: 'determined', ms: 110, ease: 'cubicOut'},
    {pose: 'typonster.p.pull', face: 'effort', ms: 80, contact: true, tricks: ['dust']},
    {pose: 'typonster.p.thumb', face: 'proud', ms: 260, ease: 'backOut', marks: ['sparkles']}, {pose: 'typonster.p.stand', face: 'happy', ms: 140}]},
  'typonster.loop': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🔁 the wrong tunnel: the gate shuts, the car loops back, shrug, try the other one', beats: [
    {pose: 'typonster.p.stand', face: 'curious', ms: 20}, {pose: 'typonster.p.flinch', face: 'gasp', ms: 60, ease: 'hold'},
    {pose: 'typonster.p.daze', face: 'dizzy', ms: 260, contact: true, marks: ['exclaim']},
    {pose: 'typonster.p.shrug', face: 'cheeky', ms: 240, ease: 'backOut'}, {pose: 'typonster.p.stand', face: 'focused', ms: 140}]},
  // 🥚 Careful Cargo — cradle: a wrong key, an egg hops → lunge → CUP it (contact = the crack) → wince · unload: at the station, lift the basket, set it down, wipe the brow
  'typonster.cradle': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🥚 a wrong key: an egg hops, lunge, cup it, it cracks anyway, wince', beats: [
    {pose: 'typonster.p.stand', face: 'neutral', ms: 20}, {pose: 'typonster.p.lunge', face: 'scared', ms: 90, ease: 'cubicOut'},
    {pose: 'typonster.p.cup', face: 'shock', ms: 70, contact: true, stop: 50, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'typonster.p.hug', face: 'sad', ms: 300, ease: 'cubicOut'}, {pose: 'typonster.p.stand', face: 'determined', ms: 160}]},
  'typonster.unload': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🧺 the eggs arrive: lift the basket, set it down soft, wipe the brow', beats: [
    {pose: 'typonster.p.stand', face: 'focused', ms: 30}, {pose: 'typonster.p.lift', face: 'effort', ms: 160, ease: 'cubicOut'},
    {pose: 'typonster.p.cup', face: 'focused', ms: 110, contact: true, marks: ['sparkles']},
    {pose: 'typonster.p.wipe', face: 'relieved', ms: 320, ease: 'backOut'}, {pose: 'typonster.p.wave', face: 'proud', ms: 200}]},
  // ⚡ Express — race: the green light → crouch, lean in, GRIP the rail (contact = go!), point ahead · win: first at the station → jump, fists up
  'typonster.race': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🚦 green light: lean in, grip the car, point at the station', beats: [
    {pose: 'typonster.p.stand', face: 'focused', ms: 30}, {pose: 'typonster.p.lean', face: 'determined', ms: 140, ease: 'cubicOut'},
    {pose: 'typonster.p.grip', face: 'fierce', ms: 60, contact: true, tricks: ['dust']},
    {pose: 'typonster.p.point', face: 'excited', ms: 280, ease: 'backOut'}, {pose: 'typonster.p.stand', face: 'focused', ms: 120}]},
  'typonster.win': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🏁 first at the station: crouch, jump, fists up, land proud', beats: [
    {pose: 'typonster.p.crouch', face: 'excited', ms: 120, ease: 'cubicOut'}, {pose: 'typonster.p.launch', face: 'joy', ms: 90},
    {pose: 'typonster.p.burst', face: 'star-eyes', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'typonster.p.fist', face: 'delighted', ms: 260, ease: 'backOut'}, {pose: 'typonster.p.land', face: 'proud', ms: 160}]}
}, pools: {'typonster': ['typonster.feed', 'typonster.stoke', 'typonster.bump', 'typonster.deliver', 'typonster.lever', 'typonster.loop', 'typonster.cradle', 'typonster.unload', 'typonster.race', 'typonster.win']}},
{by: '👾 Typonster chat', block: 'typonster', game: 'typonster', date: '2026-12-11'});
// 🎭 BLOCK typonster END

// 🎭 BLOCK board (🎬 Motion chat · 🏆 boardgames) START
// 🏆 Board Games — the Family Cup champion's act (🎬 Motion chat, mo-43, 2026-12-11 · brief `Board Games — bg-5 Cup briefs.md` §2 · Motion rules §133).
// 📖 board.cupwin — the Family Cup champion lifts the gold 🏆 the family plays for, shows it to everyone, waves, and says thank you with a bow.
//   who: the champion (a family member) · proud + happy, a little shy at the bow · holding: the 🏆 · hand-size · medium (gold = heavy for its size) · 2 hands (1 at the wave)
//   why: show-off + thanks · where: the champion card (phone, 56 × 64) · target: the family (the camera) · from idle → back to the cup-hold stand · feel: steady lift, proud snap up, warm wave, soft bow · FX ✨ sparkles on the raise
//   ① stand: cup in both hands at the belly, looks down at it, a breath · ② lift: knees dip, cup to the chest, eyes up · ③ RAISE (contact): legs push up onto the toes, both arms straight up, the cup's top is the highest point ✨
//   ④ wave: the cup stays up in the right hand, the left hand waves to the family (2 swings) · ⑤ bow: the cup back to the chest in both hands, a small bow, up again.
// The 🏆 = AvatarKit's gold trophy in the hand (hold {id: 'trophy', v: 2}), drawn in code. Helper Acting.cupwin(canvas, who, {onContact, every, reduced}) plays it on the champion canvas:
//   the act (≈ 2.2 s) → the cup-hold stand breathing → again every `every` s (5) · prefers-reduced-motion (or reduced: true) = the RAISE pose held, still · stops itself when the canvas leaves the page · returns {stop()}.
Acting.add({poses: {
  'board.p.cw-stand': {armR: 0.75, elbowR: 1.55, armL: -0.75, elbowL: 1.55, holdRot: 0, nod: 0.2, handL: 'open'},
  'board.p.cw-lift':  {armR: 1.4, elbowR: 1.3, armL: -1.25, elbowL: 1.55, holdRot: 0, kneeL: 0.45, kneeR: 0.45, legL: 0.15, legR: -0.15, dy: 4, nod: -0.08, sy: 0.96, sx: 1.03, handL: 'open'},
  'board.p.cw-raise': {armR: 3.0, elbowR: 0.1, armL: -3.0, elbowL: 0.1, holdRot: 0, footL: 0.4, footR: 0.4, dy: -2, sy: 1.06, sx: 0.96, nod: -0.2, handL: 'open'},
  'board.p.cw-wave':  {armR: 2.5, elbowR: 0.7, armL: 2.4, elbowL: 0.3, holdRot: 0.1, nod: -0.05, handL: 'open'},
  'board.p.cw-wave2': {armR: 2.5, elbowR: 0.7, armL: 2.15, elbowL: 0.75, holdRot: 0.1, nod: -0.02, neckTilt: 0.08, handL: 'open'},
  'board.p.cw-bow':   {armR: 0.95, elbowR: 1.85, armL: -0.95, elbowL: 1.85, holdRot: -0.25, bend: 0.22, nod: 0.3, shift: -1, kneeL: 0.1, kneeR: 0.1, handL: 'open'}
}, acts: {
  'board.cupwin': {tags: ['win', 'happy', 'beat'], share: true, ride: 'drop', hold: {id: 'trophy', v: 2}, about: '🏆 Family Cup champion: hold the cup, lift, RAISE it high, wave to the family, bow', beats: [
    {pose: 'board.p.cw-stand', face: 'happy', ms: 260, ease: 'sineInOut'},
    {pose: 'board.p.cw-lift', face: 'happy', ms: 280, ease: 'sineInOut'},
    {pose: 'board.p.cw-raise', face: 'joy', ms: 480, tr: 200, ease: 'cubicOut', contact: true, marks: ['sparkles']},
    {pose: 'board.p.cw-wave', face: 'star-eyes', ms: 240, ease: 'sineInOut'},
    {pose: 'board.p.cw-wave2', face: 'star-eyes', ms: 180, ease: 'sineInOut'},
    {pose: 'board.p.cw-wave', face: 'happy', ms: 180, ease: 'sineInOut'},
    {pose: 'board.p.cw-bow', face: 'delighted', ms: 300, ease: 'sineInOut'},
    {pose: 'board.p.cw-stand', face: 'happy', ms: 240, ease: 'sineOut'}]}
}});
Acting.cupwin = function (cv, who, o) {   // 🏆 plays board.cupwin on a champion canvas (BoardRules .br-champ-av) — see the block header
  o = o || {}; if (!cv || !cv.getContext || !who) return {stop: function () {}};
  var g = cv.getContext('2d'), every = (o.every || 5) * 1000, w = window, alive = true, t0 = null, run = null, fired = false;
  var reduced = o.reduced != null ? !!o.reduced : !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var W = {name: who.name || '', av: who.av, dir: 1};
  try { cv.style.animation = 'none'; } catch (e) {}   // the bg-5 CSS hop steps aside
  var paint = function (f, t) { var h = cv.height, k = h / 100; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, h); try { Acting.draw(g, W, cv.width / 2, h - 4 * k, k, f, {t: t, item: {id: 'trophy', v: 2}}); } catch (e) {} };
  if (reduced) { paint('board.p.cw-raise', 0); return {stop: function () {}}; }
  var tick = function (now) {
    if (!alive) return; if (!cv.isConnected) { alive = false; return; }
    if (t0 == null || now - t0 >= every) { t0 = now; run = Acting.play(W, 'board.cupwin', {t0: 0}); fired = false; }
    var s = (now - t0) / 1000;
    if (run && s <= run.total / 1000) { if (!fired && s >= run.contactT) { fired = true; try { if (o.onContact) o.onContact(); } catch (e) {} } paint(run.at(s), s); }
    else paint('board.p.cw-stand', s);
    w.requestAnimationFrame(tick);
  };
  w.requestAnimationFrame(tick);
  return {stop: function () { alive = false; }};
};
// ⚖️ board.thinkweigh (🎬 mo-46, 2026-12-11 · brief bg-5 Cup briefs §2 "also nice" · Motion rules §136) — the Algebros thinking time, SEATED at the 🪑 table scene.
// 📖 board.thinkweigh — a family player is stuck on their move while the ⏳ runs: eyes on the board, rubs the chin, weighs the two sides of the equation in the hands like a scale, gets it 💡, back to the board.
//   who: the player whose turn it is · focused → puzzled → happy · holding: nothing (the hands ARE the scale pans) · 2 hands · why: think + compare · where: on a chair at the table (UI.tableScene: legs clipped at the seat → upper body tells it)
//   from sit-table → back to sit · feel: slow, calm (the crowd hushes), a small snap at the aha · FX ❓ at the rub, 💡 at the aha
//   ① sit, eyes on the board · ② lean back, the hand comes up · ③ CHIN RUB (contact, 2 strokes) ❓ · ④ weigh: one hand up / one down, swap, the head tilts with the heavy side · ⑤ aha: the hand up beside the head 💡 (open hand — 'point' reads as a rude finger at strip size), sit again.
// Acting.thinkweigh(who, t, {every, reduced, t0}) → the frame to pass to Acting.draw for that player at time t (s): the act (≈ 3.5 s), then sitting, again every `every` s (5) · reduced motion = the chin rub held.
Acting.add({poses: {
  'board.p.tw-sit':   {armR: 1.35, elbowR: 0.5, armL: -1.25, elbowL: 0.5, legL: 1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, bend: 0.2, dy: 16, nod: 0.15, handR: 'open', handL: 'open'},
  'board.p.tw-lean':  {armR: 1.7, elbowR: 2.0, armL: -0.55, elbowL: 1.7, legL: 1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, bend: 0.0, dy: 16, nod: -0.12, handR: 'grip', handL: 'open'},
  'board.p.tw-rub':  {armR: 2.2, elbowR: 1.9, armL: -0.55, elbowL: 1.75, legL: 1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, bend: 0.04, dy: 16, nod: 0.08, neckTilt: 0.12, handR: 'grip', handL: 'open'},
  'board.p.tw-rub2':  {armR: 2.4, elbowR: 1.55, armL: -0.55, elbowL: 1.75, legL: 1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, bend: 0.04, dy: 16, nod: 0.12, neckTilt: 0.03, handR: 'grip', handL: 'open'},
  'board.p.tw-wA':  {armR: 1.75, elbowR: 0.35, armL: -0.6, elbowL: 0.25, legL: 1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, bend: 0.12, dy: 16, nod: 0.05, neckTilt: -0.15, shift: -0.6, handR: 'open', handL: 'open'},
  'board.p.tw-wB':  {armR: 1.15, elbowR: 0.1, armL: -1.75, elbowL: 0.35, legL: 1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, bend: 0.12, dy: 16, nod: 0.05, neckTilt: 0.15, shift: 0.6, handR: 'open', handL: 'open'},
  'board.p.tw-aha':  {armR: 3.0, elbowR: 0.05, armL: -0.7, elbowL: 1.2, legL: 1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, bend: 0.0, dy: 14, nod: -0.15, handR: 'open', handL: 'open'}
}, acts: {
  'board.thinkweigh': {tags: ['think', 'calm', 'table'], share: true, ride: 'drop', about: '⚖️ Algebros thinking time: rub the chin, weigh the two sides in the hands, aha!', beats: [
    {pose: 'board.p.tw-sit', face: 'focused', ms: 380, ease: 'sineInOut'},
    {pose: 'board.p.tw-lean', face: 'thinking', ms: 340, ease: 'sineInOut'},
    {pose: 'board.p.tw-rub', face: 'thinking', ms: 260, tr: 180, ease: 'sineInOut', contact: true, marks: ['question']},
    {pose: 'board.p.tw-rub2', face: 'thinking', ms: 240, ease: 'sineInOut', marks: ['question']},
    {pose: 'board.p.tw-rub', face: 'thinking', ms: 240, ease: 'sineInOut', marks: ['question']},
    {pose: 'board.p.tw-wA', face: 'curious', ms: 420, ease: 'sineInOut'},
    {pose: 'board.p.tw-wB', face: 'curious', ms: 420, ease: 'sineInOut'},
    {pose: 'board.p.tw-wA', face: 'curious', ms: 380, ease: 'sineInOut'},
    {pose: 'board.p.tw-aha', face: 'star-eyes', ms: 420, tr: 160, ease: 'cubicOut', marks: ['idea-bulb']},
    {pose: 'board.p.tw-sit', face: 'happy', ms: 360, ease: 'sineOut'}]}
}});
Acting.thinkweigh = function (who, t, o) {   // ⚖️ the frame for a thinking player at time t (s): board.thinkweigh, then sitting, again every `every` s (5) · reduced = the chin-rub held
  o = o || {}; var C = Acting.thinkweigh._c || (Acting.thinkweigh._c = {}), key = (who && who.name) || '';
  var reduced = o.reduced != null ? !!o.reduced : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (reduced) return 'board.p.tw-rub';
  var run = C[key] || (C[key] = Acting.play(who, 'board.thinkweigh', {t0: 0})), every = Math.max(run.total / 1000 + 0.5, o.every || 5), s = ((t - (o.t0 || 0)) % every + every) % every;
  return s <= run.total / 1000 ? run.at(s) : 'board.p.tw-sit';
};
// 🎭 BLOCK board END

// 🎭 BLOCK gridrone (🛸 Gridrone chat · 🛸 gridrone) START
// 🛸 Gridrone (gd-r1, 2026-12-11) — the Avatar on the 🗼 Map Lighthouse balcony, the radio operator (pitch §4). One contact each:
// 🚀 launch = Pip leaves the hands (toss top) · 👀 spot = the point "there!" · 📻 radio = speaking into the headset mic · 🎉 cheer = the pin pops · 🤔 oops = the head scratch.
Acting.add({poses: {
  'gridrone.p.stand':  {armL: 0.15, armR: 0.15},
  'gridrone.p.hold':   {armL: 0.9, armR: 0.9, elbowL: 1.2, elbowR: 1.2},
  'gridrone.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'gridrone.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: 0.9, armR: 0.9, elbowL: 1.0, elbowR: 1.0, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'gridrone.p.toss':   {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'gridrone.p.squint': {armL: 0.2, armR: 1.9, elbowR: 1.7, bend: 0.1},
  'gridrone.p.point':  {armL: 0.3, armR: 1.75, elbowR: 0.05, bend: 0.06, dy: -1},
  'gridrone.p.mic':    {armL: 0.2, armR: 1.4, elbowR: 2.0, bend: 0.04},
  'gridrone.p.speak':  {armL: 0.5, armR: 1.5, elbowR: 2.1, elbowL: 0.4, bend: 0.1, sy: 1.02},
  'gridrone.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'gridrone.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'gridrone.p.scratch':{armL: 0.2, armR: 2.6, elbowR: 2.0, bend: 0.05, rot: 0.05},
  'gridrone.p.shrug':  {armL: 0.7, armR: 0.7, elbowL: 1.5, elbowR: 1.5, sy: 1.02},
  'gridrone.p.kneel':  {legL: 0.5, kneeL: 1.1, legR: -0.3, kneeR: 0.7, armL: 0.7, armR: 0.7, elbowL: 1.3, elbowR: 1.3, dy: 8, sy: 0.86, sx: 1.06, bend: 0.2},   // gd-r3a 📜
  'gridrone.p.unroll': {legL: 0.5, kneeL: 1.1, legR: -0.3, kneeR: 0.7, armL: 1.2, armR: 1.2, elbowL: 0.2, elbowR: 0.2, dy: 8, sy: 0.86, sx: 1.06, bend: 0.12},
  'gridrone.p.read':   {legL: 0.5, kneeL: 1.1, legR: -0.3, kneeR: 0.7, armL: 1.1, armR: 1.1, elbowL: 0.7, elbowR: 0.7, dy: 8, sy: 0.86, sx: 1.06, bend: 0.16},
  'gridrone.p.holdup': {armL: 0.4, armR: 2.8, elbowR: 0.1, footL: 0.2, dy: -2, sy: 1.04},
  'gridrone.p.lift':   {armL: 1.4, armR: 1.4, elbowL: 0.6, elbowR: 0.6, legL: 0.3, kneeL: 0.5, legR: -0.3, kneeR: 0.5, dy: 4, sy: 0.92, bend: 0.14},
  /* gd-r3b1 🧭 Expeditions: the scout out on the chart (rows the Inkpot · looks closer · pushes the stone door · lights a torch · dives · heaves a rope) */
  'gridrone.p.rowReach': {legL: 0.9, kneeL: 1.2, legR: 0.9, kneeR: 1.2, armL: 1.55, armR: 1.55, elbowL: 0.15, elbowR: 0.15, bend: 0.28, dy: 8, sy: 0.88},
  'gridrone.p.rowPull':  {legL: 0.9, kneeL: 1.2, legR: 0.9, kneeR: 1.2, armL: 1.0, armR: 1.0, elbowL: 1.7, elbowR: 1.7, bend: -0.18, dy: 8, sy: 0.88},
  'gridrone.p.lean':     {armL: 0.3, armR: 1.9, elbowR: 1.7, legL: -0.15, legR: 0.25, bend: 0.26, dy: 2},
  'gridrone.p.peer':     {armL: 0.4, armR: 1.6, elbowR: 0.05, legL: -0.15, legR: 0.25, bend: 0.3, dy: 3},
  'gridrone.p.brace':    {armL: 1.4, armR: 1.4, elbowL: 1.3, elbowR: 1.3, legL: -0.35, legR: 0.5, kneeR: 0.35, bend: 0.22},
  'gridrone.p.shove':    {armL: 1.6, armR: 1.6, elbowL: 0.05, elbowR: 0.05, legL: -0.55, legR: 0.65, kneeR: 0.2, bend: 0.36, dy: 1},
  'gridrone.p.strike':   {armL: 1.1, armR: 1.3, elbowL: 1.5, elbowR: 1.4, bend: 0.12},
  'gridrone.p.torchUp':  {armL: 0.25, armR: 2.5, elbowR: 0.5, footL: 0.2, dy: -2, sy: 1.04},
  'gridrone.p.step':     {armL: 0.5, armR: 2.3, elbowR: 0.6, legL: -0.4, legR: 0.45, kneeR: 0.3, bend: 0.08},
  'gridrone.p.dive':     {armL: 3.0, armR: 3.0, elbowL: 0, elbowR: 0, footL: 0.5, footR: 0.5, bend: 0.45, dy: -9, sy: 1.08, sx: 0.94},
  'gridrone.p.swim':     {armL: 2.2, armR: 0.6, elbowL: 0.3, elbowR: 0.4, legL: 0.4, legR: -0.3, bend: 0.3, dy: -4},
  'gridrone.p.grab':     {armL: 1.65, armR: 1.45, elbowL: 0.4, elbowR: 0.6, legL: -0.2, legR: 0.3, bend: 0.18},
  'gridrone.p.heave':    {armL: 1.05, armR: 0.85, elbowL: 1.85, elbowR: 1.95, legL: -0.45, kneeL: 0.3, legR: 0.45, bend: -0.28, dy: 3, sy: 0.96},
  /* gd-r3b2 🌋 climb · ⛏️ dig · 👋 wave · 🎁 give */
  'gridrone.p.reachUp':  {armL: 2.7, armR: 1.2, elbowL: 0.2, elbowR: 1.1, legL: 0.6, kneeL: 1.0, legR: -0.2, bend: 0.2, dy: 2},
  'gridrone.p.pullUp':   {armL: 2.2, armR: 2.6, elbowL: 1.2, elbowR: 0.4, legL: -0.3, legR: 0.7, kneeR: 1.1, bend: 0.12, dy: -5, sy: 1.04},
  'gridrone.p.digUp':    {armL: 2.4, armR: 2.2, elbowL: 0.5, elbowR: 0.6, legL: -0.3, legR: 0.4, kneeR: 0.3, bend: -0.12, dy: -1},
  'gridrone.p.digDown':  {armL: 0.9, armR: 0.7, elbowL: 0.2, elbowR: 0.3, legL: -0.4, kneeL: 0.4, legR: 0.5, kneeR: 0.6, bend: 0.42, dy: 6, sy: 0.9},
  'gridrone.p.wave1':    {armL: 0.2, armR: 2.7, elbowR: 0.7, footL: 0.1, dy: -1},
  'gridrone.p.wave2':    {armL: 0.2, armR: 2.5, elbowR: -0.4, footL: 0.1, dy: -1},
  'gridrone.p.offer':    {armL: 1.5, armR: 1.7, elbowL: 0.4, elbowR: 0.2, legL: -0.2, legR: 0.3, bend: 0.14, dy: 1},
  'gridrone.p.toss2':    {armL: 0.4, armR: 2.6, elbowR: 0.2, footL: 0.3, bend: -0.06, dy: -3, sy: 1.04}
}, acts: {
  'gridrone.launch': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🚀 Pip in both hands, crouch, TOSS it up, watch it rise, settle with the remote', beats: [
    {pose: 'gridrone.p.hold', face: 'happy', ms: 60}, {pose: 'gridrone.p.crouch', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'gridrone.p.toss', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.look', face: 'happy', ms: 260, ease: 'cubicOut'}, {pose: 'gridrone.p.hold', face: 'happy', ms: 160}]},
  'gridrone.spot': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '👀 lean in, squint, POINT "there!", nod', beats: [
    {pose: 'gridrone.p.look', face: 'neutral', ms: 50}, {pose: 'gridrone.p.squint', face: 'determined', ms: 120, ease: 'cubicOut'},
    {pose: 'gridrone.p.point', face: 'joy', ms: 80, contact: true, marks: ['exclaim']},
    {pose: 'gridrone.p.point', face: 'happy', ms: 200}, {pose: 'gridrone.p.stand', face: 'happy', ms: 140}]},
  'gridrone.radio': {tags: ['beat'], share: true, ride: 'keep', about: '📻 hand to the headset, lean to the mic, SPEAK the code, wait', beats: [
    {pose: 'gridrone.p.stand', face: 'neutral', ms: 40}, {pose: 'gridrone.p.mic', face: 'determined', ms: 200, ease: 'cubicOut'},
    {pose: 'gridrone.p.speak', face: 'happy', ms: 90, contact: true},
    {pose: 'gridrone.p.mic', face: 'neutral', ms: 300}, {pose: 'gridrone.p.stand', face: 'neutral', ms: 140}]},
  'gridrone.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 the pin pops! crouch, burst up, fists high', beats: [
    {pose: 'gridrone.p.stand', face: 'happy', ms: 30}, {pose: 'gridrone.p.crouch', face: 'determined', ms: 120},
    {pose: 'gridrone.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'gridrone.p.stand', face: 'happy', ms: 160}]},
  'gridrone.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🤔 "nothing there" — head scratch, shrug, look again', beats: [
    {pose: 'gridrone.p.stand', face: 'neutral', ms: 30}, {pose: 'gridrone.p.look', face: 'neutral', ms: 90},
    {pose: 'gridrone.p.scratch', face: 'embarrassed', ms: 100, contact: true},
    {pose: 'gridrone.p.shrug', face: 'neutral', ms: 280, ease: 'cubicOut'}, {pose: 'gridrone.p.stand', face: 'determined', ms: 160}]},
  'gridrone.unroll': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '📜 gd-r3a: kneel, UNROLL Mira\'s note, read it, grin + hold it up', beats: [
    {pose: 'gridrone.p.stand', face: 'happy', ms: 30}, {pose: 'gridrone.p.kneel', face: 'determined', ms: 150, ease: 'cubicOut'},
    {pose: 'gridrone.p.unroll', face: 'surprised', ms: 90, contact: true, marks: ['exclaim']},
    {pose: 'gridrone.p.read', face: 'happy', ms: 260}, {pose: 'gridrone.p.holdup', face: 'joy', ms: 200, ease: 'cubicOut'}, {pose: 'gridrone.p.stand', face: 'happy', ms: 140}]},
  'gridrone.chest': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎁 gd-r3a: crouch, grab the lid, LIFT the chest open, burst up, fists high', beats: [
    {pose: 'gridrone.p.stand', face: 'happy', ms: 30}, {pose: 'gridrone.p.crouch', face: 'determined', ms: 140},
    {pose: 'gridrone.p.lift', face: 'surprised', ms: 100, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.burst', face: 'star-eyes', ms: 160, ease: 'cubicOut'}, {pose: 'gridrone.p.fist', face: 'joy', ms: 260, ease: 'backOut'}, {pose: 'gridrone.p.stand', face: 'happy', ms: 160}]},
  /* gd-r3b1 🧭 Expeditions — Gridrone's own versions (📨 🎬 Motion makes shared travel / dig / dive / climb acts; Gridrone switches when they ship) */
  'gridrone.row': {tags: ['beat'], share: true, ride: 'keep', about: '🚣 gd-r3b1: sit in the Inkpot, REACH forward, PULL the oars (the stroke), glide, reach again', beats: [
    {pose: 'gridrone.p.rowReach', face: 'determined', ms: 60}, {pose: 'gridrone.p.rowReach', face: 'determined', ms: 140, ease: 'cubicOut'},
    {pose: 'gridrone.p.rowPull', face: 'happy', ms: 120, contact: true},
    {pose: 'gridrone.p.rowPull', face: 'happy', ms: 200}, {pose: 'gridrone.p.rowReach', face: 'determined', ms: 220, ease: 'cubicOut'}]},
  'gridrone.look': {tags: ['beat'], share: true, ride: 'keep', about: '🔍 gd-r3b1: step in, lean close, hand to the brow, POINT at what she found, nod', beats: [
    {pose: 'gridrone.p.stand', face: 'neutral', ms: 40}, {pose: 'gridrone.p.lean', face: 'determined', ms: 200, ease: 'cubicOut'},
    {pose: 'gridrone.p.peer', face: 'surprised', ms: 90, contact: true, marks: ['exclaim']},
    {pose: 'gridrone.p.peer', face: 'happy', ms: 260}, {pose: 'gridrone.p.stand', face: 'happy', ms: 160}]},
  'gridrone.push': {tags: ['beat'], share: true, ride: 'keep', about: '🚪 gd-r3b1: hands on the stone door, brace the feet, SHOVE (the door rumbles), hold, step back', beats: [
    {pose: 'gridrone.p.stand', face: 'determined', ms: 40}, {pose: 'gridrone.p.brace', face: 'determined', ms: 200, ease: 'cubicOut'},
    {pose: 'gridrone.p.shove', face: 'surprised', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.shove', face: 'determined', ms: 280}, {pose: 'gridrone.p.stand', face: 'joy', ms: 180, ease: 'cubicOut'}]},
  'gridrone.torch': {tags: ['beat'], share: true, ride: 'keep', about: '🔦 gd-r3b1: strike the flint, the torch LIGHTS, hold it high, step inside', beats: [
    {pose: 'gridrone.p.stand', face: 'neutral', ms: 40}, {pose: 'gridrone.p.strike', face: 'determined', ms: 180, ease: 'cubicOut'},
    {pose: 'gridrone.p.torchUp', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.torchUp', face: 'happy', ms: 240}, {pose: 'gridrone.p.step', face: 'determined', ms: 200, ease: 'cubicOut'}]},
  'gridrone.dive': {tags: ['beat'], share: true, ride: 'keep', about: '🤿 gd-r3b1: mask on, crouch on the Inkpot\'s edge, arms up, DIVE (splash), swim down', beats: [
    {pose: 'gridrone.p.stand', face: 'determined', ms: 40}, {pose: 'gridrone.p.crouch', face: 'determined', ms: 170, ease: 'cubicOut'},
    {pose: 'gridrone.p.dive', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.swim', face: 'happy', ms: 260, ease: 'cubicOut'}, {pose: 'gridrone.p.swim', face: 'determined', ms: 200}]},
  'gridrone.pull': {tags: ['beat'], share: true, ride: 'keep', about: '🪝 gd-r3b1: grab the rope, lean back, HEAVE (the box comes up), heave again, grin', beats: [
    {pose: 'gridrone.p.stand', face: 'determined', ms: 40}, {pose: 'gridrone.p.grab', face: 'determined', ms: 180, ease: 'cubicOut'},
    {pose: 'gridrone.p.heave', face: 'surprised', ms: 100, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.grab', face: 'determined', ms: 180}, {pose: 'gridrone.p.heave', face: 'joy', ms: 260, ease: 'backOut'}]},
  /* gd-r3b2 */
  'gridrone.climb': {tags: ['beat'], share: true, ride: 'keep', about: '🧗 gd-r3b2: crouch, REACH up the slope, PULL up (the step), reach again, stand tall', beats: [
    {pose: 'gridrone.p.stand', face: 'determined', ms: 40}, {pose: 'gridrone.p.reachUp', face: 'determined', ms: 180, ease: 'cubicOut'},
    {pose: 'gridrone.p.pullUp', face: 'surprised', ms: 100, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.reachUp', face: 'determined', ms: 200}, {pose: 'gridrone.p.stand', face: 'joy', ms: 180, ease: 'cubicOut'}]},
  'gridrone.dig': {tags: ['beat'], share: true, ride: 'keep', about: '⛏️ gd-r3b2: shovel up high, DIG down (clunk = the contact), heave sand away, dig again, peek in', beats: [
    {pose: 'gridrone.p.stand', face: 'determined', ms: 40}, {pose: 'gridrone.p.digUp', face: 'determined', ms: 170, ease: 'cubicOut'},
    {pose: 'gridrone.p.digDown', face: 'surprised', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.digUp', face: 'determined', ms: 170}, {pose: 'gridrone.p.digDown', face: 'happy', ms: 200}, {pose: 'gridrone.p.peer', face: 'joy', ms: 200, ease: 'cubicOut'}]},
  'gridrone.wave': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '👋 gd-r3b2: hand up, WAVE hello (left-right), wave again, grin', beats: [
    {pose: 'gridrone.p.stand', face: 'happy', ms: 40}, {pose: 'gridrone.p.wave1', face: 'happy', ms: 160, ease: 'cubicOut'},
    {pose: 'gridrone.p.wave2', face: 'joy', ms: 110, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.wave1', face: 'joy', ms: 140}, {pose: 'gridrone.p.wave2', face: 'happy', ms: 140}, {pose: 'gridrone.p.stand', face: 'happy', ms: 160}]},
  'gridrone.give': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🎁 gd-r3b2: hold the shiny button out, step in, TOSS it gently up to the nest, watch, smile', beats: [
    {pose: 'gridrone.p.stand', face: 'happy', ms: 40}, {pose: 'gridrone.p.offer', face: 'determined', ms: 200, ease: 'cubicOut'},
    {pose: 'gridrone.p.toss2', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.look', face: 'happy', ms: 260, ease: 'cubicOut'}, {pose: 'gridrone.p.stand', face: 'happy', ms: 160}]}
}, pools: {'gridrone': ['gridrone.launch', 'gridrone.spot', 'gridrone.radio', 'gridrone.cheer', 'gridrone.oops', 'gridrone.unroll', 'gridrone.chest', 'gridrone.row', 'gridrone.look', 'gridrone.push', 'gridrone.torch', 'gridrone.dive', 'gridrone.pull', 'gridrone.climb', 'gridrone.dig', 'gridrone.wave', 'gridrone.give']}},
{by: '🛸 Gridrone chat', block: 'gridrone', game: 'gridrone', date: '2026-12-11'});
/* mo-55 🎬 Motion — Gridrone 🧭 Expedition rescue acts (the scout in the Inkpot / at the cave mouth). One contact each:
   🛟 throwRing = the ring leaves the hand · 🚣 towRope = the first big oar stroke with the line tied on · 🪢 ropeDown = the rope goes tight (they grabbed it) */
Acting.add({poses: {
  'gridrone.p.ringHold':  {armL: 1.0, armR: 1.1, elbowL: 1.3, elbowR: 1.2, bend: 0.04},
  'gridrone.p.ringWind':  {armL: 0.8, armR: -0.7, elbowL: 0.6, elbowR: 0.8, bend: -0.2, rot: -0.08, legL: -0.2, legR: 0.3},
  'gridrone.p.ringThrow': {armL: 0.5, armR: 2.1, elbowL: 0.2, elbowR: -0.05, bend: 0.3, rot: 0.06, legL: -0.4, legR: 0.5, kneeR: 0.3, dy: 1},
  'gridrone.p.ringWatch': {armL: 0.3, armR: 1.6, elbowR: 0.1, bend: 0.16, footL: 0.1},
  'gridrone.p.ringPay':   {armL: 1.3, armR: 1.4, elbowL: 0.7, elbowR: 0.6, bend: 0.1},
  'gridrone.p.towTie':    {legL: 0.9, kneeL: 1.2, legR: 0.9, kneeR: 1.2, armL: 1.1, armR: 0.9, elbowL: 0.5, elbowR: 0.9, bend: 0.42, dy: 8, sy: 0.88},
  'gridrone.p.towStrain': {legL: 0.9, kneeL: 1.2, legR: 0.9, kneeR: 1.2, armL: 0.8, armR: 0.8, elbowL: 1.95, elbowR: 1.95, bend: -0.32, dy: 8, sy: 0.86, sx: 1.04},
  'gridrone.p.ropeKneel': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: 1.3, armR: 1.5, elbowL: 0.3, elbowR: 0.2, dy: 6, sy: 0.84, sx: 1.1, bend: 0.24},
  'gridrone.p.ropeFeed1': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: 1.7, armR: 1.0, elbowL: 0.4, elbowR: 0.2, dy: 6, sy: 0.84, sx: 1.1, bend: 0.28},
  'gridrone.p.ropeFeed2': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: 1.0, armR: 1.7, elbowL: 0.2, elbowR: 0.4, dy: 6, sy: 0.84, sx: 1.1, bend: 0.28},
  'gridrone.p.ropeBrace': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: 1.3, armR: 1.2, elbowL: 1.4, elbowR: 1.5, dy: 6, sy: 0.84, sx: 1.1, bend: -0.2},
  'gridrone.p.ropeCall':  {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: 1.3, armR: 2.0, elbowL: 0.8, elbowR: 2.0, dy: 6, sy: 0.84, sx: 1.1, bend: 0.22}
}, acts: {
  'gridrone.throwRing': {tags: ['beat'], share: true, ride: 'keep', about: '🛟 mo-55: ring at the chest, swing it BACK, THROW (the ring flies), watch it land, pay out the line', beats: [
    {pose: 'gridrone.p.ringHold', face: 'determined', ms: 100}, {pose: 'gridrone.p.ringWind', face: 'determined', ms: 270, ease: 'cubicOut'},
    {pose: 'gridrone.p.ringThrow', face: 'joy', ms: 130, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.ringWatch', face: 'surprised', ms: 420, ease: 'cubicOut'}, {pose: 'gridrone.p.ringPay', face: 'happy', ms: 320}]},
  'gridrone.towRope': {tags: ['beat'], share: true, ride: 'keep', about: '🚣 mo-55: tie the tow line on, grab the oars, PULL hard (the line goes tight), strain, pull again', beats: [
    {pose: 'gridrone.p.towTie', face: 'determined', ms: 190}, {pose: 'gridrone.p.rowReach', face: 'determined', ms: 240, ease: 'cubicOut'},
    {pose: 'gridrone.p.towStrain', face: 'surprised', ms: 160, contact: true, marks: ['sparkles']},
    {pose: 'gridrone.p.rowReach', face: 'determined', ms: 320, ease: 'cubicOut'}, {pose: 'gridrone.p.rowPull', face: 'happy', ms: 350}]},
  'gridrone.ropeDown': {tags: ['beat'], share: true, ride: 'keep', about: '🪢 mo-55: kneel at the edge, feed the rope down hand over hand, it goes TIGHT (they grabbed it), brace, call "hold on!"', beats: [
    {pose: 'gridrone.p.ropeKneel', face: 'determined', ms: 100}, {pose: 'gridrone.p.ropeFeed1', face: 'determined', ms: 240, ease: 'cubicOut'},
    {pose: 'gridrone.p.ropeFeed2', face: 'determined', ms: 190},
    {pose: 'gridrone.p.ropeBrace', face: 'surprised', ms: 140, contact: true, marks: ['exclaim']},
    {pose: 'gridrone.p.ropeCall', face: 'happy', ms: 420, ease: 'cubicOut'}]}
}}, {by: '🎬 Motion chat (mo-55)', block: 'gridrone', game: 'gridrone', date: '2026-12-12'});
// 🎭 BLOCK gridrone END

// 🎭 BLOCK creatursue (🔭 Creatursue chat · 🔭 creatursue) START
// ⭐ Star Catch = the 🧩 GameStarter demo (🧱 B4a, 2026-11-18) — the avatar's actions on the 🎬 beat timeline. A NEW game copies this block
// (new_game.py renames `starter.` → `<game>.`) and changes poses / times, keeping the beat names. ready → anticipation → contact → follow → settle.
// CONTACT = the moment the game scores: the star reaches the hands (catch) · the top of the leap (big star) · the rain drop lands (oops).
Acting.add({poses: {
  'creatursue.p.stand':  {armL: 0.15, armR: 0.15},
  'creatursue.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'creatursue.p.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'creatursue.p.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'creatursue.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'creatursue.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'creatursue.p.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'creatursue.p.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'creatursue.p.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'creatursue.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'creatursue.p.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'creatursue.p.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'creatursue.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'creatursue.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'creatursue.catch': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '⭐ eyes up, reaches, snatches a falling star, hugs it', beats: [
    {pose: 'creatursue.p.look', face: 'happy', ms: 40}, {pose: 'creatursue.p.reach', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'creatursue.p.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'creatursue.p.hug', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'creatursue.p.stand', face: 'happy', ms: 140}]},
  'creatursue.leap': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🌟 crouch, leap, grab the big star at the top, land squash', beats: [
    {pose: 'creatursue.p.crouch', face: 'determined', ms: 90}, {pose: 'creatursue.p.launch', face: 'determined', ms: 150, ease: 'quartOut'},
    {pose: 'creatursue.p.apex', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'creatursue.p.land', face: 'happy', ms: 200, ease: 'bounceOut'}, {pose: 'creatursue.p.stand', face: 'happy', ms: 120}]},
  'creatursue.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🌧️ a rain drop lands on the head — flinch, splat, dizzy', beats: [
    {pose: 'creatursue.p.stand', face: 'neutral', ms: 20}, {pose: 'creatursue.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'creatursue.p.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'creatursue.p.daze', face: 'dizzy', ms: 420, ease: 'cubicOut'}, {pose: 'creatursue.p.stand', face: 'embarrassed', ms: 160}]},
  'creatursue.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 goal! crouch, burst up, fists high', beats: [
    {pose: 'creatursue.p.stand', face: 'happy', ms: 30}, {pose: 'creatursue.p.crouch', face: 'determined', ms: 120},
    {pose: 'creatursue.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'creatursue.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'creatursue.p.stand', face: 'happy', ms: 160}]}
}, pools: {'creatursue': ['creatursue.catch', 'creatursue.leap', 'creatursue.oops', 'creatursue.cheer']}},
{by: '🔭 Creatursue chat', block: 'creatursue', game: 'creatursue', date: '2026-12-18'});
// 🎭 BLOCK creatursue END

// 🎭 BLOCK glowkeep (🏮 Glowkeep TD chat · 🏮 glowkeep) START
// ⭐ Star Catch = the 🧩 GameStarter demo (🧱 B4a, 2026-11-18) — the avatar's actions on the 🎬 beat timeline. A NEW game copies this block
// (new_game.py renames `starter.` → `<game>.`) and changes poses / times, keeping the beat names. ready → anticipation → contact → follow → settle.
// CONTACT = the moment the game scores: the star reaches the hands (catch) · the top of the leap (big star) · the rain drop lands (oops).
Acting.add({poses: {
  'glowkeep.p.stand':  {armL: 0.15, armR: 0.15},
  'glowkeep.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'glowkeep.p.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'glowkeep.p.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'glowkeep.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'glowkeep.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'glowkeep.p.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'glowkeep.p.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'glowkeep.p.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'glowkeep.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'glowkeep.p.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'glowkeep.p.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'glowkeep.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'glowkeep.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'glowkeep.catch': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '⭐ eyes up, reaches, snatches a falling star, hugs it', beats: [
    {pose: 'glowkeep.p.look', face: 'happy', ms: 40}, {pose: 'glowkeep.p.reach', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'glowkeep.p.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'glowkeep.p.hug', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'glowkeep.p.stand', face: 'happy', ms: 140}]},
  'glowkeep.leap': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🌟 crouch, leap, grab the big star at the top, land squash', beats: [
    {pose: 'glowkeep.p.crouch', face: 'determined', ms: 90}, {pose: 'glowkeep.p.launch', face: 'determined', ms: 150, ease: 'quartOut'},
    {pose: 'glowkeep.p.apex', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'glowkeep.p.land', face: 'happy', ms: 200, ease: 'bounceOut'}, {pose: 'glowkeep.p.stand', face: 'happy', ms: 120}]},
  'glowkeep.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🌧️ a rain drop lands on the head — flinch, splat, dizzy', beats: [
    {pose: 'glowkeep.p.stand', face: 'neutral', ms: 20}, {pose: 'glowkeep.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'glowkeep.p.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'glowkeep.p.daze', face: 'dizzy', ms: 420, ease: 'cubicOut'}, {pose: 'glowkeep.p.stand', face: 'embarrassed', ms: 160}]},
  'glowkeep.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 goal! crouch, burst up, fists high', beats: [
    {pose: 'glowkeep.p.stand', face: 'happy', ms: 30}, {pose: 'glowkeep.p.crouch', face: 'determined', ms: 120},
    {pose: 'glowkeep.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'glowkeep.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'glowkeep.p.stand', face: 'happy', ms: 160}]}
}, pools: {'glowkeep': ['glowkeep.catch', 'glowkeep.leap', 'glowkeep.oops', 'glowkeep.cheer']}},
{by: '🏮 Glowkeep TD chat', block: 'glowkeep', game: 'glowkeep', date: '2026-12-18'});
// 🎭 BLOCK glowkeep END

// 🎭 BLOCK globearth (🌋 Globearth chat · 🌋 globearth) START
// ge-r1: the young geologist at the workshop globe. CONTACT = the moment the game reacts: the flag touches the globe (point) · the place lights up (found) · "not here" (oops) · the big win (cheer).
Acting.add({poses: {
  'globearth.p.stand':  {armL: 0.15, armR: 0.15},
  'globearth.p.think':  {armL: 0.35, armR: 1.55, elbowL: 0.2, elbowR: 1.9, bend: 0.05, sy: 0.99},
  'globearth.p.wind':   {armL: 0.4, armR: -0.5, elbowL: 0.4, elbowR: 0.5, legL: 0.15, legR: -0.2, bend: -0.12, sy: 0.96, sx: 1.03},
  'globearth.p.plant':  {armL: -0.3, armR: 1.75, elbowL: 0.3, elbowR: -0.05, legL: 0.3, kneeL: 0.35, legR: -0.35, bend: 0.2, dy: 2, sy: 0.98},
  'globearth.p.hold':   {armL: 0.3, armR: 1.6, elbowL: 0.9, elbowR: 0.05, legL: 0.2, legR: -0.2, bend: 0.1},
  'globearth.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'globearth.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'globearth.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04},
  'globearth.p.pump':   {armL: 0.5, armR: 2.7, elbowL: 1.4, elbowR: 0.9, kneeL: 0.2, kneeR: 0.2, dy: -5, sy: 1.05, sx: 0.97},
  'globearth.p.slump':  {armL: 0.1, armR: 0.1, elbowL: 0.1, elbowR: 0.1, kneeL: 0.3, kneeR: 0.3, bend: 0.25, dy: 4, sy: 0.92, sx: 1.04},
  'globearth.p.scratch': {armL: 0.2, armR: 2.6, elbowL: 0.2, elbowR: 1.7, bend: -0.06, rot: 0.05}
}, acts: {
  'globearth.point': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🚩 thinks, swings back, plants the flag on the globe', beats: [
    {pose: 'globearth.p.think', face: 'determined', ms: 70}, {pose: 'globearth.p.wind', face: 'determined', ms: 110, ease: 'cubicOut'},
    {pose: 'globearth.p.plant', face: 'joy', ms: 70, contact: true}, {pose: 'globearth.p.hold', face: 'happy', ms: 240, ease: 'backOut'}, {pose: 'globearth.p.stand', face: 'happy', ms: 160}]},
  'globearth.found': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '✨ the place lights up: dip, fist pump, proud', beats: [
    {pose: 'globearth.p.crouch', face: 'determined', ms: 110}, {pose: 'globearth.p.pump', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'globearth.p.hold', face: 'star-eyes', ms: 300, ease: 'backOut'}, {pose: 'globearth.p.stand', face: 'happy', ms: 180}]},
  'globearth.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🤔 not here: shoulders drop, then scratches the head and thinks again', beats: [
    {pose: 'globearth.p.stand', face: 'neutral', ms: 40}, {pose: 'globearth.p.slump', face: 'embarrassed', ms: 110, contact: true, ease: 'cubicOut'},
    {pose: 'globearth.p.scratch', face: 'embarrassed', ms: 380, ease: 'backOut'}, {pose: 'globearth.p.think', face: 'determined', ms: 220}, {pose: 'globearth.p.stand', face: 'happy', ms: 140}]},
  'globearth.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 the Earth wakes up: crouch, burst up, fists high', beats: [
    {pose: 'globearth.p.stand', face: 'happy', ms: 30}, {pose: 'globearth.p.crouch', face: 'determined', ms: 120},
    {pose: 'globearth.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'globearth.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'globearth.p.stand', face: 'happy', ms: 160}]}
}, pools: {'globearth': ['globearth.point', 'globearth.found', 'globearth.oops', 'globearth.cheer']}},
{by: '🌋 Globearth chat', block: 'globearth', game: 'globearth', date: '2026-12-23'});
// 🎭 BLOCK globearth END

// 🎭 BLOCK numbrew (🧪 Numbrew 24 chat · 🧪 numbrew) START
// 🧪 Numbrew 24 (nb-r1, 2026-12-23) — the helper barista at the cave counter. ready → anticipation → contact → follow → settle, contact = the brew lands.
// Small moves on purpose: the player looks at the equation, the avatar only answers. The big one is serve (a perfect 24).
Acting.add({poses: {
  'numbrew.p.stand': {armL: 0.2, armR: 0.2, elbowL: 0.25, elbowR: 0.25},
  'numbrew.p.lift':  {armL: 0.7, armR: 2.5, elbowL: 0.9, elbowR: 0.5, bend: -0.06, sy: 1.03, dy: -2},
  'numbrew.p.tip':   {armL: 1.1, armR: 2.0, elbowL: 1.2, elbowR: -0.3, bend: 0.12, rot: 0.05, sy: 0.98},
  'numbrew.p.drip':  {armL: 1.1, armR: 2.2, elbowL: 1.2, elbowR: 0.1, bend: 0.06, sy: 1.01},
  'numbrew.p.hug':   {armL: 1.2, armR: 1.2, elbowL: 1.7, elbowR: 1.7, kneeL: 0.25, kneeR: 0.25, dy: 2, sy: 0.95, sx: 1.04},
  'numbrew.p.up':    {armL: 2.3, armR: 2.3, elbowL: 1.2, elbowR: 1.2, dy: -4, sy: 1.05, sx: 0.97, rot: 0.06},
  'numbrew.p.down':  {armL: 1.4, armR: 1.4, elbowL: 1.5, elbowR: 1.5, dy: 2, sy: 0.95, sx: 1.04, rot: -0.06},
  'numbrew.p.sniff': {armL: 0.5, armR: 1.7, elbowL: 0.4, elbowR: 1.9, bend: 0.16, sy: 1.02},
  'numbrew.p.back':  {armL: 1.0, armR: 1.5, elbowL: 0.9, elbowR: 1.4, bend: -0.2, sy: 1.0},
  'numbrew.p.shrug': {armL: 1.1, armR: 1.1, elbowL: 1.3, elbowR: 1.3, dy: -1, sy: 1.02, rot: 0.04},
  'numbrew.p.crouch':{legL: 0.4, kneeL: 0.8, legR: -0.4, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 1.4, elbowR: 1.4, dy: 5, sy: 0.86, sx: 1.09, bend: 0.14},
  'numbrew.p.toast': {armL: 1.0, armR: 3.0, elbowL: 1.2, elbowR: -0.1, footL: 0.4, footR: 0.4, dy: -9, sy: 1.09, sx: 0.94},
  'numbrew.p.proud': {armL: 1.3, armR: 2.9, elbowL: 1.6, elbowR: 0.3, dy: -2, sy: 1.03}
}, acts: {
  'numbrew.pour': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🧪 lifts a brew, tips it, waits for the last drip', beats: [
    {pose: 'numbrew.p.stand', face: 'neutral', ms: 30}, {pose: 'numbrew.p.lift', face: 'determined', ms: 130, ease: 'cubicOut'},
    {pose: 'numbrew.p.tip', face: 'happy', ms: 110, contact: true}, {pose: 'numbrew.p.drip', face: 'happy', ms: 200, ease: 'backOut'}, {pose: 'numbrew.p.stand', face: 'happy', ms: 160}]},
  'numbrew.stir': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '🌀 hugs the shaker, one shake up, one shake down', beats: [
    {pose: 'numbrew.p.hug', face: 'determined', ms: 90}, {pose: 'numbrew.p.up', face: 'determined', ms: 90, ease: 'cubicOut'},
    {pose: 'numbrew.p.down', face: 'joy', ms: 90, contact: true}, {pose: 'numbrew.p.up', face: 'joy', ms: 100}, {pose: 'numbrew.p.stand', face: 'happy', ms: 160}]},
  'numbrew.sniff': {tags: ['think', 'beat'], share: true, ride: 'keep', about: '👃 leans in, sniffs: not quite 24, a friendly shrug', beats: [
    {pose: 'numbrew.p.stand', face: 'neutral', ms: 40}, {pose: 'numbrew.p.sniff', face: 'neutral', ms: 170, ease: 'cubicOut'},
    {pose: 'numbrew.p.sniff', face: 'surprised', ms: 90, contact: true}, {pose: 'numbrew.p.shrug', face: 'embarrassed', ms: 240, ease: 'backOut'}, {pose: 'numbrew.p.stand', face: 'happy', ms: 160}]},
  'numbrew.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🫧 the fizz jumps up: lean back, blink, shrug', beats: [
    {pose: 'numbrew.p.stand', face: 'neutral', ms: 20}, {pose: 'numbrew.p.back', face: 'shock', ms: 80, contact: true, marks: ['exclaim']},
    {pose: 'numbrew.p.shrug', face: 'embarrassed', ms: 240, ease: 'backOut'}, {pose: 'numbrew.p.stand', face: 'happy', ms: 160}]},
  'numbrew.serve': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🏆 pure gold! crouch, raise the glass high, proud', beats: [
    {pose: 'numbrew.p.sniff', face: 'surprised', ms: 160}, {pose: 'numbrew.p.crouch', face: 'determined', ms: 150},
    {pose: 'numbrew.p.toast', face: 'joy', ms: 110, contact: true, marks: ['sparkles']}, {pose: 'numbrew.p.proud', face: 'star-eyes', ms: 620, ease: 'backOut'}, {pose: 'numbrew.p.stand', face: 'happy', ms: 200}]}
}, pools: {'numbrew': ['numbrew.pour', 'numbrew.stir', 'numbrew.sniff', 'numbrew.oops', 'numbrew.serve']}},
{by: '🧪 Numbrew 24 chat', block: 'numbrew', game: 'numbrew', date: '2026-12-23'});
// 🎭 BLOCK numbrew END

// 🎭 BLOCK pultrick (🪝 Pultrick chat) START
// 🪝 Pultrick (pul-r1, 2026-12-23) — the rig builder's actions on the 🎬 beat timeline. Side view, facing right (the rope hangs in front of the hands).
// CONTACT = the moment the game moves: the wheel clicks on its hook (place) · the rope starts to run (pull) · the crank bites (crank) · the feet slip (strain) · the load bonks down (crack) · fists up (win).
Acting.add({poses: {
  'pultrick.p.stand':  {armL: 0.3, armR: 0.35, elbowL: 0.2, elbowR: 0.2},
  'pultrick.p.dip':    {kneeL: 0.35, kneeR: 0.35, legL: 0.15, legR: -0.15, armL: 0.6, armR: 0.7, elbowL: 0.7, elbowR: 0.7, dy: 2, sy: 0.96},
  'pultrick.p.hang':   {armL: 2.55, armR: 2.8, elbowL: 0.1, elbowR: 0.1, footL: 0.4, footR: 0.4, dy: -3, sy: 1.04},
  'pultrick.p.high':   {armL: 2.05, armR: 2.55, elbowL: 0.2, elbowR: 0.15, legL: 0.2, legR: -0.15, bend: 0.04, sy: 1.02},
  'pultrick.p.grip':   {armL: 1.95, armR: 2.4, elbowL: 0.4, elbowR: 0.35, legL: 0.25, legR: -0.2, kneeL: 0.15, kneeR: 0.15, bend: 0.02},
  'pultrick.p.haul':   {armL: 0.75, armR: 1.2, elbowL: 0.75, elbowR: 0.6, legL: 0.4, legR: -0.25, kneeL: 0.5, kneeR: 0.4, bend: -0.1, dy: 3, sy: 0.96},
  'pultrick.p.low':    {armL: 0.55, armR: 0.95, elbowL: 0.7, elbowR: 0.6, legL: 0.35, legR: -0.25, kneeL: 0.4, kneeR: 0.35, bend: -0.06, dy: 2, sy: 0.97},
  'pultrick.p.crankU': {armL: 1.15, armR: 1.75, elbowL: 0.5, elbowR: 0.45, legL: 0.25, legR: -0.2, kneeL: 0.15, kneeR: 0.15, bend: 0.06, rot: -0.05, dy: -2},
  'pultrick.p.crankF': {armL: 1.1, armR: 1.35, elbowL: 0.4, elbowR: 0.2, legL: 0.3, legR: -0.2, kneeL: 0.25, kneeR: 0.2, bend: 0.12, rot: 0.05},
  'pultrick.p.crankD': {armL: 0.8, armR: 0.8, elbowL: 0.5, elbowR: 0.4, legL: 0.35, legR: -0.2, kneeL: 0.4, kneeR: 0.3, bend: 0.12, dy: 2, sy: 0.97},
  'pultrick.p.crankB': {armL: 0.85, armR: 1.0, elbowL: 0.8, elbowR: 0.95, legL: 0.25, legR: -0.2, kneeL: 0.25, kneeR: 0.2, bend: 0.02, rot: 0.03, dy: -2},
  'pultrick.p.scoop':  {armL: 0.75, armR: 1.0, elbowL: 0.15, elbowR: 0.15, legL: 0.35, legR: -0.25, kneeL: 0.5, kneeR: 0.4, bend: 0.3, dy: 3, sy: 0.96},
  'pultrick.p.bite':   {armL: 0.85, armR: 1.1, elbowL: 0.3, elbowR: 0.3, legL: 0.35, legR: -0.25, kneeL: 0.4, kneeR: 0.35, bend: 0.22, dy: 2, sy: 0.97},
  'pultrick.p.chest':  {armL: 1.25, armR: 1.6, elbowL: 0.95, elbowR: 0.85, legL: 0.25, legR: -0.25, kneeL: 0.1, kneeR: 0.15, bend: -0.12, sy: 1.02},
  'pultrick.p.climbL': {armL: 2.8, armR: 1.7, elbowL: 0.2, elbowR: 0.8, legL: 0.1, legR: 0.9, kneeL: 0.1, kneeR: 1.1, bend: 0.06},
  'pultrick.p.climbR': {armL: 1.7, armR: 2.8, elbowL: 0.8, elbowR: 0.2, legL: 0.9, legR: 0.1, kneeL: 1.1, kneeR: 0.1, bend: 0.06, dy: -2},
  'pultrick.p.lean':   {armL: 1.7, armR: 2.0, elbowL: 0.15, elbowR: 0.15, legL: 0.55, legR: 0.2, kneeL: 0.2, kneeR: 0.5, bend: -0.16, rot: -0.12, dy: 1},
  'pultrick.p.slip':   {armL: 1.9, armR: 2.2, elbowL: 0.1, elbowR: 0.1, legL: 0.7, legR: 0.45, kneeL: 0.1, kneeR: 0.3, footL: -0.3, rot: -0.2, dy: 3},
  'pultrick.p.duck':   {armL: 2.2, armR: 2.4, elbowL: 1.2, elbowR: 1.2, kneeL: 0.6, kneeR: 0.6, legL: 0.3, legR: -0.3, bend: 0.14, dy: 4, sy: 0.9},
  'pultrick.p.peek':   {armL: 1.4, armR: 1.6, elbowL: 1.3, elbowR: 1.3, kneeL: 0.3, kneeR: 0.3, legL: 0.15, legR: -0.15, bend: 0.06, dy: 1, sy: 0.97},
  'pultrick.p.crouch': {legL: 0.4, kneeL: 0.8, legR: -0.4, kneeR: 0.8, armL: -0.4, armR: -0.4, elbowL: 0.3, elbowR: 0.3, dy: 5, sy: 0.87, sx: 1.08, bend: 0.12},
  'pultrick.p.burst':  {armL: 2.9, armR: 2.9, elbowL: 0.05, elbowR: 0.05, footL: 0.5, footR: 0.5, dy: -12, sy: 1.08, sx: 0.95},
  'pultrick.p.hopL':  {armL: 2.35, armR: 2.75, elbowL: 0.2, elbowR: 0.1, legL: 0.75, kneeL: 1.1, legR: -0.35, kneeR: 0.75, footR: 0.4, dy: -11, sy: 1.05, sx: 0.97, rot: -0.06},
  'pultrick.p.hopR':  {armL: 2.35, armR: 2.75, elbowL: 0.2, elbowR: 0.1, legR: 0.75, kneeR: 1.1, legL: -0.35, kneeL: 0.75, footL: 0.4, dy: -11, sy: 1.05, sx: 0.97, rot: 0.04},
  'pultrick.p.ride':  {armL: 1.7, armR: 2.1, elbowL: 0.45, elbowR: 0.35, legL: 0.35, kneeL: 0.4, legR: -0.3, kneeR: 0.45, dy: -4, sy: 1.02},
  'pultrick.p.land':  {armL: 0.95, armR: 1.35, elbowL: 0.75, elbowR: 0.6, legL: 0.5, kneeL: 0.8, legR: -0.45, kneeR: 0.8, dy: 4, sy: 0.88, sx: 1.07, bend: 0.03},
  'pultrick.p.dangL': {armL: 2.6, armR: 2.9, elbowL: 0.1, elbowR: 0.05, legL: 0.95, kneeL: 0.5, legR: -0.75, kneeR: 0.9, dy: -11, sy: 1.05, rot: -0.1},
  'pultrick.p.dangR': {armL: 2.6, armR: 2.9, elbowL: 0.1, elbowR: 0.05, legR: 0.95, kneeR: 0.5, legL: -0.75, kneeL: 0.9, dy: -11, sy: 1.05, rot: 0.1},
  'pultrick.p.chestUp': {armL: 1.35, armR: 1.7, elbowL: 0.95, elbowR: 0.85, legL: 0.15, legR: -0.6, kneeR: 1.0, footL: 0.4, bend: -0.1, dy: -6, sy: 1.05},
  'pultrick.p.fist':   {armL: 2.8, armR: 2.8, elbowL: 0.9, elbowR: 0.9, dy: -2, sy: 1.03}
}, acts: {
  'pultrick.place': {tags: ['work', 'beat'], share: true, ride: 'keep', about: '🛞 dips, stretches up and clicks a wheel on its hook', beats: [
    {pose: 'pultrick.p.stand', face: 'happy', ms: 30}, {pose: 'pultrick.p.dip', face: 'determined', ms: 90},
    {pose: 'pultrick.p.hang', face: 'determined', ms: 80, contact: true, marks: ['sparkles']}, {pose: 'pultrick.p.stand', face: 'happy', ms: 200}]},
  'pultrick.pull': {tags: ['work', 'sport', 'happy', 'beat'], share: true, ride: 'keep', about: '🪢 hops up, grabs the rope high and rides it down like a swing (left foot up), springs up again', beats: [
    {pose: 'pultrick.p.hopL', face: 'joy', ms: 70, contact: true}, {pose: 'pultrick.p.ride', face: 'joy', ms: 165}, {pose: 'pultrick.p.land', face: 'happy', ms: 165, ease: 'cubicOut'},
    {pose: 'pultrick.p.ride', face: 'happy', ms: 90}, {pose: 'pultrick.p.hopR', face: 'joy', ms: 100, ease: 'cubicOut'}]},
  'pultrick.pull2': {tags: ['work', 'sport', 'happy', 'beat'], share: true, ride: 'keep', about: '🪢 hops up, grabs the rope high and rides it down like a swing (right foot up), springs up again', beats: [
    {pose: 'pultrick.p.hopR', face: 'joy', ms: 70, contact: true}, {pose: 'pultrick.p.ride', face: 'joy', ms: 165}, {pose: 'pultrick.p.land', face: 'happy', ms: 165, ease: 'cubicOut'},
    {pose: 'pultrick.p.ride', face: 'happy', ms: 90}, {pose: 'pultrick.p.hopL', face: 'joy', ms: 100, ease: 'cubicOut'}]},
  'pultrick.heave': {tags: ['work', 'sport', 'happy', 'beat'], share: true, ride: 'keep', about: '⬆️ from the deck: dips down the rope, springs up with it, one foot kicks back', beats: [
    {pose: 'pultrick.p.scoop', face: 'happy', ms: 60}, {pose: 'pultrick.p.bite', face: 'happy', ms: 60, contact: true},
    {pose: 'pultrick.p.chestUp', face: 'joy', ms: 280, ease: 'cubicOut'}, {pose: 'pultrick.p.chest', face: 'joy', ms: 50}, {pose: 'pultrick.p.scoop', face: 'happy', ms: 140}]},
  'pultrick.pullm': {tags: ['work', 'sport', 'happy', 'beat'], share: true, ride: 'keep', about: '🌙 the same bouncy pull with the feet on the floor (magnet boots on the Moon)', beats: [
    {pose: 'pultrick.p.high', face: 'joy', ms: 70, contact: true}, {pose: 'pultrick.p.grip', face: 'joy', ms: 90}, {pose: 'pultrick.p.haul', face: 'joy', ms: 240, ease: 'cubicOut'}, {pose: 'pultrick.p.grip', face: 'happy', ms: 90}, {pose: 'pultrick.p.high', face: 'joy', ms: 100}]},
  'pultrick.dangle': {tags: ['miss', 'happy', 'beat'], share: true, ride: 'keep', about: '🙃 the load is too heavy: hangs on the rope and the legs run in the air, lands, giggles', beats: [
    {pose: 'pultrick.p.dangL', face: 'shock', ms: 110, contact: true, marks: ['exclaim']}, {pose: 'pultrick.p.dangR', face: 'joy', ms: 150}, {pose: 'pultrick.p.dangL', face: 'joy', ms: 150}, {pose: 'pultrick.p.dangR', face: 'joy', ms: 150},
    {pose: 'pultrick.p.dangL', face: 'joy', ms: 150}, {pose: 'pultrick.p.land', face: 'happy', ms: 150}, {pose: 'pultrick.p.stand', face: 'embarrassed', ms: 200}]},
  'pultrick.climb': {tags: ['work', 'beat'], share: true, ride: 'keep', about: '🪜 up the ladder, one hand and one foot at a time', beats: [
    {pose: 'pultrick.p.climbL', face: 'determined', ms: 90}, {pose: 'pultrick.p.climbR', face: 'determined', ms: 130, contact: true}, {pose: 'pultrick.p.climbL', face: 'happy', ms: 130}]},
  'pultrick.crank': {tags: ['work', 'beat'], share: true, ride: 'keep', about: '⚙️ turns the winch handle once round with a little dance', beats: [
    {pose: 'pultrick.p.crankU', face: 'happy', ms: 30}, {pose: 'pultrick.p.crankF', face: 'joy', ms: 120, contact: true},
    {pose: 'pultrick.p.crankD', face: 'joy', ms: 140}, {pose: 'pultrick.p.crankB', face: 'happy', ms: 140}, {pose: 'pultrick.p.crankU', face: 'happy', ms: 130}]},
  'pultrick.strain': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '😣 leans right back on the rope, the load will not move, the feet slide', beats: [
    {pose: 'pultrick.p.grip', face: 'determined', ms: 90}, {pose: 'pultrick.p.lean', face: 'determined', ms: 320, ease: 'cubicOut'},
    {pose: 'pultrick.p.slip', face: 'shock', ms: 110, contact: true, marks: ['exclaim']}, {pose: 'pultrick.p.lean', face: 'joy', ms: 260}, {pose: 'pultrick.p.stand', face: 'embarrassed', ms: 200}]},
  'pultrick.crack': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '💥 a wheel cracks and the load bonks down: duck, peek, oops', beats: [
    {pose: 'pultrick.p.low', face: 'shock', ms: 40}, {pose: 'pultrick.p.duck', face: 'shock', ms: 80, contact: true, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'pultrick.p.duck', face: 'shock', ms: 260}, {pose: 'pultrick.p.peek', face: 'embarrassed', ms: 240}, {pose: 'pultrick.p.stand', face: 'embarrassed', ms: 160}]},
  'pultrick.win': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 the load is up! crouch, burst up, fists high', beats: [
    {pose: 'pultrick.p.stand', face: 'happy', ms: 30}, {pose: 'pultrick.p.crouch', face: 'determined', ms: 120},
    {pose: 'pultrick.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']}, {pose: 'pultrick.p.fist', face: 'star-eyes', ms: 320, ease: 'backOut'}, {pose: 'pultrick.p.stand', face: 'happy', ms: 160}]}
}, pools: {'pultrick': ['pultrick.place', 'pultrick.pull', 'pultrick.pull2', 'pultrick.pullm', 'pultrick.heave', 'pultrick.dangle', 'pultrick.crank', 'pultrick.strain', 'pultrick.crack', 'pultrick.win']}},
{by: '🪝 Pultrick chat', block: 'pultrick', game: 'pultrick', date: '2026-12-23'});
// 🎭 BLOCK pultrick END

// 🎭 BLOCK stellore (☄️ Stellore chat · ☄️ stellore) START
// ⭐ Star Catch = the 🧩 GameStarter demo (🧱 B4a, 2026-11-18) — the avatar's actions on the 🎬 beat timeline. A NEW game copies this block
// (new_game.py renames `starter.` → `<game>.`) and changes poses / times, keeping the beat names. ready → anticipation → contact → follow → settle.
// CONTACT = the moment the game scores: the star reaches the hands (catch) · the top of the leap (big star) · the rain drop lands (oops).
Acting.add({poses: {
  'stellore.p.stand':  {armL: 0.15, armR: 0.15},
  'stellore.p.look':   {armL: 0.5, armR: 0.6, elbowL: 0.3, elbowR: 0.3, bend: -0.08},
  'stellore.p.reach':  {armL: 2.3, armR: 2.5, elbowL: 0.35, elbowR: 0.3, kneeL: 0.25, kneeR: 0.25, sy: 1.03},
  'stellore.p.snatch': {armL: 2.95, armR: 2.95, elbowL: -0.1, elbowR: -0.1, footL: 0.45, footR: 0.45, dy: -6, sy: 1.08, sx: 0.95},
  'stellore.p.hug':    {armL: 1.2, armR: 1.2, elbowL: 1.6, elbowR: 1.6, kneeL: 0.3, kneeR: 0.3, dy: 2, sy: 0.95, sx: 1.04},
  'stellore.p.crouch': {legL: 0.45, kneeL: 0.9, legR: -0.45, kneeR: 0.9, armL: -0.5, armR: -0.5, elbowL: 0.3, elbowR: 0.3, dy: 6, sy: 0.84, sx: 1.1, bend: 0.18},
  'stellore.p.launch': {legL: -0.2, legR: 0.3, footL: 0.6, footR: 0.6, armL: 2.4, armR: 2.6, dy: -10, sy: 1.12, sx: 0.92},
  'stellore.p.apex':   {legL: 0.7, kneeL: 1.2, legR: 0.4, kneeR: 1.0, armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, dy: -12, sy: 1.06},
  'stellore.p.land':   {legL: 0.45, kneeL: 0.8, legR: -0.45, kneeR: 0.8, armL: 0.9, armR: 0.9, elbowL: 0.5, elbowR: 0.5, dy: 5, sy: 0.86, sx: 1.1, bend: 0.15},
  'stellore.p.flinch': {armL: 1.9, armR: 2.1, elbowL: 1.4, elbowR: 1.4, bend: 0.12, sy: 0.96},
  'stellore.p.splat':  {armL: 2.6, armR: 2.8, elbowL: 0.6, elbowR: 0.6, bend: -0.2, rot: -0.1, sy: 0.82, sx: 1.14, dy: 4},
  'stellore.p.daze':   {rotFull: 6.2832, armL: 0.6, armR: 0.6, kneeL: 0.3, kneeR: 0.3, sy: 0.95},
  'stellore.p.burst':  {armL: 3.0, armR: 3.0, elbowL: -0.1, elbowR: -0.1, footL: 0.5, footR: 0.5, dy: -14, sy: 1.1, sx: 0.94},
  'stellore.p.fist':   {armL: 2.9, armR: 2.9, elbowL: 1.2, elbowR: 1.2, dy: -3, sy: 1.04}
}, acts: {
  'stellore.catch': {tags: ['happy', 'beat'], share: true, ride: 'keep', about: '⭐ eyes up, reaches, snatches a falling star, hugs it', beats: [
    {pose: 'stellore.p.look', face: 'happy', ms: 40}, {pose: 'stellore.p.reach', face: 'determined', ms: 160, ease: 'cubicOut'},
    {pose: 'stellore.p.snatch', face: 'joy', ms: 70, contact: true, marks: ['sparkles']},
    {pose: 'stellore.p.hug', face: 'star-eyes', ms: 220, ease: 'backOut'}, {pose: 'stellore.p.stand', face: 'happy', ms: 140}]},
  'stellore.leap': {tags: ['happy', 'move', 'beat'], share: true, ride: 'keep', about: '🌟 crouch, leap, grab the big star at the top, land squash', beats: [
    {pose: 'stellore.p.crouch', face: 'determined', ms: 90}, {pose: 'stellore.p.launch', face: 'determined', ms: 150, ease: 'quartOut'},
    {pose: 'stellore.p.apex', face: 'joy', ms: 80, contact: true, marks: ['sparkles']},
    {pose: 'stellore.p.land', face: 'happy', ms: 200, ease: 'bounceOut'}, {pose: 'stellore.p.stand', face: 'happy', ms: 120}]},
  'stellore.oops': {tags: ['miss', 'beat'], share: true, ride: 'keep', about: '🌧️ a rain drop lands on the head — flinch, splat, dizzy', beats: [
    {pose: 'stellore.p.stand', face: 'neutral', ms: 20}, {pose: 'stellore.p.flinch', face: 'shock', ms: 40, ease: 'hold'},
    {pose: 'stellore.p.splat', face: 'shock', ms: 70, contact: true, stop: 60, tricks: ['shake'], marks: ['exclaim']},
    {pose: 'stellore.p.daze', face: 'dizzy', ms: 420, ease: 'cubicOut'}, {pose: 'stellore.p.stand', face: 'embarrassed', ms: 160}]},
  'stellore.cheer': {tags: ['win', 'happy', 'beat'], share: true, ride: 'keep', about: '🎉 goal! crouch, burst up, fists high', beats: [
    {pose: 'stellore.p.stand', face: 'happy', ms: 30}, {pose: 'stellore.p.crouch', face: 'determined', ms: 120},
    {pose: 'stellore.p.burst', face: 'joy', ms: 90, contact: true, marks: ['sparkles']},
    {pose: 'stellore.p.fist', face: 'star-eyes', ms: 260, ease: 'backOut'}, {pose: 'stellore.p.stand', face: 'happy', ms: 160}]}
}, pools: {'stellore': ['stellore.catch', 'stellore.leap', 'stellore.oops', 'stellore.cheer']}},
{by: '☄️ Stellore chat', block: 'stellore', game: 'stellore', date: '2026-12-23'});
// 🎭 BLOCK stellore END

// 🎭 BLOCKS END (AvatarActs — add your own 🎭 BLOCK above this line)
