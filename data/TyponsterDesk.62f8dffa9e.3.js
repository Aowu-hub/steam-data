
window.TyDesk = (function(){
  'use strict';
  const MAX = 3000, CHS = 12, LOCAL_MS = 5000, SHEET_MS = 30000, THINK = 5;   /* letters a sheet · sheets a story · device save · Sheet save · a pause longer than 5 s = thinking time */
  /* 🖼️ STORY STARTERS — a picture postcard from a REAL station of the line + a first line on a torn ticket (24 🇬🇧 + 12 🇹🇭, plan §2) */
  const STARTERS = {en: [
    ['🔑', 'Lost and Found', '🐶', '📄', 'Lost dog poster', 'The poster said LOST DOG, but the dog was sitting right under it…'],
    ['🎪', 'Festival News', '🎪', '✨', 'Festival lights', 'When the festival lights came on, one lantern floated away all by itself…'],
    ['🗼', 'Lighthouse', '🌧️', '🗼', 'Storm at the lighthouse', 'The night the bell would not stop ringing, Qwerty woke me up…'],
    ['🥚', 'Farm Crates', '🥚', '🐣', 'The wobbly egg', 'One egg in the crate was wobbling, and then it knocked three times…'],
    ['🧁', 'Bakery Order', '🧁', '📝', 'A strange cake order', 'The order said: one cake, big enough for a giant, ready by noon…'],
    ['👟', 'Shoe Shop', '👟', '💨', 'Running shoes', 'The red shoes in the window ran away before anyone could try them on…'],
    ['🏞️', 'Park Postcards', '🦆', '🌳', 'The duck parade', 'Every morning the ducks lined up by the pond, as if they were waiting for a train…'],
    ['🐾', 'Pet Notes', '🐱', '✉️', 'A note from the cat', 'I found a note under my pillow, and it was signed with a paw…'],
    ['🧸', 'Toy Shop Sign', '🧸', '🌙', 'Toys at night', 'When the toy shop closed, the old teddy bear opened one eye…'],
    ['🏖️', 'Holiday Postcards', '🐚', '🏖️', 'A shell that talks', 'I held the shell to my ear, and instead of the sea I heard a voice say my name…'],
    ['📬', 'Reply Mailbox', '📬', '🗝️', 'A letter with no name', 'A letter came for me with no name on it, only a drawing of a key…'],
    ['🏆', 'Record Board', '🐌', '🏆', 'The slowest race', 'Everyone laughed when the snail signed up for the big race…'],
    ['💌', 'Invitations', '💌', '🥄', 'A secret party', 'The invitation said: come at midnight, bring a spoon, tell no one…'],
    ['📔', 'Diary Pages', '📔', '🗺️', 'Grandpa’s diary', 'Inside Grandpa’s old diary was a map, and the X was in our garden…'],
    ['🌙', 'Night Port Stories', '⛵', '🌙', 'The boat with no captain', 'A little boat sailed into the Night Port with no one on board…'],
    ['🐟', 'Fish Market', '🐟', '👑', 'The fish with a crown', 'At the fish market, one fish was wearing a tiny gold crown…'],
    ['🌫️', 'Foggy Pier', '🌫️', '👣', 'Footprints in the fog', 'In the fog on the pier I saw footprints, and they were bigger than a car…'],
    ['🚤', 'Night Boat', '🚤', '⭐', 'Sailing to the stars', 'The night boat did not stop at the last pier. It kept going, up into the sky…'],
    ['🆘', 'Rescue Rock', '🐧', '🆘', 'Who needs help?', 'Someone had written HELP on Rescue Rock, in very, very small letters…'],
    ['🕰️', 'Clock Tower', '🕰️', '⏸️', 'The clock stopped', 'At three o’clock the clock tower stopped, and so did everyone in town except me…'],
    ['🧺', 'Market Gate', '🧺', '🍎', 'The magic basket', 'Whatever you put in the old basket came out twice as big…'],
    ['🎆', 'Fireworks Pier', '🎆', '🐉', 'A dragon in the sky', 'The last firework did not fade. It turned into a dragon and looked right at me…'],
    ['🌊', 'Noon Bay', '🍾', '🌊', 'Message in a bottle', 'The bottle washed up at Noon Bay, and the message inside was in my own handwriting…'],
    ['🌅', 'Depot', '🚂', '🌅', 'The first train', 'Before the sun came up, a train I had never seen before stopped at the depot…']],
  th: [
    ['🛶', 'ตลาดน้ำ', '🛶', '🥭', 'เรือมะม่วง', 'เช้านี้ที่ตลาดน้ำ มีเรือลำหนึ่งขายมะม่วงที่พูดได้…'],
    ['💌', 'จดหมายเพื่อน', '🐦', '💌', 'จดหมายจากนก', 'นกตัวหนึ่งบินมาเกาะหน้าต่าง แล้ววางจดหมายไว้ให้ฉัน…'],
    ['🌾', 'ข่าวท้องนา', '🐸', '🌾', 'กบในนา', 'คืนนั้นกบทุกตัวในนาร้องเพลงเดียวกันพร้อมกัน…'],
    ['🔑', 'ท่าเรือของหาย', '🔑', '📦', 'กุญแจลึกลับ', 'ฉันเจอกุญแจดอกเล็กที่ท่าเรือ มันเปิดอะไรได้นะ…'],
    ['👵', 'จดหมายถึงยาย', '👵', '🍰', 'ขนมให้ยาย', 'พรุ่งนี้เป็นวันเกิดยาย ฉันอยากทำขนมให้ยายเอง…'],
    ['🏮', 'งานลอยกระทง', '🏮', '✨', 'โคมหลงทาง', 'คืนงานลอยกระทง โคมดวงหนึ่งลอยกลับมาหาฉัน…'],
    ['🏆', 'รางวัลงานวัด', '🐢', '🏆', 'เต่าวิ่งแข่ง', 'ทุกคนหัวเราะ เมื่อเต่าตัวน้อยสมัครวิ่งแข่ง…'],
    ['📔', 'บันทึกกลางคืน', '📔', '🌙', 'เสียงเคาะประตู', 'คืนนี้ฉันนอนไม่หลับ เพราะได้ยินเสียงเคาะประตูเบา ๆ…'],
    ['🌧️', 'ท่าน้ำฝนตก', '☂️', '🌧️', 'ร่มวิเศษ', 'ฝนตกหนักมาก แต่ร่มคันใหม่ของฉันพาฉันลอยขึ้นฟ้า…'],
    ['🏠', 'บ้านริมน้ำ', '🐈', '🏠', 'แมวบนหลังคา', 'แมวสีส้มนั่งบนหลังคาบ้านริมน้ำทุกเย็น มันรอใครอยู่นะ…'],
    ['🛕', 'บันไดวัด', '🐉', '🛕', 'พญานาคกะพริบตา', 'ที่บันไดวัด พญานาคตัวหนึ่งกะพริบตาให้ฉัน…'],
    ['🐃', 'สะพานควาย', '🐃', '🌈', 'ควายกับรุ้ง', 'ควายตัวใหญ่เดินข้ามสะพาน แล้วหยุดมองรุ้งกินน้ำ…']]};
  const L = {en: {}, th: {}};
  let H = null, D = null, el = null, raf = 0;
  const $q = s => el.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const len = s => Array.from(String(s || '')).length;
  const cut = (s, n) => Array.from(String(s || '')).slice(0, n).join('');
  const now = () => performance.now() / 1000;
  const hhmm = d => { d = d || new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const stamp = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + hhmm(d); };
  const touchy = () => (window.matchMedia && matchMedia('(pointer: coarse)').matches) || document.body.classList.contains('touchy');
  // words: 🇬🇧 by spaces · 🇹🇭 the browser's word cutter (Intl.Segmenter) when it has one, else ≈ 4 letters a word (the server counts the same way)
  function words(s){ s = String(s || ''); let n = (s.match(/[A-Za-z0-9'’]+/g) || []).length; const th = (s.match(/[฀-๿]+/g) || []);
    if(th.length){ try{ const seg = new Intl.Segmenter('th', {granularity: 'word'}); th.forEach(p => { for(const w of seg.segment(p)) if(w.isWordLike) n++; }); }catch(e){ n += Math.round(len(th.join('')) / 4); } } return n; }
  const sid = () => 'st-' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
  const sfx = (k) => { try{ if(!(window.UISound && UISound.isOn && UISound.isOn() && UISound.tone)) return;
    if(k === 'key') UISound.tone(1900 + Math.random() * 300, 0.025, {type: 'square', gain: 0.05});
    else if(k === 'ding') UISound.tone(2093, 0.7, {type: 'sine', gain: 0.22});
    else if(k === 'ding2'){ UISound.tone(2093, 0.5, {type: 'sine', gain: 0.22}); UISound.tone(2093, 0.7, {type: 'sine', gain: 0.22, delay: 0.22}); }
    else if(k === 'roll') UISound.play('whoosh'); }catch(e){} };

  /* ================= 💾 device copy (every 5 s) — one JSON per player =================
     {stories: {id: {id, title, line, started, saved, chapters: [{n, text, stats, dirty}]}}, last} · dirty = not on the Sheet yet */
  const lkey = () => 'sp_typonster_desk:' + H.player;
  function localGet(){ try{ const v = JSON.parse(localStorage.getItem(lkey()) || 'null'); return v && v.stories ? v : {stories: {}, last: ''}; }catch(e){ return {stories: {}, last: ''}; } }
  function localPut(){ if(!D) return; try{ localStorage.setItem(lkey(), JSON.stringify(D.book)); D.inkAt = new Date(); D.wet = false; inkNote(); }catch(e){} }
  // merge the Sheet's copy into this device's: a chapter typed here and not saved up yet wins; else the Sheet's
  function merge(server){ const B = D.book; (server || []).forEach(s => { const L2 = B.stories[s.id];
      if(!L2){ B.stories[s.id] = {id: s.id, title: s.title, line: s.line, started: s.started, saved: s.saved, chapters: s.chapters.map(c => ({n: c.n, text: c.text, stats: c.stats || {}, dirty: false}))}; return; }
      s.chapters.forEach(c => { const m = L2.chapters.find(x => x.n === c.n); if(!m) L2.chapters.push({n: c.n, text: c.text, stats: c.stats || {}, dirty: false}); else if(!m.dirty){ m.text = c.text; m.stats = c.stats || m.stats; } });
      L2.chapters.sort((a, b) => a.n - b.n); if(!L2.chapters.some(c => c.dirty)) L2.title = s.title; }); }
  const storyList = () => Object.values(D.book.stories).filter(s => s.chapters.some(c => len(c.text))).sort((a, b) => (b.saved || '') > (a.saved || '') ? 1 : -1);

  /* ================= 🗄️ the Sheet (every 30 s + on leave / hidden tab) — one chapter a call, in order ================= */
  function run(fn, args){ return new Promise((ok, no) => { if(!H.server) return no(new Error('offline'));
    google.script.run.withSuccessHandler(ok).withFailureHandler(no)[fn].apply(null, args); }); }
  async function sheetFlush(){ const DD = D, HH = H; if(!DD || DD.flushing || !HH.server) return; DD.flushing = true;   /* DD: leaving the desk mid-save still finishes this save */
    try{ for(const s of Object.values(DD.book.stories)) for(const c of s.chapters){ if(!c.dirty) continue; const sent = c.text;
        const r = await run('saveTyponsterStory', [HH.player, DD.pin || '', {story: s.id, title: s.title, line: s.line, n: c.n, text: sent, started: s.started, stats: c.stats}]);
        if(r && r.ok){ if(c.text === sent) c.dirty = false; DD.sheetAt = new Date(); s.saved = r.saved || s.saved; } else if(r && r.pin === false){ DD.sheetOff = true; break; } }
      try{ localStorage.setItem('sp_typonster_desk:' + HH.player, JSON.stringify(DD.book)); }catch(e){} }catch(e){ /* no network: the device copy keeps every word, the next tick tries again */ }
    finally{ DD.flushing = false; if(D === DD) inkNote(); } }

  /* ================= the van ================= */
  function mount(){ if(el) return; el = document.createElement('section'); el.id = 'scr-desk'; el.className = 'hidden';
    el.innerHTML = '<div class="tyd-bar"><button class="tyd-back" data-sound="none">◀ Letter Line</button><div class="tyd-where"></div><button class="tyd-shelf" data-sound="pop" title="My stories">📚</button></div>' +
      '<div class="tyd-van"><div class="tyd-lamp"></div><div class="tyd-ink"></div><canvas class="tyd-qw"></canvas>' +
      '<div class="tyd-report"></div><div class="tyd-pin"></div>' +
      '<div class="tyd-paper"><div class="tyd-title"><input class="tyd-tin" maxlength="60" autocomplete="off" spellcheck="false" aria-label="Story title"><span class="tyd-ch"></span></div>' +
      '<textarea class="tyd-text" spellcheck="false" autocomplete="off" autocapitalize="sentences" aria-label="Your story"></textarea><div class="tyd-mk" aria-hidden="true"></div><div class="tyd-chirp">🦗<i>✏️</i></div><div class="tyd-phone"></div><div class="tyd-foot"><span class="tyd-count"></span><span class="tyd-saved"></span></div></div>' +
      '<div class="tyd-desk"></div><div class="tyd-tools"><div class="nav"><button class="tyd-prev" aria-label="Chapter before">◀</button><span class="tyd-nav"></span><button class="tyd-next" aria-label="Chapter after">▶</button></div>' +
      '<button class="tyd-proof" data-sound="pop" title="Chirrup reads your page">🔍<span class="lg"> Proof-read</span><b class="n"></b></button><button class="tyd-new" data-sound="pop">📄 New sheet<span class="lg"> (chapter)</span></button><button class="tyd-story" data-sound="pop">✍️ New<span class="lg"> story</span></button></div></div>';
    document.body.appendChild(el);
    const ta = $q('.tyd-text');
    $q('.tyd-back').onclick = () => close();
    $q('.tyd-shelf').onclick = () => startCard('go');
    $q('.tyd-story').onclick = () => startCard('starter');
    $q('.tyd-new').onclick = () => newSheet();
    $q('.tyd-proof').onclick = () => proofTap();
    ta.addEventListener('click', () => markAt(ta));   /* ✏️ tap a pencil mark (the caret lands in it) → Chirrup's card */
    ta.addEventListener('scroll', () => { $q('.tyd-mk').scrollTop = ta.scrollTop; cardClose(); });
    if(window.ResizeObserver) new ResizeObserver(() => mkLayout()).observe(ta); addEventListener('resize', () => mkLayout());
    $q('.tyd-prev').onclick = () => goCh(D.ci - 1); $q('.tyd-next').onclick = () => goCh(D.ci + 1);
    $q('.tyd-tin').addEventListener('input', e => { if(!D.story) return; D.story.title = e.target.value.replace(/\s+/g, ' ').slice(0, 60); cur().dirty = true; wet(); bar(); });
    ta.addEventListener('beforeinput', onBefore); ta.addEventListener('input', onInput); ta.addEventListener('keydown', onKey);
    ['keyup', 'click', 'select'].forEach(k => ta.addEventListener(k, () => { D && (D.caret = ta.selectionStart); }));
    ta.addEventListener('focus', () => kbFit()); ta.addEventListener('blur', () => setTimeout(kbFit, 120));
    if(window.visualViewport){ visualViewport.addEventListener('resize', kbFit); visualViewport.addEventListener('scroll', kbFit); }
    document.addEventListener('visibilitychange', () => { if(D && document.visibilityState === 'hidden'){ localPut(); sheetFlush(); } });
    addEventListener('pagehide', () => { if(D){ localPut(); sheetFlush(); } });
  }
  // 📱 the device keyboard: the van shrinks to the part of the screen you can see (the paper stays above the keys)
  function kbFit(){ if(!el || el.classList.contains('hidden')) return; const vv = window.visualViewport; if(!vv) return;
    const up = touchy() && document.activeElement === $q('.tyd-text') && vv.height < innerHeight * 0.82;
    el.classList.toggle('kb', up); el.style.height = up ? vv.height + 'px' : ''; el.style.top = up ? vv.offsetTop + 'px' : ''; }
  const cur = () => D.story.chapters[D.ci];
  function wet(){ D.wet = true; D.lastEdit = Date.now(); inkNote(); }
  function inkNote(){ if(!el || !D) return; const n = $q('.tyd-ink'), s = $q('.tyd-saved'), sheet = D.sheetAt ? ' · 🗄️ ' + hhmm(D.sheetAt) : '';
    const t = D.wet ? '🖋️ wet ink…' : D.inkAt ? '🖋️ ink dry ✓ ' + hhmm(D.inkAt) : '';
    n.textContent = t; n.classList.toggle('wet', !!D.wet); s.textContent = t + (H.server && !D.sheetOff ? sheet : ''); phoneLine(); }
  function bar(){ const s = D.story; $q('.tyd-where').innerHTML = '✍️ <b>Story Desk</b> · ' + esc(H.player) + ' · ' + (s && s.line === 'th' ? '🇹🇭' : '🇬🇧'); }
  function show(){ const s = D.story, c = cur(), ta = $q('.tyd-text');
    $q('.tyd-tin').value = s.title; $q('.tyd-tin').placeholder = s.line === 'th' ? 'ชื่อเรื่อง' : 'My story';
    ta.value = c.text; ta.classList.toggle('th', s.line === 'th'); ta.lang = s.line === 'th' ? 'th' : 'en';
    ta.placeholder = s.line === 'th' ? 'เริ่มเขียนเรื่องของเธอที่นี่…' : 'Your story starts here…';
    $q('.tyd-ch').textContent = '· ' + (s.line === 'th' ? 'บท ' : 'ch ') + c.n;
    const pin = $q('.tyd-pin'), st = s.starter && (STARTERS[s.line] || [])[s.starter.i];
    pin.innerHTML = st ? cardHtml(st, s.line) : ''; pin.style.display = st ? '' : 'none';
    bar(); counts(); report(); inkNote(); D.proof = null; mkDraw(); cardClose(); clearTimeout(D.pt); D.pt = setTimeout(() => proof(false), 400); }
  function counts(){ const c = cur(), n = len(c.text), full = n >= MAX;
    $q('.tyd-count').innerHTML = (full ? '<span class="full">📄 page full · </span>' : '') + n.toLocaleString() + ' / ' + MAX.toLocaleString() + ' letters';
    $q('.tyd-nav').textContent = (D.story.line === 'th' ? 'บท ' : 'ch ') + c.n + ' / ' + D.story.chapters.length;
    $q('.tyd-prev').disabled = D.ci <= 0; $q('.tyd-next').disabled = D.ci >= D.story.chapters.length - 1;
    $q('.tyd-new').disabled = D.story.chapters.length >= CHS || !len(D.story.chapters[D.story.chapters.length - 1].text);
    fullBanner(full); }
  function goCh(i){ if(!D.story || i < 0 || i >= D.story.chapters.length) return; D.ci = i; show(); UISound.play && UISound.play('tap'); }
  // 📄 roll in a new sheet = the next chapter (the letters that did not fit the last sheet go on it)
  function newSheet(){ const S2 = D.story; if(S2.chapters.length >= CHS){ UI.toast('📚 12 chapters — this book is full. Start a new story ✍️'); return; }
    const last = S2.chapters[S2.chapters.length - 1]; if(!len(last.text)){ D.ci = S2.chapters.length - 1; show(); return; }
    S2.chapters.push({n: S2.chapters.length + 1, text: D.carry || '', stats: {}, dirty: true}); D.carry = ''; D.ci = S2.chapters.length - 1; sfx('roll'); D.roll = now();
    show(); wet(); localPut(); const ta = $q('.tyd-text'); try{ ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }catch(e){} }
  function fullBanner(full){ let b = $q('.tyd-full'); if(!full){ if(b) b.remove(); return; } if(b) return;
    b = document.createElement('div'); b.className = 'tyd-full'; const end = D.story.chapters.length >= CHS;
    b.innerHTML = end ? '📚 12 sheets — the book is full! <button>✍️ New story ▶</button>' : '🔔🔔 Page full — <button>📄 Roll in a new sheet ▶</button>';
    b.querySelector('button').onclick = () => end ? startCard('starter') : newSheet(); $q('.tyd-van').appendChild(b); }

  /* ================= ⌨️ typing + the desk report ================= */
  function onBefore(e){ if(!D || !D.story) return; const ta = e.target, t = e.inputType || '';
    if(/^delete/.test(t)){ tick(true); return; }
    if(!/^insert/.test(t)) return;
    const add = t === 'insertLineBreak' || t === 'insertParagraph' ? '\n' : (e.data != null ? e.data : ''), sel = len(ta.value.slice(ta.selectionStart, ta.selectionEnd));
    if(add && len(ta.value) - sel + len(add) > MAX && e.cancelable && t !== 'insertFromPaste'){ e.preventDefault(); full(); return; }
    if(add) tick(false, add); }
  function onInput(e){ if(!D || !D.story) return; const ta = e.target, c = cur(); let v = ta.value;
    if(len(v) > MAX){ const keep = cut(v, MAX), p = ta.selectionStart; D.carry = (D.carry || '') + Array.from(v).slice(MAX).join(''); v = keep; ta.value = keep; try{ ta.setSelectionRange(Math.min(p, keep.length), Math.min(p, keep.length)); }catch(x){} full(); }   /* a paste or a phone word that runs over: the rest waits for the next sheet */
    c.text = v; c.dirty = true; D.story.saved = stamp(); D.caret = ta.selectionStart; wet(); counts(); report(); penWait(); }
  // 🇹🇭 a Thai story on a computer: the PHYSICAL key → its Kedmanee letter (Windows / Mac set to English still types Thai, like the Thai line)
  function onKey(e){ if(!D || !D.story || D.story.line !== 'th' || touchy() || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !window.K || !K.fromCode) return;
    if(!/^(Key|Digit|Bracket|Semicolon|Quote|Comma|Period|Slash|Minus|Equal|Backslash|Backquote)/.test(e.code)) return;
    const c = K.fromCode(e.code, 'th', e.shiftKey); if(typeof c !== 'string' || len(c) !== 1) return; e.preventDefault();
    const ta = e.target; if(len(ta.value) - (ta.selectionEnd - ta.selectionStart) + 1 > MAX){ full(); return; }
    tick(false, c); ta.setRangeText(c, ta.selectionStart, ta.selectionEnd, 'end'); onInput({target: ta}); }
  function full(){ const t = now(); if(t - (D.fullT || 0) > 1.5){ D.fullT = t; sfx('ding2'); D.ding = t; } fullBanner(true); }
  // one key (or ⌫): keys a minute counts only typing time (a gap > 5 s is thinking), rhythm = how even the gaps are
  function tick(back, add){ const t = now(), c = cur(), st = c.stats || (c.stats = {}), R = D.rep;
    const gap = R.last ? t - R.last : 99; R.last = t; if(gap <= THINK){ R.active += gap; st.sec = Math.round((st.sec || 0) + gap); if(gap <= 2) R.gaps.push(gap); if(R.gaps.length > 200) R.gaps.shift(); }
    R.keys++; st.keys = (st.keys || 0) + 1; if(back){ R.bk++; st.bk = (st.bk || 0) + 1; }
    st.k = R.active > 3 ? Math.round(R.keys / (R.active / 60)) : st.k || 0; st.rh = rhythm(); if(H.phone) st.ph = 1;
    D.chomp = t; if(add === '\n'){ D.ding = t; R.dings++; sfx('ding'); } else if(!back) sfx('key'); }
  function rhythm(){ const g = D.rep.gaps; if(g.length < 8) return 0; const m = g.reduce((a, b) => a + b, 0) / g.length, sd = Math.sqrt(g.reduce((a, b) => a + (b - m) * (b - m), 0) / g.length);
    return Math.max(1, Math.min(100, Math.round(100 * (1 - Math.min(1, sd / m))))); }
  function report(){ if(!D || !D.story) return; const R = D.rep, s = D.story, w = s.chapters.reduce((a, c) => a + words(c.text), 0), k = R.active > 3 ? Math.round(R.keys / (R.active / 60)) : 0, rh = rhythm();
    D.words = w; const th = s.line === 'th', P = D.proof && D.proof.r;
    $q('.tyd-report').innerHTML = '<h4>🎫 Desk report</h4>' + (H.phone ? '📱 phone keys<br>' : '') + '⌨️ ' + (k || '–') + ' keys a min (typing)<br>🎵 rhythm: ' + (rh ? (rh >= 55 ? 'steady' : 'bumpy') : '–') +
      '<br>⌫ ' + (R.keys ? Math.round(R.bk * 100 / R.keys) : 0) + ' fixes / 100 keys<br>📄 ' + w.toLocaleString() + ' words · ' + (th ? 'บท ' : 'page ') + (D.ci + 1) + ' of ' + s.chapters.length + '<br>🔔 ' + R.dings + ' dings tonight' +
      (th ? '<br><span class="soon">🇹🇭 typing marks only</span>' : '<br><span class="pen">✏️ ' + (P ? P.neat + '% neat sentences' : 'neat sentences –') + '<br>🔤 ' + (P && P.knownPct != null ? P.knownPct + '% known words' : TyProof.ready ? 'known words –' : 'word book coming…') + '</span>');
    phoneLine(); }
  function phoneLine(){ if(!el || !D || !D.story) return; const R = D.rep, k = R.active > 3 ? Math.round(R.keys / (R.active / 60)) : 0;
    $q('.tyd-phone').textContent = (D.wet ? '🖋️ wet ink' : D.inkAt ? '🖋️ ink dry ✓' : '🖋️') + ' · ' + (H.phone ? '📱 phone keys' : '⌨️ keyboard') + ' · ' + (D.words || 0) + ' words' + (k ? ' · ' + k + '/min' : '') + (D.proof && D.proof.show && D.proof.marks.length ? ' · ✏️ ' + D.proof.marks.length : ''); }

  /* ================= 👾 Qwerty the typewriter (canvas) — chomps each key, the carriage slides with the line, 🔔 dings on Enter ================= */
  function draw(){ raf = requestAnimationFrame(draw); if(!el || el.classList.contains('hidden')) return; const cv = $q('.tyd-qw'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, Hh = cv.clientHeight;
    if(!W || !Hh) return; if(cv.width !== Math.round(W * dpr) || cv.height !== Math.round(Hh * dpr)){ cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh); const t = now();
    const INK = '#1E2A44', BLUE = '#2F6FB5', BLUE2 = '#24578F', BRASS = '#C98F1E', GOLD = '#F2B134';
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    const ch = Math.max(0, 1 - (t - (D && D.chomp || -9)) / 0.16), ding = t - (D && D.ding || -9) < 0.6, roll = Math.max(0, 1 - (t - (D && D.roll || -9)) / 0.6);
    // the carriage slides as the line fills (a real typewriter) and snaps back on Enter
    let col = 0; if(D && D.story){ const ta = $q('.tyd-text'), v = ta.value, p = ta.selectionStart || 0, ls = v.lastIndexOf('\n', p - 1); col = Math.min(1, (p - ls - 1) / 46); }
    D.cx = D.cx == null ? col : D.cx + (col - D.cx) * 0.25;
    const bw = Math.min(W * 0.86, Hh * 3.4), bx = (W - bw) / 2, by = Hh * 0.30, bh = Hh * 0.62, u = bh;
    const sx = (0.5 - D.cx) * bw * 0.16;
    // carriage + roller with the brass rod and knob
    g.lineWidth = Math.max(2, u * 0.035); g.strokeStyle = INK; g.fillStyle = '#2B2B38'; rr(bx + sx - bw * 0.04, Hh * 0.06, bw * 1.08, Hh * 0.2, Hh * 0.1); g.fill(); g.stroke();
    g.fillStyle = BRASS; g.fillRect(bx + sx, Hh * 0.13, bw, Math.max(2, Hh * 0.035)); g.beginPath(); g.arc(bx + sx - bw * 0.06, Hh * 0.16, Hh * 0.07, 0, 7); g.fill(); g.stroke();
    // body
    g.fillStyle = BLUE; rr(bx, by, bw, bh + 4, u * 0.2); g.fill(); g.stroke();
    g.fillStyle = BLUE2; g.fillRect(bx + u * 0.12, by + bh * 0.86, bw - u * 0.24, bh * 0.08);
    // key-teeth mouth: bounce on a chomp
    const n = 7, kw = bw * 0.075, gap = bw * 0.018, mx = bx + bw * 0.12, my = by + bh * 0.36;
    for(let i = 0; i < n; i++){ const bounce = ch * Math.sin((i + 1) * 1.7 + t * 30) * u * 0.06; g.fillStyle = '#FFFFFF'; rr(mx + i * (kw + gap), my - bounce, kw, kw * 0.78, kw * 0.22); g.fill(); g.stroke(); }
    // one big eye (the O key), blinks
    const ex = bx + bw * 0.84, ey = by + bh * 0.42, er = u * 0.2, bl = (t % 4.2) > 4.05 ? 0.15 : 1;
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(ex, ey, er, er * bl, 0, 0, 7); g.fill(); g.stroke();
    if(bl > 0.5){ const look = (D.cx - 0.5) * er * 0.5; g.fillStyle = INK; g.beginPath(); g.arc(ex + look, ey + er * 0.1, er * 0.48, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(ex + look + er * 0.18, ey - er * 0.12, er * 0.15, 0, 7); g.fill(); }
    // 🔔 bell + 🦗 Chirrup on the carriage end: rings on Enter
    const bx2 = bx + sx + bw * 1.0, by2 = Hh * 0.1, sw = ding ? Math.sin(t * 50) * 0.25 : 0;
    g.save(); g.translate(bx2, by2 + Hh * 0.06); g.rotate(sw); g.fillStyle = GOLD; g.beginPath(); g.arc(0, 0, Hh * 0.075, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
    const hop = ding ? Math.abs(Math.sin((t - D.ding) / 0.6 * Math.PI)) * Hh * 0.1 : 0, cu = Hh * 0.42, cx = bx2 + cu * 0.02, cy = by2 - cu * 0.02 - hop;
    g.fillStyle = '#5DBB4A'; g.lineWidth = Math.max(1.4, cu * 0.04);
    g.beginPath(); g.moveTo(cx - cu * 0.12, cy + cu * 0.06); g.lineTo(cx - cu * 0.26, cy + cu * 0.2); g.moveTo(cx + cu * 0.06, cy + cu * 0.08); g.lineTo(cx + cu * 0.02, cy + cu * 0.22); g.stroke();   /* legs */
    g.beginPath(); g.ellipse(cx, cy, cu * 0.24, cu * 0.14, -0.2, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(cx + cu * 0.2, cy - cu * 0.12, cu * 0.1, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(cx + cu * 0.22, cy - cu * 0.2); g.quadraticCurveTo(cx + cu * 0.3, cy - cu * 0.48, cx + cu * 0.46, cy - cu * 0.42); g.stroke();   /* feeler */
    g.fillStyle = INK; g.beginPath(); g.arc(cx + cu * 0.24, cy - cu * 0.14, cu * 0.03, 0, 7); g.fill();
    g.fillStyle = BLUE; g.fillRect(cx + cu * 0.1, cy - cu * 0.24, cu * 0.18, cu * 0.05);   /* his little cap band */
    // ribbon (red + navy, like the logo) along the body's top edge
    g.fillStyle = '#C8323A'; g.fillRect(bx + bw * 0.08, by + bh * 0.12, bw * 0.84, Math.max(2, bh * 0.05)); g.fillStyle = '#24305A'; g.fillRect(bx + bw * 0.08, by + bh * 0.17, bw * 0.84, Math.max(1.5, bh * 0.03));
    // 📄 a new sheet rolling in
    if(roll > 0){ g.fillStyle = 'rgba(255,252,242,' + roll + ')'; g.fillRect(bx + sx + bw * 0.1, Hh * 0.06 - roll * Hh * 0.05, bw * 0.8, Hh * 0.08); }
  }

  /* ================= 🎫 the start ticket ================= */
  function cardHtml(s, line){ return '<div class="tyd-card" style="cursor:default"><div class="stamp">' + s[0] + '</div><div class="pic">' + s[2] + '<i>' + s[3] + '</i></div><div class="tx"><div class="nm">' + esc(s[4]) + '</div><div class="stn">' + s[0] + ' ' + esc(s[1]) + '</div></div></div>'; }
  function deal(line){ const A = STARTERS[line], pick = []; const seed = Math.floor(Math.random() * 1e9); let i = seed % A.length;
    while(pick.length < 3){ if(pick.indexOf(i) < 0 && (D.lastDeal || []).indexOf(i) < 0) pick.push(i); i = (i + 7 + (seed % 5)) % A.length; if(pick.length < 3 && pick.length + (D.lastDeal || []).length >= A.length) D.lastDeal = []; }
    D.lastDeal = pick.slice(); return pick; }
  function startCard(tab){ if(D.story && cur()){ localPut(); sheetFlush(); }
    let box = $q('.tyd-start'); if(box) box.remove(); box = document.createElement('div'); box.className = 'tyd-start'; el.appendChild(box);
    const line = D.line, A = STARTERS[line], has = storyList().length;
    if(tab === 'go' && !has) tab = 'starter';
    if(tab === 'starter' && !D.deal) { D.deal = deal(line); D.pick = 0; }
    box.innerHTML = '<div class="sbar"><button class="s-back" data-sound="none">◀</button><span>✍️ Story Desk · ' + (tab === 'go' ? 'go on with a story' : 'pick a story starter') + '</span>' +
      (tab === 'starter' ? '<button class="s-deal" data-sound="pop">🔀 deal again</button>' : '') + '</div><div class="sbody"></div>';
    const b = box.querySelector('.sbody');
    box.querySelector('.s-back').onclick = () => { if(D.story){ box.remove(); show(); } else close(); };
    if(tab === 'starter'){ box.querySelector('.s-deal').onclick = () => { D.deal = deal(line); D.pick = 0; startCard('starter'); };
      box.insertAdjacentHTML('beforeend', '<div class="moon"></div>');
      b.innerHTML = '<div class="shead"><h2>' + (line === 'th' ? '🌙 รถเขียนหนังสือ — ตู้สุดท้ายของสายจดหมาย' : '🌙 The writing van — the last car of the Letter Line') + '</h2><p>' + (line === 'th' ? 'เลือกโปสการ์ดจากสถานี แล้วเขียนต่อเป็นเรื่องของเธอ' : 'Pick a postcard from the line. Tonight Qwerty is a typewriter again, and the words are yours.') + '</p></div><div class="tyd-lines"><button data-l="en">🇬🇧 English</button><button data-l="th">🇹🇭 ไทย</button></div><div class="tyd-cards"></div><div class="tyd-ticket' + (line === 'th' ? ' th' : '') + '"></div>' +
        '<div class="tyd-doors"><button class="go d-start" data-sound="pop">✍️ Start with this ▶</button><button class="d-blank" data-sound="pop">📄 Blank page</button><button class="d-go" data-sound="pop"' + (has ? '' : ' disabled') + '>📚 Go on with a story</button></div>';
      b.querySelectorAll('.tyd-lines button').forEach(x => { x.classList.toggle('on', x.dataset.l === line); x.onclick = () => { if(D.line === x.dataset.l) return; D.line = x.dataset.l; D.deal = null; try{ localStorage.setItem(lkey() + ':line', D.line); }catch(e){} startCard('starter'); }; });
      const cards = b.querySelector('.tyd-cards'), tk = b.querySelector('.tyd-ticket');
      const mark = () => { cards.querySelectorAll('.tyd-card').forEach((c, j) => c.classList.toggle('on', j === D.pick)); tk.textContent = '🎫 “' + A[D.deal[D.pick]][5] + '”'; };
      D.deal.forEach((i, j) => { const s = A[i], c = document.createElement('button'); c.className = 'tyd-card'; c.setAttribute('data-sound', 'pop');
        c.innerHTML = '<div class="stamp">' + s[0] + '</div><div class="pic">' + s[2] + '<i>' + s[3] + '</i></div><div class="tx"><div class="nm">' + esc(s[4]) + '</div><div class="stn">' + s[0] + ' ' + esc(s[1]) + '</div></div>';
        c.onclick = () => { D.pick = j; mark(); }; c.ondblclick = () => { D.pick = j; begin(D.deal[j]); }; cards.appendChild(c); });
      mark();
      b.querySelector('.d-start').onclick = () => begin(D.deal[D.pick]);
      b.querySelector('.d-blank').onclick = () => begin(-1);
      b.querySelector('.d-go').onclick = () => startCard('go');
    } else {
      b.innerHTML = '<div class="tyd-books"></div><div class="tyd-doors"><button class="go d-new" data-sound="pop">✍️ A new story</button></div>';
      const L2 = b.querySelector('.tyd-books');
      storyList().forEach((s, k) => { const w = s.chapters.reduce((a, c) => a + words(c.text), 0), x = document.createElement('button'); x.setAttribute('data-sound', 'pop');
        x.innerHTML = '<span class="sp" style="--sp:' + ['#2F6FB5', '#C8323A', '#3F8F57', '#8A5AC8', '#C98F1E'][k % 5] + '"></span><span><b>' + esc(s.title || 'My story') + '</b><small>' + (s.line === 'th' ? '🇹🇭 ' : '🇬🇧 ') + s.chapters.length + (s.chapters.length > 1 ? ' pages' : ' page') + ' · ' + w.toLocaleString() + ' words' + (s.saved ? ' · ' + esc(s.saved.slice(5)) : '') + '</small></span>';
        x.onclick = () => openStory(s.id, true); L2.appendChild(x); });
      b.querySelector('.d-new').onclick = () => startCard('starter');
    }
  }
  function begin(i){ const line = D.line, s = i >= 0 ? STARTERS[line][i] : null, st = {id: sid(), title: s ? s[4] : (line === 'th' ? 'เรื่องของฉัน' : 'My story'), line, started: stamp(), saved: stamp(),
      starter: s ? {i} : null, chapters: [{n: 1, text: s ? s[5].replace(/…$/, '') + ' ' : '', stats: {}, dirty: true}]};
    D.book.stories[st.id] = st; openStory(st.id, false); sfx('roll'); D.roll = now(); }
  function openStory(id, last){ D.story = D.book.stories[id]; if(!D.story) return; D.ci = last ? D.story.chapters.length - 1 : 0; D.line = D.story.line; D.book.last = id; D.carry = '';
    const b = $q('.tyd-start'); if(b) b.remove(); show(); localPut();
    const ta = $q('.tyd-text'); setTimeout(() => { try{ if(!touchy()) ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); ta.scrollTop = ta.scrollHeight; }catch(e){} }, 60); }

  /* ================= ✏️ ty-r5b CHIRRUP'S PENCIL (marks on the page — the rules are TyProof above) ================= */
  let wl = 0;
  function loadWords(){ if(TyProof.ready || wl) return; wl = 1; const go = () => { if(TyProof.load(window.LC_WORDS_RAW) && D && D.proof) proof(D.forced); };
    if(window.LC_WORDS_RAW) return go(); if(!H.server || !window.UI || !UI.loadData){ wl = 0; return; }
    run('getTyponsterWords', []).then(x => UI.loadData(x)).then(go).catch(() => { wl = 0; }); }   /* 🔤 no word book (no network): the other marks still work */
  function penWait(){ if(D.proof && D.proof.show){ D.proof.show = false; mkDraw(); } cardClose(); D.forced = false; clearTimeout(D.pt); D.pt = setTimeout(() => proof(false), 2000); }
  function proof(force){ if(!D || !D.story || !el || el.classList.contains('hidden')) return; const c = cur(), th = D.story.line === 'th';
    const r = TyProof.check(c.text, {line: D.story.line, mine: D.book.mine, keep: D.book.keep, last: !!force}), old = D.proof;
    D.proof = {marks: r.marks, show: true, on: -1, r}; const st = c.stats || (c.stats = {}); if(!th){ st.neat = r.neat; if(r.knownPct != null) st.known = r.knownPct; }
    mkDraw(); report(); penBtn(); const fresh = r.marks.filter(m => !old || !old.marks.some(o => o.sig === m.sig && o.a === m.a));
    if(fresh.length && !th) chirp(fresh[fresh.length - 1]); }
  function penBtn(){ const n = D.proof && D.proof.show ? D.proof.marks.length : 0; $q('.tyd-proof .n').textContent = n ? n : ''; phoneLine(); }
  function mkLayout(){ if(!el || !D) return; const ta = $q('.tyd-text'), mk = $q('.tyd-mk'), cs = getComputedStyle(ta);
    Object.assign(mk.style, {top: ta.offsetTop + 'px', left: ta.offsetLeft + 'px', width: ta.clientWidth + 'px', height: ta.clientHeight + 'px', fontFamily: cs.fontFamily, fontSize: cs.fontSize,
      fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, paddingTop: cs.paddingTop, paddingRight: cs.paddingRight, paddingBottom: cs.paddingBottom, paddingLeft: cs.paddingLeft});
    mk.scrollTop = ta.scrollTop; }
  function mkDraw(){ if(!el) return; const mk = $q('.tyd-mk'), P = D && D.proof; if(!P || !P.show || !D.story){ mk.innerHTML = ''; return; } const t = cur().text; let h = '', p = 0;
    P.marks.forEach((m, j) => { h += esc(t.slice(p, m.a)) + '<span class="m-' + (m.id === 'stop' ? 'stop' : m.k) + (j === P.on ? ' on' : '') + '" data-j="' + j + '">' + (m.a === m.b ? '​' : esc(t.slice(m.a, m.b))) + '</span>'; p = m.b; });
    mk.innerHTML = h + esc(t.slice(p)) + '​'; mkLayout(); }
  const rel = (j) => { const sp = $q('.tyd-mk [data-j="' + j + '"]'), pp = $q('.tyd-paper'); if(!sp) return null; const r = sp.getBoundingClientRect(), q = pp.getBoundingClientRect(), mk = $q('.tyd-mk').getBoundingClientRect();
    return r.bottom < mk.top || r.top > mk.bottom ? null : {l: r.left - q.left, t: r.top - q.top, b: r.bottom - q.top, r: r.right - q.left, w: q.width, h: q.height}; };
  // 🦗 Chirrup hops onto the newest mark with his pencil
  function chirp(m){ const j = D.proof.marks.indexOf(m), R2 = rel(j), c = $q('.tyd-chirp'); if(!R2) return; c.classList.remove('hop'); void c.offsetWidth;
    c.style.left = Math.max(0, Math.min(R2.w - 40, R2.r - 6)) + 'px'; c.style.top = Math.max(0, R2.t - 24) + 'px'; c.classList.add('hop'); }
  function markAt(ta){ const P = D && D.proof; if(!P || !P.show || ta.selectionEnd !== ta.selectionStart) return cardClose(); const p = ta.selectionStart;
    let j = P.marks.findIndex(m => m.a < m.b && p >= m.a && p <= m.b); if(j < 0) j = P.marks.findIndex(m => m.a === m.b && p === m.a);
    if(j < 0) return cardClose(); openMark(j); }
  function proofTap(){ if(!D || !D.story) return; clearTimeout(D.pt); D.forced = true; proof(true); const P = D.proof;
    if(D.story.line === 'th') return UI.toast('🇹🇭 Thai stories get typing marks only — Chirrup is still learning Thai words 🦗');
    if(!P.marks.length) return UI.toast('🦗 Chirrup read it all — no pencil marks. A neat page! ✨');
    const ta = $q('.tyd-text'), m = P.marks[0]; try{ const lh = parseFloat(getComputedStyle(ta).lineHeight) || 32, before = (ta.value.slice(0, m.a).match(/\n/g) || []).length; if(ta.scrollTop > before * lh) ta.scrollTop = Math.max(0, before * lh - lh); }catch(e){}
    setTimeout(() => openMark(0), 30); }
  function cardClose(){ if(!el) return; const c = $q('.tyd-pc'); if(c) c.remove(); if(D && D.proof && D.proof.on >= 0){ D.proof.on = -1; mkDraw(); } }
  function fixText(m, t){ const isL = ch => /[A-Za-z'’]/.test(ch || ''); let L = m.ra, R = m.rb;
    while(L > 0 && isL(t[L - 1])) L--; if(m.id === 'space' || m.id === 'stop') while(L > 0 && isL(t[L - 1])) L--;
    while(R < t.length && isL(t[R])) R++; if(m.id === 'an'){ let q = R; while(t[q] === ' ') q++; while(q < t.length && isL(t[q])) q++; R = q; }
    if(m.id === 'be'){ let q = L; while(q > 0 && t[q - 1] === ' ') q--; while(q > 0 && isL(t[q - 1])) q--; L = q; }
    const b = t.slice(L, R), a = t.slice(L, m.ra) + m.fix + t.slice(m.rb, R); return {b, a}; }
  function openMark(j){ const P = D.proof, m = P && P.marks[j]; if(!m) return; P.on = j; mkDraw(); const T = TyProof.TIP[m.id] || TyProof.TIP.spell, t = cur().text;
    let c = $q('.tyd-pc'); if(!c){ c = document.createElement('div'); c.className = 'tyd-pc'; $q('.tyd-paper').appendChild(c); }
    const f = m.fix != null ? fixText(m, t) : null;
    c.innerHTML = '<div class="ch">🦗</div><div class="tl"><div class="hd">Chirrup’s pencil · ' + esc(T.hd) + '</div><div class="tx">' + esc(T.tip) + '</div><div class="ex">' + esc(T.ex) + '</div>' +
      (f ? '<div class="fxl"><s>' + esc(f.b.trim()) + '</s> → <b>' + esc(f.a.trim()) + '</b></div>' : '') +
      '<div class="bt">' + (f ? '<button class="fx" data-sound="pop">✏️ Fix it</button>' : '') + '<button class="kp" data-sound="pop">✋ ' + (m.k === 'spell' ? 'Keep it — my word' : 'It’s right, keep it') + '</button></div></div><button class="x" aria-label="Close" data-sound="none">✕</button>';
    c.querySelector('.x').onclick = () => cardClose(); c.querySelector('.kp').onclick = () => keepMark(j); if(f) c.querySelector('.fx').onclick = () => fixMark(j);
    const R2 = rel(j); c.style.visibility = 'hidden'; c.style.left = c.style.top = '0px';
    requestAnimationFrame(() => { if(!c.isConnected) return; const cw = c.offsetWidth, ch = c.offsetHeight, X = R2 || {l: 20, t: 40, b: 60, w: $q('.tyd-paper').clientWidth, h: $q('.tyd-paper').clientHeight};
      c.style.left = Math.max(6, Math.min(X.w - cw - 6, X.l - 24)) + 'px'; c.style.top = (X.b + 8 + ch < X.h - 4 ? X.b + 8 : Math.max(4, X.t - ch - 8)) + 'px'; c.style.visibility = ''; }); }
  function fixMark(j){ const m = D.proof.marks[j], ta = $q('.tyd-text'); if(!m) return; const st = cur().stats || (cur().stats = {});
    ta.setRangeText(m.fix, m.ra, m.rb, 'end'); onInput({target: ta}); clearTimeout(D.pt); st.fx = (st.fx || 0) + 1; sfx('key'); proof(D.forced); try{ if(!touchy()) ta.focus(); }catch(e){} }
  function keepMark(j){ const m = D.proof.marks[j]; if(!m) return; const B = D.book;
    if(m.k === 'spell'){ B.mine = (B.mine || []).filter(x => x !== m.w.toLowerCase()).concat([m.w.toLowerCase()]).slice(-500); UI.toast('📒 “' + m.w + '” is in My words now'); }
    else B.keep = (B.keep || []).filter(x => x !== m.sig).concat([m.sig]).slice(-300);
    localPut(); cardClose(); proof(D.forced); }

  /* ================= open / close ================= */
  // h = {player, line: 'en'|'th', server: bool, back(), showScreen()}
  async function open(h){ H = Object.assign({}, h); H.phone = touchy(); mount();
    loadWords();
    D = {book: localGet(), story: null, ci: 0, pin: '', rep: {keys: 0, bk: 0, active: 0, gaps: [], dings: 0, last: 0}, line: (function(){ try{ return localStorage.getItem('sp_typonster_desk:' + H.player + ':line'); }catch(e){ return null; } })() || (h.line === 'th' ? 'th' : 'en')};
    if(H.server){ // 🔒 a player with a PIN gives it once per visit (not the whole day: siblings share a tablet)
      let r = null; try{ r = await run('getTyponsterStories', [H.player, '']); }catch(e){ r = null; }
      if(r && r.pin === false){ const dk = 'sp_daypin:' + H.player; let keep = null; try{ keep = localStorage.getItem(dk); localStorage.removeItem(dk); }catch(e){}
        const pin = window.UI && UI.playerPin ? await UI.playerPin({name: H.player, hasPin: true, why: 'Your stories are private — only you can open your desk.'}) : null;
        if(!pin){ try{ if(keep) localStorage.setItem(dk, keep); }catch(e){} H.back && H.back(); return; }
        D.pin = pin; try{ r = await run('getTyponsterStories', [H.player, pin]); }catch(e){ r = null; } }
      if(r && r.ok) merge(r.stories); }
    H.showScreen && H.showScreen(); el.classList.remove('hidden'); if(!raf) draw();
    clearInterval(D.ti); D.ti = setInterval(() => { if(!D) return; if(D.wet && Date.now() - D.lastEdit > 600 || D.wet && Date.now() - (D.inkAt || 0) > LOCAL_MS) localPut();
      if(Date.now() - (D.sheetTry || 0) > SHEET_MS){ D.sheetTry = Date.now(); sheetFlush(); } }, LOCAL_MS);
    const last = D.book.last && D.book.stories[D.book.last];
    if(last && last.chapters.some(c => len(c.text)) && !h.fresh) openStory(last.id, true); else startCard('starter');
  }
  function close(){ if(!D) return; clearTimeout(D.pt); cardClose(); localPut(); sheetFlush(); const w = D.words || 0, R = D.rep; clearInterval(D.ti);
    if(R.keys) UI.toast('✍️ Tonight you wrote ' + w.toLocaleString() + ' words · 🔔 ' + R.dings + ' dings — the ink is drying 🖋️');
    el.classList.add('hidden'); el.classList.remove('kb'); el.style.height = el.style.top = ''; cancelAnimationFrame(raf); raf = 0; const b = $q('.tyd-start'); if(b) b.remove();
    const back = H.back; setTimeout(() => { D = null; }, 0); back && back(); }
  return {open, close, STARTERS, words, MAX, CHS, get state(){ return D; }, flush: () => sheetFlush(), save: () => localPut(), newSheet, startCard, begin, proof: f => { if(D){ clearTimeout(D.pt); D.forced = !!f; proof(!!f); } }, openMark: j => openMark(j), proofTap};   /* ty-r5b */
})();
