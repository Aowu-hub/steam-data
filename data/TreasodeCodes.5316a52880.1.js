
(() => {
const list = s => s.split(' ');
const KINDS = {
  dots:    {name: 'Dots', from: 0, all: list('● ●● ●●● ●●●● ●●●●● ●●●●●● ●●●●●●● ●●●●●●●● ●●●●●●●●●'), how: 'Count the dots.'},
  digit:   {name: 'Numbers', from: 0, all: list('1 2 3 4 5 6 7 8 9'), how: 'Just read it.'},
  roman:   {name: 'Roman numbers', from: 1, all: list('I II III IV V VI VII VIII IX'), how: 'V is 5 and X is 10. A small I in front takes one away.'},
  thai:    {name: 'Thai numbers', from: 1, all: list('๑ ๒ ๓ ๔ ๕ ๖ ๗ ๘ ๙'), how: 'Find the same sign in the chart.'},
  clock:   {name: 'Clock hands', from: 1, all: list('🕐 🕑 🕒 🕓 🕔 🕕 🕖 🕗 🕘'), how: 'The short hand points to the number.'},
  lamps:   {name: 'Lamps 8 4 2 1', from: 2, all: list('○○○● ○○●○ ○○●● ○●○○ ○●○● ○●●○ ○●●● ●○○○ ●○○●'), how: 'The lamps are worth 8, 4, 2 and 1. Add the ones that shine.'},
  morse:   {name: 'Morse', from: 2, all: list('·−−−− ··−−− ···−− ····− ····· −···· −−··· −−−·· −−−−·'), how: 'Short and long signals, always five.'},
  element: {name: 'Elements', from: 2, all: list('H He Li Be B C N O F'), how: 'Every element has its own number. Hydrogen, H, is number 1.'}
};
const kindsFor = (level, hardOnly) => Object.keys(KINDS).filter(k => hardOnly ? KINDS[k].from === level : KINDS[k].from <= level);
const write = (kind, n) => ({kind, t: KINDS[kind].all[n - 1]});
const chart = kind => KINDS[kind].all.map((t, i) => ({n: i + 1, t}));
const read = sign => { const r = sign && KINDS[sign.kind] && chart(sign.kind).find(x => x.t === sign.t); return r ? r.n : 0; };
window.TreasodeCodes = {version: 'td-r0', KINDS, kindsFor, write, chart, read};
})();
