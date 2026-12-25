
(function(){
'use strict';
const SAY = [[/^Dear [^,]*, my /, 'My '], [/ข้าวเหนียวมะม่วง/g, 'mango sticky rice']];
const V = () => typeof SPVoice !== 'undefined' && SPVoice.as ? SPVoice : null, home = () => { const A = window.AVATEER, G = A && A.G; return !G || G.isle !== 'il2'; };   /* Island 2 has its own people */
const seen = el => !!(el && el.isConnected && el.getClientRects().length), said = {}; let wait = 0, watch = 0;
const thai = t => /[\u0E00-\u0E7F]/.test(t);
const words = t => { t = String(t || ''); const en = t.replace(SAY[1][0], ''); if(!thai(en)) SAY.forEach(r => { t = t.replace(r[0], r[1]); }); return t.replace(/<[^>]+>/g, '').replace(/\p{Extended_Pictographic}|\uFE0F|[“”]/gu, '').replace(/\s+/g, ' ').trim(); };
function hush(){ if(!watch) return; clearInterval(watch); watch = 0; const v = V(); if(v && v.castStop) v.castStop(); }   /* only the line that is being said: the next page's words may already be waiting */
function stop(){ clearTimeout(wait); hush(); }
function say(who, text, el, again){ const t = words(text); clearTimeout(wait); if(!t || thai(t) || !home() || (said[t] && !again)) return;
  wait = setTimeout(() => { const v = V(); if(!v || (el && !seen(el)) || !v.as(who, t)) return; said[t] = true; clearInterval(watch); watch = 0;
    if(el) watch = setInterval(() => { if(!v.casting || !v.casting()){ clearInterval(watch); watch = 0; } else if(!seen(el)) hush(); }, 200); }, 260); }
function quote(t){ const m = String(t || '').match(/“([^”]+)”/); if(m) say('noi', m[1]); }
window.AvVoice = {version: 'av-vo1', say, quote, words, stop};
})();
