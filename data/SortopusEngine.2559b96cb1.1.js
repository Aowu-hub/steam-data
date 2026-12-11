
// ENGINE START
const SE = (() => {
  const VERSION = 'sort-b3';
  function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const pickOf = R => a => a[Math.floor(R() * a.length) % a.length];
  function shuffle(a, R){ for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /* 🎚️ Basic → Hardcore (pitch §4). ⏳ each level = a later hour of the stop's day (world.time[i]). n = the level's own crate size. */
  const LEVELS = [
    {k: 'basic', name: 'Basic', th: 'เริ่มต้น', emoji: '🌱', age: '3+', targets: 2, n: 8, table: 6, belt: 1, gap: 0, par: 0, help: 'glow', guided: true, mult: 1, blurb: 'Pictures only · no rush', thb: 'ดูรูป ไม่ต้องรีบ'},
    {k: 'junior', name: 'Junior', th: 'จูเนียร์', emoji: '🐣', age: '4+', targets: 3, n: 10, table: 6, belt: 1, gap: 0, par: 0, help: 'late', mult: 1.2, blurb: '3 places to sort', thb: 'แยก 3 ที่'},
    {k: 'inter', name: 'Intermediate', th: 'กลาง', emoji: '🔦', age: '5+', targets: 4, n: 12, table: 5, belt: 3, gap: 2.4, par: 5, help: 'point', decoy: true, resetStreak: true, mult: 1.5, blurb: 'Look-alikes · a slow wave', thb: 'ของหน้าคล้าย · คลื่นช้า'},
    {k: 'hard', name: 'Hard', th: 'ยาก', emoji: '⚡', age: '6+', targets: 5, n: 14, table: 4, belt: 3, gap: 1.8, par: 4, help: 'hint', decoy: true, resetStreak: true, mult: 2, soon: true, blurb: 'Coming soon', thb: 'เร็ว ๆ นี้'},
    {k: 'extreme', name: 'Extreme', th: 'สุดขีด', emoji: '🌋', age: '7+', targets: 6, n: 16, table: 3, belt: 4, gap: 1.4, par: 3.5, help: 'none', decoy: true, resetStreak: true, mult: 2.5, soon: true, blurb: 'Coming soon', thb: 'เร็ว ๆ นี้'},
    {k: 'hardcore', name: 'Hardcore', th: 'ฮาร์ดคอร์', emoji: '💀', age: '8+', targets: 7, n: 18, table: 2, belt: 4, gap: 1.2, par: 3, help: 'none', decoy: true, resetStreak: true, mult: 3, hardcore: true, soon: true, blurb: 'Coming soon', thb: 'เร็ว ๆ นี้'}
  ];
  /* 🗺️ size = items in the crate (pitch §4: S 10 · M 20 · L 30 · XL 40, points × size) — 'std' = the level's own crate */
  const SIZES = [
    {k: 'std', icon: '🧺', name: 'Level crate', th: 'ลังของด่าน', n: 0, mult: 1},
    {k: 's', icon: '📦', name: 'Small', th: 'เล็ก', n: 10, mult: 1},
    {k: 'm', icon: '📦', name: 'Medium', th: 'กลาง', n: 20, mult: 1.25},
    {k: 'l', icon: '📦', name: 'Large', th: 'ใหญ่', n: 30, mult: 1.5},
    {k: 'xl', icon: '🚢', name: 'Huge', th: 'ใหญ่มาก', n: 40, mult: 2}
  ];
  /* 🎮 the sort rules (pitch §2): trait sorts work everywhere · each stop adds its own (👕 wash · kind · pair · pattern · 🛒 kind · daily · size).
     A world says which TRAIT a rule reads (world.trait, e.g. 🧴 daily → kind) and how its targets DROP (world.drop: bin · shelf · peg · lineup). */
  const RULES = ['colour', 'shape', 'trash', 'wash', 'kind', 'pair', 'pattern', 'daily', 'size', 'season', 'room', 'weight'];   /* sort-b3: 🏠 room (where it belongs) · 🚀 ⚖️ weight (heavy low, light high) */
  const PATTERNS = ['plain', 'stripes', 'dots'], STEPS = ['s', 'm', 'l'];
  /* 🧺 the wash group (= SortopusItems.washOf): whites · darks (black, brown, or the item says so, e.g. jeans) · colours */
  const washOf = t => (t = t || {}, t.wash || (t.colour === 'white' ? 'whites' : (t.colour === 'black' || t.colour === 'brown') ? 'darks' : 'colours'));
  const pairKey = t => t && t.pair ? [t.pair, t.colour || '', t.pattern || 'plain'].join('|') : undefined;
  /* the value an item sorts by under a rule */
  const valOf = (it, rule, world) => { const t = it && it.traits; if(!t) return undefined;
    if(rule === 'wash') return t.kind && t.kind !== 'trash' ? washOf(t) : undefined;
    if(rule === 'pair') return pairKey(t);
    const k = (world && world.trait && world.trait[rule]) || rule; return t[k]; };
  const setKey = it => it.id + '|' + (it.traits.colour || '');
  const dropOf = (world, rule) => (world && world.drop && world.drop[rule]) || 'bin';
  const isSet = d => d === 'peg' || d === 'lineup';

  /* 🎯 pick the targets for a round: L.targets values of the rule, from the world's list, every one with ≥ 1 item in the catalog.
     🔦+ decoy = keep one look-alike pair (world.alike, e.g. red + pink) so the kid has to really look.
     🧦 peg = L.targets empty pegs (a pair hangs, Granny folds it, the peg is free again) · 📏 line-up = the steps small → big (🌱 2 steps: small + big). */
  function pickTargets(world, rule, L, cat, R){
    const drop = dropOf(world, rule);
    if(drop === 'peg') return new Array(Math.max(2, Math.min(4, L.targets))).fill(null);
    if(drop === 'lineup') return L.targets <= 2 ? ['s', 'l'] : STEPS.slice();
    const all = (world.values[rule] || []).filter(v => cat.some(c => optsOf(world, rule, c).some(t => valOf({traits: t}, rule, world) === v)));
    const want = Math.min(rule === 'trash' ? 4 : L.targets, all.length, rule === 'trash' ? L.targets : 99);
    let out = [];
    if(rule === 'trash'){ out = all.slice(0, want); }   /* ♻️ the 4 Thai bins come in a fixed order: 🟢 food · 🟡 recycle · 🔵 general · 🔴 danger */
    else {
      const pairs = ((world.alike || {})[rule] || []).filter(p => p.every(v => all.includes(v)));
      if(L.decoy && pairs.length && want >= 2) out = pickOf(R)(pairs).slice();
      shuffle(all.slice(), R).forEach(v => { if(out.length < want && !out.includes(v)) out.push(v); });
      const order = world.values[rule]; out.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    }
    return out;
  }
  /* every look one catalog row can take: its own traits · + any colour if it is paintable (world.paint) · + any shape label (world.shapes) · + any pattern if it is patterned (world.patterned) */
  function optsOf(world, rule, c){
    const base = Object.assign({}, c.traits || {}), out = [base];
    const cols = c.colourable ? (world.values.colour || []) : [], pats = (world.patterned || []).includes(c.id) ? PATTERNS : [];
    cols.forEach(col => out.push(Object.assign({}, base, {colour: col})));
    ((world.shapes || {})[c.id] || []).forEach(sh => { if(sh === base.shape) return; out.push(Object.assign({}, base, {shape: sh})); cols.forEach(col => out.push(Object.assign({}, base, {shape: sh, colour: col}))); });   /* sort-b3: 🚀 one crate model wears any shape label */
    pats.forEach(p => { out.push(Object.assign({}, base, {pattern: p})); cols.forEach(col => out.push(Object.assign({}, base, {colour: col, pattern: p}))); });
    return out;
  }
  /* 📦 the crate: n items, every target gets its fair share (never 0), round-robin then shuffled. A paintable row (pail · tee …) takes any colour /
     pattern as trait params (one model → many items); a fixed row brings its own traits. */
  function fill(world, rule, targets, n, cat, R, L){
    const drop = dropOf(world, rule), pick = pickOf(R);
    if(drop === 'peg') return fillPairs(world, cat, n, R, L);
    if(drop === 'lineup') return fillSets(world, targets, n, cat, R, L);
    const items = [];
    for(let k = 0; k < n; k++){
      const v = targets[k % targets.length];
      const ok = []; cat.forEach(c => { const o = optsOf(world, rule, c).filter(t => valOf({traits: t}, rule, world) === v); if(o.length) ok.push([c, o]); });
      const [row, o] = pick(ok);
      const traits = Object.assign({}, pick(o));   /* colour → the colour IS the value · other rules → a paintable row gets a random look that keeps the value */
      items.push(card(row, traits));
    }
    return shuffle(items, R);
  }
  const card = (row, traits) => ({id: row.id, traits, fact: row.fact || null, en: row.en || row.id, th: row.th || row.en || row.id});
  /* order sets so a 3-year-old never waits forever: 🌱 one set after another · 🐣 2 sets mixed · 🔦 3 sets mixed */
  function waves(sets, R, L){ const w = L.k === 'basic' ? 1 : L.k === 'junior' ? 2 : 3, out = [];
    for(let i = 0; i < sets.length; i += w) out.push(...shuffle([].concat(...sets.slice(i, i + w)), R));
    return out; }
  /* 🧦 pairs: n / 2 pairs, each L + R of the same sock (colour + pattern) · 🔦 decoys = the next pair keeps the colour, changes the pattern */
  function fillPairs(world, cat, n, R, L){
    const rows = cat.filter(c => c.traits && c.traits.pair), pick = pickOf(R), cols = (world.pairColours || world.values.colour || ['blue']), np = Math.max(1, Math.floor(n / 2)), sets = [];
    let last = null;
    for(let k = 0; k < np; k++){
      const row = pick(rows), pats = (world.patterned || []).includes(row.id) ? PATTERNS : [row.traits.pattern || 'plain'];
      let t = Object.assign({}, row.traits, {colour: pick(cols), pattern: pick(pats)});
      if(L.decoy && last && k % 2 && pats.length > 1){ t.colour = last.colour; t.pattern = pick(pats.filter(p => p !== last.pattern)); }
      last = t; sets.push(['L', 'R'].map(sd => card(row, Object.assign({}, t, {side: sd}))));
    }
    return waves(sets, R, L);
  }
  /* 📏 line-up sets: one thing in every step size (small → big), same colour · n / steps sets */
  function fillSets(world, steps, n, cat, R, L){
    const rows = cat.filter(c => (world.sizable || []).includes(c.id)), pick = pickOf(R), cols = world.values.colour || ['red'], ns = Math.max(1, Math.round(n / steps.length)), sets = [];
    const row = pick(rows.length ? rows : cat);   /* ONE thing per round (all pots · all bowls): a line-up reads as the same thing growing */
    for(let k = 0; k < ns; k++){ const c = row.colourable ? cols[(k + Math.floor(R() * cols.length)) % cols.length] : (row.traits || {}).colour;
      sets.push(steps.map(z => card(row, Object.assign({}, row.traits, c ? {colour: c} : {}, {size: z})))); }
    return waves(sets, R, L.k === 'inter' ? {k: 'junior'} : {k: 'basic'});   /* 🌱 🐣 one set at a time · 🔦 2 sets mixed */
  }
  /* which catalog rows a rule may use: colour = the paintable ones · shape = rows with a shape (no trash) · peg = pairs · line-up = world.sizable · else rows with that value */
  function poolFor(rule, cat, world){
    const drop = dropOf(world, rule);
    if(drop === 'peg') return cat.filter(c => c.traits && c.traits.pair);
    if(drop === 'lineup') return cat.filter(c => (world.sizable || []).includes(c.id));
    if(rule === 'colour'){ const p = cat.filter(c => c.colourable); return p.length ? p : cat.filter(c => valOf(c, 'colour') && valOf(c, 'kind') !== 'trash'); }
    if(rule === 'shape') return cat.filter(c => valOf(c, 'shape') && valOf(c, 'kind') !== 'trash');
    if(rule === 'pattern') return cat.filter(c => (world.patterned || []).includes(c.id) && !(c.traits && c.traits.pair));
    const vals = (world.values || {})[rule] || [], only = (world.only || {})[rule];
    if(only) cat = cat.filter(c => only.includes((c.traits || {}).kind));
    return cat.filter(c => optsOf(world, rule, c).some(t => { const v = valOf({traits: t}, rule, world); return v != null && (!vals.length || vals.includes(v)); }) && !(c.traits && c.traits.pair && rule !== 'colour'));
  }
  function round(o){
    const L = Object.assign({}, LEVELS[o.lvl || 0]), Z = SIZES.find(z => z.k === o.size) || SIZES[0], R = rng(o.seed || 1);
    const world = o.world, rule = RULES.includes(o.rule) && (world.rules || RULES).includes(o.rule) ? o.rule : (world.rules || ['colour'])[0], drop = dropOf(world, rule);
    /* sort-b3: a stop may borrow rows from another stop (world.join: 🏠 Moving Day unpacks the 🛒 market's 🧴 daily things) · world.from[rule] = only rows from those stops */
    const from = (world.from || {})[rule], here = c => !c.world || (from ? from.includes(c.world) : c.world === world.k || (world.join || []).includes(c.world));
    const cat = poolFor(rule, (o.catalog && o.catalog.length ? o.catalog : world.catalog).filter(c => !c.soon && here(c)).map(c => Object.assign({}, c, {colourable: c.colourable || (world.paint || []).includes(c.id)})), world);
    const tv = pickTargets(world, rule, L, cat, R); let n = Z.n || L.n; if(drop === 'peg') n -= n % 2;
    const crate = fill(world, rule, tv, n, cat, R, L);
    const M = {v: VERSION, rule, drop, L, size: Z.k, sizeMult: Z.mult, seed: o.seed || 1, world: world.k,
      targets: tv.map((v, i) => ({i, v, cap: drop === 'peg' ? 2 : drop === 'lineup' ? 1 : 0})), items: {}, queue: [], belt: new Array(L.belt).fill(null), table: new Array(L.table).fill(null), bins: tv.map(() => []),
      t: 0, wait: 0, total: crate.length, sorted: 0, floats: 0, slips: 0, streak: 0, best: 0, score: 0, tableUses: 0, pulls: 0, trash: 0, sets: 0, firstMs: null,
      over: false, cleared: false, ev: [], hand: null};
    crate.forEach((c, k) => { const uid = 'u' + k; M.items[uid] = Object.assign(c, {uid, v: valOf(c, rule, world), at: {kind: 'queue'}}); M.queue.push(uid); });
    feed(M, true); return M;
  }
  const ev = (M, type, uid, i, x) => M.ev.push(Object.assign({type, uid, i, t: M.t}, x || {}));
  const free = a => a.indexOf(null);
  /* 🌊 the wave belt: 🌱 🐣 = the next item comes the moment a spot is free · 🔦+ = one every gap seconds into a free spot; a full belt waits (never lost on 🌱–🔦) */
  function feed(M, now){
    if(!M.queue.length || M.over) return;
    const slot = free(M.belt); if(slot < 0) return;
    const empty = M.belt.every(u => u == null);
    if(M.L.gap && !now && !empty && M.wait > 0) return;
    const uid = M.queue.shift(); M.belt[slot] = uid; M.items[uid].at = {kind: 'belt', i: slot}; M.wait = M.L.gap; ev(M, 'arrive', uid, slot);
  }
  function tick(M, dt){
    if(M.over) return; M.t += dt; if(M.wait > 0) M.wait -= dt;
    if(M.L.gap){ if(M.wait <= 0 || M.belt.every(u => u == null)) feed(M, M.belt.every(u => u == null)); }
    else feed(M, true);
  }
  /* ✋ pick up: from the belt, the 🪵 Table, or PULL OUT of a target (pitch q1 ⭐: at every level). The spot it left stays its own until it lands.
     A finished set (🧦 folded pair · 📏 full line-up) is gone to Granny / Uncle Kaeng — it can't be pulled out. */
  function take(M, uid){
    const it = M.items[uid]; if(!it || M.over || M.hand) return false;
    const at = it.at;
    if(at.kind === 'target'){ const b = M.bins[at.i], k = b.indexOf(uid); if(k < 0) return false; b.splice(k, 1); M.sorted--; M.pulls++; ev(M, 'pull', uid, at.i); }
    else if(at.kind !== 'belt' && at.kind !== 'table') return false;
    it.from = at; it.at = {kind: 'hand'}; M.hand = uid; ev(M, 'take', uid, at.i, {from: at.kind}); return true;
  }
  function leaveSpot(M, it){ const f = it.from; if(!f) return; if(f.kind === 'belt' && M.belt[f.i] === it.uid) M.belt[f.i] = null; if(f.kind === 'table' && M.table[f.i] === it.uid) M.table[f.i] = null; }
  function backHome(M, it){ const f = it.from || {kind: 'belt'};
    if(f.kind === 'target'){ M.bins[f.i].push(it.uid); M.sorted++; it.at = {kind: 'target', i: f.i}; }
    else it.at = {kind: f.kind, i: f.i};
    it.from = null; M.hand = null; }
  /* does this item fit target i right now?  'ok' · 'no' (wrong = float back) · 'full' (right but no room = goes back home, never a mistake) */
  function fits(M, it, i){
    const t = M.targets[i], b = M.bins[i];
    if(M.drop === 'peg'){ const twin = o => o.v === it.v && o.traits.side !== it.traits.side;
      if(!b.length) return M.bins.some((bb, j) => j !== i && bb.length === 1 && twin(M.items[bb[0]])) ? 'no' : 'ok';   /* its twin already hangs alone → it goes THERE */
      if(b.length >= 2) return 'full'; return twin(M.items[b[0]]) ? 'ok' : 'no'; }
    if(t.v !== it.v) return 'no';
    if(M.drop === 'lineup'){ const on = M.bins.find(bb => bb.length); if(on && setKey(M.items[on[0]]) !== setKey(it)) return 'full'; }   /* finish the set on the steps first (same colour) */
    return t.cap && b.length >= t.cap ? 'full' : 'ok';
  }
  /* 🧦 a full peg = a pair → Granny folds it into her basket · 📏 every step full = a line-up → Uncle Kaeng puts the set on the shelf. The targets are free again. */
  function setDone(M, i){
    if(M.drop === 'peg' && M.bins[i].length === 2){ const u = M.bins[i].splice(0); u.forEach(x => { M.items[x].at = {kind: 'done', i, set: M.sets}; }); M.sets++; ev(M, 'set', u[0], i, {uids: u}); return; }
    if(M.drop === 'lineup' && M.bins.every(b => b.length >= 1)){ const u = []; M.bins.forEach((b, k) => b.splice(0).forEach(x => { M.items[x].at = {kind: 'done', i: k, set: M.sets}; u.push(x); })); M.sets++; ev(M, 'set', u[0], i, {uids: u}); }
  }
  function put(M, uid, to){
    const it = M.items[uid]; if(!it || M.hand !== uid || M.over) return null; to = to || {kind: 'back'};
    if(to.kind === 'table'){
      const i = to.i == null ? free(M.table) : to.i;
      if(i < 0 || i >= M.table.length || (M.table[i] != null && M.table[i] !== uid)){ backHome(M, it); ev(M, 'back', uid); return 'back'; }
      const was = it.from && it.from.kind; leaveSpot(M, it); M.table[i] = uid; it.at = {kind: 'table', i}; it.from = null; M.hand = null;
      if(was !== 'table') M.tableUses++;
      ev(M, 'table', uid, i); feed(M, !M.L.gap); return 'table';
    }
    if(to.kind === 'target' && to.i >= 0 && to.i < M.targets.length){
      const f = it.from && it.from.kind === 'target' && it.from.i === to.i ? 'ok' : fits(M, it, to.i);
      if(f === 'full'){ backHome(M, it); ev(M, 'full', uid, to.i); return 'back'; }
      if(f === 'ok'){
        const was = it.from && it.from.kind; leaveSpot(M, it); M.bins[to.i].push(uid); it.at = {kind: 'target', i: to.i}; it.from = null; M.hand = null; M.sorted++;
        if(was !== 'target'){ M.streak++; M.best = Math.max(M.best, M.streak); M.score += Math.round(10 * M.L.mult * M.sizeMult) + (M.streak >= 5 ? 5 : 0); if(M.rule === 'trash') M.trash++; }
        if(M.firstMs == null) M.firstMs = M.t;
        ev(M, 'place', uid, to.i, {streak: M.streak, spot: M.bins[to.i].length - 1}); if(M.streak && M.streak % 5 === 0 && was !== 'target') ev(M, 'streak', uid, to.i, {n: M.streak});
        setDone(M, to.i);
        if(M.sorted === M.total && !M.queue.length){ M.over = true; M.cleared = true; ev(M, 'win', uid, to.i); }
        else feed(M, !M.L.gap);
        return 'place';
      }
      M.floats++; if(M.L.resetStreak || M.L.k !== 'basic') M.streak = 0; backHome(M, it); ev(M, 'float', uid, to.i); return 'float';
    }
    backHome(M, it); ev(M, 'back', uid); return 'back';
  }
  /* the target this item fits right now (-1 = none free: 🪵 Table it for now) */
  function rightOf(M, uid){ const it = M.items[uid]; if(!it) return -1;
    if(M.drop === 'peg'){ const tw = M.bins.findIndex(b => b.length === 1 && fits(M, it, M.bins.indexOf(b)) === 'ok'); if(tw >= 0) return tw; return M.bins.findIndex(b => !b.length); }
    return M.targets.findIndex((t, i) => fits(M, it, i) === 'ok'); }
  /* 💡 what to do next: the oldest belt item (else a table item) + its right target · 🧦 📏 an item whose spot is free first; none → {uid, i: -1} = 🪵 Table it */
  function hint(M){
    const cand = M.belt.concat(M.table).filter(u => u != null && M.items[u].at.kind !== 'hand');
    if(!cand.length) return null;
    if(isSet(M.drop)){
      if(M.drop === 'peg'){ const tw = cand.find(u => M.bins.some((b, i) => b.length === 1 && fits(M, M.items[u], i) === 'ok')); if(tw) return {uid: tw, i: rightOf(M, tw)}; }
      const u = cand.find(x => rightOf(M, x) >= 0); return u ? {uid: u, i: rightOf(M, u)} : {uid: cand[0], i: -1};
    }
    return {uid: cand[0], i: rightOf(M, cand[0])};
  }
  /* ⭐ pitch §4: 🌱 finish = ⭐⭐⭐ · 🐣 ⭐⭐⭐ ≤ 1 float-back · 🔦 ⭐⭐⭐ no float-backs (+ inside the soft par time) */
  function stars(M){
    if(!M.cleared) return 0; const L = M.L, f = M.floats;
    if(L.k === 'basic') return 3;
    if(L.k === 'junior') return f <= 1 ? 3 : f <= 3 ? 2 : 1;
    const slow = L.par && M.t > L.par * M.total + 6;
    return f === 0 && !slow ? 3 : f <= 2 ? 2 : 1;
  }
  /* 🤖 auto-player (tests now, 🐚 Hermy later): skill 0–1 = how often the first try is right; sometimes parks an item on the 🪵 Table first */
  function step(M, R, skill){
    if(M.over) return;
    if(!M.hand){
      const h = hint(M); if(!h) return;
      take(M, h.uid);
      const it = M.items[h.uid];
      if(h.i < 0){ put(M, h.uid, it.from.kind === 'belt' && free(M.table) >= 0 ? {kind: 'table'} : {kind: 'back'}); return; }
      if(it.from.kind === 'belt' && R() < 0.25 && free(M.table) >= 0){ put(M, h.uid, {kind: 'table'}); return; }
      const right = h.i, wrong = (right + 1 + Math.floor(R() * (M.targets.length - 1))) % M.targets.length;
      put(M, h.uid, {kind: 'target', i: R() < skill || M.targets.length < 2 ? right : wrong});
    }
  }
  function simulate(o, skill, maxT){
    const M = round(o), R = rng((o.seed || 1) * 31 + 7); skill = skill == null ? 0.8 : skill; maxT = maxT || 900;
    let think = 0;
    while(!M.over && M.t < maxT){ tick(M, 0.1); think -= 0.1; if(think <= 0){ step(M, R, skill); think = 0.6 + R() * 0.8; } M.ev.length = 0; }
    return M;
  }
  return {VERSION, LEVELS, SIZES, RULES, PATTERNS, STEPS, rng, poolFor, round, tick, take, put, hint, rightOf, fits, stars, step, simulate, valOf, washOf, pairKey, dropOf};
})();
// ENGINE END
window.SortopusEngine = SE;
