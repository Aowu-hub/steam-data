
// ENGINE START
const SE = (() => {
  const VERSION = 'sort-b1';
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
  const RULES = ['colour', 'shape', 'trash'];
  /* the value an item sorts by under a rule (colour · shape · trash) */
  const valOf = (it, rule) => it && it.traits ? it.traits[rule] : undefined;

  /* 🎯 pick the targets for a round: L.targets values of the rule, from the world's list, every one with ≥ 1 item in the catalog.
     🔦+ decoy = keep one look-alike pair (world.alike, e.g. red + pink) so the kid has to really look. */
  function pickTargets(world, rule, L, cat, R){
    const all = (world.values[rule] || []).filter(v => cat.some(c => c.colourable || valOf(c, rule) === v));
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
  /* 📦 the crate: n items, every target gets its fair share (never 0), round-robin then shuffled. A 'colourable' catalog row (pail · spade · ball …)
     makes any colour (SortopusItems traits as params); a fixed row brings its own traits. */
  function fill(world, rule, targets, n, cat, R){
    const items = [], pick = pickOf(R), cols = world.values.colour;
    for(let k = 0; k < n; k++){
      const v = targets[k % targets.length]; let row, traits;
      if(rule === 'colour'){ const ok = cat.filter(c => c.colourable || valOf(c, 'colour') === v); row = pick(ok); traits = Object.assign({}, row.traits || {}, {colour: v}); }
      else { const ok = cat.filter(c => valOf(c, rule) === v); row = pick(ok); traits = Object.assign({}, row.traits || {});
        if(rule === 'shape' && row.paint) traits.colour = pick(cols); }
      items.push({id: row.id, traits, fact: row.fact || null, en: row.en || row.id, th: row.th || row.en || row.id});
    }
    return shuffle(items, R);
  }
  /* which catalog rows a rule may use: colour = the paintable ones (world.paint, any colour as a trait param) · shape = rows with a shape (no trash) · trash = rows with a bin */
  function poolFor(rule, cat){
    if(rule === 'colour'){ const p = cat.filter(c => c.colourable); return p.length ? p : cat.filter(c => valOf(c, 'colour') && valOf(c, 'kind') !== 'trash'); }
    if(rule === 'shape') return cat.filter(c => valOf(c, 'shape') && valOf(c, 'kind') !== 'trash').map(c => Object.assign({}, c, {colourable: false, paint: c.colourable}));
    return cat.filter(c => valOf(c, rule));
  }
  function round(o){
    const L = Object.assign({}, LEVELS[o.lvl || 0]), Z = SIZES.find(z => z.k === o.size) || SIZES[0], R = rng(o.seed || 1);
    const world = o.world, rule = RULES.includes(o.rule) ? o.rule : 'colour', cat = poolFor(rule, (o.catalog && o.catalog.length ? o.catalog : world.catalog).filter(c => !c.soon).map(c => Object.assign({}, c, {colourable: c.colourable || (world.paint || []).includes(c.id)})));
    const tv = pickTargets(world, rule, L, cat, R), n = Z.n || L.n;
    const crate = fill(world, rule, tv, n, cat, R);
    const M = {v: VERSION, rule, L, size: Z.k, sizeMult: Z.mult, seed: o.seed || 1, world: world.k,
      targets: tv.map((v, i) => ({i, v})), items: {}, queue: [], belt: new Array(L.belt).fill(null), table: new Array(L.table).fill(null), bins: tv.map(() => []),
      t: 0, wait: 0, total: n, sorted: 0, floats: 0, slips: 0, streak: 0, best: 0, score: 0, tableUses: 0, pulls: 0, trash: 0, firstMs: null,
      over: false, cleared: false, ev: [], hand: null};
    crate.forEach((c, k) => { const uid = 'u' + k; M.items[uid] = Object.assign(c, {uid, v: valOf(c, rule), at: {kind: 'queue'}}); M.queue.push(uid); });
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
  /* ✋ pick up: from the belt, the 🪵 Table, or PULL OUT of a target (pitch q1 ⭐: at every level). The spot it left stays its own until it lands. */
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
      if(M.targets[to.i].v === it.v){
        const was = it.from && it.from.kind; leaveSpot(M, it); M.bins[to.i].push(uid); it.at = {kind: 'target', i: to.i}; it.from = null; M.hand = null; M.sorted++;
        if(was !== 'target'){ M.streak++; M.best = Math.max(M.best, M.streak); M.score += Math.round(10 * M.L.mult * M.sizeMult) + (M.streak >= 5 ? 5 : 0); if(M.rule === 'trash') M.trash++; }
        if(M.firstMs == null) M.firstMs = M.t;
        ev(M, 'place', uid, to.i, {streak: M.streak}); if(M.streak && M.streak % 5 === 0 && was !== 'target') ev(M, 'streak', uid, to.i, {n: M.streak});
        if(M.sorted === M.total && !M.queue.length){ M.over = true; M.cleared = true; ev(M, 'win', uid, to.i); }
        else feed(M, !M.L.gap);
        return 'place';
      }
      M.floats++; if(M.L.resetStreak || M.L.k !== 'basic') M.streak = 0; backHome(M, it); ev(M, 'float', uid, to.i); return 'float';
    }
    backHome(M, it); ev(M, 'back', uid); return 'back';
  }
  /* 💡 what to do next: the oldest belt item (else a table item) + its right target */
  function hint(M){
    const cand = M.belt.concat(M.table).filter(u => u != null && M.items[u].at.kind !== 'hand');
    const uid = cand[0]; if(!uid) return null; const it = M.items[uid];
    return {uid, i: M.targets.findIndex(t => t.v === it.v)};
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
      if(it.from.kind === 'belt' && R() < 0.25 && free(M.table) >= 0){ put(M, h.uid, {kind: 'table'}); return; }
      const right = M.targets.findIndex(t => t.v === it.v), wrong = (right + 1 + Math.floor(R() * (M.targets.length - 1))) % M.targets.length;
      put(M, h.uid, {kind: 'target', i: R() < skill || M.targets.length < 2 ? right : wrong});
    }
  }
  function simulate(o, skill, maxT){
    const M = round(o), R = rng((o.seed || 1) * 31 + 7); skill = skill == null ? 0.8 : skill; maxT = maxT || 900;
    let think = 0;
    while(!M.over && M.t < maxT){ tick(M, 0.1); think -= 0.1; if(think <= 0){ step(M, R, skill); think = 0.6 + R() * 0.8; } M.ev.length = 0; }
    return M;
  }
  return {VERSION, LEVELS, SIZES, RULES, rng, poolFor, round, tick, take, put, hint, stars, step, simulate, valOf};
})();
// ENGINE END
window.SortopusEngine = SE;
