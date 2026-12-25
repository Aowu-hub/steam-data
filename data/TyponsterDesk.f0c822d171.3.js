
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
UISound.need && UISound.need(['desk', 'page']);
  const sfx = (k) => { try{ if(UISound.sfx && (k === 'key' ? UISound.sfx('type.key', {v: .6}) : k === 'ding' ? UISound.sfx('type.bell') : k === 'ding2' ? (UISound.sfx('type.bell'), UISound.sfx('type.bell', {delay: .3})) : k === 'page' ? UISound.sfx('page.turn') : k === 'roll' && UISound.sfx('type.back'))) return;   /* 🔊 tu-2c: a real typewriter */
    if(!(window.UISound && UISound.isOn && UISound.isOn() && UISound.tone)) return;
    if(k === 'key') UISound.tone(1900 + Math.random() * 300, 0.025, {type: 'square', gain: 0.05});
    else if(k === 'ding') UISound.tone(2093, 0.7, {type: 'sine', gain: 0.22});
    else if(k === 'ding2'){ UISound.tone(2093, 0.5, {type: 'sine', gain: 0.22}); UISound.tone(2093, 0.7, {type: 'sine', gain: 0.22, delay: 0.22}); }
    else if(k === 'roll' || k === 'page') UISound.play('whoosh'); }catch(e){} };

  /* ================= 💾 device copy (every 5 s) — one JSON per player =================
     {stories: {id: {id, title, line, started, saved, chapters: [{n, text, stats, dirty}]}}, last} · dirty = not on the Sheet yet */
  const lkey = () => 'sp_typonster_desk:' + H.player;
  function localGet(){ try{ const v = JSON.parse(localStorage.getItem(lkey()) || 'null'); return v && v.stories ? v : {stories: {}, last: ''}; }catch(e){ return {stories: {}, last: ''}; } }
  function localPut(){ if(!D) return; try{ localStorage.setItem(lkey(), JSON.stringify(D.book)); D.inkAt = new Date(); D.wet = false; inkNote(); }catch(e){} }
  // merge the Sheet's copy into this device's: a chapter typed here and not saved up yet wins; else the Sheet's
  const mailIn = s => ({posted: s.posted || '', waiting: !!s.waiting, stamps: s.stamps || [], at: s.at || '', note: s.note || '', replyRead: s.replyRead || '', fresh: !!s.fresh});   /* 📮 ty-r5c */
  function merge(server){ const B = D.book; (server || []).forEach(s => { const L2 = B.stories[s.id];
      if(!L2){ B.stories[s.id] = {id: s.id, title: s.title, line: s.line, started: s.started, saved: s.saved, mail: mailIn(s), chapters: s.chapters.map(c => ({n: c.n, text: c.text, stats: c.stats || {}, dirty: false}))}; return; }
      if(L2.hidden){ if(!L2.hideSent) return; L2.hidden = false; L2.hideSent = false; (D.backs = D.backs || []).push(L2.title || 'My story'); }   /* 🗄️ ty-r5d back from the drawer */
      { const was = L2.mail || {}; L2.mail = mailIn(s); if(was.replyRead && was.at === L2.mail.at) L2.mail.fresh = false; }   /* 📮 a reply read on this device but not told to the Sheet yet stays read */
      s.chapters.forEach(c => { const m = L2.chapters.find(x => x.n === c.n); if(!m) L2.chapters.push({n: c.n, text: c.text, stats: c.stats || {}, dirty: false}); else if(!m.dirty){ m.text = c.text; m.stats = c.stats || m.stats; } });
      L2.chapters.sort((a, b) => a.n - b.n); if(!L2.chapters.some(c => c.dirty)) L2.title = s.title; }); }
  const storyList = () => Object.values(D.book.stories).filter(s => !s.hidden && s.chapters.some(c => len(c.text))).sort((a, b) => (b.saved || '') > (a.saved || '') ? 1 : -1);

  /* ================= 🗄️ the Sheet (every 30 s + on leave / hidden tab) — one chapter a call, in order ================= */
  function run(fn, args){ return new Promise((ok, no) => { if(!H.server) return no(new Error('offline'));
    google.script.run.withSuccessHandler(ok).withFailureHandler(no)[fn].apply(null, args); }); }
  async function sheetFlush(){ const DD = D, HH = H; if(!DD || DD.flushing || !HH.server) return; DD.flushing = true;   /* DD: leaving the desk mid-save still finishes this save */
    try{ for(const s of Object.values(DD.book.stories)) for(const c of s.chapters){ if(!c.dirty) continue; const sent = c.text;
        const r = await run('saveTyponsterStory', [HH.player, DD.pin || '', {story: s.id, title: s.title, line: s.line, n: c.n, text: sent, started: s.started, stats: c.stats}]);
        if(r && r.ok){ if(c.text === sent) c.dirty = false; DD.sheetAt = new Date(); s.saved = r.saved || s.saved; } else if(r && r.pin === false){ DD.sheetOff = true; break; } }
      if(!DD.sheetOff) await hideSend(DD, HH);   /* 🗄️ ty-r5d */
      try{ localStorage.setItem('sp_typonster_desk:' + HH.player, JSON.stringify(DD.book)); }catch(e){} }catch(e){ /* no network: the device copy keeps every word, the next tick tries again */ }
    finally{ DD.flushing = false; if(D === DD) inkNote(); } }

  /* ================= the van ================= */
  function mount(){ if(el) return; el = document.createElement('section'); el.id = 'scr-desk'; el.className = 'hidden';
    el.innerHTML = '<div class="tyd-bar"><button class="tyd-back" data-sound="none">◀ Letter Line</button><div class="tyd-where"></div><button class="tyd-office-b" data-sound="pop" title="Postmaster’s sorting office (grown-ups)">📬</button><button class="tyd-shelf" data-sound="pop" title="My stories">📚</button></div>' +
      '<div class="tyd-van"><div class="tyd-lamp"></div><div class="tyd-ink"></div><canvas class="tyd-qw"></canvas>' +
      '<div class="tyd-report"></div><div class="tyd-pin"></div>' +
      '<div class="tyd-paper"><div class="tyd-title"><input class="tyd-tin" maxlength="60" autocomplete="off" spellcheck="false" aria-label="Story title"><span class="tyd-ch"></span></div>' +
      '<textarea class="tyd-text" spellcheck="false" autocomplete="off" autocapitalize="sentences" aria-label="Your story"></textarea><div class="tyd-mk" aria-hidden="true"></div><div class="tyd-chirp">🦗<i>✏️</i></div><div class="tyd-phone"></div><div class="tyd-foot"><span class="tyd-count"></span><span class="tyd-saved"></span></div></div>' +
      '<div class="tyd-desk"></div><div class="tyd-tools"><div class="nav"><button class="tyd-prev" aria-label="Chapter before">◀</button><span class="tyd-nav"></span><button class="tyd-next" aria-label="Chapter after">▶</button></div>' +
      '<button class="tyd-post" data-sound="pop" title="Seal your story in an envelope for Postmaster Pip">📮<span class="lg"> Post to Pip</span></button><button class="tyd-proof" data-sound="pop" title="Chirrup reads your page">🔍<span class="lg"> Proof-read</span><b class="n"></b></button><button class="tyd-new" data-sound="pop">📄 New sheet<span class="lg"> (chapter)</span></button><button class="tyd-story" data-sound="pop">✍️ New<span class="lg"> story</span></button></div></div>';
    document.body.appendChild(el);
    const ta = $q('.tyd-text');
    $q('.tyd-back').onclick = () => leave();   /* 🏁 ty-r5d the end card first */
    $q('.tyd-shelf').onclick = () => shelf();
    $q('.tyd-story').onclick = () => startCard('starter');
    $q('.tyd-new').onclick = () => newSheet();
    $q('.tyd-proof').onclick = () => proofTap();
    $q('.tyd-post').onclick = () => postOpen(); $q('.tyd-office-b').onclick = () => office();   /* 📮 ty-r5c */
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
    fullBanner(full); postBtn(); }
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
    D.chomp = t; (D.pg = D.pg || {})[D.story.id + ':' + c.n] = 1;   /* 🏁 pages written tonight */
    if(add === '\n'){ D.ding = t; R.dings++; sfx('ding'); } else if(!back) sfx('key'); }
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
    // 💌 ty-r5c a reply letter came: Qwerty holds it in its key-teeth mouth (bobs)
    if(D && D.gotMail){ const lw = bw * 0.3, lh = lw * 0.6, lx = mx + bw * 0.12, ly = my + kw * 0.2 + Math.sin(t * 3) * u * 0.03; g.save(); g.translate(lx + lw / 2, ly + lh / 2); g.rotate(-0.12);
      g.fillStyle = '#FFF8E6'; g.lineWidth = Math.max(1.5, u * 0.025); g.strokeStyle = INK; rr(-lw / 2, -lh / 2, lw, lh, 3); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-lw / 2, -lh / 2); g.lineTo(0, lh * 0.08); g.lineTo(lw / 2, -lh / 2); g.stroke(); g.fillStyle = '#B0201E'; g.beginPath(); g.arc(0, lh * 0.08, lh * 0.16, 0, 7); g.fill(); g.restore(); }
    // 📄 a new sheet rolling in
    if(roll > 0){ g.fillStyle = 'rgba(255,252,242,' + roll + ')'; g.fillRect(bx + sx + bw * 0.1, Hh * 0.06 - roll * Hh * 0.05, bw * 0.8, Hh * 0.08); }
  }

  /* ================= 🎫 the start ticket ================= */
  function cardHtml(s, line){ return '<div class="tyd-card" style="cursor:default"><div class="stamp">' + s[0] + '</div><div class="pic">' + s[2] + '<i>' + s[3] + '</i></div><div class="tx"><div class="nm">' + esc(s[4]) + '</div><div class="stn">' + s[0] + ' ' + esc(s[1]) + '</div></div></div>'; }
  function deal(line){ const A = STARTERS[line], pick = []; const seed = Math.floor(Math.random() * 1e9); let i = seed % A.length;
    while(pick.length < 3){ if(pick.indexOf(i) < 0 && (D.lastDeal || []).indexOf(i) < 0) pick.push(i); i = (i + 7 + (seed % 5)) % A.length; if(pick.length < 3 && pick.length + (D.lastDeal || []).length >= A.length) D.lastDeal = []; }
    D.lastDeal = pick.slice(); return pick; }
  function startCard(tab){ if(tab === 'go') return shelf();   /* 📚 ty-r5d */
    if(D.story && !D.story.hidden && cur()){ localPut(); sheetFlush(); }
    let box = $q('.tyd-start'); if(box) box.remove(); box = document.createElement('div'); box.className = 'tyd-start'; el.appendChild(box);
    const line = D.line, A = STARTERS[line], has = storyList().length;
    if(tab === 'go' && !has) tab = 'starter';
    if(tab === 'starter' && !D.deal) { D.deal = deal(line); D.pick = 0; }
    box.innerHTML = '<div class="sbar"><button class="s-back" data-sound="none">◀</button><span>✍️ Story Desk · ' + (tab === 'go' ? 'go on with a story' : 'pick a story starter') + '</span>' +
      (tab === 'starter' ? '<button class="s-deal" data-sound="pop">🔀 deal again</button>' : '') + '<button class="s-off" data-sound="pop" title="Postmaster’s sorting office (grown-ups)">📬</button></div><div class="sbody"></div>';
    const b = box.querySelector('.sbody');
    box.querySelector('.s-back').onclick = () => { if(D.story){ box.remove(); show(); } else leave(); };
    box.querySelector('.s-off').onclick = () => office();   /* 📮 ty-r5c */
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
        x.innerHTML = '<span class="sp" style="--sp:' + ['#2F6FB5', '#C8323A', '#3F8F57', '#8A5AC8', '#C98F1E'][k % 5] + '"></span><span><b>' + esc(s.title || 'My story') + '</b><small>' + (s.line === 'th' ? '🇹🇭 ' : '🇬🇧 ') + s.chapters.length + (s.chapters.length > 1 ? ' pages' : ' page') + ' · ' + w.toLocaleString() + ' words' + (s.saved ? ' · ' + esc(s.saved.slice(5)) : '') + (s.mail && s.mail.waiting ? '<span class="wt">📮 with Pip</span>' : '') + (s.mail && (s.mail.stamps || []).length ? '<span class="stp">' + s.mail.stamps.map(k => STAMPS[k] ? STAMPS[k][0] : '').join('') + '</span>' : '') + '</small></span>';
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
  const V = () => window.TyVoice || {talk(){}, hush(){}, letter: () => ''};   /* 🗣️ ty-vo1 (TyponsterEngine) */
  function chirpSay(t){ UI.toast(t); V().talk('chirrup', t, {again: 1}); }
  function proofTap(){ if(!D || !D.story) return; clearTimeout(D.pt); D.forced = true; proof(true); const P = D.proof;
    if(D.story.line === 'th') return chirpSay('🦗 Chirrup: Thai stories get typing marks only. I am still learning Thai words!');
    if(!P.marks.length) return chirpSay('🦗 Chirrup: I read it all, and there are no pencil marks. A neat page! ✨');
    const ta = $q('.tyd-text'), m = P.marks[0]; try{ const lh = parseFloat(getComputedStyle(ta).lineHeight) || 32, before = (ta.value.slice(0, m.a).match(/\n/g) || []).length; if(ta.scrollTop > before * lh) ta.scrollTop = Math.max(0, before * lh - lh); }catch(e){}
    setTimeout(() => openMark(0), 30); }
  function cardClose(){ if(!el) return; const c = $q('.tyd-pc'); if(c){ c.remove(); V().hush('chirrup'); } if(D && D.proof && D.proof.on >= 0){ D.proof.on = -1; mkDraw(); } }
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
    V().talk('chirrup', T.tip, {first: 1});   /* 🗣️ ty-vo1 */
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

  /* ================= 📮 ty-r5c POST TO PIP (plan ty-r5p §4) =================
     ✉️ the kid seals the WHOLE story in an envelope (tap the wax seal) → it drops into the van's mail slot (postTyponsterStory). Only posted stories reach the grown-up.
     💌 a reply came (getTyponsterStories … fresh) → Qwerty holds a letter in its mouth + "📮 A reply letter came!" → Pip's letter: the stamps pressed on + the note (🔊 read aloud).
     📬 the Postmaster's sorting office (Admin PIN): pigeon-holes (one a child) → the sorting table → open an envelope → 1–3 of Pip's 4 stamps + a note → 📬 Send the reply.
     🏅 feats (page hook H.feats → saveFeats): storyWords + keysTyped when you leave · storiesPosted on a first post · repliesGot on a first read. */
  const STAMPS = {idea: ['💡', 'Bright idea', '#FFD25A'], order: ['🧭', 'Good order', '#8FC1F0'], feel: ['💗', 'Big feelings', '#F6A8C4'], neat: ['✒️', 'Neat writing', '#9ED79A']};
  const STAMP_IDS = ['idea', 'order', 'feel', 'neat'], NOTE_MAX = 200;
  const stampHtml = (k, on) => { const s = STAMPS[k]; return s ? '<button class="tyd-stp' + (on ? ' on' : '') + '" data-k="' + k + '" style="--c:' + s[2] + '" tabindex="-1"><span class="i">' + s[0] + '</span>' + s[1] + '</button>' : ''; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const mailOf = s => s.mail || (s.mail = {});
  const feats = st => { try{ if(H.feats && Object.keys(st).some(k => st[k] > 0)) H.feats(st); }catch(e){} };
  function postBtn(){ if(!el || !D || !D.story) return; const b = $q('.tyd-post'), m = mailOf(D.story), has = D.story.chapters.some(c => len(c.text.trim()));
    b.disabled = !has; b.classList.toggle('wait', !!m.waiting); b.innerHTML = m.waiting ? '📮<span class="lg"> With Pip ✓</span>' : '📮<span class="lg"> Post to Pip</span>'; }
  // every chapter of the story on the Sheet first (the grown-up reads the Sheet copy)
  async function flushAll(){ for(let i = 0; i < 40 && D && D.flushing; i++) await wait(150); if(!D) return false; await sheetFlush(); return !!D && !D.story.chapters.some(c => c.dirty); }
  function postOpen(){ if(!D || !D.story) return; cardClose(); const s = D.story, m = mailOf(s), w = s.chapters.reduce((a, c) => a + words(c.text), 0);
    if(!H.server){ UI.toast('📮 The mail van needs the internet — your story stays safe on this device 🖋️'); return; }
    let ov = $q('.tyd-ov'); if(ov) ov.remove(); ov = document.createElement('div'); ov.className = 'tyd-ov tyd-post-ov'; $q('.tyd-van').appendChild(ov);
    ov.innerHTML = '<div class="hint">' + (m.waiting ? '📮 Pip has this story already — post it again with your new pages?' : '✉️ Your story goes in an envelope to Postmaster Pip — tap the wax seal to close it') + '</div>' +
      '<div class="tyd-envw"><div class="tyd-env"><div class="in"><div class="stampq">👾</div><div class="pm">NIGHT PORT<br>' + esc(stamp().slice(5, 10)) + '<br>✦ POST ✦</div>' +
      '<div class="to">To: Postmaster Pip<small>🏤 Night Port Post Office · the last stop of the Letter Line</small></div>' +
      '<div class="from">From: <b>' + esc(H.player) + '</b> · “' + esc(s.title || 'My story') + '” · ' + s.chapters.length + (s.chapters.length > 1 ? ' pages' : ' page') + ' · ' + w.toLocaleString() + ' words</div></div></div>' +
      '<div class="tyd-flap"></div><button class="tyd-seal" data-sound="none" aria-label="Seal the envelope">Q</button></div>' +
      '<div class="tyd-slot"><span>📮 MAIL · NIGHT PORT</span></div><div class="row"><button class="p-no" data-sound="none">◀ Not yet</button></div>';
    ov.querySelector('.p-no').onclick = () => ov.remove();
    ov.querySelector('.tyd-seal').onclick = () => postSeal(ov); }
  async function postSeal(ov){ if(ov.dataset.busy) return; ov.dataset.busy = 1; const env = ov.querySelector('.tyd-envw'), hint = ov.querySelector('.hint'), DD = D, s = D.story;
    env.classList.add('shut'); try{ UISound.did('put', 'paper', {size: .9, or: 'bump'}); }catch(e){} hint.textContent = '🔴 Sealed with Qwerty’s wax…'; ov.querySelector('.p-no').disabled = true;
    let r = null, err = '';
    try{ if(!(await flushAll())) throw new Error('save'); r = await run('postTyponsterStory', [H.player, DD.pin || '', s.id]); }catch(e){ err = e && e.message || 'offline'; }
    if(D !== DD) return;
    if(!r || !r.ok){ env.classList.remove('shut'); delete ov.dataset.busy; ov.querySelector('.p-no').disabled = false;
      hint.textContent = r && r.pin === false ? '🔒 Your PIN is needed — open the desk again' : err === 'save' || /offline|network/i.test(err) ? '📶 The mail van can’t reach the post office — try again in a moment' : '📮 ' + err; return; }
    await wait(600); env.classList.add('drop'); try{ UISound.did('slide', 'paper', {size: .8, or: 'whoosh'}); }catch(e){} hint.textContent = '📮 Into the mail slot…'; await wait(800);
    const m = mailOf(s); m.posted = r.posted; m.waiting = true; localPut(); postBtn();
    hint.innerHTML = '📮 Posted! Postmaster Pip will write back to you.'; try{ UISound.play('success'); }catch(e){}
    if(!r.again) feats({storiesPosted: 1});
    await wait(1500); if(ov.isConnected) ov.remove(); report(); }

  // 💌 the reply letter
  function gotCheck(){ if(!el || !D) return; const fresh = Object.values(D.book.stories).filter(s => !s.hidden && s.mail && s.mail.fresh); D.gotMail = fresh.length ? fresh[0].id : '';
    let g = el.querySelector('.tyd-got'); el.classList.toggle('got', !!D.gotMail); if(!D.gotMail){ if(g) g.remove(); return; } if(g) return;
    g = document.createElement('div'); g.className = 'tyd-got'; g.innerHTML = '📮 A reply letter came!' + (fresh.length > 1 ? ' (' + fresh.length + ')' : '') + ' <button data-sound="pop">💌 Open it ▶</button>';
    g.querySelector('button').onclick = () => letterOpen(D.gotMail); el.appendChild(g); try{ UISound.play('pop'); }catch(e){} }
  function letterOpen(id){ const s = D.book.stories[id]; if(!s || !s.mail) return; const m = s.mail, th = s.line === 'th';
    let ov = el.querySelector('.tyd-letter-ov'); if(ov) ov.remove(); ov = document.createElement('div'); ov.className = 'tyd-ov tyd-letter-ov'; ov.style.zIndex = 10; el.appendChild(ov);
    const st = (m.stamps || []).filter(k => STAMPS[k]);
    ov.innerHTML = '<div class="tyd-letter"><div class="lh"><span class="ic">🏤</span><span><b>Night Port Post Office</b><small>From the desk of Postmaster Pip · ' + esc((m.at || '').slice(0, 10)) + '</small></span></div>' +
      '<div class="pmk">NIGHT PORT<br>' + esc((m.at || '').slice(5, 10)) + '<br>✦ REPLY ✦</div>' +
      '<div class="body"><div class="dear">Dear ' + esc(H.player) + ',</div><div>Thank you for your story “<b>' + esc(s.title || 'My story') + '</b>”. ' + (st.length ? 'I pressed ' + (st.length > 1 ? 'these stamps' : 'this stamp') + ' on it:' : '') + '</div>' +
      '<div class="tyd-stamps press">' + st.map(k => stampHtml(k, true)).join('') + '</div>' + (m.note ? '<div class="nt"' + (th ? ' lang="th"' : '') + '>' + esc(m.note) + '</div>' : '') +
      '<div class="sig">— Postmaster Pip 📬</div></div></div><div class="row"><button class="l-say" data-sound="pop">🔊 Read it to me</button><button class="go l-ok" data-sound="pop">📚 Keep it on my story</button></div>';
    try{ UISound.did('open', 'paper', {size: .3, or: 'unlock'}); }catch(e){}
    V().talk('pipTypo', V().letter(STAMP_IDS.filter(k => st.indexOf(k) >= 0).map(k => STAMPS[k][1])), {again: 1, first: 1});   /* 🗣️ ty-vo1 Pip says his thank-you when the letter opens; the whole letter with the name + the note = 🔊 */
    ov.querySelector('.l-ok').onclick = () => { V().hush('pipTypo'); try{ speechSynthesis.cancel(); }catch(e){} ov.remove(); gotCheck(); report(); };
    ov.querySelector('.l-say').onclick = () => { try{ const u = new SpeechSynthesisUtterance('Dear ' + H.player + '. Thank you for your story, ' + (s.title || 'My story') + '. ' + (st.length ? 'I pressed these stamps on it: ' + st.map(k => STAMPS[k][1]).join(', ') + '. ' : '') + (m.note || '') + ' From Postmaster Pip.'); u.who = 'pipTypo';   /* 🗣️ ty-vo1 */
      u.lang = th && /[฀-๿]/.test(m.note || '') ? 'th-TH' : 'en-US'; u.rate = 0.92; speechSynthesis.speak(u); }catch(e){} };
    if(m.fresh){ m.fresh = false; m.replyRead = stamp(); localPut(); gotCheck();
      if(H.server) run('readTyponsterReply', [H.player, D.pin || '', id]).then(r => { if(r && r.first) feats({repliesGot: 1}); }).catch(() => { m.unsent = 1; localPut(); }); } }

  // 📬 the Postmaster's sorting office (grown-ups). The Admin PIN stays only while the desk is open.
  function office(){ if(!el) return; let o = el.querySelector('.tyd-office'); if(o) o.remove(); o = document.createElement('div'); o.className = 'tyd-office'; el.appendChild(o);
    o.innerHTML = '<div class="obar"><button class="o-back" data-sound="none">◀ Back to the desk</button><span>📬 <b>Night Port sorting office</b> · Postmaster Pip’s desk (grown-ups)</span></div><div class="obody"></div>';
    o.querySelector('.o-back').onclick = () => { if(D.off && D.off.drw){ D.off.drw = false; offDraw(); return; } if(D.off && D.off.open){ D.off.open = ''; offDraw(); } else o.remove(); };
    D.off = D.off || {}; if(D.adm) offLoad(D.adm); else offKey(); }
  function offKey(msg){ const b = el.querySelector('.tyd-office .obody'); if(!b) return;
    b.innerHTML = '<div class="tyd-okey"><span class="ic">🗝️</span><b>Postmaster’s key</b><small>' + (msg || 'Grown-ups only: the Admin PIN opens the stories the children posted to Pip.') + '</small>' +
      '<input type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="Admin PIN"><button class="obtn go" data-sound="pop">🔑 Open the office</button></div>';
    const inp = b.querySelector('input'), go = () => { const p = inp.value.trim(); if(!p){ inp.focus(); return; } offLoad(p); };
    b.querySelector('button').onclick = go; inp.addEventListener('keydown', e => { if(e.key === 'Enter') go(); }); setTimeout(() => { try{ inp.focus(); }catch(e){} }, 60); }
  async function offLoad(pin){ if(!H.server){ offKey('📶 The office needs the internet.'); return; } let r = null;
    try{ r = await run('getTyponsterPost', [pin]); }catch(e){ offKey('📶 The office can’t reach the Sheet — try again.'); return; }
    if(!r || !r.ok){ D.adm = ''; offKey('🔒 That is not the Admin PIN.'); try{ UISound.play('error'); }catch(e){} return; }
    D.adm = pin; D.off.list = r.stories || []; D.off.drawer = r.drawer || []; D.off.drw = false; offDrwBtn(); const kids = [...new Set(D.off.list.map(s => s.player))];
    if(!D.off.kid || kids.indexOf(D.off.kid) < 0) D.off.kid = (D.off.list.find(s => s.waiting) || D.off.list[0] || {}).player || ''; try{ UISound.play('unlock'); }catch(e){} offDraw(); }
  function offDraw(){ const b = el.querySelector('.tyd-office .obody'); if(!b) return; const L = D.off.list || []; if(D.off.drw) return offDrawer(b);   /* 🗄️ ty-r5d */
    if(D.off.open){ const s = L.find(x => x.id === D.off.open); if(s) return offOpen(b, s); D.off.open = ''; }
    const kids = [...new Set(L.map(s => s.player))].sort();
    b.innerHTML = '<div class="tyd-pig"></div><div class="tyd-table"></div>'; const pig = b.querySelector('.tyd-pig'), tb = b.querySelector('.tyd-table');
    if(!kids.length){ pig.innerHTML = '<button disabled><span class="plate">empty</span></button>'; tb.innerHTML = '<div class="h">📭 No envelopes yet. When a child taps 📮 Post to Pip, the story lands here.</div>'; return; }
    kids.forEach(k => { const mine = L.filter(s => s.player === k), w = mine.filter(s => s.waiting).length, x = document.createElement('button'); x.setAttribute('data-sound', 'tap'); x.classList.toggle('on', k === D.off.kid);
      x.innerHTML = mine.slice(0, 3).map((s, i) => '<span class="env' + (i ? ' e' + (i + 1) : '') + (s.waiting ? '' : ' rd') + '"></span>').reverse().join('') + '<span class="n' + (w ? '' : ' z') + '">' + (w || '✓') + '</span><span class="plate">' + esc(k) + '</span>';
      x.onclick = () => { D.off.kid = k; offDraw(); }; pig.appendChild(x); });
    for(let i = kids.length; i < 6; i++) pig.insertAdjacentHTML('beforeend', '<button disabled tabindex="-1" aria-hidden="true"><span class="plate">·</span></button>');   /* the wall has empty holes too */
    const mine = L.filter(s => s.player === D.off.kid);
    tb.innerHTML = '<div class="h">✉️ ' + esc(D.off.kid) + ' · ' + mine.filter(s => s.waiting).length + ' waiting for Pip · tap an envelope to open it</div>';
    mine.forEach(s => { const x = document.createElement('button'); x.setAttribute('data-sound', 'pop');
      x.innerHTML = '<span class="wx' + (s.waiting ? '' : ' rd') + '">' + (s.waiting ? '' : (s.stamps || []).map(k => STAMPS[k] ? STAMPS[k][0] : '').join('')) + '</span><b>' + esc(s.title || 'My story') + '</b><small>' + (s.line === 'th' ? '🇹🇭 ' : '🇬🇧 ') + s.words.toLocaleString() + ' words · ' + s.chapters.length + (s.chapters.length > 1 ? ' pages' : ' page') + '</small><small>' + (s.waiting ? '📮 posted ' + esc(s.posted.slice(5)) : '✅ replied ' + esc(s.at.slice(5))) + '</small>';
      x.onclick = () => { D.off.open = s.id; D.off.pick = (s.waiting ? [] : (s.stamps || [])).slice(); D.off.note = s.waiting ? '' : s.note || ''; offDraw(); }; tb.appendChild(x); }); }
  function offOpen(b, s){ const th = s.line === 'th', R = s.report || {};
    b.innerHTML = '<div class="tyd-open"><div class="lt"><h3></h3><div class="by"></div><div class="tx' + (th ? ' th' : '') + '"></div><div class="rep"></div></div>' +
      '<div class="rk"><div class="tyd-rack"><div class="h">🗂️ Pip’s stamp rack — pick 1 to 3</div><div class="tyd-stamps">' + STAMP_IDS.map(k => stampHtml(k, D.off.pick.indexOf(k) >= 0)).join('') + '</div></div>' +
      '<div class="tyd-rcard"><div class="h">💌 Reply card to ' + esc(s.player) + '</div><textarea maxlength="' + NOTE_MAX + '" placeholder="A few warm words… (what you loved, what to try next)"></textarea>' +
      '<div class="ft"><span class="cnt"></span><button class="obtn go o-send" data-sound="none">📬 Send the reply</button></div></div></div></div>';
    b.querySelector('h3').textContent = s.title || 'My story';
    b.querySelector('.by').textContent = 'by ' + s.player + ' · ' + (th ? '🇹🇭 ' : '🇬🇧 ') + s.words.toLocaleString() + ' words · posted ' + s.posted + (s.waiting ? '' : ' · ✅ replied ' + s.at);
    b.querySelector('.tx').innerHTML = s.chapters.map((c, i) => (s.chapters.length > 1 ? '<i>— ' + (th ? 'บท ' : 'chapter ') + c.n + ' —</i>' : '') + esc(c.text)).join('');
    b.querySelector('.rep').innerHTML = '<span>⌨️ ' + (R.k || '–') + ' keys a min</span><span>⌫ ' + (R.bk || 0) + ' fixes / 100 keys</span>' + (th ? '' : '<span>✏️ ' + (R.neat || 0) + '% neat sentences</span><span>🔤 ' + (R.known || 0) + '% known words</span>') +
      (s.flag ? '<span class="flag">⚠️ a word for a grown-up to look at</span>' : '');
    const ta = b.querySelector('textarea'), cnt = b.querySelector('.cnt'), send = b.querySelector('.o-send');
    const upd = () => { cnt.textContent = len(ta.value) + ' / ' + NOTE_MAX; send.disabled = !D.off.pick.length; };
    ta.value = D.off.note || ''; ta.oninput = () => { D.off.note = cut(ta.value, NOTE_MAX); upd(); }; upd();
    b.querySelectorAll('.tyd-rack .tyd-stp').forEach(x => x.onclick = () => { const k = x.dataset.k, P = D.off.pick, i = P.indexOf(k);
      if(i >= 0) P.splice(i, 1); else if(P.length >= 3){ x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); UI.toast('🗂️ Three stamps at most — take one off first'); return; } else P.push(k);
      x.classList.toggle('on', P.indexOf(k) >= 0); try{ if(i >= 0) UISound.play('tap'); else UISound.did('put', 'paper', {size: .8, or: 'bump'}); }catch(e){} upd(); });
    send.onclick = async () => { if(send.disabled) return; send.disabled = true; let r = null;
      try{ r = await run('replyTyponsterStory', [D.adm, s.id, D.off.pick.slice(), cut(ta.value, NOTE_MAX)]); }catch(e){ UI.toast('📶 ' + (e && e.message || 'The reply did not go — try again')); upd(); return; }
      if(!r || !r.ok){ D.adm = ''; offKey('🔒 The Admin PIN is needed again.'); return; }
      Object.assign(s, {stamps: r.stamps, note: r.note, at: r.at, waiting: false}); try{ UISound.play('success'); }catch(e){}
      UI.toast('📬 Reply sent — it waits on ' + s.player + '’s desk'); D.off.open = ''; offDraw(); }; }

  /* ================= 📚 ty-r5d MY STORIES (plan ty-r5p §5) =================
     📚 the bookcase in the writing van: each story = a bound book standing up, the spine in the kid's own colour (H.color = the avatar's outfit colour;
     each book a shade of it), taller with more words, wider with more pages, Pip's stamps as stickers at the top, a 📮 tag while it waits for Pip.
     Tap a spine → it tips out → the cover card: 📖 Read · 🔊 Aloud · 🖨️ Print · ✏️ Go on · 🗑️ Drawer.
     📖 the reader = an open book (2 pages wide, 1 on a phone), paged by measuring the real page (never cuts a word; Thai by Intl.Segmenter),
     ◀ ▶ · swipe · arrow keys; 🔊 reads the pages aloud sentence by sentence and turns them. 🖨️ = a clean typed letter (#tyd-print; print CSS hides the rest).
     🗄️ drawer = hidden (Sheet Hidden = yes, sent after the chapters are saved); a grown-up brings it back in the 📬 office.
     🏁 the desk end card when you leave: words · pages · 🔔 dings tonight, warm words only. */
  let rdHook = false, rdT = 0;
  const wordsOf = s => s.chapters.reduce((a, c) => a + words(c.text), 0);
  const rgbOf = h => { const m = String(h || '').match(/^#?([0-9a-f]{6})$/i), n = m ? parseInt(m[1], 16) : 0x2F6FB5; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const SHADES = [0, -0.24, 0.18, -0.4, 0.3, -0.12, 0.1];
  function spineCol(k){ const c = rgbOf(H.color || '#2F6FB5'), L0 = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; let f = SHADES[k % SHADES.length];
    if(L0 > 0.8) f = -Math.abs(f) - 0.14; else if(L0 < 0.16) f = Math.abs(f) + 0.14;   /* white / black outfits still read as books */
    const t = f >= 0 ? 255 : 0, a = Math.abs(f), m = c.map(v => Math.round(v + (t - v) * a)), L = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
    return {c: 'rgb(' + m.join(',') + ')', ink: L > 0.62 ? '#2A2118' : '#FFF8E8'}; }
  const stampEm = s => ((s.mail && s.mail.stamps) || []).filter(k => STAMPS[k]);
  function shelf(sel){ if(!D) return; if(D.story && !D.story.hidden && cur()){ localPut(); sheetFlush(); } stopSay(); const rd = el.querySelector('.tyd-read'); if(rd) rd.remove();
    const L = storyList(), hid = Object.values(D.book.stories).filter(s => s.hidden && s.chapters.some(c => len(c.text))).length;
    if(!L.length && !hid) return startCard('starter', true);
    let box = $q('.tyd-start'); if(box) box.remove(); box = document.createElement('div'); box.className = 'tyd-start tyd-shelfbox'; el.appendChild(box);
    if(!sel || !L.some(s => s.id === sel)) sel = D.story && L.indexOf(D.story) >= 0 ? D.story.id : (L[0] || {}).id || '';
    D.shelfSel = sel;
    box.innerHTML = '<div class="sbar"><button class="s-back" data-sound="none">◀</button><span>📚 My Stories · ' + esc(H.player) + '</span><button class="s-off" data-sound="pop" title="Postmaster’s sorting office (grown-ups)">📬</button></div>' +
      '<div class="sbody"><div class="shead"><h2>📚 The bookcase in the writing van</h2></div><div class="tyd-case"><div class="tyd-planks"></div></div><div class="tyd-bk"></div>' +
      '<div class="tyd-doors"><button class="go d-new" data-sound="pop">✍️ A new story</button></div>' + (hid ? '<div class="tyd-drw">🗄️ ' + hid + ' in the drawer · a grown-up can bring ' + (hid > 1 ? 'them' : 'it') + ' back</div>' : '') + '</div>';
    box.querySelector('.s-back').onclick = () => { if(D.story && !D.story.hidden){ box.remove(); show(); } else leave(); };
    box.querySelector('.s-off').onclick = () => office();
    box.querySelector('.d-new').onclick = () => startCard('starter', true);
    const P = box.querySelector('.tyd-planks');
    if(!L.length) P.innerHTML = '<div class="tyd-empty">The shelf is empty tonight.<br>Write a story and it stands here as a book 📖</div>';
    L.forEach((s, k) => { const w = wordsOf(s), col = spineCol(k), m = s.mail || {}, st = stampEm(s), slot = document.createElement('div'), b = document.createElement('button');
      slot.className = 'slot'; b.className = 'tyd-spine'; b.dataset.id = s.id; b.setAttribute('data-sound', 'pop'); b.title = s.title || 'My story';
      b.style.cssText = '--c:' + col.c + ';--ink:' + col.ink + ';--h:' + Math.round(64 + Math.min(34, Math.sqrt(w / 4000) * 34)) + '%;--w:' + (32 + Math.min(12, s.chapters.length) * 2) + 'px';
      b.innerHTML = '<span class="tp">' + st.map(x => STAMPS[x][0]).join('') + '</span><span class="tt"' + (s.line === 'th' ? ' lang="th"' : '') + '></span><span class="bt">' + (s.line === 'th' ? 'ไทย' : 'EN') + '</span>' + (m.waiting ? '<span class="tag" title="With Postmaster Pip">📮</span>' : '');
      b.querySelector('.tt').textContent = s.title || 'My story';
      b.onclick = () => { D.shelfSel = s.id; P.querySelectorAll('.tyd-spine').forEach(x => x.classList.toggle('on', x === b)); bookCard(); };
      slot.appendChild(b); P.appendChild(slot); });
    if(L.length) P.insertAdjacentHTML('beforeend', '<div class="slot"><span class="bkend"></span></div>');   /* a brass bookend + the ink pot + Chirrup asleep on the top shelf */
    P.insertAdjacentHTML('beforeend', '<div class="orn" aria-hidden="true"><span class="ink"></span><span class="qw">🦗</span><span class="zz">💤</span></div>');
    P.querySelectorAll('.tyd-spine').forEach(x => x.classList.toggle('on', x.dataset.id === sel));
    bookCard(); }
  function bookCard(){ const box = el.querySelector('.tyd-shelfbox .tyd-bk'); if(!box) return; const s = D.book.stories[D.shelfSel]; if(!s){ box.innerHTML = ''; return; }
    const L = storyList(), k = Math.max(0, L.indexOf(s)), col = spineCol(k), w = wordsOf(s), m = s.mail || {}, st = stampEm(s), th = s.line === 'th';
    box.innerHTML = '<div class="cv" style="--c:' + col.c + ';--ink:' + col.ink + '"><b></b><small>by ' + esc(H.player) + '</small><span class="st">' + st.map(x => '<i style="--sc:' + STAMPS[x][2] + '">' + STAMPS[x][0] + '</i>').join('') + '</span>' + (m.waiting ? '<span class="rb">📮 with Pip</span>' : '') + '</div>' +
      '<div class="in"><b></b><small>' + (th ? '🇹🇭 ' : '🇬🇧 ') + s.chapters.length + (s.chapters.length > 1 ? ' pages' : ' page') + ' · ' + w.toLocaleString() + ' words' + (s.started ? ' · started ' + esc(String(s.started).slice(5, 10)) : '') + '</small>' +
      (m.waiting ? '<small class="ml">📮 with Postmaster Pip — waiting for a reply</small>' : st.length ? '<small class="ml ok">' + st.map(x => STAMPS[x][0] + ' ' + STAMPS[x][1]).join(' · ') + ' — from Pip</small>' : '<small>✍️ a draft — only you can read it</small>') +
      '<div class="bb"><button class="b-read" data-sound="pop">📖 Read</button><button class="b-say" data-sound="pop">🔊 Aloud</button><button class="b-print" data-sound="pop">🖨️ Print</button><button class="go b-go" data-sound="pop">✏️ Go on</button><button class="b-drw" data-sound="pop" title="Put it in the drawer">🗑️</button></div></div>';
    box.querySelector('.cv b').textContent = box.querySelector('.in>b').textContent = s.title || 'My story';
    box.querySelector('.b-read').onclick = () => reader(s.id);
    box.querySelector('.b-say').onclick = () => reader(s.id, true);
    box.querySelector('.b-print').onclick = () => printStory(s.id);
    box.querySelector('.b-go').onclick = () => openStory(s.id, true);
    box.querySelector('.b-drw').onclick = () => drawerAsk(s.id); }

  // 📖 the open book: pages measured on the real leaf
  function bounds(t, th){ const B = [];
    try{ const seg = new Intl.Segmenter(th ? 'th' : 'en', {granularity: 'word'}); for(const x of seg.segment(t)) B.push(x.index + x.segment.length); }
    catch(e){ for(let i = 1; i <= t.length; i++) if(i === t.length || /\s/.test(t[i]) || /[฀-๿]/.test(t[i - 1])) B.push(i); }
    if(!B.length || B[B.length - 1] !== t.length) B.push(t.length); return B; }
  function paginate(s, leaf){ const pg = leaf.querySelector('.pg'), ph = leaf.querySelector('.ph'), pt = leaf.querySelector('.pt'), H0 = pg.clientHeight, th = s.line === 'th';
    const pin = leaf.querySelector('.pin'), fits = str => { pt.textContent = str; return pin.offsetHeight <= H0 + 1; }, pages = [{title: true}], many = s.chapters.filter(c => c.text.trim()).length > 1;
    pin.className = 'pin'; s.chapters.forEach(c => { const t = c.text.replace(/\s+$/, ''); if(!t.trim()) return; const B = bounds(t, th); let p = 0, first = true, bi = 0;
      while(p < t.length){ if(!first) while(p < t.length && /\s/.test(t[p])) p++; if(p >= t.length) break;
        ph.textContent = first && many ? (th ? '— บทที่ ' : '— Chapter ') + c.n + ' —' : '';
        while(bi < B.length && B[bi] <= p) bi++;
        let lo = bi, hi = Math.min(B.length - 1, bi + 900), best = bi;
        if(fits(t.slice(p, B[hi]))) best = hi; else { while(lo <= hi){ const mid = (lo + hi) >> 1; if(fits(t.slice(p, B[mid]))){ best = mid; lo = mid + 1; } else hi = mid - 1; } }
        const e = Math.max(B[best], p + 1); pages.push({n: c.n, head: ph.textContent, p, text: t.slice(p, e)}); p = e; first = false; } });
    ph.textContent = ''; pt.textContent = ''; return pages; }
  function reader(id, say){ const s = D.book.stories[id]; if(!s) return; stopSay(); const th = s.line === 'th';
    let ov = el.querySelector('.tyd-read'); if(ov) ov.remove(); ov = document.createElement('div'); ov.className = 'tyd-read'; el.appendChild(ov);
    const leaf = k => '<div class="leaf ' + k + (th ? ' th' : '') + '"><div class="pg"><div class="pin"><div class="ph"></div><div class="pt"' + (th ? ' lang="th"' : '') + '></div></div></div><div class="pn"></div></div>';
    ov.innerHTML = '<div class="rbar"><button class="r-x" data-sound="none">◀<span class="lg"> Shelf</span></button><span>📖 <b></b></span><button class="r-say" data-sound="pop">🔊<span class="lg"> Read aloud</span></button>' +
      '<button class="r-pr" data-sound="pop">🖨️<span class="lg"> Print</span></button><button class="go r-go" data-sound="pop">✏️<span class="lg"> Go on</span></button></div>' +
      '<div class="rbook">' + leaf('l') + leaf('r') + '</div><div class="rnav"><button class="r-prev" data-sound="none" aria-label="Page before">◀</button><span class="r-at"></span><button class="r-next" data-sound="none" aria-label="Page after">▶</button></div>';
    ov.querySelector('.rbar b').textContent = s.title || 'My story';
    D.rd = {id, s, at: 0, per: 1, pages: [], say: false, tok: 0};
    ov.querySelector('.r-x').onclick = () => readerClose();
    ov.querySelector('.r-say').onclick = () => D.rd.say ? stopSay() : sayFrom();
    ov.querySelector('.r-pr').onclick = () => printStory(id);
    ov.querySelector('.r-go').onclick = () => { readerClose(true); openStory(id, true); };
    ov.querySelector('.r-prev').onclick = () => turn(-1); ov.querySelector('.r-next').onclick = () => turn(1);
    const bk = ov.querySelector('.rbook'); let x0 = null;
    bk.addEventListener('pointerdown', e => { x0 = e.clientX; }); bk.addEventListener('pointerup', e => { if(x0 == null) return; const dx = e.clientX - x0; x0 = null; if(Math.abs(dx) > 40) turn(dx < 0 ? 1 : -1); });
    if(!rdHook){ rdHook = true;   /* once a page: arrow keys turn, a new window size pages the book again */
      document.addEventListener('keydown', e => { if(!D || !D.rd || !el.querySelector('.tyd-read')) return; if(e.key === 'ArrowRight' || e.key === 'PageDown'){ e.preventDefault(); turn(1); } else if(e.key === 'ArrowLeft' || e.key === 'PageUp'){ e.preventDefault(); turn(-1); } else if(e.key === 'Escape') readerClose(); });
      addEventListener('resize', () => { clearTimeout(rdT); rdT = setTimeout(() => { const R = D && D.rd, bk = el && el.querySelector('.tyd-read .rbook'); if(R && bk && (bk.clientWidth !== R.w || bk.clientHeight !== R.h)) layout(true); }, 160); }); }
    try{ UISound.did('open', 'paper', {size: .5, or: 'whoosh'}); }catch(e){}
    layout(); if(say) sayFrom(); }
  function layout(keep){ const R = D && D.rd, ov = el.querySelector('.tyd-read'); if(!R || !ov) return; const bk = ov.querySelector('.rbook'), at = R.pages[R.at];
    bk.classList.toggle('one', bk.clientWidth < 700 || bk.clientWidth < bk.clientHeight * 1.05); R.per = bk.classList.contains('one') ? 1 : 2;
    const t0 = performance.now(); R.pages = paginate(R.s, ov.querySelector('.leaf.l')); R.ms = Math.round(performance.now() - t0); R.w = bk.clientWidth; R.h = bk.clientHeight;
    let i = 0; if(keep && at && !at.title){ i = R.pages.findIndex(p => p.n === at.n && p.p + p.text.length > at.p); if(i < 0) i = 0; }
    R.at = i - i % R.per; draw2(); }
  function draw2(dir){ const R = D.rd, ov = el.querySelector('.tyd-read'); if(!R || !ov) return; const s = R.s, th = s.line === 'th', N = R.pages.length;
    ov.querySelectorAll('.leaf').forEach((lf, j) => { const p = R.pages[R.at + j], pin = lf.querySelector('.pin'); lf.classList.toggle('blank', !p); lf.classList.remove('say');
      lf.querySelector('.pn').textContent = p && !p.title ? String(R.at + j) : '';
      if(p && p.title){ const st = stampEm(s);
        pin.className = 'pin tpg'; pin.innerHTML = '<div class="q">👾📖</div><h3></h3><div class="by">by ' + esc(H.player) + '</div>' + (st.length ? '<div class="st">' + st.map(x => '<span style="--sc:' + STAMPS[x][2] + '">' + STAMPS[x][0] + ' ' + STAMPS[x][1] + '</span>').join('') + '</div>' : '') +
          '<div class="dt">' + (th ? '🇹🇭 ' : '🇬🇧 ') + wordsOf(s).toLocaleString() + ' words · typed on Qwerty in the writing van' + (s.started ? ' · ' + esc(String(s.started).slice(0, 10)) : '') + '</div>';
        pin.querySelector('h3').textContent = s.title || 'My story'; }
      else { if(pin.classList.contains('tpg')){ pin.className = 'pin'; pin.innerHTML = '<div class="ph"></div><div class="pt"' + (th ? ' lang="th"' : '') + '></div>'; }
        pin.querySelector('.ph').textContent = p ? p.head || '' : ''; pin.querySelector('.pt').textContent = p ? p.text : ''; } });
    const a = R.at + 1, b = Math.min(N, R.at + R.per);
    ov.querySelector('.r-at').textContent = (R.at === 0 ? 'cover' : 'page ' + R.at + (R.per > 1 && b > a ? '–' + (b - 1) : '')) + ' · ' + (N - 1) + (N - 1 === 1 ? ' page' : ' pages');
    ov.querySelector('.r-prev').disabled = R.at <= 0; ov.querySelector('.r-next').disabled = R.at + R.per >= N;
    if(dir){ const bk = ov.querySelector('.rbook'); bk.style.setProperty('--tx', (dir > 0 ? 14 : -14) + 'px'); bk.classList.remove('turn'); void bk.offsetWidth; bk.classList.add('turn'); } }
  function turn(d, keepSay){ const R = D && D.rd; if(!R) return; const to = R.at + d * R.per; if(to < 0 || to >= R.pages.length) return; if(!keepSay) stopSay(); R.at = to; draw2(d); sfx('page'); }
  function readerClose(quiet){ stopSay(); const ov = el.querySelector('.tyd-read'); if(ov) ov.remove(); if(D) D.rd = null; if(!quiet) bookCard(); }
  // 🔊 read aloud: one sentence an utterance (long ones stop on some phones), then the next page
  function chunks(t){ const out = []; String(t || '').split(/(?<=[.!?…।\n])\s+|\n+/).forEach(x => { x = x.trim(); while(x.length > 220){ let i = x.lastIndexOf(' ', 220); if(i < 60) i = 220; out.push(x.slice(0, i)); x = x.slice(i).trim(); } if(x) out.push(x); }); return out; }
  function sayFrom(){ const R = D && D.rd; if(!R) return; if(!window.speechSynthesis){ UI.toast('🔊 This device cannot read aloud'); return; }
    stopSay(); R.say = true; const b = el.querySelector('.tyd-read .r-say'); if(b){ b.classList.add('on'); b.innerHTML = '⏹<span class="lg"> Stop</span>'; } sayPage(R.at, ++R.tok); }
  function sayPage(i, tok){ const R = D && D.rd; if(!R || !R.say || tok !== R.tok) return; if(i >= R.pages.length){ stopSay(); return; }
    if(i < R.at || i >= R.at + R.per){ R.at = i - i % R.per; draw2(1); sfx('page'); }
    el.querySelectorAll('.tyd-read .leaf').forEach((lf, j) => lf.classList.toggle('say', R.at + j === i));
    const p = R.pages[i], s = R.s, th = s.line === 'th', parts = p.title ? [(s.title || 'My story') + '.', 'By ' + H.player + '.'] : (p.head ? [p.head.replace(/—/g, '').trim() + '.'] : []).concat(chunks(p.text));
    const lang = th ? 'th-TH' : 'en-US', vs = (speechSynthesis.getVoices && speechSynthesis.getVoices()) || [], v = vs.find(x => x.lang && x.lang.replace('_', '-').indexOf(lang.slice(0, 2)) === 0);
    let j = 0; const next = () => { if(!D || !D.rd || tok !== D.rd.tok || !D.rd.say) return; if(j >= parts.length) return sayPage(i + 1, tok);
      const u = new SpeechSynthesisUtterance(parts[j++]); u.lang = lang; if(v) u.voice = v; u.rate = 0.92; u.onend = () => setTimeout(next, 60); u.onerror = () => setTimeout(next, 60); speechSynthesis.speak(u); };
    next(); }
  function stopSay(){ const R = D && D.rd; if(R){ R.say = false; R.tok++; } try{ window.speechSynthesis && speechSynthesis.cancel(); }catch(e){}
    if(el){ el.querySelectorAll('.tyd-read .leaf.say').forEach(x => x.classList.remove('say')); const b = el.querySelector('.tyd-read .r-say'); if(b){ b.classList.remove('on'); b.innerHTML = '🔊<span class="lg"> Read aloud</span>'; } } }

  // 🖨️ a clean typed letter: no buttons, no van — only the story
  function printStory(id){ const s = D.book.stories[id]; if(!s) return; const th = s.line === 'th', st = stampEm(s);
    let p = document.getElementById('tyd-print'); if(!p){ p = document.createElement('div'); p.id = 'tyd-print'; document.body.appendChild(p); }
    p.className = th ? 'th' : ''; p.innerHTML = '<div class="lh">NIGHT PORT · THE WRITING VAN<small>typed on Qwerty’s carriage · the last car of the Letter Line</small></div><h1></h1><div class="by"></div>' +
      (st.length ? '<div class="st">Postmaster Pip’s stamps: ' + st.map(x => STAMPS[x][0] + ' ' + STAMPS[x][1]).join(' · ') + '</div>' : '') + '<div class="chs"></div><div class="end">— THE END —</div><div class="ft">👾 Typonster · STEAM Playground</div>';
    p.querySelector('h1').textContent = s.title || 'My story';
    p.querySelector('.by').textContent = 'by ' + H.player + ' · ' + String(s.saved || s.started || stamp()).slice(0, 10) + ' · ' + wordsOf(s).toLocaleString() + ' words';
    const C = p.querySelector('.chs'), many = s.chapters.filter(c => c.text.trim()).length > 1;
    s.chapters.forEach(c => { if(!c.text.trim()) return; if(many){ const h = document.createElement('h2'); h.textContent = (th ? 'บทที่ ' : 'Chapter ') + c.n; C.appendChild(h); } const d = document.createElement('div'); d.className = 'tx'; d.textContent = c.text.replace(/\s+$/, ''); C.appendChild(d); });
    const R = document.documentElement; R.classList.add('tyd-printing'); clearTimeout(D.prT);
    const done = () => { R.classList.remove('tyd-printing'); removeEventListener('afterprint', done); }; addEventListener('afterprint', done); D.prT = setTimeout(done, 120000);
    try{ UISound.play('pop'); }catch(e){} try{ window.print(); }catch(e){ UI.toast('🖨️ This device cannot print from here'); } }

  // 🗄️ the drawer: off the shelf, nothing thrown away
  function drawerAsk(id){ const s = D.book.stories[id]; if(!s) return; stopSay(); const k = Math.max(0, storyList().indexOf(s)), col = spineCol(k);
    let ov = el.querySelector('.tyd-drw-ov'); if(ov) ov.remove(); ov = document.createElement('div'); ov.className = 'tyd-ov tyd-drw-ov'; ov.style.zIndex = 10; el.appendChild(ov);
    ov.innerHTML = '<div class="hint"></div><div class="tyd-drawer"><div class="dbook" style="--c:' + col.c + '"></div><div class="dfront"><span class="knob"></span></div></div>' +
      '<div class="why">It leaves your shelf' + (s.mail && s.mail.waiting ? ' (and Pip’s sorting table)' : '') + '. Nothing is thrown away — a grown-up can bring it back from 📬 the sorting office.</div>' +
      '<div class="row"><button class="d-no" data-sound="none">◀ Keep it on my shelf</button><button class="go d-yes" data-sound="none">🗄️ Put it in the drawer</button></div>';
    ov.querySelector('.hint').textContent = '🗄️ Put “' + (s.title || 'My story') + '” in the drawer?';
    ov.querySelector('.d-no').onclick = () => ov.remove();
    ov.querySelector('.d-yes').onclick = () => { if(ov.dataset.busy) return; ov.dataset.busy = 1; s.hidden = true; s.hideSent = false; if(D.story === s) D.story = null; if(D.book.last === id) D.book.last = '';
      localPut(); ov.classList.add('shut'); try{ UISound.did('shut', 'paper', {or: 'bump'}); }catch(e){} sheetFlush();
      setTimeout(() => { if(ov.isConnected) ov.remove(); if(D) shelf(); }, 1000); }; }
  // after the chapters are on the Sheet (a chapter saved later would come back un-hidden)
  async function hideSend(DD, HH){ for(const s of Object.values(DD.book.stories)){ if(!s.hidden || s.hideSent || s.chapters.some(c => c.dirty)) continue;
      try{ const r = await run('hideTyponsterStory', [HH.player, DD.pin || '', s.id]); if(r && r.ok) s.hideSent = true; }catch(e){} } }

  // 🏁 lamp out: the desk end card
  function tonight(){ let add = 0; Object.values(D.book.stories).forEach(s => { add += Math.max(0, wordsOf(s) - ((D.w0 || {})[s.id] || 0)); }); return add; }
  function leave(){ if(!D) return; const add = tonight(), pg = Object.keys(D.pg || {}).length; if(D.rep.keys && !D.endShown && (add > 0 || pg)) return endCard(add, pg); close(); }
  function endCard(add, pg){ D.endShown = true; cardClose(); stopSay(); let ov = el.querySelector('.tyd-end'); if(ov) ov.remove(); ov = document.createElement('div'); ov.className = 'tyd-ov tyd-end'; ov.style.zIndex = 11; el.appendChild(ov);
    localPut(); sheetFlush(); const R = D.rep;
    const warm = add >= 1000 ? 'A whole evening of writing — Qwerty is so proud of you.' : add >= 300 ? 'Your story grew a lot tonight. Every word is yours.' : add >= 50 ? 'Line by line, your story is growing.' : 'A few words is a real start. The desk keeps them safe.';
    ov.innerHTML = '<div class="tyd-endc"><div class="lampout"></div><div class="h">🏁 Lamp out for tonight, ' + esc(H.player) + '</div>' +
      '<div class="nums"><span><b>' + add.toLocaleString() + '</b>words</span><span><b>' + pg + '</b>' + (pg === 1 ? 'page' : 'pages') + '</span><span><b>🔔 ' + R.dings + '</b>' + (R.dings === 1 ? 'ding' : 'dings') + '</span></div>' +
      '<div class="w">' + warm + '</div><div class="ink">🖋️ The ink is drying — your pages are saved.</div></div>' +
      '<div class="row"><button class="e-more" data-sound="pop">✍️ Keep writing</button><button class="go e-go" data-sound="pop">🌙 Back to the Letter Line ▶</button></div>';
    ov.querySelector('.e-more').onclick = () => { D.endShown = false; ov.remove(); };
    ov.querySelector('.e-go').onclick = () => close();
    sfx('ding2'); }

  // 📬 the office drawer (grown-ups): titles only, ↩️ back on the shelf
  function offDrwBtn(){ const bar = el.querySelector('.tyd-office .obar'); if(!bar || !D.adm) return; let b = bar.querySelector('.o-drw'); const n = (D.off.drawer || []).length;
    if(!b){ b = document.createElement('button'); b.className = 'o-drw'; b.setAttribute('data-sound', 'pop'); b.onclick = () => { D.off.drw = !D.off.drw; D.off.open = ''; offDraw(); }; bar.appendChild(b); }
    b.textContent = '🗄️ Drawer' + (n ? ' (' + n + ')' : ''); }
  function offDrawer(b){ const L = D.off.drawer || [];
    b.innerHTML = '<div class="tyd-dlist"><div class="h">🗄️ The drawer · stories a child put away. Only the title shows — tap ↩️ to put one back on its shelf.</div></div>'; const box = b.firstChild;
    if(!L.length) box.insertAdjacentHTML('beforeend', '<div class="e">The drawer is empty.</div>');
    L.forEach(s => { const x = document.createElement('div'); x.className = 'it'; x.innerHTML = '<span class="bk"></span><span class="t"><b></b><small></small></span><button class="obtn" data-sound="pop">↩️ Back on the shelf</button>';
      x.querySelector('b').textContent = s.title || 'My story'; x.querySelector('small').textContent = s.player + ' · ' + (s.line === 'th' ? '🇹🇭 ' : '🇬🇧 ') + (s.words || 0).toLocaleString() + ' words · ' + s.chapters + (s.chapters > 1 ? ' pages' : ' page');
      const btn = x.querySelector('button'); btn.onclick = async () => { btn.disabled = true; let r = null;
        try{ r = await run('unhideTyponsterStory', [D.adm, s.id]); }catch(err){ UI.toast('📶 ' + (err && err.message || 'Try again')); btn.disabled = false; return; }
        if(!r || !r.ok){ D.adm = ''; D.off.drw = false; offKey('🔒 The Admin PIN is needed again.'); return; }
        D.off.drawer = (D.off.drawer || []).filter(y => y.id !== s.id); const loc = D.book.stories[s.id]; if(loc && s.player === H.player){ loc.hidden = false; loc.hideSent = false; localPut(); }
        UI.toast('↩️ “' + (s.title || 'My story') + '” is back on ' + s.player + '’s shelf'); try{ UISound.play('success'); }catch(e){} offDrwBtn(); offDraw(); }; box.appendChild(x); }); }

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
    D.w0 = {}; Object.values(D.book.stories).forEach(s => { D.w0[s.id] = s.chapters.reduce((a, c) => a + words(c.text), 0); });   /* 🏅 ty-r5c storyWords = words added this visit */
    H.showScreen && H.showScreen(); el.classList.remove('hidden'); if(!raf) draw();
    clearInterval(D.ti); D.ti = setInterval(() => { if(!D) return; if(D.wet && Date.now() - D.lastEdit > 600 || D.wet && Date.now() - (D.inkAt || 0) > LOCAL_MS) localPut();
      if(Date.now() - (D.sheetTry || 0) > SHEET_MS){ D.sheetTry = Date.now(); sheetFlush(); } }, LOCAL_MS);
    const last = D.book.last && D.book.stories[D.book.last];
    if(D.backs){ UI.toast('↩️ A grown-up brought “' + D.backs[0] + '” back to your shelf 📚'); D.backs = null; }
    if(last && !last.hidden && last.chapters.some(c => len(c.text)) && !h.fresh) openStory(last.id, true); else startCard('starter');
    gotCheck();   /* 💌 ty-r5c */
  }
  function close(){ if(!D) return; clearTimeout(D.pt); cardClose(); localPut(); sheetFlush(); const w = D.words || 0, R = D.rep; clearInterval(D.ti);
    { let add = 0; Object.values(D.book.stories).forEach(s => { add += Math.max(0, s.chapters.reduce((a, c) => a + words(c.text), 0) - ((D.w0 || {})[s.id] || 0)); }); feats({storyWords: add, keysTyped: Math.max(0, R.keys - R.bk)}); }   /* 🏅 ty-r5c */
    stopSay(); ['.tyd-office', '.tyd-ov', '.tyd-got', '.tyd-read'].forEach(k => el.querySelectorAll(k).forEach(x => x.remove())); el.classList.remove('got'); try{ speechSynthesis.cancel(); }catch(e){}
    if(R.keys && !D.endShown) UI.toast('✍️ Tonight you wrote ' + w.toLocaleString() + ' words · 🔔 ' + R.dings + ' dings — the ink is drying 🖋️');
    el.classList.add('hidden'); el.classList.remove('kb'); el.style.height = el.style.top = ''; cancelAnimationFrame(raf); raf = 0; const b = $q('.tyd-start'); if(b) b.remove();
    const back = H.back; setTimeout(() => { D = null; }, 0); back && back(); }
  return {open, close, STARTERS, words, MAX, CHS, get state(){ return D; }, flush: () => sheetFlush(), save: () => localPut(), newSheet, startCard, begin, proof: f => { if(D){ clearTimeout(D.pt); D.forced = !!f; proof(!!f); } }, openMark: j => openMark(j), proofTap, post: () => postOpen(), seal: () => { const o = $q('.tyd-post-ov'); if(o) return postSeal(o); }, office, letter: id => letterOpen(id || (D && D.gotMail)), STAMPS, shelf: id => shelf(id), read: (id, say) => reader(id, say), turn: d => turn(d), print: id => printStory(id), drawer: id => drawerAsk(id), leave: () => leave(), sayFrom: () => sayFrom(), stopSay: () => stopSay(), get reading(){ return D && D.rd; }};   /* ty-r5b · 📮 ty-r5c · 📚 ty-r5d */
})();
