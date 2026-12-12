/* 🏷️ GP LOGO START */
/* 🏷️ GOpalm logo (gp-r12, ⚫⚪ GOpalm chat) — the wordmark now comes from the shared kit: GameLogos block `gopalm` (moved there word for word by
   🏷️ gl-r26 from this page's old GpLogo, gp-r0b "keep as is"). This page no longer carries its own copy (−20 KB); online the block loads on demand
   (GameLogos.need → Logo_gopalm.<hash>.js), offline + tests it is inline. Kinds: 'main' (🎬 cover) · 'wide' (title rows) · 'badge' (🏁 corner + 🎮 bar icon) ·
   looks 'classic' · 'night'. Until the block is in (or if it never comes) the page keeps today's ⚫⚪ + text title — nothing waits on it. */
const GP_LOGO_ID = GAME_ID;
/* 🎛️ GP_LOGO_CFG — the ONE place that controls where + how big the GOpalm logo sits in this page (sizes in CSS px) */
const GP_LOGO_CFG = {
  title:  {kind: 'wide', h: 86, hPhone: 66, hShort: 46, maxW: 520},   // 👋 Who's playing + 🧾 setup title rows (h1 kept for readers + tests)
  result: {kind: 'badge', w: 56, wPhone: 44, on: true},              // 🏁 result-card corner (real results only)
  cover:  {kind: 'main', motion: 'bob'}                              // 🎬 cover logo slot — GameFrame draws it from GameLogos (gp-r12: no more logoSrc)
};
let GP_LOGO_IN = false;   // true once GameLogos.need('gopalm') said yes (block here + web fonts in)
const gpLogoUrl = (kind, look, w) => GP_LOGO_IN ? GameLogos.url(GP_LOGO_ID, kind, look, w, gpDpr()) : '';
// dark looks (light ink on a dark page) get the 🌙 night logo (brighter rim + a cool halo)
function gpLook(){ try { const m = getComputedStyle(document.body).color.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 > 0.62 ? 'night' : 'classic'; } catch(e){ return 'classic'; } }
const gpDpr = () => Math.min(3, window.devicePixelRatio || 1);
function gpLogos(){
  try {
    if (!GP_LOGO_IN) return;
    const C = GP_LOGO_CFG.title, short = innerHeight < 520 && innerWidth > innerHeight, phone = innerWidth < 640;
    const h = short ? C.hShort : phone ? C.hPhone : C.h, [bw, bh] = GameLogos.box(GP_LOGO_ID, C.kind), w = Math.round(h * bw / bh), look = gpLook(), dpr = gpDpr();
    ['scr-player', 'scr-menu'].forEach(id => {
      const t = document.querySelector('#' + id + ' .title'); if (!t) return;
      let im = t.querySelector('.gpl-word');
      const key = look + ':' + w + ':' + dpr;
      if (!im || im.dataset.k !== key){
        const src = gpLogoUrl(C.kind, look, w); if (!src) throw new Error('no logo');
        if (!im){ im = document.createElement('img'); im.className = 'gpl-word'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false; t.insertBefore(im, t.querySelector('h1')); }
        im.src = src; im.dataset.k = key;
      }
      t.style.setProperty('--gpl-h', h + 'px'); t.style.setProperty('--gpl-maxw', C.maxW + 'px'); t.classList.add('has-logo');
    });
  } catch(e){ document.querySelectorAll('.title.has-logo').forEach(t => t.classList.remove('has-logo')); }   // any failure → today's ⚫⚪ + text title
}
function gpResultBadge(){
  try {
    const C = GP_LOGO_CFG.result, card = document.getElementById('result-card'); if (!C.on || !card || !card.querySelector('.gf-r-btns') || card.querySelector('.gpl-badge')) return;
    const w = innerWidth < 640 ? C.wPhone : C.w, src = gpLogoUrl(C.kind, 'classic', w); if (!src) return;
    const im = document.createElement('img');
    im.className = 'gpl-badge'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false; im.src = src; im.style.setProperty('--gpl-badge', w + 'px');
    card.prepend(im);
  } catch(e){}
}
// 🎮 the game bar's icon box: the "GO" badge instead of two emoji (⚫⚪ spilled out of the 36 px box — textaudit, gp-r0b)
function gpBarIcon(){
  try {
    const ic = document.querySelector('#gbar .gb-ic'); if (!ic) return;
    const src = gpLogoUrl('badge', 'classic', 40); if (!src) return; let im = ic.querySelector('img.gpl-ic');
    if (!im){ im = document.createElement('img'); im.className = 'gpl-ic'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false; ic.textContent = ''; ic.appendChild(im); ic.classList.add('gpl-has'); }
    im.src = src;
  } catch(e){}   // any failure → the ⚫⚪ stays
}
window.GP_LOGO_CFG = GP_LOGO_CFG;
(function(){
  const ss = showScreen; showScreen = function(){ const r = ss.apply(this, arguments); gpLogos(); return r; };
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(gpLogos, 120); });
  const paintAll = () => { document.querySelectorAll('.gpl-word').forEach(im => delete im.dataset.k); gpLogos(); gpBarIcon(); };
  try {
    // need() answers after the web fonts are in, so the letters are never painted in a stand-in font; ready() fires again if the kit repaints later
    if (window.GameLogos && GameLogos.need) GameLogos.need(GP_LOGO_ID, ok => { GP_LOGO_IN = !!(ok && GameLogos.has(GP_LOGO_ID)); window.GP_LOGO_IN = GP_LOGO_IN; if (GP_LOGO_IN) paintAll(); });
  } catch(e){}
})();
/* 🏷️ GP LOGO END */