
window.GeLands = (function(){
  const WORDS = {en: {n: '{n} countries', here: 'Countries here', hi: 'Hear it', an: 'Famous animal', open: 'Open the postcard'}, th: {n: '{n} ประเทศ', here: 'ประเทศแถวนี้', hi: 'ฟังเสียง', an: 'สัตว์เด่น', open: 'เปิดโปสการ์ด'}};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const flag = cc => '<i class="gl-fl">' + String.fromCodePoint(...[...cc].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) + '</i>';
  const ready = () => !!window.WisWorld; let wait = null;
  /* WisDeck's country file, once; no net = no tags, the card stays as it always was */
  function load(){ if(ready()) return Promise.resolve(true); return wait || (wait = new Promise(ok => { const no = () => { wait = null; ok(false); }; google.script.run.withSuccessHandler(x => { x ? UI.loadData(x).then(() => ready() ? ok(true) : no(), no) : no(); }).withFailureHandler(no).getGlobearthLands(); })); }
  const of = ccs => ready() ? String(ccs || '').split(' ').filter(Boolean).map(c => window.WisWorld.get(c)).filter(Boolean) : [];
  const picCode = c => 'wisdeck:nature_' + c.en.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').slice(0, 30);
  const hello = c => (c.learn || {}).hello || null, one = s => String(s).split(' · ')[0];
  function strip(ccs, lang){ const L = of(ccs), t = WORDS[lang]; if(!L.length) return '';
    const tag = (c, i) => { const h = hello(c); return '<button class="gl-tag" data-gl="' + i + '" data-sound="none" aria-label="' + esc(c[lang]) + '. ' + t.open + '"><span class="gl-pic" data-p="' + picCode(c) + '"></span><span class="gl-w"><b>' + flag(c.cc) + ' ' + esc(c[lang]) + '</b>' + (h ? '<span>' + esc(one(lang === 'th' ? h[1] : h[0])) + '</span>' : '') + '</span></button>'; };
    const more = L.length > 2 ? '<button class="gl-tag more" data-gl="1" data-sound="none" aria-label="' + t.n.replace('{n}', L.length) + '"><span class="gl-w"><span class="gl-many">' + L.slice(1, 5).map(c => flag(c.cc)).join('') + '</span><b>' + t.n.replace('{n}', L.length) + ' ▸</b></span></button>' : '';
    return '<div class="gl-tags">' + L.slice(0, more ? 1 : 2).map(tag).join('') + more + '</div>'; }
  function card(ccs, i, lang){ const L = of(ccs), c = L[i], t = WORDS[lang], h = hello(c), a = (c.learn || {}).animal, o = lang === 'th' ? 'en' : 'th', k = lang === 'th' ? 1 : 0;
    return '<div class="gl-card" role="dialog" aria-label="' + esc(c[lang]) + '"><div class="gl-big" data-p="' + picCode(c) + '"></div><div class="gl-stamp">' + flag(c.cc) + '</div><div class="gl-in"><div class="gl-name">' + esc(c[lang]) + '<small>' + esc(c[o]) + '</small></div>' +
      (h ? '<button class="gl-hi" data-hi data-sound="none" aria-label="' + t.hi + ': ' + esc(h[k]) + '"><i>🔊</i><span><b>' + esc(h[k]) + '</b><span>' + esc(h[1 - k]) + '</span></span></button>' : '') + (a ? '<div class="gl-an">🐾 ' + t.an + ': ' + esc(a[k]) + ' <small>' + esc(a[1 - k]) + '</small></div>' : '') +
      (L.length > 1 ? '<div class="gl-row"><b>' + t.here + '</b>' + L.map((x, j) => '<button data-gl="' + j + '" data-sound="none" class="' + (j === i ? 'on' : '') + '" aria-pressed="' + (j === i) + '" aria-label="' + esc(x[lang]) + '">' + flag(x.cc) + '</button>').join('') + '</div>' : '') + '</div><button class="ge-x" data-sound="pop">✕</button></div>'; }
  function paint(el){ el.querySelectorAll('[data-p]').forEach(p => PicPool.url(p.dataset.p).then(u => { if(u && p.isConnected && !p.firstChild) p.innerHTML = '<img alt="" src="' + u + '">'; })); }
  function wire(el, go){ paint(el); el.querySelectorAll('[data-gl]').forEach(b => { b.onclick = e => { e.stopPropagation(); go(Number(b.dataset.gl)); }; }); }
  return {WORDS, load, ready, of, picCode, hello, strip, card, wire};
})();
