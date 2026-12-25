
(function(){
'use strict'; if(window.PyraDiveKicks) return;
function make(T, CH){
  if(!window.MotionSoccer || !window.MotionTakraw) return null; const MS = MotionTakraw.add(T, MotionSoccer.make(T, CH)), AL = {cheer: 'celjump', oops: 'oops'}, ACTS = Object.assign({}, MS.ACTS); for(const n in AL) ACTS[n] = {from: 0, to: 2, at: false};
  return {ACTS, release: MS.release, spot: (act, at, yaw, o) => MS.spot(AL[act] || act, at, yaw, o), frame: (A, o) => MS.frame(A, Object.assign({}, o, {act: AL[o.act] || o.act}))}; }
window.PyraDiveKicks = {make};
})();
