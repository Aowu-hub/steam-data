
(function(){
'use strict';
const E = () => window.StackIt3DEngine;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const KEY = p => 'sp_stackit3d_book:' + (p || '');
const T = (a, lang) => a ? (lang === 'th' ? a[1] : a[0]) : '';
function load(player){ try { const o = JSON.parse(localStorage.getItem(KEY(player)) || '{}'); return {d: o.d || {}, c: o.c || {}}; } catch(e){ return {d: {}, c: {}}; } }
function store(player, bk){ try { localStorage.setItem(KEY(player), JSON.stringify(bk)); return true; } catch(e){
    try { Object.keys(bk.d).forEach(k => { bk.d[k].img = ''; }); localStorage.setItem(KEY(player), JSON.stringify(bk)); } catch(e2){} return false; } }   /* 📦 storage full → keep the stamps, drop the photos */
function count(player){ return Object.keys(load(player).d).length; }
/* after a win: stamp each design (newest photo kept) + the challenge card */
function record(player, sum, roomId, lvl){ const bk = load(player), fresh = [], at = Date.now();
  (sum.designs || []).forEach(id => { const o = bk.d[id]; if(!o) fresh.push(id); bk.d[id] = {img: sum.photo || (o && o.img) || '', room: roomId, lvl, at, n: ((o && o.n) || 0) + 1}; });
  if(sum.card && sum.cardDone) bk.c[sum.card.id] = (bk.c[sum.card.id] || 0) + 1;
  store(player, bk); return {fresh}; }
/* ⭐ offer the card before the escape starts: take it (bonus if you do it) or just escape (no loss) */
function offer(card, lang){ return new Promise(res => { if(!card){ res(false); return; }
  const w = document.createElement('div'); w.className = 'sb-wrap'; const SE = E();
  w.innerHTML = '<div class="sb-card"><div class="hd">⭐ ' + (lang === 'th' ? 'การ์ดท้าทายของคุณปู่โบ' : 'Grandpa Bo’s challenge card') + '</div><div class="ic">' + card.icon + '</div><div class="tx">' + esc(T(card.text, lang)) + '</div>'
    + (card.how ? '<div class="hw">✏️ ' + esc(T(card.how, lang)) + '</div>' : '') + '<div class="bn">+' + SE.CARD_BONUS + ' ' + (lang === 'th' ? 'คะแนน ถ้าทำได้ · พลาดก็ไม่เสียอะไร' : 'points if you do it · no loss if you don’t') + '</div>'
    + '<div class="row"><button data-k="no" data-sound="pop">' + (lang === 'th' ? 'แค่หนีออก' : 'Just escape') + '</button><button class="go" data-k="go" data-sound="pop">⭐ ' + (lang === 'th' ? 'รับการ์ด' : 'Take it') + '</button></div></div>';
  w.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; w.remove(); res(b.getAttribute('data-k') === 'go'); });
  document.body.appendChild(w); }); }
/* 🏅 the stamps + card line on the escape card */
function stampHtml(sum, fresh, lang){ const SE = E(), ds = sum.designs || []; let h = '';
  if(ds.length) h += '<div class="sb-stamps">' + ds.map(id => { const d = SE.designBy(id); return d ? '<div class="sb-st"><div class="ring">' + d.icon + '</div>' + esc(T(d.name, lang)) + (fresh.indexOf(id) >= 0 ? '<span class="new">NEW</span>' : '') + '<small>🔬 ' + esc(T(d.why, lang)) + '</small></div>' : ''; }).join('') + '</div>';
  if(sum.card) h += '<div class="sb-chal' + (sum.cardDone ? '' : ' no') + '">' + (sum.cardDone ? '⭐ Challenge done! +' + SE.CARD_BONUS + ' · ' : '⭐ Not this time: ') + sum.card.icon + ' ' + esc(T(sum.card.text, lang)) + '</div>';
  return h; }
/* 📚 the "Builds I made" page */
function page(el, player, lang){ const SE = E(), bk = load(player), n = Object.keys(bk.d).length, R = SE.ROOMS;
  let h = '<div class="sb-head"><h2>📚 ' + (lang === 'th' ? 'สิ่งที่ฉันสร้าง' : 'Builds I made') + '</h2><b>🏅 ' + n + ' / ' + SE.DESIGNS.length + '</b></div><div class="sb-grid">';
  SE.DESIGNS.forEach(d => { const o = bk.d[d.id];
    if(o){ const r = R[o.room], dt = new Date(o.at); h += '<div class="sb-cell"><div class="ph"' + (o.img ? ' style="background-image:url(' + o.img + ')"' : '') + '><div class="stp">' + d.icon + '</div></div><div class="nm">' + esc(T(d.name, lang)) + (o.n > 1 ? ' ×' + o.n : '') + '</div><div class="wh">🔬 ' + esc(T(d.why, lang)) + '</div>'
      + '<div class="mt">' + (r ? r.icon + ' ' + esc((r.short || [r.name])[0]) : '') + ' · ' + (SE.LEVELS[o.lvl] ? SE.LEVELS[o.lvl].emoji : '') + ' · ' + dt.getDate() + '/' + (dt.getMonth() + 1) + '</div></div>'; }
    else h += '<div class="sb-cell miss"><div class="ph">' + d.icon + '</div><div class="nm">' + esc(T(d.name, lang)) + '</div><div class="wh">✏️ ' + esc(T(d.how, lang)) + '</div></div>'; });
  h += '</div><div class="head">⭐ ' + (lang === 'th' ? 'การ์ดท้าทายที่ทำได้' : 'Challenge cards done') + '</div><div class="sb-cards">'
    + SE.CHALLENGES.map(c => { const k = bk.c[c.id] || 0, d = c.design && SE.designBy(c.id); return '<span class="' + (k ? '' : 'off') + '">' + c.icon + ' ' + (d ? esc(T(d.name, lang)) : esc(T(c.text(c.id === 'fast' ? 120 : c.id === 'few' ? 8 : 0), lang)).replace(/ \d+:\d+$| \d+ /, ' … ')) + (k ? ' ×' + k : '') + '</span>'; }).join('') + '</div>';
  el.innerHTML = h; }
window.StackIt3DBook = {version: 'c3-st5', load, record, offer, stampHtml, page, count};
})();
