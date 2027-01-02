
(function(){
'use strict';
if(window.CreatursueBag) return;
const W = {en: {title: "Explorer's backpack", met: '{n} of {m} creatures met', close: '✕ Close', lang: 'ไทย', all: '🎒 All', here: 'Out now', hint: '👣 = out on this walk right now. Tap a tag to learn where to look.', wild: 'Wild walk: the bag keeps quiet about who is out. Use your eyes and ears!',
    now: '👣 It is out on this walk. Go and look!', night: '🌙 It wakes up at dusk and at night. Pick that time at camp.', bigger: '🗺️ It needs more room. Look for it on a Medium map.', nightbig: '🌙 Look for it on a night walk on a Medium map.', asleep: '💤 It sleeps in a crack now. Wait for the morning in the boat.', quiet: '🍃 It may turn up later on this walk.', secret: '🌿 No hints on a wild walk.',
    call: '👂 Listen for', noCall: '👀 No sound', size: ['Small', 'Middle size', 'Big'], today: '📷 Photos on this walk', page: '📖 Open its page', ok: '◀ Back to the bag', open: 'Open the backpack', other: '🗺️ Around the map'},
  th: {title: 'เป้นักสำรวจ', met: 'พบแล้ว {n} จาก {m} ชนิด', close: '✕ ปิด', lang: 'EN', all: '🎒 ทั้งหมด', here: 'ออกมาแล้ว', hint: '👣 = ออกมาแล้วในรอบนี้ แตะป้ายเพื่อดูว่าหาได้ที่ไหน', wild: 'รอบนี้ไม่มีคำใบ้ ลองใช้ตามองและหูฟังดูนะ!',
    now: '👣 ออกมาแล้วในรอบนี้ ไปหากันเลย!', night: '🌙 มันออกมาตอนเย็นและกลางคืน เลือกเวลาได้ที่แคมป์', bigger: '🗺️ มันต้องการที่กว้าง ลองหาในแผนที่ขนาดกลาง', nightbig: '🌙 ลองหาตอนกลางคืนในแผนที่ขนาดกลาง', asleep: '💤 ตอนนี้มันนอนในซอกหิน รอตอนเช้าบนเรือนะ', quiet: '🍃 เดี๋ยวมันอาจโผล่มาในรอบนี้', secret: '🌿 โหมดป่าจริงไม่มีคำใบ้',
    size: ['ตัวเล็ก', 'ตัวกลาง', 'ตัวใหญ่'], today: '📷 รูปที่ถ่ายในรอบนี้', page: '📖 เปิดหน้าสมุด', ok: '◀ กลับไปที่เป้', open: 'เปิดเป้', other: '🗺️ รอบ ๆ แผนที่'}};
/* 🧵 the pockets: places of the facts files ("rainforest:canopy") in the order they hang in the bag, top of the map first */
const PLACE = {dunes: ['🏜️', 'Sand dunes', 'บนเนินทราย'], burrow: ['🕳️', 'Burrow', 'ในโพรง'], plain: ['🌾', 'Flat plain', 'บนที่ราบ'], cliffs: ['🪨', 'Rocky cliffs', 'บนหน้าผาหิน'], cave: ['🦇', 'Cave', 'ในถ้ำ'], spring: ['🌴', 'By the spring', 'ริมน้ำในโอเอซิส'], rain_pool: ['🌧️', 'Rain pool', 'ในแอ่งน้ำฝน'], canyon: ['🏞️', 'Canyon', 'ในหุบผา'],   /* 🏜️ cs-m7l */
  canopy: ['🌳', 'Treetops', 'บนยอดไม้'], trunk: ['🪵', 'Tree trunks', 'ตามลำต้นไม้'], floor: ['🍂', 'Forest floor', 'บนพื้นป่า'], bank: ['🌾', 'River bank', 'ริมฝั่งน้ำ'], reeds: ['🎋', 'Reeds', 'ในกอหญ้าริมน้ำ'], surface: ['🪷', 'On the water', 'บนผิวน้ำ'], water: ['💧', 'In the water', 'ในน้ำ'], bottom: ['🪨', 'River bed', 'ก้นแม่น้ำ'],
  tundra: ['🌾', 'Tundra', 'บนทุ่งทุนดรา'], snow: ['❄️', 'Snow', 'บนหิมะ'], under_snow: ['🕳️', 'Under the snow', 'ใต้หิมะ'], pond: ['💧', 'Pond', 'ในบึง'], bird_cliff: ['🪨', 'Bird cliff', 'บนหน้าผานก'], sea_ice: ['🧊', 'Sea ice', 'บนน้ำแข็งทะเล'], under_ice: ['🌊', 'Under the ice', 'ใต้น้ำแข็ง'], open_water: ['🌊', 'Open sea', 'ในทะเลเปิด'],   /* ❄️ cs-w3 */
  beach: ['🏖️', 'Beach', 'บนชายหาด'], shore_rocks: ['🐚', 'Shore rocks', 'ตามโขดหินริมทะเล'], waves: ['🌊', 'Among the waves', 'กลางคลื่น'], open_water: ['🔵', 'Open sea', 'กลางทะเล'], seagrass: ['🌱', 'Seagrass', 'ในทุ่งหญ้าทะเล'], coral: ['🪸', 'Coral garden', 'ในสวนปะการัง'], sand: ['⏳', 'Sandy sea bed', 'บนพื้นทราย']};
if(window.CreatursueTimes && window.CreatursueTimes.pockets) window.CreatursueTimes.pockets(PLACE);   /* 🏜️ cs-r21b: maps with a table of their own */
const ORDER = Object.keys(PLACE), placeOf = f => { const p = String(((f && f.maps) || [])[0] || '').split(':')[1] || ''; return PLACE[p] ? p : 'other'; };
/* 📍 cs-r21: the pocket = where the walk really puts it (CreatursueTimes), the same place as in the 📖 field book */
const pocketOf = (id, f) => { const z = window.CreatursueTimes && window.CreatursueTimes.zone(id); return z && PLACE[z] ? z : placeOf(f); };
function pockets(ids, F){ const G = {}; ids.forEach(id => { const p = pocketOf(id, F[id]); (G[p] = G[p] || []).push(id); }); return ORDER.concat('other').filter(p => G[p]).map(p => [p, G[p]]); }
/* 🌙 can it come on this walk at all? (the same rules as CreatursueEngine.draw) */
function why(id, trip){ const E = window.CreatursueEngine, s = E.ALL[id]; if(!s || !trip) return ''; if(trip.zz && trip.zz.includes(id)) return 'asleep'; const L = E.LEVELS[trip.level | 0] || {}, dark = trip.time === 'night' || trip.time === 'dusk', small = trip.size === 's';
  if(s.forms || s.tier === 'mystical') return trip.time === 'night' && !small ? '' : 'nightbig';
  if(L.all) return ''; const n = s.night && !dark, b = s.tier === 'legendary' && small; return n && b ? 'nightbig' : n ? 'night' : b ? 'bigger' : ''; }
const BAG = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M23 12c0-9 18-9 18 0" fill="none" stroke="#3A2414" stroke-width="4.5" stroke-linecap="round"/><path d="M11 26c-6 2-7 9-6 20 0 4 3 5 6 4zM53 26c6 2 7 9 6 20 0 4-3 5-6 4z" fill="#5A3A22" stroke="#2E1C0E" stroke-width="2"/><path d="M11 27C11 15 19 10 32 10s21 5 21 17v23c0 6-4 9-10 9H21c-6 0-10-3-10-9z" fill="#8A5C3A" stroke="#2E1C0E" stroke-width="2.4"/>'
  + '<rect x="17" y="38" width="30" height="17" rx="5" fill="#6A4527" stroke="#2E1C0E" stroke-width="2"/><path d="M20 42h24" stroke="#E3C184" stroke-width="1.4" stroke-dasharray="3 2.4"/><path d="M11 27C11 15 19 10 32 10s21 5 21 17c0 5-9 9-21 9s-21-4-21-9z" fill="#A87449" stroke="#2E1C0E" stroke-width="2.4"/><path d="M15 26c1-8 8-12 17-12" fill="none" stroke="#D3A070" stroke-width="2.4" stroke-linecap="round"/>'
  + '<path d="M27 29h10v14H27z" fill="#5A3A22" stroke="#2E1C0E" stroke-width="1.6"/><rect x="25.5" y="34" width="13" height="9" rx="2" fill="none" stroke="#F0C558" stroke-width="2.8"/><path d="M32 35v7" stroke="#F0C558" stroke-width="2"/></svg>';
const did = (v, m, o) => { try{ if(window.UISound && UISound.did) UISound.did(v, m, o); else if(window.UISound) UISound.play(o.or); }catch(e){} };
const fill = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k]);

function make(o){
  const E = window.CreatursueEngine, KIT = window.CreatursueBook.KIT, CAST = window.CreatursueCast || {}, {esc, pick, setPic} = KIT, F = (window.CreatursueFacts || {})[o.map] || {}, ids = o.ids.filter(id => E.ALL[id]), P = pockets(ids, F), shots = {};
  let el = null, l = o.lang === 'th' ? 'th' : 'en', tab = 'all', trip = null, out = new Set();
  const st = id => E.pageState(o.book, id), met = L => L.filter(id => st(id).g > 0).length, nameOf = id => pick((F[id] || {}).name, l) || E.ALL[id].name, hints = () => !!trip && !!(E.LEVELS[trip.level | 0] || {}).hints, here = id => hints() && out.has(id);
  const pName = p => p === 'other' ? W[l].other : PLACE[p][0] + ' ' + PLACE[p][l === 'th' ? 2 : 1];
  const ink = s => s.done || s.g >= s.spots ? 'none' : s.g <= 0 ? 'grayscale(1) sepia(.6) opacity(.5)' : 'grayscale(' + (0.6 * (1 - s.g / s.spots)).toFixed(2) + ')';
  const dots = s => '●'.repeat(Math.min(s.g, s.spots)) + '○'.repeat(Math.max(0, s.spots - s.g));
  const btn = document.createElement('button'); btn.className = 'csg-btn'; btn.setAttribute('data-sound', 'none'); btn.innerHTML = BAG + '<b></b>'; o.root.appendChild(btn); btn.onclick = () => open();
  function update(){ btn.querySelector('b').textContent = met(ids) + '/' + ids.length; btn.setAttribute('aria-label', W.en.open); }
  function snap(id){ shots[id] = (shots[id] || 0) + 1; update(); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump'); }
  function open(id){ if(el || (o.can && !o.can())) return; trip = (o.live && o.live()) || null; out = new Set((trip && trip.out) || []); did('open', 'soft', {size: 0.7, or: 'pop'}); el = document.createElement('div'); el.className = 'csg'; o.root.appendChild(el);
    el.onclick = e => { if(e.target === el) close(); }; addEventListener('keydown', keys, true); if(o.onOpen) o.onOpen(); draw(true); if(id) card(id); }
  function close(){ if(!el) return; removeEventListener('keydown', keys, true); el.remove(); el = null; did('shut', 'soft', {size: 0.6, or: 'key'}); if(o.onClose) o.onClose(); }
  /* ⌨️ while the bag is open no key reaches the walk · B or Esc = one step back */
  const CK = window.CreatursueKeys, hit = e => CK ? CK.id(e) === 'bag' : e.code === 'KeyB';   /* ⌨️ cs-key1 */
  function keys(e){ if(!el || el.style.display === 'none') return; if(e.code !== 'Tab' && e.code !== 'Enter' && e.code !== 'Space') e.stopImmediatePropagation(); else { e.stopImmediatePropagation(); return; } if(e.repeat) return; if(e.code === 'Escape' || hit(e)){ const v = el.querySelector('.csg-veil'); if(v) v.remove(); else close(); } }
  const tag = (id, i) => { const s = st(id), c = (here(id) ? '<u class="here">👣</u>' : why(id, trip) ? '<u>' + (why(id, trip) === 'bigger' ? '🗺️' : '🌙') + '</u>' : '') + (shots[id] ? '<u>📷 ' + shots[id] + '</u>' : '') + (s.done ? '<u>✅</u>' : s.challenge ? '<u>🎯</u>' : '');
    return '<button class="csg-tag' + (s.g > 0 ? '' : ' no') + (here(id) ? ' here' : '') + '" data-id="' + id + '" data-sound="none" style="--r:' + ((i * 7) % 5 - 2) * 0.6 + 'deg"><span class="csg-im" style="filter:' + ink(s) + '"></span><b>' + esc(nameOf(id)) + '</b><span class="csg-dots">' + dots(s) + '</span><span class="csg-ch">' + c + '</span></button>'; };
  function draw(first){ const L = W[l], keep = first ? 0 : (el.querySelector('.csg-in') || {}).scrollTop || 0, M = E.MAPS[o.map] || {}, near = ids.filter(here), show = tab === 'here' ? [['here', near]] : P.filter(p => tab === 'all' || p[0] === tab);
    const T = [['all', L.all, met(ids) + '/' + ids.length]].concat(near.length ? [['here', '👣 ' + L.here, near.length]] : [], P.length > 1 ? P.map(p => [p[0], pName(p[0]), met(p[1]) + '/' + p[1].length]) : []);
    el.innerHTML = '<div class="csg-bag" role="dialog" aria-label="' + esc(L.title) + '">' + (first ? '<div class="csg-flap"></div>' : '') + '<div class="csg-top"><button class="csg-b csg-x" data-sound="none">' + esc(L.close) + '</button><h2><span class="em">' + (M.em || '🎒') + ' </span>' + esc(L.title) + '<small>' + esc(fill(L.met, {n: met(ids), m: ids.length})) + '</small></h2><button class="csg-b csg-l" data-sound="none">' + esc(L.lang) + '</button></div>'
      + '<div class="csg-tabs">' + T.map(t => '<button class="csg-tab' + (t[0] === tab ? ' on' : '') + '" data-t="' + t[0] + '" data-sound="none">' + esc(t[1]) + ' <i>' + t[2] + '</i></button>').join('') + '</div>'
      + '<div class="csg-in">' + (trip ? '<p class="csg-hint">' + esc(hints() ? L.hint : L.wild) + '</p>' : '') + show.map(p => '<section class="csg-pk"><h3>' + esc(p[0] === 'here' ? '👣 ' + L.here : pName(p[0])) + '<i>' + met(p[1]) + '/' + p[1].length + '</i></h3><div class="csg-grid">' + p[1].slice().sort((a, b) => here(b) - here(a)).map(tag).join('') + '</div></section>').join('') + '</div></div>';
    const bag = el.firstChild; if(!first) bag.style.animation = 'none';
    el.querySelector('.csg-x').onclick = close; el.querySelector('.csg-l').onclick = () => { l = l === 'th' ? 'en' : 'th'; if(o.onLang) o.onLang(l); draw(); };
    el.querySelectorAll('.csg-tab').forEach(b => { b.onclick = () => { if(b.dataset.t === tab) return; tab = b.dataset.t; did('open', 'soft', {size: 0.2, or: 'key'}); draw(); el.querySelector('.csg-in').scrollTop = 0; }; });
    el.querySelectorAll('.csg-tag').forEach(b => { setPic(b.querySelector('.csg-im'), b.dataset.id); b.onclick = () => { did('open', 'soft', {size: 0.2, or: 'pop'}); card(b.dataset.id); }; });
    el.querySelector('.csg-in').scrollTop = keep; }
  function card(id){ const L = W[l], s = st(id), w = why(id, trip), z = CAST.bulk ? CAST.bulk(id) : -1, call = l === 'en' && CAST.CALL && CAST.CALL[id], v = document.createElement('div'); v.className = 'csg-veil';
    const mute = call && /^nothing/.test(call), now = !trip ? '' : here(id) ? '<p class="now">' + esc(L.now) + '</p>' : w ? '<p class="wait">' + esc(L[w]) + '</p>' : '<p>' + esc(hints() ? L.quiet : L.secret) + '</p>';
    v.innerHTML = '<div class="csg-card"><div><span class="csg-im" style="filter:' + ink(s) + '"></span><span class="csg-dots" style="text-align:center;margin-top:5px;font-size:16px">' + dots(s) + (s.done ? ' ✅' : '') + '</span></div><div><h3>' + esc(nameOf(id)) + '</h3><p>' + esc((window.CreatursueTimes && window.CreatursueTimes.where(id, l, s.g > 0)) || pName(pocketOf(id, F[id]))) + (z >= 0 ? ' · ' + esc(L.size[z]) : '') + '</p>' + now
      + (call ? '<p>' + esc(mute ? L.noCall + call.slice(7).replace(/^ — /, ': ') : L.call + ' ' + call) + '</p>' : '') + (shots[id] ? '<p>' + esc(L.today) + ': ' + shots[id] + '</p>' : '') + '</div><div class="row"><button class="csg-b csg-ok" data-sound="none">' + esc(L.ok) + '</button>' + (o.openPage ? '<button class="csg-b go csg-pg" data-sound="none">' + esc(L.page) + '</button>' : '') + '</div></div>';
    const old = el.querySelector('.csg-veil'); if(old) old.remove(); el.firstChild.appendChild(v); setPic(v.querySelector('.csg-im'), id); const back = () => { did('shut', 'soft', {size: 0.2, or: 'key'}); v.remove(); };
    v.onclick = e => { if(e.target === v) back(); }; v.querySelector('.csg-ok').onclick = back;
    /* 📖 the field book opens over the bag; closing it brings the bag back (a field test may have stamped the page) */
    if(o.openPage) v.querySelector('.csg-pg').onclick = () => { el.style.display = 'none'; o.openPage(id, nl => { if(!el) return; el.style.display = ''; if(nl) l = nl === 'th' ? 'th' : 'en'; update(); draw(); card(id); }); }; }
  /* ⌨️ B opens it (not while a text box has the keys) */
  const hot = e => { if(!hit(e) || e.repeat || el || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return; open(); };
  addEventListener('keydown', hot); update();
  return {btn, update, snap, open, close, card, isOpen: () => !!el, shots, destroy(){ removeEventListener('keydown', hot); removeEventListener('keydown', keys, true); if(el){ el.remove(); el = null; } btn.remove(); }};
}
window.CreatursueBag = {version: 'cs-bag1', make, why, pockets, PLACE, WORDS: W};
})();
