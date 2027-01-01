
window.CoverLive && CoverLive.add('closecret', {age: 10, line: 'Every word is a clue', sub: 'One secret word is buried here. Guess, read the number, follow the heat.',
  css: {bg: '#0A141D', ink: '#F3EFE6', dim: 'rgba(243,239,230,.7)', glass: 'rgba(13,24,33,.78)', line: 'rgba(224,178,104,.42)', key: '#E9913F', onkey: '#1B1006', hot: '#F2B45C', font: "'CC Bitter'", r: '5px', filter: 'brightness(.8) saturate(.82) drop-shadow(4px -1px 4px rgba(255,176,86,.6)) drop-shadow(-2px 3px 6px rgba(3,8,16,.7))'},
  stand: (W, H) => window.ClosecretGarden ? ClosecretGarden.stand(W, H) : {x: W * 0.4, y: H * 0.86, h: H * 0.4},
  steps: (function(){
    // the real numbers of one real secret (the same as on the garden's labels), so the three pictures are a fair hint too
    const back = (g, W, H, x0, x1) => { const c = document.createElement('canvas'), w = 1500, h = 940; c.width = w; c.height = h; GameCovers.still('closecret', c.getContext('2d'), w, h, {}); const s = (x1 - x0) * w, t = s * H / W; g.filter = 'blur(3px)'; g.drawImage(c, x0 * w, h * 0.34, s, t, -6, -6, W + 12, H + 12); g.filter = 'none'; g.fillStyle = 'rgba(8,16,26,.3)'; g.fillRect(0, 0, W, H); };
    const lab = (g, x, y, s, w, n, k) => ClosecretGarden.tag(g, x, y, s, w, n, k);
    return [
      {t: 'Guess any word', draw(g, W, H){ back(g, W, H, 0, 0.3); lab(g, W * 0.5, H * 0.66, 3.1, 'spoon', '7200', 0.02); }},
      {t: 'Follow the heat', draw(g, W, H){ back(g, W, H, 0.34, 0.68); lab(g, W * 0.37, H * 0.48, 1.9, 'mountain', '81', 0.5); lab(g, W * 0.6, H * 0.74, 2.3, 'tower', '7', 0.9); }},
      {t: 'Dig up the secret', draw(g, W, H){ back(g, W, H, 0.6, 0.98); const r = g.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, W * 0.5); r.addColorStop(0, 'rgba(255,206,120,.75)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); lab(g, W * 0.5, H * 0.66, 3.1, '?', '1', 1); }}];
  })()});
