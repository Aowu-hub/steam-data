
(function(){
'use strict';
if(window.CreatursueBook) return;
const esc = s => (window.UI && UI.esc) ? UI.esc(s) : String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const snd = k => { try{ window.UISound && UISound.play && UISound.play(k); }catch(e){} };
const did = (v, m, o) => { try{ if(window.UISound && UISound.did) UISound.did(v, m, o); else snd(o.or); }catch(e){} };
const W = {en: {title: 'Field Book', maps: {rainforest: '🌴 Rainforest', river: '🏞️ River & Pond', coral: '🪸 Coral Ocean', desert: '🏜️ Desert Oasis', volcano: '🌋 Volcano Mountain'}, pages: 'pages redrawn', back: '◀ Back', close: '✕ Close', lang: 'ไทย', snap: 'Snap it again to learn its', test: 'Field test', go: '▶ Try it', soon: 'This field test arrives with the next expedition 🚙',
  legend: 'Legend', real: 'Real', isLegend: 'A legend, not an animal', forms: 'Forms seen', trail: '📜 Legend Trail', also: 'The real one', lordHint: 'Go on a night walk on the Medium map and look for lights over the river.',
  photo: 'My photo', nophoto: 'No photo yet', done: 'Tokay stamped this page!', nums: {length: '📏', height: '📏', weight: '⚖️', lifespan: '🎂', speed: '💨', wingspan: '🦋'}, eats: '🍽️ Eats', full: '🎯 Page full — pass the field test!',
  ok: 'You got it!', again: 'Try again', fin: '✅ Stamp it!', bal: 'Add {w} until the see-saw balances with {n}.', size: 'Stretch the wings to their real size, then tap 📏.', sizeLong: 'Stretch {n} to its real length, nose to tail tip, then tap 📏.', sizeTall: 'Stretch {n} until it stands as tall as the real one, then tap 📏.', sizeBtn: '📏 This big!',
  sun: 'Turn the dial to the time {n} is out and about, then tap ✔.', home: 'Drag {n} to where it really lives.', build: 'Bring each body part to the job it does.', life: 'Put its life in order: drag each stage to 1, 2, 3 …', call: 'Voices in the leaves! Tap the bush each time you hear {n}: {v}', check: '✔ That one', spilled: 'Ink spilled — snap it to redraw!'},
  th: {title: 'สมุดสำรวจ', maps: {rainforest: '🌴 ป่าฝน', river: '🏞️ แม่น้ำและบึง', coral: '🪸 ทะเลปะการัง', desert: '🏜️ โอเอซิสกลางทะเลทราย', volcano: '🌋 ภูเขาไฟ'}, pages: 'หน้า วาดกลับมาแล้ว', back: '◀ กลับ', close: '✕ ปิด', lang: 'EN', snap: 'ถ่ายรูปมันอีกครั้ง แล้วจะรู้เรื่องต่อไป', test: 'ภารกิจภาคสนาม', go: '▶ ลองเลย', soon: 'ภารกิจนี้จะมาในการสำรวจครั้งหน้า 🚙',
  legend: 'ตำนาน', real: 'เรื่องจริง', isLegend: 'เป็นตำนาน ไม่ใช่สัตว์จริง', forms: 'ร่างที่ได้เห็น', trail: '📜 เส้นทางตำนาน', also: 'ตัวจริงที่มีอยู่', lordHint: 'ออกสำรวจตอนกลางคืนในแผนที่ขนาดกลาง แล้วมองหาแสงเหนือแม่น้ำ',
  photo: 'รูปของฉัน', nophoto: 'ยังไม่มีรูป', done: 'ตุ๊กแกประทับตราหน้านี้แล้ว!', nums: {length: '📏', height: '📏', weight: '⚖️', lifespan: '🎂', speed: '💨', wingspan: '🦋'}, eats: '🍽️ กิน', full: '🎯 หน้านี้เต็มแล้ว ผ่านภารกิจเลย!',
  ok: 'ถูกต้อง!', again: 'ลองอีกที', fin: '✅ ประทับตรา!', bal: 'เพิ่ม{w}จนกระดานสมดุลกับ{n}', size: 'ยืดปีกให้เท่าขนาดจริง แล้วแตะ 📏', sizeLong: 'ยืด{n}ให้ยาวเท่าตัวจริง จากจมูกถึงปลายหาง แล้วแตะ 📏', sizeTall: 'ยืด{n}ให้สูงเท่าตัวจริง แล้วแตะ 📏', sizeBtn: '📏 ใหญ่เท่านี้!',
  sun: 'หมุนหน้าปัดไปเวลาที่{n}ออกมา แล้วแตะ ✔', home: 'ลาก{n}ไปที่ที่มันอยู่จริง ๆ', build: 'ลากแต่ละส่วนไปหาหน้าที่ของมัน', life: 'เรียงชีวิตของมัน ลากแต่ละช่วงไปที่ 1, 2, 3 …', call: 'มีเสียงในพุ่มไม้! แตะพุ่มไม้ทุกครั้งที่ได้ยินเสียง{n}: {v}', check: '✔ ตรงนี้', spilled: 'หมึกหก ถ่ายรูปเพื่อวาดกลับมา!'}};
const pick = (o, l) => o ? (o[l] || o.en || '') : '';
/* 🏷️ the animal's name inside a sentence ("the slow loris", "the Asian elephant") · fill('… {n} …', {n}) */
const nameIn = (f, l) => { const n = pick(f && f.name, l).replace(/ \(.*$/, ''); return l === 'th' ? n : 'the ' + (/^(Asian|Malayan|Siamese|Sunda|Indochinese|Lyle|Wallace|Cantor|Mekong|Irrawaddy|Phaya)/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1)); };
const fill = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k] == null ? m : o[k]);

function picUrl(id){ if(!window.PicPool || !PicPool.url) return Promise.resolve(null); return Promise.resolve(PicPool.url('creatursue:' + id)).catch(() => null); }
function setPic(el, id){ picUrl(id).then(u => { if(u) el.style.backgroundImage = 'url("' + u + '")'; }); }

/* ================= 🎯 field tests (play the fact — each returns Promise<bool>) ================= */
function modal(L, head, sub){ const m = document.createElement('div'); m.className = 'csb-modal'; m.innerHTML = '<div class="csb-ft"><h3>' + esc(head) + '</h3><p>' + esc(sub) + '</p><div class="csb-body"></div><div class="csb-say"></div><div class="csb-row csb-ctl"></div><div class="csb-row" style="margin-top:8px"><button class="csb-btn csb-x">' + esc(L.close) + '</button></div></div>';
  document.body.appendChild(m); return m; }
function finish(m, L, res){ const ctl = m.querySelector('.csb-ctl'); ctl.innerHTML = '<button class="csb-btn go csb-f">' + esc(L.fin) + '</button>'; ctl.querySelector('.csb-f').onclick = () => { m.remove(); res(true); }; }
function shuffled(a){ const b = a.slice(); do { for(let i = b.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } } while(a.length > 1 && b.every((x, i) => x === a[i])); return b; }
const ICON = [[/back fin/, '🪁'], [/swimming baby/, '🫧'], [/polyp/, '🌱'], [/jellyfish/, '🎐'], [/mound/, '🪺'], [/larva/, '🦐'], [/prawn/, '🦞'], [/crocodile|hatchling/, '🐊'], [/froglet/, '🐸'], [/mouth/, '👄'], [/air gulp/, '💨'], [/bubbles/, '🫧'], [/hinge/, '📦'], [/stripes/, '💛'], [/shell/, '🐢'], [/bent neck/, '🪝'], [/feathers/, '🪶'], [/feet|· legs/, '🦶'], [/tongue/, '👅'], [/gill/, '🐟'], [/eyes/, '👁️'], [/fur/, '🧥'], [/tail/, '🪁'], [/snout/, '🥤'], [/fire back/i, '🔥'], [/crest/i, '🎩'], [/red legs/i, '🦵'], [/tummy/i, '🌰'], [/cape/i, '🪂'], [/comb teeth/i, '🦷'], [/lichen/i, '🌫️'], [/pouch/i, '🍼'], [/caterpillar/i, '🐛'], [/moth/i, '🦋'], [/casque/, '⛑️'], [/rib wings/, '🪂'], [/wings/, '🪽'], [/bill/, '🐦'], [/chin/, '🚩'], [/foam/, '🫧'], [/egg/, '🥚'], [/· baby/, '🐣'], [/open sea/, '🌊'], [/back home/, '🏖️'], [/grub/, '🐛'], [/pupa/, '🟤'], [/tadpole/, '💧'], [/frog/, '🐸'], [/beetle/, '🪲']];
const iconOf = (tag, i) => { const t = String(tag || '').split('→')[0]; const r = ICON.find(x => x[0].test(t)); return r ? r[1] : '🐾'; };
/* ✋ cs-r4a: bring each card to its place — drag it, or tap the card then the place. A wrong place says why and the card goes home. */
function match(c, L, l, sub, cards, slots, kind){ return new Promise(res => { const m = modal(L, c.label, sub), b = m.querySelector('.csb-body'), sayEl = m.querySelector('.csb-say'); let won = false, sel = null, drag = null, left = cards.length;
  b.innerHTML = '<div class="csb-slots ' + kind + '">' + slots.map(s => '<button class="csb-slot" data-k="' + s.k + '"><em>' + esc(s.text) + '</em></button>').join(kind === 'ring' ? '<i class="csb-arr">➜</i>' : '') + '</div><div class="csb-cards ' + kind + '">' + cards.map(x => '<button class="csb-c1" data-k="' + x.k + '"><big>' + x.icon + '</big><span>' + esc(x.text) + '</span></button>').join('') + '</div>';
  const slotEl = k => b.querySelector('.csb-slot[data-k="' + k + '"]'), cardEl = k => b.querySelector('.csb-c1[data-k="' + k + '"]');
  const choose = el => { sel = el; b.querySelectorAll('.csb-c1').forEach(x => x.classList.toggle('sel', x === el)); };
  const put = (ck, sk) => { const ce = cardEl(ck), se = slotEl(sk); if(!ce || !se || se.classList.contains('full')) return; choose(null);
    if(+ck === +sk){ se.classList.add('full'); se.insertAdjacentHTML('afterbegin', '<big>' + ce.querySelector('big').textContent + '</big>'); ce.remove(); left--; sayEl.className = 'csb-say ok'; sayEl.textContent = '✨ ' + pick(c.items[ck].line, l);
      if(!left){ won = true; snd('success'); finish(m, L, res); } else snd('pop'); }
    else { snd('error'); sayEl.className = 'csb-say no'; sayEl.textContent = pick(c.wrong_why, l); } };
  const over = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest ? t.closest('.csb-slot') : null; }, mark = s => b.querySelectorAll('.csb-slot').forEach(x => x.classList.toggle('hot', x === s));
  b.querySelectorAll('.csb-c1').forEach(el => { const home = () => { el.style.transform = ''; el.classList.remove('fly'); mark(null); drag = null; };
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); drag = {x: e.clientX, y: e.clientY, far: false}; });
    el.addEventListener('pointermove', e => { if(!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if(Math.hypot(dx, dy) > 8) drag.far = true; if(drag.far){ el.classList.add('fly'); el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; mark(over(e)); } });
    el.addEventListener('pointerup', e => { if(!drag) return; const far = drag.far, s = far ? over(e) : null; home(); if(!far) choose(el); else if(s) put(el.dataset.k, s.dataset.k); });
    el.addEventListener('pointercancel', home); });
  b.querySelectorAll('.csb-slot').forEach(s => { s.onclick = () => { if(sel) put(sel.dataset.k, s.dataset.k); }; });
  m.__put = put; m.querySelector('.csb-x').onclick = () => { m.remove(); res(won); }; }); }
/* 🎵 written calls for Call Back (the animal's own one + the voices around it) */
const CALLS = {tokay: {en: '“To-kay! To-kay!”', th: '“ตุ๊ก-แก! ตุ๊ก-แก!”'}, gibbon: {en: '“Whoop-whoop!”', th: '“วู้บ-วู้บ!”'}, flyfrog: {en: '“Tok-tok…”', th: '“ต๊อก-ต๊อก…”'}, hornbill: {en: 'whoosh… whoosh…', th: 'ฟึ่บ… ฟึ่บ…'},
  fishowl: {en: '“Huu… whoo… huu…”', th: '“ฮู้… วู้… ฮู้…”'}, nightheron: {en: '“Kwok!”', th: '“แขวก!”'},
  scopsowl: {en: '“Whoo… whoo…”', th: '“ฮู… ฮู…”'}, bullfrog: {en: '“Mooo-ung! Mooo-ung!”', th: '“อึ่ง-อ่าง! อึ่ง-อ่าง!”'}, junglefowl: {en: '“Cock-a-doodle-doo!”', th: '“เอ้ก-อี๊-เอ้ก-เอ้ก!”'}};
/* 📏 Size Me for long animals (cs-r9: tiger, python): stretch it next to you and a bed (or a car), drawn to one scale */
function long(c, L, l, id, f){ return new Promise(res => { const tall = /standing/.test(c.target.who || ''), m = modal(L, c.label, fill(tall ? L.sizeTall : L.sizeLong, {n: nameIn(f, l)})), b = m.querySelector('.csb-body'), sayEl = m.querySelector('.csb-say'), R0 = c.target.range_cm, max = Math.round(R0[1] * 1.35 / 10) * 10, cmp = c.compare || [];
  const EM = x => /you/.test(x.en) ? '🧒' : /bed/.test(x.en) ? '🛏️' : /ruler/.test(x.en) ? '📏' : /door/.test(x.en) ? '🚪' : '🚗', ft = v => v >= 100 ? (v / 100).toFixed(1) + (l === 'th' ? ' เมตร' : ' m') : v + (l === 'th' ? ' ซม.' : ' cm'), pc = v => (v / max * 100).toFixed(2) + '%';
  b.innerHTML = '<div class="csb-long' + (tall ? ' tall' : '') + '"><div class="csb-beast"><div class="im"></div><i></i></div>' + cmp.map(x => '<div class="csb-bar" style="' + (tall ? 'height:' : 'width:') + pc(x.cm) + '"><span>' + EM(x) + ' ' + esc(x[l] || x.en) + '</span></div>').join('') + '</div><input type="range" min="' + Math.round(max / 8 / 10) * 10 + '" max="' + max + '" step="10" value="' + Math.round(max / 5 / 10) * 10 + '" style="width:90%" aria-label="length">';
  const be = b.querySelector('.csb-beast'), sl = b.querySelector('input'); setPic(be.querySelector('.im'), id); let won = false;
  const draw = () => { be.style[tall ? 'height' : 'width'] = pc(+sl.value); sayEl.className = 'csb-say'; sayEl.textContent = ft(+sl.value); }; sl.oninput = draw; draw();
  const ctl = m.querySelector('.csb-ctl'); ctl.innerHTML = '<button class="csb-btn go csb-c">' + esc(L.sizeBtn) + '</button>';
  ctl.querySelector('.csb-c').onclick = () => { const v = +sl.value; if(v >= R0[0] - 5 && v <= R0[1] + 5){ won = true; snd('success'); sl.disabled = true; sayEl.className = 'csb-say ok'; sayEl.textContent = '✨ ' + (l === 'th' ? (tall ? 'ตัวจริงสูงราว ' : 'ตัวจริงยาวราว ') + ft(c.target.cm) : 'A big one is about ' + ft(c.target.cm) + (tall ? ' tall!' : ' long!')) + (c.items && c.items[0] ? ' ' + pick(c.items[0].line, l) : ''); finish(m, L, res); }
    else { snd('error'); sayEl.className = 'csb-say no'; sayEl.textContent = v < R0[0] ? pick(c.wrong_why, l) : (l === 'th' ? 'สั้นกว่านั้นอีกนิด!' : 'A bit shorter than that!'); } };
  m.querySelector('.csb-x').onclick = () => { m.remove(); res(won); }; }); }
const TESTS = {
  /* ⚖️ Balance: how many cars weigh as much as one elephant? (target kg range from the facts row) */
  balance(c, L, l, id, f){ return new Promise(res => { const T0 = c.target.kg, cmp = (c.compare || []).find(x => [1, 2, 3, 4, 5, 6].some(k => k * x.kg >= T0[0] && k * x.kg <= T0[1])) || (c.compare || [])[0] || {kg: 1500}, what = String(cmp.en || 'car'), unit = /coin/.test(what) ? '🪙' : /cat/.test(what) ? '🐱' : /bottle/.test(what) ? '🍶' : /rice/.test(what) ? '🌾' : /bag/.test(what) ? '🎒' : /grown-up/.test(what) ? '🧑' : '🚗', many = l === 'th' ? (cmp.th || 'รถ') : /coin/.test(what) ? '10-baht coins' : /cat/.test(what) ? 'pet cats' : /bottle/.test(what) ? 'big water bottles' : /rice/.test(what) ? (cmp.kg >= 20 ? 'big bags of rice' : 'bags of rice') : /bag/.test(what) ? 'full school bags' : /grown-up/.test(what) ? 'grown-ups' : 'cars';
    const m = modal(L, c.label, fill(L.bal, {w: many, n: nameIn(f, l)})), b = m.querySelector('.csb-body'), sayEl = m.querySelector('.csb-say'), T = c.target.kg, mid = (T[0] + T[1]) / 2;
    b.innerHTML = '<div class="csb-stage"><div class="csb-beam"><div class="csb-pan l"><div class="im"></div></div><div class="csb-pan r"></div></div><div class="csb-fulcrum"></div></div>'; setPic(b.querySelector('.csb-pan.l .im'), id);
    const beam = b.querySelector('.csb-beam'), pan = b.querySelector('.csb-pan.r'); let n = 0, won = false, tm = 0;
    const show = () => { pan.textContent = unit.repeat(n) || '·'; const kg = n * cmp.kg, ok = kg >= T[0] && kg <= T[1], tilt = ok ? 0 : Math.max(-14, Math.min(14, (mid - kg) / mid * 16)); beam.style.transform = 'rotate(' + (-tilt) + 'deg)';
      clearTimeout(tm); if(ok){ sayEl.className = 'csb-say ok'; sayEl.textContent = '⚖️ ' + pick(c.items && c.items[0] && c.items[0].line, l); tm = setTimeout(() => { won = true; snd('success'); fin(); }, 1300); }
      else { sayEl.className = 'csb-say' + (n ? ' no' : ''); sayEl.textContent = n ? (kg < T[0] ? pick(c.wrong_why, l) : (l === 'th' ? 'เบาลงหน่อย! มากเกินไปแล้ว' : 'Too many ' + many + ' now — take one off!')) : ''; } };
    const ctl = m.querySelector('.csb-ctl'); ctl.innerHTML = '<button class="csb-btn csb-m">− ' + unit + '</button><button class="csb-btn go csb-p">+ ' + unit + '</button>';
    ctl.querySelector('.csb-p').onclick = () => { if(n < 6){ n++; snd('pop'); show(); } }; ctl.querySelector('.csb-m').onclick = () => { if(n > 0){ n--; snd('key'); show(); } };
    const fin = () => { ctl.innerHTML = '<button class="csb-btn go csb-f">' + esc(L.fin) + '</button>'; ctl.querySelector('.csb-f').onclick = () => { m.remove(); res(true); }; };
    m.querySelector('.csb-x').onclick = () => { clearTimeout(tm); m.remove(); res(won); }; show(); }); },
  /* 📏 Size Me: stretch the wings to the real wingspan next to your hand and a school ruler (cm range from the facts row) */
  size_me(c, L, l, id, f){ if(c.target.cm > 60) return long(c, L, l, id, f); return new Promise(res => { const m = modal(L, c.label, L.size), b = m.querySelector('.csb-body'), sayEl = m.querySelector('.csb-say'), R0 = c.target.range_cm, hand = (c.compare || []).find(x => x.cm < 20) || {cm: 14, en: 'your hand', th: 'มือของเรา'};
    b.innerHTML = '<div class="csb-stage"><div class="csb-hand"></div><div class="csb-moth"></div><div class="csb-ruler">30 cm</div></div><input type="range" min="4" max="40" step="1" value="8" style="width:90%" aria-label="wingspan">';
    const st = b.querySelector('.csb-stage'), moth = b.querySelector('.csb-moth'), hd = b.querySelector('.csb-hand'), rl = b.querySelector('.csb-ruler'), sl = b.querySelector('input'); setPic(moth, id);
    const px = () => (st.clientWidth * 0.92) / 30;   /* the ruler = 30 cm across the stage */
    const draw = () => { const k = px(), cm = +sl.value; rl.style.setProperty('--cm', k + 'px'); hd.style.width = (hand.cm * k * 0.6) + 'px'; hd.style.height = (hand.cm * k) + 'px'; hd.textContent = '✋ ' + hand.cm + ' cm';
      moth.style.width = (cm * k) + 'px'; moth.style.height = Math.min(150, cm * k * 0.85) + 'px'; sayEl.className = 'csb-say'; sayEl.textContent = cm + ' cm'; };
    sl.oninput = draw; requestAnimationFrame(draw); let won = false;
    const ctl = m.querySelector('.csb-ctl'); ctl.innerHTML = '<button class="csb-btn go csb-c">' + esc(L.sizeBtn) + '</button>';
    ctl.querySelector('.csb-c').onclick = () => { const cm = +sl.value; if(cm >= R0[0] && cm <= R0[1]){ won = true; snd('success'); sayEl.className = 'csb-say ok'; sayEl.textContent = '🦋 ' + (l === 'th' ? 'ปีกกางได้ราว ' : 'Its wings reach about ') + c.target.cm + (l === 'th' ? ' ซม.!' : ' cm!');
        ctl.innerHTML = '<button class="csb-btn go csb-f">' + esc(L.fin) + '</button>'; ctl.querySelector('.csb-f').onclick = () => { m.remove(); res(true); }; }
      else { snd('error'); sayEl.className = 'csb-say no'; sayEl.textContent = cm < R0[0] ? pick(c.wrong_why, l) : (l === 'th' ? 'เล็กกว่านั้นนิดนึง ยังไม่ถึงไม้บรรทัด' : 'A bit smaller — not as wide as a ruler!'); } };
    m.querySelector('.csb-x').onclick = () => { m.remove(); res(won); }; }); },
  /* 🌗 Sun-Moon Dial: turn the dial to when it is out (day · dusk · night) */
  sun_moon(c, L, l, id, f){ return new Promise(res => { const m = modal(L, c.label, fill(L.sun, {n: nameIn(f, l)})), b = m.querySelector('.csb-body'), sayEl = m.querySelector('.csb-say');
    b.innerHTML = '<div class="csb-dial"><i></i><span style="left:30%;top:14%">☀️</span><span style="right:8%;top:56%">🌅</span><span style="left:12%;bottom:18%">🌙</span></div>';
    const dial = b.querySelector('.csb-dial'), hand = dial.querySelector('i'); let a = 60, won = false;
    const zone = () => { const d = ((a % 360) + 360) % 360; return d < 120 || d >= 330 ? 'day' : d < 180 ? 'dusk' : 'night'; };
    const set = deg => { a = deg; hand.style.transform = 'rotate(' + (a + 180) + 'deg)'; };
    const mv = e => { const r = dial.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; set(Math.atan2(x, -y) * 180 / Math.PI); };
    dial.addEventListener('pointerdown', e => { dial.setPointerCapture(e.pointerId); mv(e); dial.onpointermove = mv; }); dial.addEventListener('pointerup', () => { dial.onpointermove = null; }); set(60);
    const ctl = m.querySelector('.csb-ctl'); ctl.innerHTML = '<button class="csb-btn go csb-c">' + esc(L.check) + '</button>';
    ctl.querySelector('.csb-c').onclick = () => { if(zone() === c.correct){ won = true; snd('success'); sayEl.className = 'csb-say ok'; sayEl.textContent = '✨ ' + pick(c.items && c.items[0] && c.items[0].line, l);
        ctl.innerHTML = '<button class="csb-btn go csb-f">' + esc(L.fin) + '</button>'; ctl.querySelector('.csb-f').onclick = () => { m.remove(); res(true); }; }
      else { snd('error'); sayEl.className = 'csb-say no'; sayEl.textContent = pick(c.wrong_why, l); } };
    m.querySelector('.csb-x').onclick = () => { m.remove(); res(won); }; m.__set = set; }); },
  /* 🏠 Home Drop: drag the animal to the layer of the forest it really lives in */
  home_drop(c, L, l, id, f){ return new Promise(res => { const map = ((window.CreatursueEngine && CreatursueEngine.ALL[id]) || {}).map, wet = map === 'river', sea = map === 'coral', m = modal(L, c.label, fill(L.home, {n: nameIn(f, l)})), b = m.querySelector('.csb-body'), sayEl = m.querySelector('.csb-say');
    const Z = sea ? [{k: 'beach', en: '🏖️ Beach', th: '🏖️ ชายหาด', t: 0, h: 20}, {k: 'open', en: '🌊 Open blue water', th: '🌊 กลางทะเล', t: 20, h: 28}, {k: 'coral', en: '🪸 Coral reef', th: '🪸 แนวปะการัง', t: 48, h: 26}, {k: 'wall', en: '🪨 Cracks in the reef wall', th: '🪨 ซอกหินใต้น้ำ', t: 74, h: 26}] : wet ? [{k: 'canopy', en: '🌳 Treetops', th: '🌳 ยอดไม้', t: 8, h: 22}, {k: 'bank', en: '🌾 River bank', th: '🌾 ตลิ่งริมน้ำ', t: 30, h: 18}, {k: 'water', en: '🌊 Open water', th: '🌊 กลางน้ำ', t: 48, h: 30}, {k: 'bottom', en: '🟤 Mud at the bottom', th: '🟤 โคลนก้นน้ำ', t: 78, h: 22}] : [{k: 'canopy', en: '🌳 Treetops', th: '🌳 ยอดไม้', t: 8, h: 26}, {k: 'trunk', en: '🪵 Trunks', th: '🪵 ลำต้น', t: 34, h: 38}, {k: 'floor', en: '🍂 Forest floor', th: '🍂 พื้นป่า', t: 72, h: 14}, {k: 'river', en: '🌊 River bank', th: '🌊 ริมแม่น้ำ', t: 86, h: 14}];
    const why = {floor: ['the forest floor', 'a burrow in the ground', 'a hole in the ground'], river: ['a river bank'], trunk: ['a young thin tree'], canopy: ['the treetops'], bank: ['a hole in the river bank', 'on a dry sunny rock'], water: ['deep open water', 'floating on the water', 'out in the sea'], bottom: [], beach: ['a sandy beach', 'the dry beach'], open: ['open blue water'], coral: [], wall: []}, yes = {canopy: 'ใช่เลย บนยอดไม้สูง ๆ! ', trunk: 'ใช่เลย บนลำต้นไม้! ', floor: 'ใช่เลย บนพื้นป่า! ', river: 'ใช่เลย ริมแม่น้ำ! ', bank: 'ใช่เลย ในตลิ่งโคลน! ', bottom: 'ใช่เลย ในโคลนก้นน้ำ! ', water: 'ใช่เลย ในน้ำ! ', coral: 'ใช่เลย ที่แนวปะการัง! ', wall: 'ใช่เลย ในซอกหิน! '};
    b.innerHTML = '<div class="csb-forest' + (sea ? ' coral' : wet ? ' river' : '') + '">' + Z.map(z => '<div class="csb-zone" data-k="' + z.k + '" style="top:' + z.t + '%;height:' + z.h + '%">' + esc(z[l] || z.en) + '</div>').join('') + '<div class="csb-token" style="left:calc(' + (wet || sea ? 16 : 50) + '% - 31px);top:calc(52% - 31px)"></div></div>';
    const fo = b.querySelector('.csb-forest'), tok = fo.querySelector('.csb-token'); setPic(tok, id); let won = false, drag = null;
    const zoneAt = (x, y) => { const r = fo.getBoundingClientRect(), py = (y - r.top) / r.height * 100; return Z.find(z => py >= z.t && py < z.t + z.h) || null; };
    tok.addEventListener('pointerdown', e => { tok.setPointerCapture(e.pointerId); drag = {x: e.clientX, y: e.clientY}; });
    tok.addEventListener('pointermove', e => { if(!drag) return; const r = fo.getBoundingClientRect(); tok.style.left = (e.clientX - r.left - 31) + 'px'; tok.style.top = (e.clientY - r.top - 31) + 'px';
      const z = zoneAt(e.clientX, e.clientY); fo.querySelectorAll('.csb-zone').forEach(el => el.classList.toggle('hot', !!z && el.dataset.k === z.k)); });
    tok.addEventListener('pointerup', e => { if(!drag) return; drag = null; const z = zoneAt(e.clientX, e.clientY); fo.querySelectorAll('.csb-zone').forEach(el => el.classList.remove('hot')); drop(z && z.k); });
    const drop = k => { if(!k) return; if(k === c.correct.layer){ won = true; snd('success'); sayEl.className = 'csb-say ok'; sayEl.textContent = '🏠 ' + (l === 'th' ? yes[k] : 'Yes — ' + c.correct.spot + '! ') + pick(c.bonus, l);
        const ctl = m.querySelector('.csb-ctl'); ctl.innerHTML = '<button class="csb-btn go csb-f">' + esc(L.fin) + '</button>'; ctl.querySelector('.csb-f').onclick = () => { m.remove(); res(true); }; return; }
      snd('error'); const w = (c.wrong || []).find(x => why[k].includes(x.spot)); sayEl.className = 'csb-say no'; sayEl.textContent = w ? pick(w.why, l) : pick(c.wrong_why, l); };
    m.__drop = drop; m.querySelector('.csb-x').onclick = () => { m.remove(); res(won); }; }); },
  /* 🧩 Build a Body (cs-r4a): every body part has a job — bring each part to the job it does (lines "Part: job" from the facts row) */
  build_body(c, L, l){ const cut = it => { const s = pick(it.line, l), k = s.indexOf(':'); return [s.slice(0, k).trim(), s.slice(k + 1).trim()]; };
    return match(c, L, l, L.build, c.items.map((it, i) => ({k: i, icon: iconOf(it.tag, i), text: cut(it)[0]})), shuffled(c.items.map((it, i) => ({k: i, text: cut(it)[1]}))), 'jobs'); },
  /* 🔄 Life Circle (cs-r4a): put the stages round the circle in the order it grows up */
  life_circle(c, L, l){ return match(c, L, l, L.life, shuffled(c.items.map((it, i) => ({k: i, icon: iconOf(it.tag, i), text: pick(it.line, l)}))), c.items.map((it, i) => ({k: i, text: String(i + 1)})), 'ring'); },
  /* 🎵 Call Back (cs-r4a): voices pop up out of the leaves — answer the one that calls its own name, 3 times (real recordings can join later: sound = c.call.src) */
  call_back(c, L, l, id, f){ return new Promise(res => { const VO = Object.keys(CALLS).sort((x, y) => (y === id) - (x === id)).map(k => CALLS[k][l]), m = modal(L, c.label, fill(L.call, {n: nameIn(f, l), v: VO[0]})), b = m.querySelector('.csb-body'), sayEl = m.querySelector('.csb-say'), N = 6; let got = 0, won = false, tm = 0, up = null;
    b.innerHTML = '<div class="csb-bushes">' + Array.from({length: N}, (_, i) => '<button class="csb-bush" data-i="' + i + '"><span></span>🌿</button>').join('') + '</div><div class="csb-gauge csb-got">○○○</div>';
    const bush = [...b.querySelectorAll('.csb-bush')]; let turn = 0;
    const next = () => { bush.forEach(x => x.classList.remove('up')); turn++; const v = turn % 3 === 0 ? 0 : (Math.random() * VO.length) | 0; let i; do i = (Math.random() * N) | 0; while(up && up.i === i); up = {i, v};   /* its own call comes at least every 3rd voice */
      bush[i].querySelector('span').textContent = VO[v]; bush[i].classList.add('up'); tm = setTimeout(next, 2300); };
    const answer = i => { if(won || !up || up.i !== i) return; clearTimeout(tm);
      if(up.v === 0){ got++; snd('pop'); b.querySelector('.csb-got').textContent = '●'.repeat(got) + '○'.repeat(3 - got); sayEl.className = 'csb-say ok'; sayEl.textContent = ((window.CreatursueEngine && CreatursueEngine.ALL[id]) || {em: '✨'}).em + ' ' + L.ok; bush[i].classList.add('yes'); setTimeout(() => bush[i].classList.remove('yes'), 500);
        if(got >= 3){ won = true; snd('success'); bush.forEach(x => x.classList.remove('up')); finish(m, L, res); return; } }
      else { snd('error'); sayEl.className = 'csb-say no'; sayEl.textContent = pick(c.wrong_why, l); }
      bush[i].classList.remove('up'); up = {i, v: -1}; tm = setTimeout(next, 700); };
    bush.forEach((x, i) => { x.onclick = () => answer(i); }); m.__up = () => up; m.__answer = answer; m.__next = () => { clearTimeout(tm); next(); };
    m.querySelector('.csb-x').onclick = () => { clearTimeout(tm); m.remove(); res(won); }; next(); }); }
};

/* ================= 📖 the book ================= */
function open(o){
  const E = window.CreatursueEngine, ALLF = window.CreatursueFacts || {}, CH = o.chapters || [[o.map || 'rainforest', o.ids || Object.keys(ALLF[o.map || 'rainforest'] || {})]], F = Object.assign({}, ...CH.map(c => ALLF[c[0]] || {}));   /* 📑 chapters [[map, ids], …]: one per map */
  const on = CH.findIndex(c => o.page ? c[1].includes(o.page) : c[0] === o.map); let ch = Math.max(0, on), ids = CH[ch][1], l = o.lang === 'th' ? 'th' : 'en';
  const el = document.createElement('div'); el.className = 'csb'; (o.root || document.body).appendChild(el);
  const B = {el, close, page, index, test, lang: () => l};
  function close(){ el.remove(); if(o.onClose) o.onClose(); }
  function bar(back){ const L = W[l]; return '<div class="csb-top"><button class="csb-btn csb-back">' + esc(back ? L.back : L.close) + '</button><h2>📖 ' + esc(L.title) + ' · ' + esc(L.maps[CH[ch][0]] || '') + '</h2><button class="csb-btn csb-lang">' + esc(L.lang) + '</button></div>'; }
  function wire(back){ el.querySelector('.csb-back').onclick = () => { if(back && !(o.direct && back === o.page)){ did('open', 'paper', {size: 0.2, or: 'key'}); index(); } else { did('shut', 'paper', {size: 0.4, or: 'key'}); close(); } }; el.querySelector('.csb-lang').onclick = () => { l = l === 'th' ? 'en' : 'th'; if(o.onLang) o.onLang(l); back ? page(back) : index(); }; }
  function ink(s){ return s.done ? 'none' : s.g <= 0 ? 'grayscale(1) sepia(.6) opacity(.45) blur(1px)' : 'grayscale(' + (1 - s.g / s.spots).toFixed(2) + ') sepia(' + (0.5 * (1 - s.g / s.spots)).toFixed(2) + ')'; }
  function index(){ const L = W[l], n = ids.filter(id => E.pageState(o.book, id).done).length;
    el.innerHTML = '<div class="csb-paper">' + bar(null) + '<div class="csb-sub">' + n + ' / ' + ids.length + ' ' + esc(L.pages) + '</div>' + (CH.length > 1 ? '<div class="csb-row csb-chaps" style="margin:0 0 10px">' + CH.map((c, i) => '<button class="csb-btn' + (i === ch ? ' go' : '') + '" data-c="' + i + '">' + esc(L.maps[c[0]]) + '</button>').join('') + '</div>' : '') + '<div class="csb-grid">' + ids.map((id, i) => { const s = E.pageState(o.book, id), f = F[id] || {}, sp = E.ALL[id] || {};
      return '<button class="csb-card" data-id="' + id + '" style="--r:' + ((i % 3) - 1) * 1.2 + 'deg"><div class="im" style="filter:' + ink(s) + '"></div><b>' + esc(pick(f.name, l) || sp.name) + '</b><s>' + '●'.repeat(Math.min(s.g, s.spots)) + '○'.repeat(Math.max(0, s.spots - s.g)) + '</s>'
        + (s.done ? '<span class="st">✅</span>' : s.challenge ? '<span class="st">🎯</span>' : '') + '</button>'; }).join('') + '</div></div>';
    el.querySelectorAll('.csb-card').forEach(c => { setPic(c.querySelector('.im'), c.dataset.id); c.onclick = () => { did('open', 'paper', {size: 0.3, or: 'pop'}); page(c.dataset.id); }; }); el.querySelectorAll('.csb-chaps button').forEach(x => { x.onclick = () => { did('open', 'paper', {size: 0.2, or: 'key'}); ch = +x.dataset.c; ids = CH[ch][1]; index(); }; }); wire(null); el.scrollTop = 0; }
  function page(id){ const L = W[l], s = E.pageState(o.book, id), f = F[id] || {}, sp = E.ALL[id] || {}, tr = f.traits || [], c = f.challenge || {}, ph = o.photos && o.photos[id];
    const nums = f.numbers ? Object.keys(f.numbers).filter(k => f.numbers[k]).map(k => '<span>' + (L.nums[k] || '•') + ' ' + esc(f.numbers[k].value) + ' — ' + esc(pick(f.numbers[k].kid, l)) + '</span>').join('') : '';
    /* 🌀 cs-m5a: a legend's page: every line says if it is the story or real, no line stands without its badge */
    const lg = f.badge, said = x => { const re = x.kind !== 'legend'; return '<span class="csb-say2"><i class="csb-kind' + (re ? ' real' : '') + '">' + (re ? '✔ ' + esc(L.real) : '🌀 ' + esc(L.legend)) + '</i> ' + esc(pick(x, l)) + '</span>'; }, P0 = (o.book.pages || {})[id] || {};
    const more = !lg || s.g < s.spots ? '' : '<div class="csb-tr"><b>🐟 ' + esc(L.also) + ': ' + esc(pick(f.real_thing.name, l)) + '</b>' + f.real_thing.lines.map(said).join('') + '</div><div class="csb-tr"><b>' + esc(L.trail) + '</b>' + f.legend_trail.clues.map(c2 => '<span class="csb-say2"><u>' + esc(pick(c2.find, l)) + '</u></span>' + said(c2.legend) + said(c2.real)).join('') + '</div>' + (f.extra || []).map(x => '<div class="csb-tr">' + said(x) + '</div>').join('');
    const sf = f.safety, safe = sf && (s.g > 0 || sf.level === 'd1') ? '<div class="csb-safe' + (sf.level === 'd1' ? ' d1' : '') + '">' + esc(pick(sf.line, l)) + (sf.level === 'd1' ? ['warning', 'help', 'never'].filter(k => sf[k]).map(k => '<span>' + ({warning: '👀 ', help: '🚑 ', never: '✋ '})[k] + esc(pick(sf[k], l)) + '</span>').join('') : '') + '</div>' : '';
    el.innerHTML = '<div class="csb-paper">' + bar(id) + '<div class="csb-page"><div><div class="csb-pic"><div class="im" style="filter:' + ink(s) + '"></div>' + (s.done ? '<span class="csb-stamp">✅</span>' : '') + '</div>'
      + '<div class="csb-pol">' + (ph ? '<img alt="" src="' + ph + '">' : '<div style="width:150px;height:112px;display:grid;place-items:center;background:#eee;font-size:12px">' + esc(L.nophoto) + '</div>') + '<i>' + esc(L.photo) + '</i></div></div>'
      + '<div><h3 class="csb-name">' + esc(pick(f.name, l) || sp.name) + '</h3><div class="csb-sci">' + esc(lg ? '🌀 ' + L.isLegend : (f.name && f.name.sci) || '') + '</div>' + (sp.forms ? '<div class="csb-sub" style="margin:4px 0">🐉 ' + esc(L.forms) + ': ' + (P0.form || 0) + ' / ' + sp.forms + '</div>' : '') + '<div class="csb-gauge">' + '●'.repeat(Math.min(s.g, s.spots)) + '○'.repeat(Math.max(0, s.spots - s.g)) + '</div>' + safe
      + (s.g <= 0 ? '<div class="csb-tr lock">' + esc(L.spilled) + (lg ? ' ' + esc(L.lordHint) : '') + '</div>' : '')
      + (s.g > 0 && f.safety && f.safety.line ? '<div class="csb-tr care">⚠️ ' + esc(pick(f.safety.line, l)) + '</div>' : '')   /* cs-m6c: the keep-away line stands on top, from the first photo on */
      + tr.map((t, i) => i < s.g ? '<div class="csb-tr"><b>' + esc(l === 'th' && t.part_th || t.part) + '</b>' + (lg ? said(t.line) + said(t.why) : esc(pick(t.line, l)) + ' ' + esc(pick(t.why, l))) + '</div>' : '<div class="csb-tr lock">🔒 ' + esc(L.snap) + (l === 'th' ? '' : ' ' + esc(t.part.toLowerCase())) + '</div>').join('')
      + more + (s.g >= s.spots && !lg ? '<div class="csb-num">' + nums + (f.eats && f.eats.line ? '<span>' + esc(L.eats) + ': ' + esc(pick(f.eats.line, l)) + '</span>' : '') + '</div>' : '')
      + (s.done ? '<div class="csb-test">✅ ' + esc(L.done) + '</div>' : s.challenge ? '<div class="csb-test">' + esc(L.full) + '<br><b>' + esc(c.label || L.test) + '</b><br>' + (TESTS[c.type] ? '<button class="csb-btn go csb-run">' + esc(L.go) + '</button>' : '<small>' + esc(L.soon) + '</small>') + '</div>' : '')
      + '</div></div></div>';
    setPic(el.querySelector('.csb-pic .im'), id); wire(id); el.scrollTop = 0;
    const run = el.querySelector('.csb-run'); if(run) run.onclick = () => test(id); }
  function test(id){ const f = F[id] || {}, c = f.challenge || {}, fn = TESTS[c.type]; if(!fn) return Promise.resolve(false);
    return fn(c, W[l], l, id, f).then(ok => { if(ok && E.challengeDone(o.book, id)){ if(o.onDone) o.onDone(id); } page(id); return ok; }); }
  if(o.page) page(o.page); else index();
  return B;
}
window.CreatursueBook = {version: 'cs-m6d', open, TESTS, CALLS, WORDS: W, KIT: {modal, finish, shuffled, setPic, esc, snd, did, pick, nameIn, fill}};
})();
