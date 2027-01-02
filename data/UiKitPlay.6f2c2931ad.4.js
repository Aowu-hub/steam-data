
(function(){
  /* 🎨 24ink INK GUARD (✨ Polish chat, 2026-11-28): a dark look (🌃 Cyberpunk · 🔮 Hologram · 📐 Architect) makes --ink near-white; a game's own
     LIGHT card / chip / sticker inside a themed screen then shows white words on white. Any element whose own background comes out light
     while its words come out light gets .t-ink = the classic dark ink for it and everything inside (a chip filled with --ink turns dark with
     white words). Re-measured every pass (a card that turns dark loses it). Classic / light looks: never touched. */
  function inkRgb(c){ const k = String(c).match(/color\(srgb ([^)]+)\)/); if(k){ const q = k[1].split(/[ /]+/).filter(Boolean).map(Number); return [q[0] * 255, q[1] * 255, q[2] * 255, q.length > 3 ? q[3] : 1]; } const m = String(c).match(/rgba?\(([^)]+)\)/); if(!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function inkLum(c){ const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
  function inkRatio(color, bg){   /* contrast of the words (their own see-through laid over bg) against bg */
    const f = inkRgb(color); if(!f) return 21; const a = f[3], m = [f[0] * a + bg[0] * (1 - a), f[1] * a + bg[1] * (1 - a), f[2] * a + bg[2] * (1 - a)];
    const x = inkLum(m), y = inkLum(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function inkOwnBg(cs){   /* own fill (colour, or the average of a gradient's colours); null = see-through / a picture */
    let c = inkRgb(cs.backgroundColor);
    if(cs.backgroundImage && cs.backgroundImage !== 'none'){ if(!/gradient/.test(cs.backgroundImage)) return null; const g = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(inkRgb).filter(Boolean); if(g.length){ const a = g.reduce((s, x) => s.map((v, i) => v + x[i]), [0, 0, 0, 0]).map(v => v / g.length); if(a[3] > 0.5) c = a; } }
    return c && c[3] > 0.02 ? c : null;
  }
  function inkBgOf(e, cs){   /* what the words really sit on: the own fill (it must have one) laid over the parents' fills down to the first solid one */
    const own = inkOwnBg(cs); if(!own) return null;
    const st = [own]; let x = e.parentElement;
    while(own[3] < 0.95 && x && st[st.length - 1][3] < 0.95){ const c2 = getComputedStyle(x); if(c2.backgroundImage && c2.backgroundImage !== 'none' && !/gradient/.test(c2.backgroundImage)) return null; const f = inkOwnBg(c2); if(f) st.push(f); x = x.parentElement; }
    let base = [255, 255, 255, 1]; for(let i = st.length - 1; i >= 0; i--){ const t = st[i], a = t[3]; base = [t[0] * a + base[0] * (1 - a), t[1] * a + base[1] * (1 - a), t[2] * a + base[2] * (1 - a), 1]; }
    return base;
  }
  /* 🎨 tu-1 (✨ Polish chat, 2026-12-23): the game name in the top bar takes the game's ink; on a dark play screen that was dark on dark (12 games).
     It is measured against what is really behind it, at most once a second, and only an unreadable one changes. */
  UI.inkFit = function(e){
    if(!e || !e.offsetParent) return; const now = Date.now(); if(now - (e._inkAt || 0) < 1000) return; e._inkAt = now;
    e.style.removeProperty('color'); const st = [];
    for(let x = e; x; x = x.parentElement){ const cs = getComputedStyle(x), own = inkOwnBg(cs); if(!own){ if(cs.backgroundImage && /url\(/.test(cs.backgroundImage)) return; continue; } st.push(own); if(own[3] > 0.95) break; }
    if(!st.length) return;
    let bg = [255, 255, 255]; st.reverse().forEach(t => { bg = bg.map((v, i) => t[i] * t[3] + v * (1 - t[3])); });
    if(inkRatio(getComputedStyle(e).color, bg) < 2.2) e.style.color = inkLum(bg) < 0.3 ? '#FFFFFF' : '#2B2440';
  };
  /* 🔍 ink-1 (✨ Polish chat, 2026-12-31, Aowu "fix bright text on white and other way around"): the guard now looks at EVERY look (Classic too) and at every
     word on a menu screen, not only at light cards in the three dark looks. For each element that holds words it works out what is painted behind them (fills,
     gradients, ::before plates, see-through cards such as a locked level) and, when the words are too close to it (under 3 : 1), moves THEIR OWN colour darker or
     lighter until they read (4.5 : 1; locked cards 3.6 : 1; plain greys and creams go on to 9 : 1), so an orange goal stays orange. A picture behind the words = unknown = left alone.
     White words on a bright button or tile stay white and get a soft dark edge (data-ink-s). Words with a hard dark outline keep their look.
     data-ink-keep on an element = never touched. */
  const inkMix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const vivid = c => Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) > 70;   /* a real colour, not a grey, cream or navy */
  const inkCR = (a, b) => { const x = inkLum(a), y = inkLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const INK_COL = /rgba?\([^)]+\)|color\(srgb [^)]+\)/g;
  const inkParts = t => { const o = []; let d = 0, k = 0; for(let i = 0; i < t.length; i++){ const h = t[i]; if(h === '(') d++; else if(h === ')') d--; else if(h === ',' && !d){ o.push(t.slice(k, i).trim()); k = i + 1; } } o.push(t.slice(k).trim()); return o; };
  function inkFill(cs, w, h){   /* rgba (+ .alts = the colours of a gradient) · null = nothing painted · 'pic' = a picture or a colour form it cannot read */
    const im = cs.backgroundImage, base = inkRgb(cs.backgroundColor); let c = base && base[3] > 0.02 ? base : null, pic = false; if(!base) return 'pic';
    if(im && im !== 'none'){
      const Z = inkParts(cs.backgroundSize), P = inkParts(cs.backgroundRepeat);
      inkParts(im).map((L, i) => [L, Z[i % Z.length], P[i % P.length]]).reverse().forEach(q => { const L = q[0], z = q[1].split(' '), rx = /^(repeat|repeat-x)/.test(q[2]), ry = /^(repeat|repeat-y)$/.test(q[2]), part = (v, full) => /%$/.test(v) ? parseFloat(v) / 100 : /px$/.test(v) ? parseFloat(v) / (full || 1) : 1;
        if((!rx && part(z[0], w) < 0.7) || (!ry && part(z[1] || 'auto', h) < 0.7)) return;   /* a small sticker or a stripe along one side */
        if(/url\(|okl|lab\(|lch\(/.test(L)){ if(!c || c[3] < 0.95) pic = true; return; }     /* a texture over a full colour = that colour */
        const g = (L.match(INK_COL) || []).map(inkRgb).filter(Boolean); if(!g.length) return;
        if(g.some(x => x[3] < 0.1) && (g.some(x => x[3] > 0.6) || /px/.test(L))) return;   /* stripes and dots with gaps between them = decoration */
        const al = g.reduce((t, x) => t + x[3], 0) / g.length; if(al < 0.02) return; const m = [0, 1, 2].map(i => g.reduce((t, x) => t + x[i] * x[3], 0) / (al * g.length));
        const all = al > 0.95 && g.length > 1 ? g.map(x => x.slice(0, 3)) : null; if(al > 0.95) pic = false;
        if(!c || all) c = m.concat(al); else { const A = al + c[3] * (1 - al); c = m.map((v, i) => (v * al + c[i] * c[3] * (1 - al)) / A).concat(A); } if(all) c.alts = all; });
    }
    return pic ? 'pic' : c;
  }
  /* a picture, canvas or 3D view that lies behind the words but is not their parent */
  function inkBehind(e, stop){
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for(let kid = e, p = e.parentElement; p; kid = p, p = p.parentElement){ for(const s of p.children){ if(s === kid) break; const po = getComputedStyle(s).position; if(po !== 'absolute' && po !== 'fixed') continue; const q = s.getBoundingClientRect(); if(q.width < 8 || x < q.left || x > q.right || y < q.top || y > q.bottom) continue;
      if(getComputedStyle(s).visibility !== 'hidden' && (/^(IMG|CANVAS|VIDEO|SVG)$/i.test(s.tagName) || s.querySelector('img, canvas, video, svg'))) return true; } if(p === stop) break; }
    return false;
  }
  let inkT = [];
  UI.inkGuard = function(){   /* called by UiKit tagMenus (core) each pass; two more passes after the fades and late styles */
    inkPass(); inkT.forEach(clearTimeout); inkT = [650, 2600].map(t => setTimeout(inkPass, t));
  };
  function inkPass(){
    document.querySelectorAll('.t-ink').forEach(e => e.classList.remove('t-ink'));
    const scs = [...document.querySelectorAll('section.screen:not(.hidden), .top-btn')].filter(e => !/play|game/.test(e.id || '')); if(!scs.length) return;
    document.querySelectorAll('[data-ink-s]').forEach(e => e.removeAttribute('data-ink-s'));
    const was = [...document.querySelectorAll('[data-ink-c]')]; was.forEach(e => { if(e.style.color === e._inkNow){ if(e._inkWas) e.style.setProperty('color', e._inkWas, e._inkPri); else e.style.removeProperty('color'); } e.setAttribute('data-ink-r', '1'); e.removeAttribute('data-ink-c'); });
    const memo = new Map(), look = e => { let m = memo.get(e); if(m) return m; const cs = getComputedStyle(e); m = {cs, e, f: inkFill(cs, e.offsetWidth, e.offsetHeight), o: +cs.opacity}; memo.set(e, m);
      if(m.f !== 'pic') for(const w of ['::before', '::after']){ const p = getComputedStyle(e, w); if(p.content === 'none' || p.content === 'normal' || p.display === 'none' || p.position !== 'absolute') continue; if(parseFloat(p.width) < e.offsetWidth * 0.8 || parseFloat(p.height) < e.offsetHeight * 0.6 || +p.opacity < 0.5) continue; const f = inkFill(p, parseFloat(p.width), parseFloat(p.height)); if(f) m.f = f; } return m; };
    const over = (c, b) => inkMix(b, c, c[3]), todo = [], edge = [];
    const shown = (chain, i, b, ink) => { const m = chain[i], b0 = m.f ? over(m.f, b) : b, r = i ? shown(chain, i - 1, b0, ink) : ink ? over(ink, b0) : b0; return m.o < 1 ? inkMix(b, r, m.o) : r; };
    scs.forEach(sc => { [sc].concat([...sc.querySelectorAll('*')]).forEach(e => {
      let words = false; for(let n = e.firstChild; n; n = n.nextSibling) if(n.nodeType === 3 && /[^\s\u2000-\u3300\uD83C-\uDBFF\uDC00-\uDFFF\uFE0F]|^\s*[\u2713-\u2718]\s*$/.test(n.data)){ words = true; break; }
      if(!words || !e.getClientRects || !e.offsetParent || /^(SCRIPT|STYLE|OPTION)$/.test(e.tagName) || e.closest('svg, canvas, [data-ink-keep]')) return;
      const cs = look(e).cs, ink = inkRgb(cs.webkitTextFillColor || cs.color); if(!ink || ink[3] < 0.3 || /text/.test(cs.webkitBackgroundClip || cs.backgroundClip || '')) return;
      if(parseFloat(cs.webkitTextStrokeWidth) > 1.5) return;
      const chain = [], top = e.closest('.top-btn'), back = top && !top.closest('section.screen') && scs.find(s => s.classList.contains('screen')); let solid = false; for(let x = e; x && x.nodeType === 1; x = x.parentElement){ const m = look(x); if(m.f === 'pic'){ if(!solid) return; chain.push({f: null, o: m.o}); } else chain.push(m); if(!solid && m.f && m.f !== 'pic' && m.f[3] > 0.95) solid = true;
        if(!solid && back && x === top){ const k = look(back); if(k.f === 'pic') return; chain.push(k); if(k.f && k.f[3] > 0.95) solid = true; } }
      if(!solid) return; const base = [255, 255, 255], op = chain.reduce((v, m) => v * m.o, 1); if(op < 0.2) return;
      /* a gradient plate: judged at each of its colours, so words that already read on part of it are left alone */
      const ga = chain.findIndex(m => m.f && m.f[3] > 0.95), alts = ga >= 0 && chain[ga].f.alts || [null], cs2 = alts.map(a => a ? chain.map((m, i) => i === ga ? {f: a.concat(1), o: m.o} : m) : chain), bgs = cs2.map(ch => shown(ch, ch.length - 1, base, null));
      const each = c => cs2.map((ch, i) => inkCR(shown(ch, ch.length - 1, base, c), bgs[i])), at = c => Math.min(...each(c)), was0 = each(ink); if(was0.reduce((t, v) => t + v, 0) / was0.length >= 3 || Math.max(...was0) >= 4.5) return;
      const sh = cs.textShadow; if(Math.min(...was0) > 1.6 && sh && sh !== 'none' && (sh.match(/(rgba?|color)\([^)]+\) -?[\d.]+px -?[\d.]+px [\d.]+px/g) || []).some(t => { const c = inkRgb(t), v = t.slice(t.indexOf(')') + 1).split('px').map(Number); return v[2] <= 2 && Math.abs(v[0]) + Math.abs(v[1]) > 0 && c && c[3] > 0.5 && inkLum(ink) > inkLum(c) && inkCR(c, ink) >= 3; })) return;
      if(inkBehind(e, ga >= 0 ? chain[ga].e : null)) return;
      if(op > 0.84 && inkLum(ink) > 0.6 && Math.min(...was0) >= (vivid(bgs[0]) ? 1.8 : 2.2)){ edge.push(e); return; }
      const goal = !vivid(ink) ? 9 : op < 0.9 ? 3.6 : 4.5, dark = [27, 20, 48], pale = [255, 255, 255], to = at(dark.concat(1)) >= at(pale.concat(1)) ? dark : pale;
      let c = null; for(let t = 0.15; t <= 1.001; t += 0.085){ c = inkMix(ink, to, Math.min(1, t)).map(Math.round); if(at(c.concat(1)) >= goal) break; } todo.push([e, 'rgb(' + c.join(', ') + ')']);
    }); });
    was.forEach(e => e.removeAttribute('data-ink-r')); edge.forEach(e => e.setAttribute('data-ink-s', '1'));
    todo.forEach(t => { const e = t[0]; e._inkWas = e.style.color; e._inkPri = e.style.getPropertyPriority('color'); e.setAttribute('data-ink-c', '1'); e.style.setProperty('color', t[1], 'important'); e._inkNow = e.style.color; });
  }
  /* UiKit may have themed the page before this file ran: one pass now */
  try{ if(document.querySelector('section.screen') && document.getElementById('ui-themes')) UI.inkGuard(); }catch(e){}
})();
