
window.NumbrewEngine = (function(){
// Numbrew 24 engine: exact fractions, level rules, and a solver that finds the next good move.
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const F=(n,d=1)=>{const g=gcd(n,d);return{n:n/g,d:d/g}};
const show=v=>(v.n<0?'−':'')+Math.abs(v.n)+(v.d===1?'':'/'+v.d);
const is=(v,t)=>v.d===1&&v.n===t;
// rules per level: ops, whole numbers only, magic signs allowed
const RULE={plain:{ops:'+-',whole:1,magic:0},all:{ops:'+-*/',whole:1,magic:0},secret:{ops:'+-*/',whole:0,magic:2}};
const BIG=100000;
function join(a,op,b,R){            // returns {v} or {why}
  let v;
  if(op==='+')v=F(a.n*b.d+b.n*a.d,a.d*b.d);
  if(op==='-'){v=F(a.n*b.d-b.n*a.d,a.d*b.d);if(v.n<0)return{why:'neg'}}
  if(op==='*')v=F(a.n*b.n,a.d*b.d);
  if(op==='/'){if(!b.n)return{why:'zero'};v=F(a.n*b.d,a.d*b.n);if(R.whole&&v.d!==1)return{why:'uneven'}}
  if(op==='^'){if(b.d!==1||b.n<1||b.n>3)return{why:'pow'};v=F(a.n**b.n,a.d**b.n)}
  if(v.n>BIG||v.d>BIG)return{why:'big'};
  return{v};
}
function magic(a,op){
  if(op==='r'){const s=Math.sqrt(a.n);return a.d===1&&a.n>0&&Number.isInteger(s)?{v:F(s)}:{why:'root'}}
  if(op==='s'){const v=F(a.n*a.n,a.d*a.d);return v.n>BIG?{why:'big'}:{v}}
  if(op==='!')return a.d===1&&(a.n===3||a.n===4)?{v:F(a.n===3?6:24)}:{why:'fact'};
}
// next good move from these tiles, or null when the target cannot be reached
function solve(vals,R,target,left=R.magic){
  for(let m=0;m<=left;m++){const dead=new Set(),s=step(vals,R,target,m,dead);if(s)return s}
  return null;
}
function step(vs,R,t,m,dead){
  if(vs.length===1&&is(vs[0],t))return{done:1};
  const key=vs.map(show).sort().join()+'|'+m;if(dead.has(key))return null;
  const n=vs.length;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j){
    const rest=vs.filter((_,k)=>k!==i&&k!==j);
    for(const op of R.ops+(m>0?'^':'')){
      if((op==='+'||op==='*')&&j<i)continue;
      const r=join(vs[i],op,vs[j],R);
      if(r.v&&step([...rest,r.v],R,t,op==='^'?m-1:m,dead))return{i,j,op};
    }
  }
  if(m>0)for(let i=0;i<n;i++)for(const op of'rs!'){
    const r=magic(vs[i],op);if(!r.v||show(r.v)===show(vs[i]))continue;
    const next=vs.slice();next[i]=r.v;if(step(next,R,t,m-1,dead))return{i,op};
  }
  dead.add(key);return null;
}
// every whole amount these four can make (used by Surprise order)
function amounts(vs,R,out=new Set(),seen=new Set()){
  const key=vs.map(show).sort().join();if(seen.has(key))return out;seen.add(key);
  if(vs.length===1){if(vs[0].d===1)out.add(vs[0].n);return out}
  for(let i=0;i<vs.length;i++)for(let j=0;j<vs.length;j++)if(i!==j)for(const op of R.ops){
    const r=join(vs[i],op,vs[j],R);if(r.v)amounts([...vs.filter((_,k)=>k!==i&&k!==j),r.v],R,out,seen)}
  return out;
}
// ---- the full equation ----
// e = {b:[tile ids in order], op:[3 signs], br:[[from,to,magic]], u:{tile id: magic}}; positions 0..3
const calc=(a,op,b)=>{
  if(op==='-'||op==='+'){const s=op==='-'?-1:1;return{v:F(a.n*b.d+s*b.n*a.d,a.d*b.d)}}
  if(op==='/'){if(!b.n)return{why:'zero'};const s=b.n<0?-1:1;return{v:F(a.n*b.d*s,a.d*b.n*s)}}
  return join(a,op,b,{whole:0});
};
const holds=(q,r)=>q[0]<=r[0]&&q[1]>=r[1];
function evalE(e,nums,strict){           // {v} · {why} · {open:1} while signs are missing
  const un=(r,u)=>{for(const o of u||''){if(!r.v)return r;const a=r.v;r=magic(a,o);if(!r.v)return{...r,a}}return r};
  const run=(i,j,skip)=>{
    const vs=[],ops=[];let p=i;
    while(p<=j){
      let q=null;for(const r of e.br)if(r!==skip&&!(skip&&holds(r,skip))&&r[0]===p&&r[1]<=j&&(!q||holds(r,q)))q=r;
      const r=q?un(run(q[0],q[1],q),q[2]):un({v:F(nums[e.b[p]])},e.u[e.b[p]]);if(!r.v)return r;
      vs.push(r.v);p=q?q[1]+1:p+1;if(p<=j){if(!e.op[p-1])return{open:1};ops.push(e.op[p-1])}
    }
    for(const set of['^','*/','+-'])for(let k=0;k<ops.length;)if(set.includes(ops[k])){
      const r=calc(vs[k],ops[k],vs[k+1]);if(!r.v)return{...r,a:vs[k],b:vs[k+1]};
      if(strict&&(r.v.n<0||strict.whole&&r.v.d!==1))return{why:'strict'};
      vs.splice(k,2,r.v);ops.splice(k,1)}else k++;
    return{v:vs[0]};
  };
  return e.part?un(run(e.part[0],e.part[1],e.part),e.part[2]):run(0,3,null);
}
const wrap=(s,u)=>{for(const[i,o]of[...u||''].entries()){if(i)s='('+s+')';s=o==='r'?'√'+s:s+(o==='s'?'²':'!')}return s};
const SG={'+':'+','-':'−','*':'×','/':'÷','^':'^'};
const usedMagic=e=>e.op.filter(o=>o==='^').length+e.br.reduce((s,r)=>s+r[2].length,0)+Object.values(e.u).reduce((s,u)=>s+u.length,0);
const SHAPES=[[],[[0,1]],[[1,2]],[[2,3]],[[0,2]],[[1,3]],[[0,1],[2,3]],[[0,1],[0,2]],[[1,2],[0,2]],[[1,2],[1,3]],[[2,3],[1,3]]];
const ORD=(()=>{const o=[],go=(a,r)=>{if(!r.length)o.push(a);r.forEach((x,i)=>go([...a,x],r.filter((_,k)=>k!==i)))};go([],[0,1,2,3]);return o})();
// every way to write the answer; magic answers come from the solver when plain signs cannot do it
function answers(nums,R,t){
  const out=[],ops=[...R.ops];
  for(const b of ORD)for(const x of ops)for(const y of ops)for(const z of ops)for(const br of SHAPES){
    const e={b,op:[x,y,z],br:br.map(r=>[...r,'']),u:{}},r=evalE(e,nums,R);if(r.v&&is(r.v,t))out.push(e)}
  if(out.length||!R.magic)return out;
  let ns=nums.map((n,i)=>({v:F(n),b:[i],op:[],br:[],u:{},p:9})),left=R.magic;
  const box=n=>n.b.length>1&&!n.br.some(r=>r[0]===0&&r[1]===n.b.length-1)?{...n,br:[...n.br,[0,n.b.length-1,'']],p:9}:n;
  while(1){
    const s=solve(ns.map(n=>n.v),R,t,left);if(!s)return out;if(s.done)break;
    const a=ns[s.i];
    if(s.j===undefined){left--;const v=magic(a.v,s.op).v;
      if(a.b.length===1)ns[s.i]={...a,v,u:{[a.b[0]]:(a.u[a.b[0]]||'')+s.op}};
      else{const n=box(a);ns[s.i]={...n,v,p:9,br:n.br.map(r=>r[1]-r[0]===n.b.length-1?[r[0],r[1],r[2]+s.op]:r)}}
    }else{const P={'+':1,'-':1,'*':2,'/':2,'^':3}[s.op],c=ns[s.j];if(s.op==='^')left--;
      const l=a.p<P?box(a):a,r=c.p<P||c.p===P&&'-/^'.includes(s.op)?box(c):c,k=l.b.length;
      const n={v:join(a.v,s.op,c.v,R).v,b:[...l.b,...r.b],op:[...l.op,s.op,...r.op],br:[...l.br,...r.br.map(q=>[q[0]+k,q[1]+k,q[2]])],u:{...l.u,...r.u},p:P};
      ns=[...ns.filter((_,i)=>i!==s.i&&i!==s.j),n]}
  }
  const n=ns[0];return[{b:n.b,op:n.op,br:n.br,u:n.u}];
}
const sameU=(a,b)=>(a||'')===(b||'');
function toward(e,list){                  // the smallest next change that leads to an answer
  let best=null,bc=1e9;
  for(const s of list){let c=s.br.length*.1;for(let i=0;i<4;i++){if(e.b[i]!==s.b[i])c+=1.2;if(!sameU(e.u[i],s.u[i]))c+=2}
    for(let i=0;i<3;i++)if(e.op[i]!==s.op[i])c+=e.op[i]?1.5:0;
    for(const r of s.br)if(!e.br.some(q=>q[0]===r[0]&&q[1]===r[1]))c+=1;for(const r of e.br)if(!s.br.some(q=>q[0]===r[0]&&q[1]===r[1]))c+=1;
    if(c<bc){bc=c;best=s}}
  if(!best)return null;const s=best;
  for(let i=0;i<4;i++)if(e.b[i]!==s.b[i])return{t:'swap',a:i,b:e.b.indexOf(s.b[i])};
  for(let i=0;i<3;i++)if(e.op[i]!==s.op[i])return{t:'op',k:i,o:s.op[i]};
  for(let n=0;n<e.br.length;n++)if(!s.br.some(r=>r[0]===e.br[n][0]&&r[1]===e.br[n][1]))return{t:'unbr',n};
  for(const r of s.br)if(!e.br.some(q=>q[0]===r[0]&&q[1]===r[1]))return{t:'br',a:r[0],b:r[1]};
  for(let i=0;i<4;i++){const a=e.u[i]||'',b=s.u[i]||'';if(a!==b)return{t:'un',p:e.b.indexOf(i),o:b.startsWith(a)?b[a.length]:a[a.length-1]}}
  for(const r of s.br){const n=e.br.findIndex(q=>q[0]===r[0]&&q[1]===r[1]),a=e.br[n][2];if(a!==r[2])return{t:'ubr',n,o:r[2].startsWith(a)?r[2][a.length]:a[a.length-1]}}
  return null;
}
return {F, show, is, RULE, join, magic, solve, amounts, evalE, wrap, SG, usedMagic, answers, toward, holds};
})();
