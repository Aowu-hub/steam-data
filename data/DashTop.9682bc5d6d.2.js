
(function(){
  'use strict';
  const $ = id => document.getElementById(id), esc = s => UI.esc(s), num = n => Number(n || 0).toLocaleString('en-US'), KEY = 'sp_topbar', MEDAL = ['', '🥇', '🥈', '🥉'];
  /* ---------- one body size for everybody: drawPreviewCanvas shrinks a player until the ride, wings and laser sword fit; here only the canvas is big enough ---------- */
  function body(cv, name){ if(!cv) return; const q = 1.6; cv.width = 190 * q; cv.height = 168 * q; try { drawPreviewCanvas(cv, avatarOf(name), {name: '', t: 1.2, k: 1.2 * q, nofit: true, pose: {eyes: 'happy'}}); } catch(e){} }
  /* ---------- the stand ---------- */
  const was = {l: null, r: null}; let P = null, H = null;
  const mark = n => MEDAL[n] || (n ? '<i class="tb-n">' + n + '</i>' : '');
  const spot = (e, i) => '<div class="tb-p p' + e.at + (i > 3 ? ' x' : '') + (e.fresh ? ' new' : '') + '" data-k="' + esc(e.k) + '">' + e.pic + '<div class="tb-b" title="' + esc(e.say) + '"><b>' + (e.at ? '<em>' + mark(e.at) + '</em>' : '') + '<span>' + esc(e.n) + '</span></b><small>' + e.s + '</small></div></div>';
  function stand(side, list){   // list = best first; seen from the front: 4 2 1 3 5
    const box = $('tb-' + side), two = $('tb').classList.contains('two'), old = was[side], now = {}; if(!box) return;
    list.forEach(e => { now[e.k] = e.at + '|' + e.s; e.fresh = !!old && old[e.k] !== now[e.k]; }); was[side] = now;
    const at = i => list[i] ? spot(list[i], i + 1) : '';
    box.innerHTML = two ? '<div class="tb-row up">' + at(1) + at(0) + at(2) + '</div>' + (list.length > 3 ? '<div class="tb-row lo">' + at(3) + at(4) + '</div>' : '') : '<div class="tb-row up">' + at(3) + at(1) + at(0) + at(2) + at(4) + '</div>';
    setTimeout(() => box.querySelectorAll('.new').forEach(e => e.classList.remove('new')), 900);   // else it hops again whenever the bar uncovers it
    if(side === 'l') box.querySelectorAll('canvas').forEach(c => body(c, c.dataset.n)); else box.querySelectorAll('.tb-h').forEach(b => { b.onclick = () => Houses.enter(b.dataset.h); b.firstChild.style.backgroundImage = HouseArt.picture(b.dataset.h, false, Number(b.dataset.l), true); b.lastChild.style.backgroundImage = Houses.badge(b.dataset.h); });
  }
  function drawP(){ const l = (P || []).filter(e => e.tokenCount > 0).slice(0, 5), box = $('tb-l'); if(!box || !P) return;
    if(!l.length){ box.innerHTML = '<div class="tb-empty">No badges yet. Play a game to take the top spot!</div>'; return; }
    stand('l', l.map((e, i) => ({k: e.name, n: e.name, at: i + 1, s: num(e.tokenCount) + '<span class="tb-w2"> badges</span>', say: e.name + ': ' + num(e.tokenCount) + ' badges', pic: '<canvas aria-hidden="true" data-n="' + esc(e.name) + '"></canvas>'}))); }
  function drawH(){ if(!H || !$('tb-r')) return; let at = 0;
    const l = H.slice().sort((a, b) => b.each - a.each || b.n - a.n).map(h => Object.assign({at: h.each > 0 ? ++at : 0}, h));
    stand('r', l.map(h => ({k: h.k, n: h.en, at: h.at, s: h.at ? num(h.each) + '<span class="tb-w2"> points</span>' : h.n ? 'No points' : 'Empty', say: h.en + ': ' + num(h.each) + ' points for each player, ' + num(h.p) + ' together', pic: '<button type="button" class="tb-h" data-sound="nav" data-h="' + h.k + '" data-l="' + h.n + '" aria-label="Go in to ' + h.en + '"><i></i><u></u></button>'}))); }
  /* ---------- the sliding pole ---------- */
  let X = .5; try { const v = parseFloat(localStorage.getItem(KEY)); if(v > 0 && v < 1) X = v; } catch(e){}
  function fit(){
    const tb = $('tb'); if(!tb) return; const W = tb.clientWidth, bar = tb.children[1]; if(!W) return; const free = W - bar.offsetWidth, min = Math.min(76, free * .3), l = Math.max(min, Math.min(free - min, free * X)), two = W < 520;
    tb.children[0].style.width = l + 'px'; bar.setAttribute('aria-valuenow', Math.round(l / free * 100));
    if(two !== tb.classList.contains('two')){ tb.classList.toggle('two', two); was.l = was.r = null; drawP(); drawH(); }
    [[tb.children[0], l, 5], [tb.children[2], free - l, 4]].forEach(([e, w, n]) => { const tiny = w < 122, slim = !two && !tiny && w < n * 52, each = w / (tiny ? 1 : two || slim ? 3 : n); e.classList.toggle('tiny', tiny); e.classList.toggle('slim', slim); e.classList.toggle('thin', each < 106);
      e.querySelectorAll('.tb-b b').forEach(b => { b.style.fontSize = ''; const t = b.lastChild.offsetWidth, r = b.parentNode.clientWidth - 5; if(e.classList.contains('thin') && t > r) b.style.fontSize = Math.max(8, 13 * r / t).toFixed(1) + 'px'; }); });   // whole names, a little smaller when a side is narrow
    tb.style.setProperty('--bs', two ? .84 : W > 760 ? 1.12 : 1);
  }
  function wire(){
    const tb = $('tb'); if(!tb) return; const bar = tb.children[1]; let id = null, dx = 0, tap = 0, moved = 0;
    const keep = () => { try { localStorage.setItem(KEY, X.toFixed(3)); } catch(e){} }, to = v => { X = Math.max(.02, Math.min(.98, v)); fit(); };
    const mid = () => { const a = X, t0 = performance.now(), go = n => { const v = Math.min(1, (n - t0) / 260); to(a + (.5 - a) * v * (2 - v)); if(v < 1) requestAnimationFrame(go); else keep(); }; requestAnimationFrame(go); };
    bar.onpointerdown = e => { if(e.button) return; id = e.pointerId; try { bar.setPointerCapture(id); } catch(x){} dx = e.clientX - bar.getBoundingClientRect().left; moved = 0; bar.classList.add('on'); try { UISound.did('pick', 'wood', {size: .2}); } catch(x){} e.preventDefault(); };
    bar.onpointermove = e => { if(e.pointerId !== id) return; const q = tb.getBoundingClientRect(), v = (e.clientX - dx - q.left) / (q.width - bar.offsetWidth); if(Math.abs(v - X) * q.width > 3) moved = 1; if(moved) to(v); };
    const up = e => { if(e.pointerId !== id) return; id = null; bar.classList.remove('on'); const n = performance.now(); if(moved){ const free = tb.clientWidth - bar.offsetWidth; X = tb.children[0].offsetWidth / free; keep(); tap = 0; } else if(n - tap < 420){ tap = 0; mid(); } else tap = n; };
    bar.onpointerup = up; bar.onpointercancel = up;
    bar.onkeydown = e => { const d = {ArrowLeft: -.05, ArrowRight: .05}[e.key]; if(d){ to(X + d); keep(); e.preventDefault(); } else if(e.key === 'Home' || e.key === 'Enter'){ mid(); e.preventDefault(); } };
    try { new ResizeObserver(() => fit()).observe(tb); } catch(e){ addEventListener('resize', fit); } fit();
  }
  /* ---------- 🕒 the playground clock: real hands, this device's own time ---------- */
  const CK = [];
  function face(){ let s = ''; for(let i = 0; i < 12; i++) s += '<path d="M24 7.5V' + (i % 3 ? 9.5 : 12) + '" transform="rotate(' + i * 30 + ' 24 24)" stroke="#2A1E3A" stroke-width="' + (i % 3 ? 1.6 : 2.6) + '" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#FFC53D" stroke="#2A1E3A" stroke-width="2.4"/><circle cx="24" cy="24" r="17" fill="#FFFCF3" stroke="#2A1E3A" stroke-width="1.6"/>' + s + '<path class="h" d="M24 25V15.5" stroke="#2A1E3A" stroke-width="3.6" stroke-linecap="round"/><path class="m" d="M24 26V11.5" stroke="#2A1E3A" stroke-width="2.6" stroke-linecap="round"/><path class="sec" d="M24 28V10.5" stroke="#E0552F" stroke-width="1.4" stroke-linecap="round"/><circle cx="24" cy="24" r="2.4" fill="#E0552F" stroke="#2A1E3A" stroke-width="1.2"/></svg>'; }
  function tick(){ const d = new Date(), h = d.getHours(), m = d.getMinutes(), t = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'), day = d.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'}).replace(',', '');
    for(let i = CK.length - 1; i >= 0; i--){ const e = CK[i]; e.querySelector('.h').setAttribute('transform', 'rotate(' + (h % 12 * 30 + m / 2) + ' 24 24)'); e.querySelector('.m').setAttribute('transform', 'rotate(' + m * 6 + ' 24 24)'); e.querySelector('b').textContent = t; e.querySelector('small').textContent = day; e.dataset.t = t; e.setAttribute('aria-label', 'It is ' + t + ', ' + day); } }
  let ckT = 0; const later = () => { clearTimeout(ckT); ckT = setTimeout(() => { tick(); later(); }, 60000 - Date.now() % 60000 + 30); };
  function clock(e){ if(!e) return e; e.innerHTML = face() + '<span><b></b><small></small></span>'; e.setAttribute('role', 'img'); e.querySelector('.sec').style.animationDelay = -(Date.now() % 60000) / 1000 + 's'; CK.push(e); tick(); return e; }
  document.addEventListener('visibilitychange', () => { if(!document.hidden){ tick(); later(); CK.forEach(e => { const s = e.querySelector('.sec'); s.style.animation = 'none'; s.getBoundingClientRect(); s.style.animation = ''; s.style.animationDelay = -(Date.now() % 60000) / 1000 + 's'; }); } }); later();
  const KNOB = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2.5 30.2 15.6 44.5 17.4 34 27.3 36.7 41.5 24 34.6 11.3 41.5 14 27.3 3.5 17.4 17.8 15.6Z" fill="#FFD54A" stroke="#2A1E3A" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 19.5 15.5 24 20 28.5M28 19.5 32.5 24 28 28.5" fill="none" stroke="#2A1E3A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.addEventListener('DOMContentLoaded', () => { const b = document.querySelector('.tb-knob'); if(b) b.innerHTML = KNOB; wire(); });
  window.DashTop = {players: l => { P = l; drawP(); fit(); }, houses: l => { H = l; drawH(); fit(); }, body, clock, fit};
})();
