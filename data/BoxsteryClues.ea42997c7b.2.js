
const CLOCK_EMO = {0: '🕛', 6: '🕕', 12: '🕛', 9: '🕘', 3: '🕒', 10: '🕙', 2: '🕑', 8: '🕗', 4: '🕓'};
function clueKind(){ return (G && G.M && G.M.clue && G.M.clue.kind) || 'num'; }
function clueBrass(g, w){ const C = w / 2, D = bxDisc(), gr = g.createRadialGradient(C * 0.8, C * 0.72, w * 0.05, C, C, w * 0.48);   // a polished brass disc with an engraved ring (🔮 chrome on Glass Tech)
  gr.addColorStop(0, D.hi); gr.addColorStop(0.55, D.mid); gr.addColorStop(1, D.lo); g.fillStyle = gr; g.beginPath(); g.arc(C, C, w * 0.46, 0, 7); g.fill();
  g.lineWidth = w * 0.055; g.strokeStyle = D.rim; g.stroke(); g.lineWidth = w * 0.016; g.strokeStyle = D.glow || 'rgba(74,42,24,.55)'; g.beginPath(); g.arc(C, C, w * 0.37, 0, 7); g.stroke(); }
function clueEngrave(g, txt, x, y, font){ g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const D = bxDisc(); g.fillStyle = D.shine; g.fillText(txt, x + 1.5, y + 2); g.fillStyle = D.dark; g.fillText(txt, x, y); }
function clueTex(l){ const kind = clueKind(), txt = ENG.clueOf(G.M, l.id);
  if(kind === 'num') return numTex(txt);   // 🌱🐣🔦 the cream number disc as before
  return sgTex((g, w) => { clueBrass(g, w); const C = w / 2;
    if(kind === 'roman'){ const sz = txt.length <= 1 ? 0.5 : txt.length === 2 ? 0.42 : txt.length === 3 ? 0.33 : 0.27; clueEngrave(g, txt, C, C + w * 0.03, '700 ' + Math.round(w * sz) + 'px Georgia, "Times New Roman", serif'); }
    else if(kind === 'stamp'){ g.font = Math.round(w * 0.46) + 'px "Noto Color Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, C, C + w * 0.04); }
    else { g.strokeStyle = 'rgba(74,42,24,.4)'; g.lineWidth = w * 0.02; for(let j = 0; j < 8; j++){ const a = j / 8 * Math.PI * 2; g.beginPath(); g.moveTo(C + Math.cos(a) * w * 0.1, C + Math.sin(a) * w * 0.1); g.lineTo(C + Math.cos(a) * w * 0.26, C + Math.sin(a) * w * 0.26); g.stroke(); } }   // 💀 blank: only Tock's sun mark
  }, 128, 128); }
function clueKeyTex(k){ const C = G.M.clue, n = C.stamps.length, cols = k.wide ? 5 : 3, rows = Math.ceil(n / cols), w = k.wide ? 640 : 256, h = k.wide ? 256 : k.one ? 256 : 640;
  return sgTex(g => { const rr = 26, D = bxDisc(); g.fillStyle = D.key; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, rr); g.fill(); g.fillStyle = D.keyIn; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, rr * 0.7); g.fill();
    const top = k.one ? 46 : 58; clueEngrave(g, k.one ? "🔑 Tock's key" : "🔑 Tock's key", w / 2, top / 2 + 14, '700 ' + (k.one ? 22 : 30) + 'px Fredoka, sans-serif');
    const cw = (w - 36) / cols, ch = (h - top - 30) / rows, fs = Math.min(cw * 0.36, ch * 0.62);
    C.stamps.forEach((s, i) => { const x = 18 + (i % cols) * cw + cw / 2, y = top + 14 + Math.floor(i / cols) * ch + ch / 2;
      g.font = Math.round(fs) + 'px "Noto Color Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x - cw * 0.2, y);
      clueEngrave(g, String(i + 1), x + cw * 0.24, y + 1, '800 ' + Math.round(fs * 0.9) + 'px Fredoka, sans-serif'); }); }, w, h); }
function clueKey(M, box, lid){ W.clueKey = null; const C = M.clue; if(!C || C.kind !== 'stamp' || !C.key) return; const k = C.key, {T} = K;   // 🔑 the key plate on its side
  const wd = k.wide ? 1.56 : 0.62, ht = k.wide ? 0.62 : k.one ? 0.62 : 1.56, at = faceBasis(k.face).multiply(new T.Matrix4().makeTranslation(k.u, k.v, 0.052));
  const pl = zPlane(wd, ht, clueKeyTex(k), {transparent: false}); pl.raycast = () => {}; pl.applyMatrix4(at); (k.face === 4 ? lid : box).add(pl);
  if(BQ.on){ const b = new K.Bld(); bqBlock(b, wd + 0.05, ht + 0.05, 0.03, 0.012, bqWood('#6E4424', {sun: 0}), 0, 0, -0.017);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, c]) => b.paintV(bqHead(0.04), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), K.M(a * (wd / 2 - 0.05), c * (ht / 2 - 0.05), 0.001)));
    const bm = b.mesh(K.TOON, true); bm.raycast = () => {}; bm.applyMatrix4(at); (k.face === 4 ? lid : box).add(bm); }
  W.clueKey = {pl, seen: false}; }
function clueTagTex(t){ return sgTex((g, w) => { const C = w / 2; clueBrass(g, w);   // 📜 💀 the trail tag: a clock face, the next side's glyph in the middle, the hand points at the next lock's corner
  g.fillStyle = bxDisc().face; g.beginPath(); g.arc(C, C, w * 0.35, 0, 7); g.fill(); g.strokeStyle = bxDisc().dark; g.lineWidth = w * 0.02;
  for(let j = 0; j < 12; j++){ const a = j / 12 * Math.PI * 2, r0 = j % 3 ? 0.3 : 0.26; g.beginPath(); g.moveTo(C + Math.sin(a) * w * r0, C - Math.cos(a) * w * r0); g.lineTo(C + Math.sin(a) * w * 0.34, C - Math.cos(a) * w * 0.34); g.stroke(); }
  if(t.clock !== 12){ const a = t.clock / 12 * Math.PI * 2; g.strokeStyle = '#B8322A'; g.lineWidth = w * 0.05; g.lineCap = 'round'; g.beginPath(); g.moveTo(C + Math.sin(a) * w * 0.18, C - Math.cos(a) * w * 0.18); g.lineTo(C + Math.sin(a) * w * 0.3, C - Math.cos(a) * w * 0.27); g.stroke(); }
  g.fillStyle = bxDisc().dark; clueGlyph(g, t.face, C, C, w * 0.13); g.fill(); }, 128, 128); }
function clueGlyph(g, fi, x, y, z){ g.beginPath();   // the side glyphs drawn as shapes (fonts miss ⬟ ✚ on some phones) ● ▲ ■ ◆ ⬟ ✚
  if(fi === 0) g.arc(x, y, z, 0, 7); else if(fi === 1){ g.moveTo(x, y - z); g.lineTo(x + z, y + z * 0.8); g.lineTo(x - z, y + z * 0.8); } else if(fi === 2) g.rect(x - z * 0.85, y - z * 0.85, z * 1.7, z * 1.7);
  else if(fi === 3){ g.moveTo(x, y - z * 1.1); g.lineTo(x + z * 0.85, y); g.lineTo(x, y + z * 1.1); g.lineTo(x - z * 0.85, y); } else if(fi === 4){ for(let j = 0; j < 5; j++){ const a = j / 5 * Math.PI * 2; g[j ? 'lineTo' : 'moveTo'](x + Math.sin(a) * z, y - Math.cos(a) * z); } }
  else { const q = z * 0.36; g.rect(x - q, y - z, q * 2, z * 2); g.rect(x - z, y - q, z * 2, q * 2); } g.closePath(); }
function clueGlowNow(A){ if(!G || !A) return true; return !!(G.L.guided || ENG.clueGlow(G.lvl, A.id) || G.hintOn || (G.stuck || 0) > 20 /* 💡 pb-book1 (Aowu 16:35): stuck for 20 s on ⚡+ → it glows, no hint spent */ || (G.glowT || 0) > performance.now()); }
function clueNext(){ if(!G || G.M.over) return; const A = G.M.locks[G.M.active]; if(!A || G.lvl < 3 || clueGlowNow(A)) return;   // 🔍 on ⚡+ = Pip shows you = a 💡 hint
  G.M.hints++; G.hintOn = true; hud(); say('🔍 Pip shows you the next lock — that counts as a 💡 hint', 'small'); }
function clueJam(){ const k = clueKind(), n = G.M.active + 1;
  return k === 'roman' ? 'Not yet — lock ' + ENG.roman(n) + ' (' + n + ') first 🕰️' : k === 'stamp' ? 'Not yet — find number ' + n + '\'s stamp first 🔑' : k === 'trail' ? 'Not yet — follow Tock\'s trail 📜' : 'Not yet — lock ' + n + ' first ' + (G.L.guided ? '✨' : '🔢'); }
function clueCard(A){ if(!A || A.open) return null; const k = clueKind(), C = G.M.clue, one = (key, b) => ({k: key, h: '<div class="tk cl"><b>' + b + '</b></div>'});   // ONE short line (the lock's own card stays below)
  if(k === 'roman' && G.M.active < 2) return one('cr', '🕰️ Tock\'s clock numbers: I = 1 · V = 5 · X = 10');
  if(k === 'stamp') return G.keySeen ? one('cs' + A.id, '🔑 Next: number ' + (A.id + 1) + ' — which stamp?') : one('ck', '🔑 Find Tock\'s key plate on another side');
  if(k === 'trail'){ const t = A.id ? G.M.locks[A.id - 1].trail : C.riddle, f = ENG.FACES[t.face];
    return one('ct' + A.id, '📜 ' + (A.id ? 'Next' : 'Tock\'s riddle: start') + ' · ' + f.glyph + ' side · ' + CLOCK_EMO[t.clock] + ' ' + (t.clock === 12 ? 'middle' : (t.clock || 12) + ' o\'clock')); }
  return null; }
function clueTick(){ if(!G || !W.locks) return; const {T} = K, cam = W.cam;
  const ck = W.clueKey; if(ck && !G.keySeen && !G.M.over){ const p = ck.pl.getWorldPosition(new T.Vector3()), n = ck.pl.getWorldDirection(new T.Vector3()), to = cam.position.clone().sub(p).normalize();
    if(n.dot(to) > 0.72){ G.keySeen = true; sfx('shine'); burst(ck.pl, 10, 0.05); say('🔑 Tock\'s key! Each stamp has its number — find number ' + (G.M.active + 1), 'good'); if(W.pip) W.pip.hop = 1; } }
  if(clueKind() !== 'trail') return;
  G.M.locks.forEach(l => { const P = W.locks[l.id]; if(!P || !l.trail) return;
    if(l.open && !P.trailTag){ const tg = zPlane(l.r * 1.1, l.r * 1.1, clueTagTex(l.trail), {depthWrite: false}); tg.raycast = () => {}; tg.position.set(-l.r * 0.55, -l.r * 0.55, 0.32); tg.scale.setScalar(0.001); P.g.add(tg); P.trailTag = tg; P.trailK = 0.01; sfx('shine');
      const f = ENG.FACES[l.trail.face]; setTimeout(() => { if(G && !G.M.over) say('📜 The tag says: ' + f.glyph + ' side, ' + ENG.CLOCK_WORDS[l.trail.clock], 'good'); }, 1500); }
    if(P.trailTag){ P.trailTag.visible = l.open; if(P.trailK < 1){ P.trailK = Math.min(1, P.trailK + 0.06); } const s = P.trailK < 1 ? 1.25 * Math.sin(P.trailK * Math.PI * 0.62) : 1; P.trailTag.scale.setScalar(Math.max(0.001, s)); } }); }

/* ---------- ⏩ pb-r1c SAVES (pitch §6 "a 💀 box can be finished tomorrow"): 3 files (GF.saves) · a file = the box's seed + how many locks were open → the SAME box again.
   Device copy after every lock you open · server copy every 3rd lock + when you leave · a finished or timed-out box clears its file. Cover: ⏩ Continue (newest) + 📂 Load (Tock's shelf). ---------- */
let SV = null;
function saveFiles(){ if(!S.player || !window.GF || !GF.saves) return null; if(!SV || SV.who !== S.player){ SV = GF.saves({game: GAME_ID, me: S.player, slots: 3}); SV.who = S.player; } return SV; }
function boxSaves(){ const sv = saveFiles(); if(!sv || !Cover || !Cover.saves) return; const who = S.player;
  sv.list().then(list => { if(who !== S.player || !Cover) return; const f = list.filter(x => !x.empty).sort((a, b) => b.at - a.at)[0];
    Cover.saves(f ? {has: true, onContinue: () => { Cover.hide(); sv.load(f.slot).then(file => saveContinue(f.slot, file)); }, onLoad: () => { Cover.hide(); saveShelf(); }} : null); }).catch(() => {}); }
function saveContinue(slot, file){ const d = file && file.data; if(!d || d.seed == null){ UI.toast('That box could not be opened — pick a new one 🗝️', 'err'); showScreen('menu'); return; }
  if(d.box && BOXES.some(b => b.k === d.box && !b.soon)) PICK.box = d.box; PICK.shape = d.shape && BXE.SHAPES[d.shape] ? d.shape : 'cube';   /* 🗺️ pb-r4c */ if(d.mode) PICK.mode = d.mode; startGame(Math.max(0, Math.min(LEVELS.length - 1, d.lvl | 0)), Object.assign({slot}, d)); }
function saveShelf(){ const sv = saveFiles(); let o = document.getElementById('bx-files'); if(!o){ o = document.createElement('div'); o.id = 'bx-files'; document.body.appendChild(o); }
  o.innerHTML = '<div class="bxf-in"><h2>📂 Tock\'s shelf</h2><p>Your boxes that are still half open</p><div class="bxf-host"></div><button class="bxf-back" data-sound="pop">◀ Back</button></div>'; o.hidden = false;
  const close = () => { o.hidden = true; }; o.querySelector('.bxf-back').onclick = () => { close(); if(Cover) Cover.show(); };
  if(sv) sv.screen(o.querySelector('.bxf-host'), {onPick: (slot, file) => { close(); saveContinue(slot, file); }, onNew: () => { close(); showScreen('menu'); }}); }
function saveSlot(){ const sv = saveFiles(); if(!sv) return 1; const at = n => { try { const f = JSON.parse(localStorage.getItem('sp_save:' + GAME_ID + ':' + S.player + ':' + n) || 'null'); return f ? f.at || 1 : 0; } catch(e){ return 0; } };
  let best = 1; for(let n = 1; n <= 3; n++){ if(!at(n)) return n; if(at(n) < at(best)) best = n; } return best; }   // the first empty file, else the oldest
function saveResume(res){ const M = G.M; ENG.resume(M, res.opened); ['t', 'wrong', 'hints', 'moves', 'jams', 'relocks'].forEach(k => { if(res[k] != null) M[k] = Number(res[k]) || 0; }); G.resN = M.active; }
function saveBegin(res){ if(!G) return; G.slot = res && res.slot ? res.slot : saveSlot();
  if(res){ W.locks.forEach(P => { if(P.l.open){ syncPose(P); P.trailK = 1; } }); G.dirtyBeads = true; hud(); BAR.score(ENG.score(G.M));
    setTimeout(() => { if(G && !G.M.over) say('⏩ Welcome back! ' + G.M.active + ' locks are still open — on to the next one', 'good'); }, 900); }
  const sv = saveFiles(); if(sv) sv.current(G.slot, saveState); }
function saveState(){ if(!G || G.M.over || G.done || !G.M.active) return null; const M = G.M, L = G.L, box = BOXES.find(b => b.k === PICK.box) || BOXES[0];
  return {data: {lvl: G.lvl, box: PICK.box, shape: G.M.shape || 'cube', mode: PICK.mode, seed: M.seed, mix: M.mix, opened: M.active, t: Math.round(M.t * 10) / 10, wrong: M.wrong, hints: M.hints, moves: M.moves, jams: M.jams, relocks: M.relocks},
    meta: {title: L.emoji + ' ' + L.name + ' box', chapter: '🔓 ' + M.active + ' of ' + M.locks.length + ' locks', level: box.icon + ' ' + box.name, playSec: Math.round(M.t), av: myAvatar()}}; }
function saveLock(){ const sv = saveFiles(), st = saveState(); if(!sv || !st) return; sv.save(G.slot, st.data, st.meta, {server: G.M.active % 3 === 0}).catch(() => {}); }
function saveEnd(g){ const sv = saveFiles(); if(!sv || !g) return; sv.stop(); if(g.M.over) sv.remove(g.slot); else { const was = G; G = g; const st = saveState(); G = was; if(st) sv.save(g.slot, st.data, st.meta, {server: true}).catch(() => {}); } }

/* ---------- 🎁 pb-r1c TOCK'S GIFT (pitch §9c): the box's treasure = 🏭 Artifactory materials. The pile of crates rises out of the box; the 🏁 card says what is in it + 🏭 Craft with it.
   The SERVER gives it (Code.gs saveLevelResult → ArtifactoryCode artBoxLoot_, same dice as ENG.giftOf, at most 10 boxes a day). ---------- */
const GIFT_ICON = {oak: ['🪵', 'oak'], teak: ['🟫', 'teak'], bamboo: ['🎋', 'bamboo'], brass: ['🎺', 'brass'], ruby: ['❤️', 'ruby'], gold: ['🥇', 'gold'], amethyst: ['💜', 'amethyst'], copper: ['🟠', 'copper'], iron: ['⚙️', 'iron'], jade: ['💚', 'jade'], granite: ['🪨', 'granite'], crystal: ['💎', 'crystal'], sapphire: ['💙', 'sapphire']};
function giftNow(){ return G && G.M.cleared ? ENG.giftOf(G.lvl, ENG.stars(G.M), G.M.seed, G.L.box) : null; }
function giftLine(g){ return Object.keys(g).map(m => (GIFT_ICON[m] || ['🎁'])[0] + '×' + g[m]).join(' '); }
function giftBuild(){ const g = giftNow(); if(!g || !W.curio || !W.curio.parent) return; const {T} = K, grp = new T.Group(), keys = Object.keys(g), wood = ['#B07A45', '#8A5A2B', '#C9955A'];
  keys.forEach((m, i) => { const a = i / keys.length * Math.PI * 2 + 0.4, rx = keys.length > 1 ? 0.3 : 0, b = new K.Bld(), s = 0.26 - Math.min(0.06, i * 0.01);
    b.add(K.G.box, wood[i % 3], K.M(0, 0, 0, 0, 0, 0, s, s * 0.8, s)); b.add(K.G.box, WOOD.brass, K.M(0, s * 0.42, 0, 0, 0, 0, s * 1.04, 0.025, s * 1.04)); const c = b.mesh(K.TOON, true); c.position.set(Math.cos(a) * rx, 0, Math.sin(a) * rx); c.rotation.y = a; grp.add(c);
    const sp = new T.Sprite(new T.SpriteMaterial({map: sgTex((x, w) => { x.font = Math.round(w * 0.62) + 'px "Noto Color Emoji", "Apple Color Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText((GIFT_ICON[m] || ['🎁'])[0], w / 2, w * 0.54); x.font = '800 ' + Math.round(w * 0.26) + 'px Fredoka, sans-serif'; x.lineWidth = 6; x.strokeStyle = '#3A2418'; x.fillStyle = '#FFE9A8'; x.strokeText('×' + g[m], w * 0.78, w * 0.84); x.fillText('×' + g[m], w * 0.78, w * 0.84); }, 128, 128), depthWrite: false}));
    sp.scale.setScalar(0.34); sp.position.set(c.position.x, s * 0.5 + 0.2, c.position.z); grp.add(sp); });
  grp.visible = false; grp.position.copy(W.curio.position); W.curio.parent.add(grp); W.gift = grp; }
function giftRise(k, t){ if(!W.gift && G && G.M.cleared && !G.giftTried){ G.giftTried = true; giftBuild(); } if(!W.gift) return; W.curio.visible = false; W.gift.visible = true; W.gift.position.y = 0.4 + 1.1 * (1 - Math.pow(1 - k, 2)); W.gift.rotation.y = t * 0.7; }
function giftClear(){ if(W.gift){ W.gift.parent && W.gift.parent.remove(W.gift); W.gift = null; } }
function giftReward(rewards){ const g = giftNow(); if(g) rewards.push({icon: '🎁', text: 'Tock\'s gift: ' + giftLine(g)}); return rewards; }
function giftExtra(){ return giftNow() ? [{text: '🏭 Craft with it', fn: () => { location.href = WEBAPP_URL + '?page=artifactory' + sessionQuery(); }}] : []; }
function giftSaved(res){ const gf = res && res.gift; if(!gf) return ''; return Object.keys(gf.got || {}).length ? '<br>🎁 Tock\'s gift is in your 🏭 bag!' : gf.left === 0 ? '<br>🎁 Tock\'s shelf is empty for today — more gifts tomorrow' : ''; }

/* ---------- 🧰 pb-r1c Tock's TOOL RACK (Aowu 09:06 "puzzle box use its only button UI via story spine" · Rules 🔘 own buttons for non-real-time games): the shared round pad → three tools on Tock's walnut rack.
   🐭🔍 "Pip, find it!" (Pip's magnifier ← 🐭 Pip knows every lock · 📅 ⚡+ it costs a hint) · 🕯️ "Lamp" (Tock's reading lamp ← ❓ a hint = light on her notes) · 🤲 "Set down" (put the box back on the bench ← 🛠️ you hold the box in your hands).
   Wood blocks with brass trim + cream name plates (← 🌱 Tock's yosegi workbench · ⏳ old, polished by hands) · press = the block sinks with a wood knock. ---------- */
function toolRack(){ const r = $('pad-r'); if(!r) return; r.classList.add('bx-rack');
  [['btn-hint', '🕯️', 'Lamp', ''], ['btn-view', '🤲', 'Set down', ''], ['btn-next', '🐭🔍', 'Pip, find it!', 'main']].forEach(([id, ic, lb, c]) => { const b = $(id); if(!b) return;
    b.className = 'bx-tool' + (c ? ' ' + c : ''); b.innerHTML = '<i>' + ic + '</i><b>' + lb + '</b>'; b.setAttribute('aria-label', lb); r.appendChild(b);
    b.addEventListener('pointerdown', () => { try { UISound.play('pop'); } catch(e){} }); }); spinRow(r); }
/* ⟲ ⟳ pb-book1 (Aowu 2027-01-01 16:35 "a spin around button for faster movement?"): a tap = the next side, held = it keeps turning. The letter tube rolls round its own long axis. */
const SPIN_STEP = {lantern: Math.PI / 4, cryptex: Math.PI / 4, gem: Math.PI / 3};
function spinAxis(){ return G && G.M.shape === 'cryptex' ? 'x' : 'y'; }
function spinTap(dir){ if(!G || G.M.over) return; const T = K.T, a = (SPIN_STEP[G.M.shape] || Math.PI / 2) * dir, ax = spinAxis() === 'x' ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0); bookClose();
  W.focusQ = new T.Quaternion().setFromAxisAngle(ax, a).multiply(W.focusQ || W.box.quaternion); W.qv = {x: 0, y: 0}; W.zoomTo = Math.min(W.zoom, 0.1); G.idle = 0; sfx('turn'); }
function spinTick(dt){ const S = W.spinBtn; if(!S || !G || G.M.over) return; S.t += dt; if(S.t < 0.32) return; if(!S.on){ S.on = 1; W.focusQ = null; } G.idle = 0; const a = S.dir * dt * 2.6 / 0.011; if(spinAxis() === 'x') orbit(0, a); else orbit(a, 0); }
function spinRow(r){ const row = document.createElement('div'); row.className = 'bx-spin';
  [[-1, 'Turn the box left', 'M9 5a8 8 0 1 1-5 7.5M9 1v5h5'], [1, 'Turn the box right', 'M15 5a8 8 0 1 0 5 7.5M15 1v5h-5']].forEach(([dir, lb, d]) => { const b = document.createElement('button'); b.className = 'bx-tool'; b.dataset.dir = dir; b.setAttribute('aria-label', lb); b.setAttribute('data-sound', 'none');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#5A3312" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
    b.addEventListener('pointerdown', e => { e.preventDefault(); if(!G || G.M.over || G.paused) return; try{ b.setPointerCapture(e.pointerId); }catch(x){} spinTap(dir); W.spinBtn = {dir, t: 0}; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => { W.spinBtn = null; })); b.addEventListener('contextmenu', e => e.preventDefault()); row.appendChild(b); });
  r.insertBefore(row, r.firstChild); }
document.head.insertAdjacentHTML('beforeend', '<style>#pad-r .bx-spin{grid-column:1/-1;display:flex;gap:6px;justify-content:center;}#stage #pad-r.bx-rack .bx-spin .bx-tool{flex:1;min-width:0;width:auto;min-height:46px;padding:4px;display:flex;align-items:center;justify-content:center;touch-action:none;}</style>');
