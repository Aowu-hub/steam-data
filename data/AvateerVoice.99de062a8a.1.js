
(function(){
'use strict';
const SAY = [[/^Dear [^,]*, my /, 'My '], [/, \{name\}/g, ''], [/ข้าวเหนียวมะม่วง/g, 'mango sticky rice'], [/\*[^*]+\*/g, '']];   /* *splash* = a sound, not a word */
const CARD = {"Grandma Noi's letter": 'noi', 'Obaa Hana': 'hana', 'Grandpa Ume': 'ume', 'Head Cook Yuzu': 'yuzu', 'Yuzu': 'yuzu', 'Kinoko': 'kinoko', 'Old Kanna': 'kanna', 'Kuro': 'kuro', 'Mame': 'mame', 'Mochiko': 'mochiko', 'Bunbuku': 'bunbuku', 'The Moon Mochi Rabbit': 'rabbit',
  'Hinata, Keeper of the Sun': 'hinata', 'Tsukimi, Keeper of the Moon': 'tsukimi', 'Teta Lulu': 'lulu', 'Granny Rubble': 'grannyRubble', 'Gloop': 'gloop', 'Nilo': 'nilo', 'Marla': 'marla', 'Grandpa Cloudmane': 'cloudmane', 'Nunu': 'nunu', 'Diggs': 'diggs', 'Grit': 'grit', 'Scaraboo': 'scaraboo', 'Mira': 'miraFox', 'Haboob': 'haboob', 'Riddlemane': 'riddlemane', 'Stella': 'stellaStar', 'Gorbo': 'gorbo', 'Lotus Dew': 'lotusDew',
  'Mormor Hilde': 'hilde', 'Tinny': 'tinny', 'Puff': 'puff', 'Gubbe': 'gubbe'}, WHOLE = {lulu: 1, grannyRubble: 1, gloop: 1, nilo: 1, marla: 1, cloudmane: 1, nunu: 1, diggs: 1, grit: 1, scaraboo: 1, miraFox: 1, riddlemane: 1, stellaStar: 1, gorbo: 1, lotusDew: 1, hilde: 1, tinny: 1, puff: 1, gubbe: 1}, ABOUT = {nilo: /^(?!.*\bmy name\b).*\bNilo\b/}, QUOTED = {bunbuku: 1, rabbit: 1};   /* QUOTED: their cards also tell what happens, only "…" is said · WHOLE: a "…" on their card is them repeating you, the whole line is theirs · ABOUT: a line that tells about them is the story's, not theirs */
const NOTE = {Hana: 'hana', Ume: 'ume', Yuzu: 'yuzu', Mame: 'mame', Mochiko: 'mochiko', Kuri: 'kuri', Kaede: 'kaede', Gorogoro: 'gorogoro'}, PAW = '🐰', GLINT = '🔆', STORM = '🌪️ "';   /* 🐰 "…" = the rabbit calls out while you pound · 🔆 "…" = Glint answers on Riddlemane's card · 🌪️ "…" = Haboob roars over the dunes */
const V = () => typeof SPVoice !== 'undefined' && SPVoice.as ? SPVoice : null;
const seen = el => !!(el && el.isConnected && el.getClientRects().length), said = {}; let wait = 0, watch = 0;
const thai = t => /[\u0E00-\u0E7F]/.test(t);
const words = t => { t = String(t || ''); const en = t.replace(SAY[2][0], ''); if(!thai(en)) SAY.forEach(r => { t = t.replace(r[0], r[1]); }); return t.replace(/<[^>]+>/g, '').replace(/\p{Extended_Pictographic}|[\uFE0F\u200D“”"]/gu, '').replace(/\s+/g, ' ').trim(); };
const own = (who, t) => { t = String(t || ''); if(WHOLE[who]) return ABOUT[who] && ABOUT[who].test(t) ? '' : t; const q = [...t.matchAll(/"([^"]+)"/g)].map(m => m[1]); return q.length ? q.join(' ') : QUOTED[who] ? '' : t; };   /* words in "…" on a card: only they are said */
function hush(){ if(!watch) return; clearInterval(watch); watch = 0; const v = V(); if(v && v.castStop) v.castStop(); }   /* only the line that is being said: the next page's words may already be waiting */
function stop(){ clearTimeout(wait); hush(); }
function say(who, text, el, again){ const t = words(text); clearTimeout(wait); if(!t || thai(t) || (said[t] && !again)) return;
  wait = setTimeout(() => { const v = V(); if(!v || (el && !seen(el)) || !v.as(who, t)) return; said[t] = true; clearInterval(watch); watch = 0;
    if(el) watch = setInterval(() => { if(!v.casting || !v.casting()){ clearInterval(watch); watch = 0; } else if(!seen(el)) hush(); }, 200); }, 260); }
/* the next thing to do, right after an answer: it waits until the line that is being said is over */
function after(who, text, el){ const v = V(); clearTimeout(wait); if(v && v.casting && v.casting()) wait = setTimeout(() => after(who, text, el), 200); else say(who, text, el); }
function quote(t){ const m = String(t || '').match(/“([^”]+)”/); if(m) say('noi', m[1]); }
/* the same card shows line after line: the old line goes quiet first. ✏️ = a page of Grandma Noi's journal */
function card(name, text, el){ const who = String(text || '').startsWith(GLINT) && CARD[name] === 'riddlemane' ? 'glint' : CARD[name] || (/^✏️ /.test(text) ? 'noi' : ''); stop(); if(who) say(who, own(who, text), el); }
function toast(t){ t = String(t || ''); if(t.startsWith(PAW)) return say('rabbit', own('rabbit', t)); if(t.startsWith(STORM)) return say('haboob', own('haboob', t)); const m = t.match(/^\P{L}*(\p{L}+)[^:"“.!?]*: ?(.+)$/u), who = m && NOTE[m[1]]; if(who) say(who, own(who, m[2])); }
window.AvVoice = {version: 'av-vo22', say, after, card, toast, quote, words, own, stop, CARD, NOTE};
})();
