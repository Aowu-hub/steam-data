
(function(){
'use strict';
const E = () => window.StackIt3DEngine;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const KEY = p => 'sp_stackit3d_book:' + (p || '');
const T = (a, lang) => a ? (lang === 'th' ? a[1] : a[0]) : '';
function load(player){ try { const o = JSON.parse(localStorage.getItem(KEY(player)) || '{}'); return {d: o.d || {}, c: o.c || {}, p: o.p || []}; } catch(e){ return {d: {}, c: {}, p: []}; } }
function store(player, bk){ try { localStorage.setItem(KEY(player), JSON.stringify(bk)); return true; } catch(e){
    try { bk.p = bk.p.slice(-2); localStorage.setItem(KEY(player), JSON.stringify(bk)); return false; } catch(e1){}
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
  w.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; w.remove(); if(window.HostVoice) HostVoice.bo.hush(); res(b.getAttribute('data-k') === 'go'); });
  document.body.appendChild(w); if(window.HostVoice) HostVoice.bo.talk([T(card.text, lang)].concat(card.how ? [T(card.how, lang)] : []).join('. '), true); }); }   /* 🗣️ c3-vo1 */
/* 🏅 the stamps + card line on the escape card */
function stampHtml(sum, fresh, lang){ const SE = E(), ds = sum.designs || []; let h = '';
  { const d = SE.designBy(fresh[0] || ds[0]); if(d && window.HostVoice) HostVoice.bo.talk(T(d.name, lang) + '. ' + T(d.why, lang), true); }   /* 🗣️ c3-vo1: Grandpa Bo names your design and says why it stands */
  if(ds.length) h += '<div class="sb-stamps">' + ds.map(id => { const d = SE.designBy(id); return d ? '<div class="sb-st"><div class="ring">' + d.icon + '</div>' + esc(T(d.name, lang)) + (fresh.indexOf(id) >= 0 ? '<span class="new">NEW</span>' : '') + '<small>🔬 ' + esc(T(d.why, lang)) + '</small></div>' : ''; }).join('') + '</div>';
  if(sum.card) h += '<div class="sb-chal' + (sum.cardDone ? '' : ' no') + '">' + (sum.cardDone ? '⭐ Challenge done! +' + SE.CARD_BONUS + ' · ' : '⭐ Not this time: ') + sum.card.icon + ' ' + esc(T(sum.card.text, lang)) + '</div>';
  return h; }
/* 📸 c3-st7 a Free Build photo for the family: kept in the book (the newest 8) · 💾 save it to the device · 📤 share it (phones that can) */
const PHOTO_MAX = 8;
function keepPhoto(player, url, roomId){ if(!url) return; const bk = load(player); bk.p.push({img: url, room: roomId, at: Date.now()}); bk.p = bk.p.slice(-PHOTO_MAX); store(player, bk); }
function photo(url, o){ o = o || {}; return new Promise(res => { const w = document.createElement('div'), th = o.lang === 'th', name = 'stack-it-3d-' + new Date().toISOString().slice(0, 10) + '.jpg';
  w.className = 'sb-wrap'; w.innerHTML = '<div class="sb-photo"><img alt="My build" src="' + url + '"><div class="cap">📸 ' + esc(o.title || (th ? 'สิ่งที่ฉันสร้าง' : 'My build')) + '</div><div class="sm">' + (th ? 'เก็บไว้ในสมุดของคุณปู่แล้ว' : 'Kept in Grandpa Bo’s book') + '</div>'
    + '<div class="row"><a data-k="save" href="' + url + '" download="' + name + '">💾 ' + (th ? 'บันทึก' : 'Save') + '</a>' + (navigator.share ? '<button data-k="share">📤 ' + (th ? 'แชร์' : 'Share') + '</button>' : '') + '<button class="go" data-k="ok">👍 ' + (th ? 'เยี่ยม' : 'Nice!') + '</button></div></div>';
  w.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if(!b){ if(e.target === w){ w.remove(); res(); } return; } const k = b.getAttribute('data-k');
    if(k === 'share'){ e.preventDefault(); fetch(url).then(r => r.blob()).then(bl => { const f = new File([bl], name, {type: 'image/jpeg'}); const d = navigator.canShare && navigator.canShare({files: [f]}) ? {files: [f], title: 'Stack It 3D'} : {title: 'Stack It 3D'}; return navigator.share(d); }).catch(() => {}); return; }
    if(k === 'ok'){ w.remove(); res(); } });
  document.body.appendChild(w); if(o.keep !== false && o.player != null) keepPhoto(o.player, url, o.room); }); }
/* 📚 the "Builds I made" page */
function page(el, player, lang){ const SE = E(), bk = load(player), n = Object.keys(bk.d).length, R = SE.ROOMS;
  let h = '<div class="sb-head"><h2>📚 ' + (lang === 'th' ? 'สิ่งที่ฉันสร้าง' : 'Builds I made') + '</h2><b>🏅 ' + n + ' / ' + SE.DESIGNS.length + '</b></div><div class="sb-grid">';
  SE.DESIGNS.forEach(d => { const o = bk.d[d.id];
    if(o){ const r = R[o.room], dt = new Date(o.at); h += '<div class="sb-cell"><div class="ph"' + (o.img ? ' style="background-image:url(' + o.img + ')"' : '') + '><div class="stp">' + d.icon + '</div></div><div class="nm">' + esc(T(d.name, lang)) + (o.n > 1 ? ' ×' + o.n : '') + '</div><div class="wh">🔬 ' + esc(T(d.why, lang)) + '</div>'
      + '<div class="mt">' + (r ? r.icon + ' ' + esc((r.short || [r.name])[0]) : '') + ' · ' + (SE.LEVELS[o.lvl] ? SE.LEVELS[o.lvl].emoji : '🧪') + ' · ' + dt.getDate() + '/' + (dt.getMonth() + 1) + '</div></div>'; }
    else h += '<div class="sb-cell miss"><div class="ph">' + d.icon + '</div><div class="nm">' + esc(T(d.name, lang)) + '</div><div class="wh">✏️ ' + esc(T(d.how, lang)) + '</div></div>'; });
  h += '</div><div class="head">⭐ ' + (lang === 'th' ? 'การ์ดท้าทายที่ทำได้' : 'Challenge cards done') + '</div><div class="sb-cards">'
    + SE.CHALLENGES.map(c => { const k = bk.c[c.id] || 0, d = c.design && SE.designBy(c.id); return '<span class="' + (k ? '' : 'off') + '">' + c.icon + ' ' + (d ? esc(T(d.name, lang)) : esc(T(c.text(c.id === 'fast' ? 120 : c.id === 'few' ? 8 : 0), lang)).replace(/ \d+:\d+$| \d+ /, ' … ')) + (k ? ' ×' + k : '') + '</span>'; }).join('') + '</div>';
  if(bk.p.length) h += '<div class="head">📸 ' + (lang === 'th' ? 'รูปจากสร้างอิสระ' : 'Free Build photos') + '</div><div class="sb-prints">' + bk.p.slice().reverse().map((x, i) => '<img alt="Free Build photo" data-i="' + i + '" src="' + x.img + '">').join('') + '</div>';
  el.innerHTML = h; el.querySelectorAll('.sb-prints img').forEach(im => { im.onclick = () => photo(im.src, {lang, keep: false}); }); }
window.StackIt3DBook = {version: 'c3-st7', load, record, offer, stampHtml, page, count, photo, keepPhoto, PHOTO_MAX};
})();
