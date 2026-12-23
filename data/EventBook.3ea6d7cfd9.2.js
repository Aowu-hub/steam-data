
// 🎟️ EVENT BOOK (🧱 b5d) — built into EventBook.html by build_events.py. Plan "Events — full plan.md" §5: stamps by kind; a coming event = a dotted
// outline WITH its date (E2: nothing is ever "missed"); a 2nd year adds ⭐ to the same stamp.
// Events.book.paint(el, {name, settings, lang})   settings = the page's Settings map (EventStamps_<Name>, Birthday_<Name>, FamilyDays, AppBirthday) → 0 extra calls
(function(E){
  if(!E || !E.ui || !E.cup) return; const U = E.ui;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const J = (v, d) => { try { const x = typeof v === 'string' ? JSON.parse(v) : v; return x || d; } catch(e){ return d; } };
  let TAB = 'days';
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12), D = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2], 12); };
  const bare = s => String(s || '').replace(/^(Happy |Merry |สุขสันต์|สวัสดี)/, '').replace(/[!！].*$/, '').trim();
  // when each day comes next (its own calendar rule, so a day hidden under a bigger one still has a date) · each STEAM letter · today's
  function coming(now){ const out = {}, wk = {}; for(let i = 0; i < 400; i++){ const x = plus(now, i), d = E.dayFor(x, {}, [], '00-00'); if(d && !out[d.id]) out[d.id] = {from: i ? E.ymd(x) : d.from, now: i === 0}; }
    for(let i = 0; i < 42; i += 7){ const w = E.weekFor(plus(now, i)); if(!wk[w.letter]) wk[w.letter] = {from: w.from, now: i === 0, w}; } return {out, wk}; }
  function stars(years){ const y = years.slice().sort(); return y[0] + (y.length > 1 ? ' ' + '⭐'.repeat(Math.min(5, y.length - 1)) : ''); }
  function tile(o){ return '<div class="evb-s' + (o.years ? '' : ' wait') + (o.now && !o.years ? ' today' : '') + '" data-k="' + esc(o.key) + '" style="--r:' + (o.years ? ((o.i * 47) % 17) - 8 : 0) + 'deg"><span class="pic"><canvas data-b="' + esc(o.key) + '"' + (o.metal ? ' data-m="' + o.metal + '"' : '') + ' aria-hidden="true"></canvas>' + (o.n > 1 ? '<span class="n">×' + o.n + '</span>' : '') + '</span><span>' + esc(o.name) + '</span><span class="yr">' + esc(o.sub) + '</span></div>'; }
  function paint(el, o){
    if(!el || !o || !o.name){ if(el) el.classList.add('hidden'); return; } el.classList.remove('hidden');
    const st = o.settings || {}, S = J(st['EventStamps_' + o.name], {}), th = (o.lang || (window.Motto ? Motto.lang(o.name) : 'en')) === 'th', now = E.now(), C = coming(now), got = {}, cups = [], next = f => (th ? 'วันที่ ' : '') + U.fmt(f, th);
    Object.keys(S).forEach(k => { const p = k.split(':'), v = S[k] || {}; if(p[0] === 'cup'){ cups.push(Object.assign({k}, v)); return; } const key = p[0] === 'week' ? E.weekFor(D(p[1])).letter : p[1], g = got[key] || (got[key] = {years: {}, n: 0}); g.n++; g.years[String(p[p.length - 1]).slice(0, 4)] = 1; });
    const total = Object.keys(S).length, sheets = {days: [], weeks: [], cups: []}; let i = 0;
    E.DAYS.forEach(d => { const g = got[d.id], c = C.out[d.id]; sheets.days.push({c: c ? c.from : '9', h: tile({key: d.id, i: i++, name: bare(th ? d.th : d.en), years: g && Object.keys(g.years), now: c && c.now, sub: g ? stars(Object.keys(g.years)) : c ? (c.now ? (th ? 'วันนี้!' : 'today!') : next(c.from)) : ''})}); });
    const own = (md, key, name) => { if(!/^\d{2}-\d{2}$/.test(md || '')) return; const a = md.split('-').map(Number); let f = new Date(now.getFullYear(), a[0] - 1, a[1], 12); if(E.ymd(f) < E.ymd(now)) f = new Date(now.getFullYear() + 1, a[0] - 1, a[1], 12); const g = got[key], y = E.ymd(f), t = y === E.ymd(now); sheets.days.push({c: y, h: tile({key, i: i++, name, years: g && Object.keys(g.years), now: t, sub: g ? stars(Object.keys(g.years)) : t ? (th ? 'วันนี้!' : 'today!') : next(y)})}); };
    own(st['Birthday_' + o.name], 'birthday', th ? 'วันเกิด' : 'Birthday party'); const F = J(st.FamilyDays, []); if(F.length) { const md = E.md(now), f = F.slice().sort((a, b) => ((a.md < md) - (b.md < md)) || (a.md < b.md ? -1 : 1))[0]; own(f.md, 'family', th ? 'วันครอบครัว' : 'Family day'); }
    own(st.AppBirthday || E.APP_BDAY, 'appbday', th ? 'วันเกิดแอป' : 'App birthday'); sheets.days.sort((a, b) => a.c < b.c ? -1 : a.c > b.c ? 1 : 0);
    'STEAMP'.split('').forEach(l => { const g = got[l], c = C.wk[l]; sheets.weeks.push({h: tile({key: l, i: i++, n: g && g.n, name: th ? E.LETTERS[l].th : E.LETTERS[l].en, years: g && Object.keys(g.years), now: c.now, sub: g ? stars(Object.keys(g.years)) : c.now ? (th ? 'สัปดาห์นี้!' : 'this week!') : next(c.from)})}); });
    cups.sort((a, b) => a.k < b.k ? 1 : -1).forEach(c => sheets.cups.push({h: tile({key: 'cup', metal: ['gold', 'silver', 'bronze'][c.place - 1] || 'wood', i: i++, name: (['🥇 ', '🥈 ', '🥉 '][c.place - 1] || '🎗️ ') + (c.game || ''), years: [1], sub: U.fmt(c.at, th) + ' ' + String(c.at).slice(0, 4) + ' · ' + (c.pts ? c.pts + (th ? ' คะแนน' : ' pts') : th ? 'ได้ร่วมสนุก' : 'took part')})}));
    if(!cups.length){ const w = E.weekFor(now), x = E.ymd(now) > w.cup.to ? E.weekFor(plus(now, 7)) : w; sheets.cups.push({h: tile({key: 'cup', metal: 'wood', i: i++, name: th ? 'ถ้วยแรกของหนู' : 'Your first Cup', sub: next(x.cup.from)})}); }
    const T = {days: ['#E5484D', th ? '🎉 วันพิเศษ' : '🎉 Special days'], weeks: ['#1F8F86', th ? '🔤 สัปดาห์ STEAM' : '🔤 STEAM weeks'], cups: ['#B86E00', th ? '🏆 ถ้วย' : '🏆 Cups']};
    const note = {days: th ? 'เล่นในวันพิเศษแล้วช่วยกันทำเป้าหมายครอบครัว จะได้แสตมป์ ทุกวันจะกลับมาใหม่ปีหน้า' : 'Play on a special day and finish the family goal together to press its stamp. Every day comes back next year.', weeks: th ? 'ช่วยกันทำเป้าหมายของเกมประจำสัปดาห์ให้สำเร็จ' : "Help finish the family goal in the week's featured game.", cups: th ? 'เล่นเกมประจำสัปดาห์วันเสาร์หรืออาทิตย์ แล้วเปิดเกมไหนก็ได้ในวันจันทร์เพื่อรับถ้วย' : 'Play the featured game on Saturday or Sunday. Open any game from Monday to collect your cup.'}[TAB];
    el.className = 'evb'; el.innerHTML = '<h2>🎟️ ' + esc(th ? 'สมุดแสตมป์ของ ' + o.name : o.name + "'s Event book") + '<small>' + total + (th ? ' แสตมป์' : total === 1 ? ' stamp' : ' stamps') + '</small></h2><div class="evb-tabs" role="tablist">' + Object.keys(T).map(k => '<button type="button" role="tab" aria-selected="' + (k === TAB) + '" data-t="' + k + '" class="' + (k === TAB ? 'on' : '') + '" style="--t:' + T[k][0] + '" data-sound="tap">' + T[k][1] + '</button>').join('') + '</div><div class="evb-g">' + sheets[TAB].map(x => x.h).join('') + '</div><p class="evb-note">' + esc(note) + '</p>';
    el.querySelectorAll('canvas[data-b]').forEach(cv => { if(cv.dataset.b === 'cup') E.cup.trophy(cv, 74, {metal: cv.dataset.m, letter: ''}); else U.badge(cv, cv.dataset.b, 74); });
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { TAB = b.dataset.t; paint(el, o); });
  }
  E.book = {paint, VERSION: 'b5d'};
})(window.Events);
