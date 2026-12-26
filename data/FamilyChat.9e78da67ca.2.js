
(function(){
  'use strict';
  const LINES = {
    en: ['Want to play?', 'Good game!', 'Help me with this one', 'Wait for me', 'Well done!', 'Thank you', 'Sorry', 'Time to eat', 'Good night'],
    th: ['เล่นด้วยกันไหม', 'เล่นเก่งมาก!', 'ช่วยหน่อยได้ไหม', 'รอแป๊บนะ', 'เยี่ยมไปเลย!', 'ขอบคุณนะ', 'ขอโทษนะ', 'กินข้าวกัน', 'ฝันดีนะ']};
  const MAX = 200, FAST = 5000, SLOW = 15000;
  const S = {el: null, me: '', pin: '', tab: 'main', to: '', D: null, last: '', acts: '', draft: {}, timer: 0, idle: 0, busy: false, rec: null, bad: '', lang: 'en', unread: 0, since: 0, news: null, peekAt: 0, off: false};
  const $ = s => S.el && S.el.querySelector(s);
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = mk('button', cls, text); b.type = 'button'; b.setAttribute('data-sound', 'pop'); b.onclick = fn; return b; };
  const run = (fn, args) => new Promise((ok, no) => { setTimeout(() => no(new Error('No answer yet. Try again.')), 25000); google.script.run.withSuccessHandler(ok).withFailureHandler(no)[fn](...args); });
  const person = n => (S.D && S.D.people.find(p => p.name === n)) || {name: n};
  /* 🟢 who is here now: the one shared beat, FamilyHere.html (🏠 four houses thread) — the chat never asks for it itself */
  const here_ = () => { try { return window.FamilyHere ? FamilyHere.list().map(x => x.name) : []; } catch(e){ return []; } };
  const isOn = n => n === S.me || here_().indexOf(n) >= 0;
  const others = () => { if(!S.D) return []; const on = here_(); return S.D.people.filter(p => p.name !== S.me).map((p, i) => [p, i]).sort((a, b) => (on.indexOf(b[0].name) >= 0) - (on.indexOf(a[0].name) >= 0) || a[1] - b[1]).map(x => x[0]); };
  const label = (n, t) => { const b = mk('b', isOn(n) ? 'on' : 'off', t || n); return b; };
  const where = r => !r.to ? 'main' : r.from === S.me ? r.to : r.from;      // which talk a note belongs to: the Main line, or the other player's name
  const here = () => S.tab === 'main' ? 'main' : S.to;
  const seenKey = () => 'fc_seen:' + S.me;
  const seen = () => { try { return JSON.parse(localStorage.getItem(seenKey()) || '{}'); } catch(e){ return {}; } };
  function markSeen(){ const h = here(); if(!h || !S.D) return; const s = seen(), rows = S.D.rows.filter(r => where(r) === h); if(rows.length) s[h] = rows[rows.length - 1].t; try { localStorage.setItem(seenKey(), JSON.stringify(s)); } catch(e){} }
  const newIn = h => { const t = seen()[h] || 0; if(!S.el && S.news) return S.news.filter(x => x[0] === h && x[1] > t).length; if(!S.D) return 0; return S.D.rows.filter(r => where(r) === h && r.from !== S.me && r.t > t && !person(r.from).muted).length; };

  /* ---- 🔌 connected (Aowu 2026-12-26 15:07 "a chat is like a open chat and keep alive until disconnect"): a player connects once on this device with their own PIN and stays
     connected on every page until Disconnect. One player per device: as soon as another player is picked, the line lets go, and that player connects with their own PIN.
     Only the connection is kept on the device, never a message. ---- */
  const LINK = 'fc_line';
  function linked(name){ try { const l = JSON.parse(localStorage.getItem(LINK) || 'null'); if(!l) return ''; if(name && l.n !== name){ unlink(); return ''; } return name ? l.p : ''; } catch(e){ return ''; } }
  function link(name, pin){ try { localStorage.setItem(LINK, JSON.stringify({n: name, p: String(pin)})); } catch(e){} }
  function unlink(){ try { localStorage.removeItem(LINK); } catch(e){} if(!S.el) Object.assign(S, {me: '', pin: '', D: null, draft: {}, news: null, again: null}); }
  function leave(){ close(); unlink(); badge(); if(window.UI) UI.toast('🔌 Disconnected from the family line'); }

  /* ---- drawing people: always the family's own drawn avatars ---- */
  function look(p){ return p.av && typeof fixAv === 'function' ? fixAv(p.av) : typeof defaultAvatar === 'function' ? defaultAvatar(p.name) : null; }
  function letter(g, p, x, y, r){ let n = 0; for(const c of p.name) n = (n * 31 + c.charCodeAt(0)) % 360; g.fillStyle = 'hsl(' + n + ' 62% 38%)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 ' + Math.round(r * 1.1) + 'px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText([...p.name][0] || '?', x, y + r * .06); }   // a page without AvatarKit
  const canDraw = () => typeof drawAvatar === 'function';
  function body(p, w, h, o){ const c = mk('canvas'), q = Math.min(3, window.devicePixelRatio || 1); c.width = w * q; c.height = h * q; c.setAttribute('aria-hidden', 'true'); const g = c.getContext('2d'); g.scale(q, q); if(!canDraw()){ letter(g, p, w / 2, h - 28, 23); return c; }
    try { drawAvatar(g, {name: p.name, av: look(p), dir: (o && o.dir) || 1, walkT: 0}, w / 2, h - 4, h / 84, {t: 1, still: true, noShadow: true, pose: (o && o.pose) || {eyes: 'happy'}}); } catch(e){} return c; }
  function head(p){ const c = mk('canvas'), q = Math.min(3, window.devicePixelRatio || 1); c.width = c.height = 42 * q; c.setAttribute('aria-hidden', 'true'); const g = c.getContext('2d'); g.scale(q, q); if(!canDraw()){ letter(g, p, 21, 21, 21); return c; } try { drawAvatar(g, {name: p.name, av: look(p), dir: 1, walkT: 0}, 19, 82, 1.04, {t: 1, still: true, noShadow: true, pose: {eyes: 'happy'}}); } catch(e){} return c; }
  const count = n => { const b = mk('span', 'fc-n', n > 9 ? '9+' : String(n)); b.setAttribute('aria-label', n + ' new'); return b; };

  /* ---- the street on top ---- */
  function street(){
    const box = $('.fc-street'); box.textContent = '';
    if(S.tab === 'whisper' && S.to){
      const o = person(S.to);
      [[person(S.me), 'l', 1], [o, 'r', -1]].forEach(a => { const c = mk('div', 'fc-can ' + a[1]); c.appendChild(body(a[0], 62, 78, {dir: a[2]})); c.appendChild(label(a[0].name, a[1] === 'l' ? 'You' : null)); if(a[1] === 'r' && isOn(a[0].name)) c.appendChild(mk('span', 'fc-on', 'online')); c.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 22 24" class="tin" style="width:22px;height:24px;top:16px;' + (a[1] === 'l' ? 'right:18px' : 'left:18px;transform:scaleX(-1)') + '" aria-hidden="true"><rect x="2" y="3" width="17" height="18" rx="3" fill="#D5DCE6" stroke="#2A1E3A" stroke-width="2.4"/><path d="M7 3v18M12 3v18" stroke="#8E9AAE" stroke-width="1.6"/></svg>'); box.appendChild(c); });
      const q = box.getBoundingClientRect(), T = [...box.querySelectorAll('.tin')].map(e => e.getBoundingClientRect()), x1 = T[0].right - q.left - 2, x2 = T[1].left - q.left + 2, y = T[0].top - q.top + 12, sag = Math.min(30, (x2 - x1) * .12), d = 'M' + x1 + ' ' + y + 'Q' + (x1 + x2) / 2 + ' ' + (y + sag) + ' ' + x2 + ' ' + y;
      box.insertAdjacentHTML('beforeend', '<svg style="left:0;top:0;width:100%;height:100%" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#2A1E3A" stroke-width="5"/><path d="' + d + '" fill="none" stroke="#FFE3A8" stroke-width="2.4"/></svg>');
      if(others().length > 1) box.appendChild(btn('fc-swap', 'Someone else', () => { S.to = ''; S.acts = ''; draw(); }));
      return;
    }
    let flags = ''; const col = ['#E0552F', '#FFB238', '#3F9E6A', '#2F78C4', '#B25FC4'];
    for(let i = 0; i < 25; i++){ const x = 16 + i * 32, y = 3 + 9 * (1 - Math.pow((x - 400) / 400, 2)); flags += '<path d="M' + (x - 8) + ' ' + y + 'h16l-8 14z" fill="' + col[i % 5] + '" stroke="#2A1E3A" stroke-width="1.8" stroke-linejoin="round"/>'; }
    box.insertAdjacentHTML('beforeend', '<svg class="rope" viewBox="0 0 800 109" aria-hidden="true"><path d="M0 3 Q400 21 800 3" fill="none" stroke="#2A1E3A" stroke-width="3.4"/>' + flags + '</svg>');
    const row = mk('div', 'fc-folk'); others().forEach(p => { const b = btn('fc-who' + (p.muted ? ' hush' : ''), null, () => { S.tab = 'whisper'; S.to = p.name; S.acts = ''; draw(); }); b.setAttribute('aria-label', 'Whisper to ' + p.name + (isOn(p.name) ? ', online' : ', away'));
      b.appendChild(body(p, 58, 72)); b.appendChild(label(p.name)); if(isOn(p.name)) b.appendChild(mk('span', 'fc-on', 'online')); const n = newIn(p.name); if(n) b.appendChild(count(n)); row.appendChild(b); }); box.appendChild(row);
  }

  /* ---- ⏳ waiting (Aowu 2026-12-26 16:53): the two tin cans ring each other while the line opens · a note runs along the string while a message is on its way, then ✓ ---- */
  const TIN = (x, c) => '<g class="' + c + '"><rect x="' + x + '" y="22" width="34" height="38" rx="6" fill="#D5DCE6" stroke="#2A1E3A" stroke-width="3.4"/><path d="M' + (x + 11) + ' 23v36M' + (x + 22) + ' 23v36" stroke="#8E9AAE" stroke-width="2.6"/><ellipse cx="' + (x + 17) + '" cy="23" rx="17" ry="5" fill="#F4F7FB" stroke="#2A1E3A" stroke-width="3"/></g>';
  const RUN = 'M52 44Q115 74 178 44', NOTE = '<rect x="-10" y="-8" width="20" height="15" rx="3.5" fill="#FFE08A" stroke="#2A1E3A" stroke-width="2.6"/><path d="M-5 -2.5h10M-5 2h6" stroke="#2A1E3A" stroke-width="1.8" stroke-linecap="round"/>';
  const OPENING = '<svg viewBox="0 0 230 92" aria-hidden="true"><g class="st"><path d="' + RUN + '" fill="none" stroke="#2A1E3A" stroke-width="6"/><path d="' + RUN + '" fill="none" stroke="#FFE3A8" stroke-width="2.8"/></g>' + TIN(17, 'cl') + TIN(179, 'cr') + '<g>' + NOTE + '<animateMotion dur="1.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keyPoints="0;1;0" keySplines=".45 0 .55 1;.45 0 .55 1" path="' + RUN + '"/></g></svg>';
  const GOING = '<span class="fc-go"><svg viewBox="0 0 44 16" aria-hidden="true"><path d="M2 5Q22 14 42 5" fill="none" stroke="#2A1E3A" stroke-width="2"/><circle cx="2" cy="5" r="2.4" fill="#2A1E3A"/><circle cx="42" cy="5" r="2.4" fill="#2A1E3A"/><g><rect x="-5" y="-4" width="10" height="8" rx="2" fill="#fff" stroke="#2A1E3A" stroke-width="1.8"/><animateMotion dur=".9s" repeatCount="indefinite" path="M4 6Q22 14 40 6"/></g></svg></span>';

  /* ---- the notes ---- */
  const two = n => (n < 10 ? '0' : '') + n;
  const clock = t => { const d = new Date(t); return d.getHours() + ':' + two(d.getMinutes()); };
  const dayName = t => { const d = new Date(t), n = new Date(), a = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), k = Math.round((a(n) - a(d)) / 864e5); return k === 0 ? 'Today' : k === 1 ? 'Yesterday' : d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'short'}); };
  function notes(){
    const box = $('.fc-list'), h = here(), low = box.scrollHeight - box.scrollTop - box.clientHeight < 60, key = h + '|' + S.tab, fresh = key !== S.last; S.last = key; box.textContent = '';
    if(!h){ const p = mk('div', 'fc-pick'); p.appendChild(mk('b', '', 'Who do you want to whisper to?')); p.appendChild(mk('span', '', 'Tap a player. Only the two of you hear it, but grown-ups can read it.')); box.appendChild(p); return; }
    const rows = S.D.rows.filter(r => where(r) === h && !(r.from !== S.me && person(r.from).muted)); let day = '', prev = null;
    if(!rows.length){ const p = mk('div', 'fc-pick'); p.appendChild(mk('b', '', h === 'main' ? 'The line is quiet' : 'No whispers yet')); p.appendChild(mk('span', '', h === 'main' ? 'Say hello to the whole family.' : 'Say something to ' + h + '.')); box.appendChild(p); }
    rows.forEach(r => {
      const d = dayName(r.t); if(d !== day){ box.appendChild(mk('div', 'fc-day', d)); day = d; prev = null; }
      const me = r.from === S.me, more = prev && prev.from === r.from && r.t - prev.t < 3e5, m = mk('div', 'fc-m' + (me ? ' me' : '') + (more ? ' more' : '') + (r.wait ? ' wait' : '') + (r.fresh ? ' new' : '')); delete r.fresh;
      if(!me){ const c = mk('span', 'hd'); c.appendChild(head(person(r.from))); m.appendChild(c); }
      const n = mk(me || r.game ? 'div' : 'button', 'fc-note'); if(n.tagName === 'BUTTON') n.type = 'button';
      if(!me && !more) n.appendChild(mk('span', 'nm', r.from));
      if(r.game){ const g = S.D.games.find(x => x.id === r.game) || {icon: '🎮', name: r.game}, c = mk('div', 'fc-play'); c.appendChild(mk('i', '', g.icon)); const w = mk('span'); w.appendChild(mk('b', '', g.name)); w.appendChild(mk('small', '', me ? 'You asked to play' : 'Play with me!')); c.appendChild(w); if(!me) c.appendChild(btn('fc-join', 'Play', () => join(g))); n.appendChild(c); }
      else { const x = mk('span', 'tx', r.text); n.appendChild(x); }
      const tm = mk('span', 'tm', r.wait ? '' : clock(r.t)); if(r.wait){ tm.setAttribute('aria-label', 'sending'); tm.innerHTML = GOING; } else if(me){ const k = mk('span', 'ok', '✓'); k.setAttribute('aria-label', 'sent'); tm.appendChild(k); if(r.landed){ m.classList.add('sent'); delete r.landed; } } n.appendChild(tm);
      if(!me) n.onclick = e => { if(e.target.closest('.fc-join')) return; S.acts = S.acts === r.id ? '' : r.id; notes(); };
      m.appendChild(n);
      if(S.acts === r.id){ m.classList.add('acting'); const a = mk('div', 'fc-acts'); if(h === 'main') a.appendChild(btn('', '🤫 Whisper back', () => { S.tab = 'whisper'; S.to = r.from; S.acts = ''; draw(); }));
        a.appendChild(btn('', r.flag ? '✅ A grown-up will see it' : '🚩 Tell a grown-up', () => { if(r.flag) return; r.flag = 1; notes(); run('chatFlag', [S.me, S.pin, r.id]).catch(() => { r.flag = 0; notes(); warn('Could not send that. Try again.'); }); }));
        a.appendChild(btn('', '🔕 Quiet ' + r.from + ' today', () => mute(r.from, true))); m.appendChild(a); }
      box.appendChild(m); prev = r;
    });
    if(h !== 'main' && window.FamilyHere && !isOn(h)) box.appendChild(mk('div', 'fc-sys', h + ' is away now. Your whisper waits for 3 days.'));
    if(h !== 'main' && person(h).muted){ const s = mk('div', 'fc-sys', h + ' is quiet for today. '); s.appendChild(btn('', 'Hear again', () => mute(h, false))); box.appendChild(s); }
    if(fresh || low) box.scrollTop = box.scrollHeight;
    if(S.acts){ const a = box.querySelector('.fc-acts'); if(a) a.scrollIntoView({block: 'nearest'}); }
  }
  function mute(who, on){ const p = person(who); p.muted = on; S.acts = ''; draw(); run('chatMute', [S.me, S.pin, who, on]).catch(() => { p.muted = !on; draw(); }); }
  function join(g){ const T = window.UI && UI._trail; if(!T) return; const me = S.me; close(); UI.go(T.base() + '?page=' + encodeURIComponent(g.id) + (T.sq() || '&player=' + encodeURIComponent(me))); }
  const say = (e, or) => String((e && e.message) || or).replace(/^(Error: )?([A-Z]+: )?/, '');

  /* ---- writing ---- */
  const LINKY = /(https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|app|me|tv|th|be|ly|gg|gl|link|xyz|site|online|info|dev|cc|to|page)\b|[a-z0-9-]\.[a-z]{2,}\/)/i, PHONEY = /([0-9๐-๙][\s.-]?){9,}/;
  function warn(t){ S.bad = t || ''; const e = $('.fc-tell'); if(!e) return; e.textContent = S.bad || 'Grown-ups can read this'; e.classList.toggle('bad', !!S.bad); }
  function send(text, game){
    const to = S.tab === 'main' ? '' : S.to; text = String(text || '').trim().slice(0, MAX); if((!text && !game) || (S.tab === 'whisper' && !to)) return false;
    if(LINKY.test(text)){ warn('Links can\'t go on the line. Say it in words.'); return false; }
    if(PHONEY.test(text)){ warn('Phone numbers can\'t go on the line.'); return false; }
    warn(''); const h = here(), cid = S.again && S.again.h === h && S.again.me === S.me && S.again.text === text && !game ? S.again.cid : 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), r = {id: cid, t: Date.now(), from: S.me, to: to, text: text, game: game || '', wait: true, fresh: 1};
    S.D.rows.push(r); S.idle = 0; notes(); const b = $('.fc-list'); b.scrollTop = b.scrollHeight;
    run('chatSend', [S.me, S.pin, {to: to, text: text, game: game || '', cid: cid}]).then(x => { Object.assign(r, x.row || {}, {wait: false, landed: 1}); S.D.rows = S.D.rows.filter((y, i, a) => y === r || y.id !== r.id); S.D.rows.sort((a, b) => (a.wait ? 1 : 0) - (b.wait ? 1 : 0) || a.t - b.t); if(S.el) notes(); }).catch(e => { if(S.me !== r.from || !S.D) return; S.D.rows = S.D.rows.filter(y => y !== r); if(text){ S.again = {h: h, me: S.me, text: text, cid: cid}; if(!S.draft[h]) S.draft[h] = text; } if(!S.el) return; notes(); if(here() !== h) return; const ta = $('textarea'); if(ta && !ta.value && text){ ta.value = text; ta.oninput(); } if(/ASLEEP:/.test((e && e.message) || '')){ S.D.quiet = ((e.message.match(/until (\d+:00)/) || [])[1]) || '7:00'; foot(); } else warn(say(e, 'That did not go. Try again.')); });
    return true;
  }
  function foot(){
    const f = $('.fc-foot'); f.textContent = ''; f.style.display = here() ? '' : 'none'; if(!here()) return;
    if(S.D.quiet){ f.appendChild(mk('div', 'fc-sleep', '🌙 The line is asleep until ' + S.D.quiet + '. You can still read.')); f.appendChild(off()); return; }
    const L = mk('div', 'fc-lines'), tg = btn('lang', S.lang === 'en' ? 'ไทย' : 'EN', () => { S.lang = S.lang === 'en' ? 'th' : 'en'; try { localStorage.setItem('fc_lang', S.lang); } catch(e){} foot(); }); tg.setAttribute('aria-label', S.lang === 'en' ? 'Thai lines' : 'English lines'); L.appendChild(tg);
    L.appendChild(btn('pl', '🎮 Play with me', games)); LINES[S.lang].forEach(t => L.appendChild(btn('', t, () => send(t)))); f.appendChild(L);
    if(S.D.me.type !== false){
      const row = mk('div', 'fc-row'), ta = mk('textarea'); ta.maxLength = MAX; ta.rows = 1; ta.placeholder = S.tab === 'main' ? 'Tell everybody…' : 'Whisper to ' + S.to + '…'; ta.setAttribute('aria-label', ta.placeholder); const talk = here(), mine = S.draft; ta.value = mine[talk] || '';
      const go = btn('send', S.tab === 'main' ? 'Send' : 'Whisper', () => { if(send(ta.value)){ ta.value = ''; ta.oninput(); ta.focus(); } });
      ta.oninput = () => { mine[talk] = ta.value; go.disabled = !ta.value.trim(); ta.style.height = '48px'; ta.style.height = Math.min(112, Math.max(48, ta.scrollHeight + 5)) + 'px'; if(S.bad) warn(''); };
      ta.onkeydown = e => { e.stopPropagation(); if(e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); go.click(); } else if(e.key === 'Escape') close(); };
      row.appendChild(ta); const R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if(R){ const m = btn('mic', '🎤', () => { if(S.rec){ S.rec.stop(); return; } const r = S.rec = new R(), was = ta.value; r.lang = S.lang === 'th' ? 'th-TH' : 'en-US'; r.onresult = e => { ta.value = ((was ? was + ' ' : '') + Array.from(e.results).map(x => x[0].transcript).join(' ')).slice(0, MAX); ta.oninput(); }; r.onerror = () => warn('I didn\'t hear that. Try again or type.'); r.onend = () => { S.rec = null; m.classList.remove('rec'); m.textContent = '🎤'; }; try { r.start(); m.classList.add('rec'); m.textContent = '⏹'; } catch(e){ S.rec = null; } }); m.setAttribute('aria-label', 'Talk instead of typing'); row.appendChild(m); }
      row.appendChild(go); f.appendChild(row); ta.oninput();
    }
    f.appendChild(mk('div', 'fc-tell')); f.appendChild(off()); warn(S.bad);
  }
  function off(){ const d = mk('div', 'fc-off'); d.appendChild(mk('span', '', '🟢 ' + S.me + ' is connected')); d.appendChild(btn('', 'Disconnect', leave)); return d; }
  function games(){ const old = $('.fc-games'); if(old){ old.remove(); return; } const g = mk('div', 'fc-games'), h = mk('h4', '', 'Which game?'); h.appendChild(btn('', '✕', () => g.remove())); g.appendChild(h); const d = mk('div'); S.D.games.forEach(x => { const b = btn('', null, () => { g.remove(); send('', x.id); }); b.appendChild(mk('i', '', x.icon)); b.appendChild(document.createTextNode(x.name)); d.appendChild(b); }); g.appendChild(d); $('.fc').appendChild(g); }

  function tabs(){ const w = S.D ? others().reduce((n, p) => n + newIn(p.name), 0) : 0; [['main', S.tab === 'main' ? 0 : newIn('main')], ['whisper', w]].forEach(a => { const b = $('.fc-tabs [data-t="' + a[0] + '"]'), o = b.querySelector('.fc-n'); if(o) o.remove(); b.classList.toggle('on', S.tab === a[0]); b.setAttribute('aria-selected', S.tab === a[0]); if(a[1]) b.appendChild(count(a[1])); }); }
  function draw(){ if(!S.el || !S.D) return; try { S.rec && S.rec.stop(); } catch(e){} const g = $('.fc-games'); if(g) g.remove(); S.el.classList.toggle('whis', S.tab === 'whisper'); S.bad = ''; markSeen(); tabs(); street(); foot(); notes(); badge(); }

  /* ---- asking for news: every 5 s, every 15 s when nobody has written for a while; never when the page is hidden ---- */
  function next(){ clearTimeout(S.timer); if(S.el) S.timer = setTimeout(poll, S.idle > 12 ? SLOW : FAST); }
  function poll(){ if(!S.el) return; if(document.hidden || S.busy) return next(); S.busy = true; const me = S.me, all = !S.since;
    run('chatOpen', [S.me, S.pin, S.since]).then(d => { S.busy = false; if(!S.el || S.me !== me) return; S.off = false;
      if(all){ const old = {}; S.D.rows.forEach(r => { old[r.id] = 1; }); const mine = S.D.rows.filter(r => r.wait && !d.rows.some(x => x.cid === r.id)), nw = d.rows.some(r => !old[r.id] && r.from !== S.me), sl = S.D.quiet !== d.quiet; d.rows = d.rows.concat(mine); S.D = d; S.since = d.at || 0; markSeen(); tabs(); street(); notes(); badge(); if(sl) foot(); if(nw && window.UISound) UISound.play('pop'); return next(); }   // the whole talk again: a grown-up removed one, or the 3 days are over
      S.since = Math.max(S.since, d.at || 0); const have = {}; S.D.rows.forEach(r => { have[r.id] = 1; if(r.cid) have[r.cid] = 1; }); const add = d.rows.filter(r => !have[r.id] && !have[r.cid]); S.idle = add.length ? 0 : S.idle + 1; const q = S.D.quiet !== d.quiet; S.D.quiet = d.quiet;
      if(add.length){ add.forEach(r => { r.fresh = 1; S.D.rows.push(r); }); S.D.rows.sort((a, b) => a.t - b.t); markSeen(); tabs(); street(); notes(); badge(); if(window.UISound) UISound.play('pop'); } if(q) foot(); if(S.D.rows.filter(r => !r.wait).length !== d.n) S.since = 0; next(); }).catch(e => { S.busy = false; if(!S.el) return; if(/(PIN|OFF):/.test((e && e.message) || '')) return broken(e); next(); }); }
  function broken(e){ clearTimeout(S.timer); const m = (e && e.message) || '', pin = /PIN:/.test(m); if(pin){ UI.forgetDayPin(S.me); try { localStorage.removeItem(LINK); } catch(x){} } S.D = null; S.since = 0; $('.fc-street').textContent = ''; $('.fc-foot').style.display = 'none'; const l = $('.fc-list'), p = mk('div', 'fc-pick'); l.textContent = ''; p.appendChild(mk('b', '', /OFF:/.test(m) ? 'The line is off' : pin ? 'The PIN is not right' : 'The line is not working')); p.appendChild(mk('span', '', say(e, 'Check the internet.')));
    if(!/OFF:/.test(m)) p.appendChild(btn('fc-swap again', 'Try again', () => { const o = {me: S.me, tab: S.tab, to: S.to}; close(); open(o); })); l.appendChild(p); }

  function badge(){ const b = document.getElementById('ui-fb-btn'); if(!b) return; const o = b.querySelector('.fc-n'); if(o) o.remove(); const from = S.el || !S.news ? ['main'].concat(others().map(p => p.name)) : S.news.map(x => x[0]).filter((x, i, a) => a.indexOf(x) === i); S.unread = from.reduce((n, h) => n + newIn(h), 0); if(S.unread) b.appendChild(count(S.unread)); }

  function player(){ try { const p = window.UI && UI._trail && UI._trail.player(); if(typeof selectedPlayer === 'undefined' && p) return p; } catch(e){} try { if(typeof selectedPlayer !== 'undefined' && selectedPlayer) return selectedPlayer; } catch(e){} try { if(typeof CURRENT_PLAYER !== 'undefined' && CURRENT_PLAYER) return CURRENT_PLAYER; } catch(e){} return ''; }
  async function open(o){
    o = o || {}; const me = o.me || player(); if(S.el) return; if(!me){ UI.toast('👆 Pick your player first', 'err'); return; }
    if(S.asking) return; S.asking = true; let pin = o.pin || linked(me);
    try { if(!pin){ const d = await UI.call('chatDoor', [me], {kind: 'open'}); if(!d.on){ UI.toast('💬 A grown-up has turned the chat off.', 'err'); return; } if(d.hasPin) UI.forgetDayPin(me); pin = await UI.playerPin({name: me, hasPin: d.hasPin, house: d.house, why: 'Connect to the family line. You stay connected until you disconnect.'}); } } catch(e){ UI.toast('📡 ' + say(e, 'Could not open the line. Try again.'), 'err'); return; } finally { S.asking = false; }
    if(!pin || S.el) return; link(me, pin);
    if(S.me !== me) Object.assign(S, {D: null, draft: {}, news: null}); S.since = 0; Object.assign(S, {me: me, pin: pin, tab: o.tab || 'main', to: o.to || '', last: '', acts: '', idle: 0}); try { S.lang = localStorage.getItem('fc_lang') || 'en'; } catch(e){}
    const w = S.el = mk('div', 'fc-wrap'); w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Family Chat');
    w.innerHTML = '<span class="ui-modal on" style="display:none!important"></span><div class="fc"><div class="fc-top"><div class="fc-tabs" role="tablist"><button type="button" role="tab" data-t="main" data-sound="pop">📣 Main line<small>everybody hears</small></button><button type="button" role="tab" data-t="whisper" data-sound="pop">🤫 Whisper<small>only two hear</small></button></div><button type="button" class="fc-x" data-sound="pop" aria-label="Close">✕</button></div><div class="fc-street"></div><div class="fc-list" aria-live="polite"></div><div class="fc-foot"></div></div>';
    document.body.appendChild(w); $('.fc-x').onclick = close; w.addEventListener('mousedown', e => { if(e.target === w) close(); });
    w.querySelectorAll('.fc-tabs button').forEach(b => b.onclick = () => { if(!S.D) return; S.tab = b.dataset.t; if(S.tab === 'whisper' && !S.to){ const o1 = others(); if(o1.length === 1) S.to = o1[0].name; } S.acts = ''; draw(); }); document.addEventListener('keydown', esc);
    if(S.D) draw(); else { const l = mk('div', 'fc-load'); l.innerHTML = OPENING; l.appendChild(mk('span', '', 'Ringing the family…')); $('.fc-list').appendChild(l); }
    const w0 = w; run('chatOpen', [me, pin, 0]).then(d => { if(S.el !== w0) return; const wait = S.D ? S.D.rows.filter(r => r.wait) : []; d.rows = d.rows.concat(wait.filter(r => !d.rows.some(x => x.cid === r.id))); S.D = d; S.since = d.at || 0; draw(); next(); }).catch(e => { if(S.el === w0) broken(e); });
  }
  function esc(e){ if(e.key === 'Escape') close(); }
  function close(){ if(!S.el) return; try { S.rec && S.rec.stop(); } catch(e){} clearTimeout(S.timer); S.busy = false; if(S.D && !S.news) S.news = []; if(S.D) S.news = S.D.rows.filter(r => !r.wait && r.from !== S.me && !person(r.from).muted).map(r => [where(r), r.t]); document.removeEventListener('keydown', esc); S.el.remove(); S.el = null; badge(); }

  /* ---- the one talk button: family, or Tell us ---- */
  function menu(){
    if(document.querySelector('.fc-menu')) return shut(); const b = document.getElementById('ui-fb-btn'), r = b ? b.getBoundingClientRect() : {left: 12, right: 60, top: innerHeight - 80, bottom: innerHeight - 30}, sh = mk('div', 'fc-shade'), m = mk('div', 'fc-menu'); sh.onclick = shut;
    [['💬', 'Talk to family', S.unread ? S.unread + ' new' : 'Main line and Whisper', () => open()], ['💡', 'Tell us', 'Something broken, or an idea', () => UI.feedback()]].concat(linked(player()) ? [['🔌', 'Disconnect', player() + ' is connected', leave]] : []).forEach((x, i) => { const y = btn('', null, () => { shut(); x[3](); }); y.appendChild(mk('i', '', x[0])); const t = mk('span'); t.appendChild(mk('b', '', x[1])); t.appendChild(mk('small', '', x[2])); y.appendChild(t); if(!i && S.unread) y.appendChild(count(S.unread)); m.appendChild(y); });
    sh.innerHTML = '<span class="ui-modal on" style="display:none!important"></span>'; document.body.appendChild(sh); document.body.appendChild(m); const h = m.offsetHeight, w = m.offsetWidth; m.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + 'px'; m.style.top = Math.max(12, r.top - h - 12 > 12 ? r.top - h - 12 : Math.min(innerHeight - h - 40, r.bottom + 12)) + 'px';
  }
  function shut(){ document.querySelectorAll('.fc-menu,.fc-shade').forEach(e => e.remove()); }
  setInterval(() => { const b = document.getElementById('ui-fb-btn'); if(b && !b.dataset.fc){ b.dataset.fc = '1'; b.setAttribute('aria-label', 'Talk to family or tell us'); b.title = 'Talk to family, or tell us something'; b.onclick = menu; const l = b.querySelector('.l'); if(l) l.textContent = 'Talk'; else b.childNodes.forEach(n => { if(n.nodeType === 3) n.textContent = 'Talk'; }); badge(); } }, 500);

  /* 🔴 the number on the talk button: asked once a minute (the whole talk, kept in this page's memory only, so a tap on the button opens it at once), only while the button is on the screen (never during play), and only when this player is connected here */
  function peek(){ const b = document.getElementById('ui-fb-btn'), me = player(); if(S.el || !b || b.classList.contains('hidden') || document.hidden || !me || (me === S.me && Date.now() - S.peekAt < 60000)) return; const pin = linked(me); if(!pin){ if(S.me && me !== S.me){ Object.assign(S, {me: '', D: null, draft: {}, news: null}); badge(); } return; } S.peekAt = Date.now();
    if(S.me !== me) Object.assign(S, {me: me, D: null, draft: {}, news: null}), badge(); run('chatOpen', [me, pin, 0]).then(d => { if(S.el || S.me !== me || !d) return; const wait = S.D ? S.D.rows.filter(r => r.wait) : []; d.rows = d.rows.concat(wait.filter(r => !d.rows.some(x => x.cid === r.id))); S.D = d; S.news = d.rows.filter(r => !r.wait && r.from !== me && !person(r.from).muted).map(r => [where(r), r.t]); badge(); }).catch(() => {}); }
  setTimeout(() => { peek(); setInterval(peek, 3000); }, 2500);

  let hooked = false; const hook = () => { if(hooked || !window.FamilyHere || !FamilyHere.on) return; hooked = true; FamilyHere.on(() => { if(S.el && S.D){ street(); notes(); } }); }; setInterval(hook, 1000);
  window.FamilyChat = {off: () => { close(); unlink(); badge(); }, open: open, close: close, menu: menu, isOpen: () => !!S.el, LINES: LINES};
})();
