
(function(){
  'use strict';
  const M = document.getElementById('scr-menu'); if(!M) return;
  const bg = document.createElement('div'); bg.id = 'tdl-bg'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = '<div>' + [[29,62],[68.5,66],[99.5,63]].map((c, i) => '<i style="left:' + c[0] + '%;top:' + c[1] + '%;animation-delay:-' + (i * 0.83).toFixed(2) + 's"></i>').join('') + '</div>'; M.prepend(bg);
  const h = document.createElement('h2'); h.id = 'tdl-h'; h.textContent = 'Every book is a battle'; h.setAttribute('data-ink-keep', ''); const who = M.querySelector('.who'); who.parentNode.insertBefore(h, who);
  const cv = document.createElement('canvas'); cv.id = 'tdl-av'; cv.setAttribute('aria-hidden', 'true'); cv.width = 420; cv.height = 490; M.appendChild(cv);
  let on = false, raf = 0, last = 0;
  const put = (k, v) => { if(M.style.getPropertyValue(k) !== v) M.style.setProperty(k, v); };
  function place(){
    const wide = innerWidth / innerHeight >= 23 / 20, b = M.querySelector('.book'), t = M.querySelector('.title'); if(!b || !t) return; const r = b.getBoundingClientRect(), q = t.getBoundingClientRect();
    if(wide){ const a = Math.min(r.height * 0.92, r.left * 1.5); put('--ah', Math.round(a) + 'px'); put('--ax', Math.round(r.left / 2 + 6) + 'px'); put('--ay', Math.round(r.bottom + r.height * 0.06) + 'px'); }
    else { const a = Math.min(190, Math.max(96, q.height * 0.98)); put('--ah', Math.round(a) + 'px'); put('--ax', Math.round(innerWidth - Math.max(64, innerWidth * 0.17)) + 'px'); put('--ay', Math.round(q.bottom + 6) + 'px'); }
  }
  function tick(now){ if(!on) return; raf = requestAnimationFrame(tick); if(now - last < 40) return; last = now; try { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); drawPreviewCanvas(cv, myAvatar(), {name: S.player, t: now / 1000}); } catch(e){} }
  function look(){ const o = !M.classList.contains('hidden'); if(o) place(); if(o === on) return; on = o; document.body.classList.toggle('tdl', o); cancelAnimationFrame(raf); if(o){ place(); raf = requestAnimationFrame(tick); setTimeout(place, 300); setTimeout(place, 900); } }
  new MutationObserver(look).observe(M, {attributes: true, attributeFilter: ['class'], childList: true, subtree: false}); new MutationObserver(place).observe(document.getElementById('shelf'), {childList: true}); addEventListener('resize', () => requestAnimationFrame(place)); M.addEventListener('scroll', place, {passive: true});
  const D = M.querySelector('details.rules'); if(D) D.addEventListener('toggle', () => { if(D.open && on) D.scrollIntoView({block: 'start', behavior: 'smooth'}); });
  look();
})();
