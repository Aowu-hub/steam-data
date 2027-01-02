
(function(){
  'use strict';
  const L = document.getElementById('scr-levels'), $i = id => document.getElementById(id); if(!L) return;
  const BOOKS = window.TDPAGES = window.TDPAGES || {}, asked = {};
  function pages(id){ if(BOOKS[id] || asked[id] || typeof GameParts === 'undefined' || typeof TD_PAGES !== 'function') return; const want = TD_PAGES(id); if(!want.length) return; asked[id] = 1; GameParts.need(want, ok => { asked[id] = 0; if(ok) look(); }); }   // a book that was already in without its pictures
  const el = (t, c, h) => { const e = document.createElement(t); e.className = c; if(h) e.innerHTML = h; return e; };
  // the page's own boxes move into the two pages of the book, in the same order as before
  const heads = L.querySelectorAll('.section-head'), book = el('div', 'tdc-book'), l = el('div', 'tdc-l'), r = el('div', 'tdc-r'), list = el('div', 'tdc-list');
  const plate = el('figure', 'tdc-plate', '<div class="tdc-pic" aria-hidden="true"><b></b><b></b>' + [14, 33, 58, 79].map((x, i) => '<i style="left:' + x + '%;animation-delay:-' + (i * 1.9) + 's"></i>').join('') + '</div><figcaption><span class="tdc-cap"></span><span class="tdc-say"></span></figcaption>');
  const cv = el('canvas', ''); cv.id = 'tdc-av'; cv.setAttribute('aria-hidden', 'true'); cv.width = 420; cv.height = 490;
  heads[0].classList.add('tdc-h1'); heads[1].classList.add('tdc-h2');
  L.prepend(book); book.append(l, r); list.append($i('chapters'), cv); l.append(L.querySelector('.title'), heads[0], list); r.append(plate, heads[1], $i('level-list'), $i('buildbox'));
  const bg = $i('tdl-bg'); if(bg) document.body.prepend(bg);   // the library stands behind both pages
  const PLAIN = ['Pick a chapter ', 'Pick how hard '], OLD = [...heads].map(h => h.firstChild.nodeValue);
  let on = false, raf = 0, last = 0, shown = '';
  function picture(){
    const B = BOOKS[S.book], C = B && BOOK(S.book).chapters[S.chapter - 1]; if(!C) return; const key = S.book + C.n; if(key === shown) return; shown = key;
    const [a, b] = plate.querySelectorAll('b'), next = a.classList.contains('in') ? b : a, old = next === a ? b : a; next.style.backgroundImage = 'url(' + B.pic[C.n] + ')'; book.style.setProperty('--open', 'url(' + B.open + ')'); book.style.setProperty('--leaf', 'url(' + B.leaf + ')'); next.classList.add('in'); old.classList.remove('in');
    plate.querySelector('.tdc-cap').textContent = C.title; plate.querySelector('.tdc-say').textContent = '“' + B.say[C.n - 1] + '”';
  }
  function marks(){ L.querySelectorAll('.chap').forEach(c => { c.classList.toggle('tdc-done', c.querySelector('.cn').textContent.includes('✅')); c.setAttribute('aria-pressed', c.classList.contains('on')); }); }
  function tick(now){ if(!on) return; raf = requestAnimationFrame(tick); if(now - last < 40) return; last = now; try { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); drawPreviewCanvas(cv, myAvatar(), {name: S.player, t: now / 1000}); } catch(e){} }
  function look(){
    const here = !L.classList.contains('hidden'), o = here && !!BOOKS[S.book]; if(here && !o) pages(S.book); if(o){ picture(); marks(); } if(o === on) return; on = o; document.body.classList.toggle('tdc', o);
    (o ? l : r).append($i('buildbox')); heads.forEach((h, i) => { h.firstChild.nodeValue = o ? PLAIN[i] : OLD[i]; }); cancelAnimationFrame(raf); if(o) raf = requestAnimationFrame(tick);
  }
  new MutationObserver(look).observe(L, {attributes: true, attributeFilter: ['class']}); new MutationObserver(look).observe($i('level-list'), {childList: true}); look();
})();
