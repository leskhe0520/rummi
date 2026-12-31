// ───────── 타일과 규칙 ─────────
// 타일 번호 0…103: 색 = (id/13|0)%4, 숫자 = id%13+1, 같은 타일이 두 장씩. 104와 105는 조커.
const JOKER=104,isJ=t=>t>=JOKER,colr=t=>(t/13|0)%4,num=t=>t%13+1;
const CN=['검정','빨강','파랑','노랑'];
const tname=t=>isJ(t)?_('조커'):_('_tile',_(CN[colr(t)]),num(t));
const val=t=>isJ(t)?30:num(t);
// 묶음 하나를 살핀다. 놓인 차례와 상관없이 맞는 배열이 있으면 {k,tiles,sum}을 돌려준다
function meld(a){
  if(a.length<3||a.length>13)return null;const js=a.filter(isJ),r=a.filter(t=>!isJ(t));
  if(!r.length)return null;
  if(a.length<=4&&r.every(t=>num(t)==num(r[0]))&&new Set(r.map(colr)).size==r.length)
    return{k:'group',tiles:[...r].sort((x,y)=>colr(x)-colr(y)).concat(js),sum:num(r[0])*a.length};
  if(!r.every(t=>colr(t)==colr(r[0])))return null;
  r.sort((x,y)=>num(x)-num(y));const by={};for(const t of r){if(by[num(t)]!=null)return null;by[num(t)]=t}
  const lo=num(r[0]),hi=num(r.at(-1)),n=a.length;if(hi-lo+1>n)return null;
  // 남는 조커는 원래 놓인 쪽(맨 앞이면 앞)에 붙이고, 자리가 없으면 반대쪽에 붙인다
  let extra=n-(hi-lo+1),front=isJ(a[0])?extra-(isJ(a.at(-1))&&extra>1?1:0):0,s=lo-front;s=Math.max(1,Math.min(s,14-n));
  const q=[...js],tiles=[];let sum=0;for(let i=s;i<s+n;i++){tiles.push(by[i]??q.shift());sum+=i}
  return{k:'run',tiles,sum}}

// ───────── 풀이기 ─────────
// 판의 타일(must)을 모두 쓰면서 손패(may)를 가장 많이 내는 배열을 찾는다. 숫자 1부터 13까지 훑는 동적 계획법.
// 색마다 뻗어 가는 줄이 최대 두 개, 길이는 0,1,2,3(셋 이상)만 기억하면 된다.
const PA=[],PI=[];for(let a=0;a<4;a++)for(let b=a;b<4;b++){(PI[a]??=[])[b]=PA.length;(PI[b]??=[])[a]=PA.length;PA.push([a,b])}
const done3=v=>v==0||v==3,NX=[1,2,3,3];
// STEP[상태][x]: 이번 숫자에서 줄에 x장을 붙일 때 갈 수 있는 [다음 상태, 붙인 줄]
const STEP=PA.map(([a,b])=>[done3(a)&&done3(b)?[[PI[0][0],0]]:[],
  [...(done3(b)?[[PI[NX[a]][0],1]]:[]),...(a!=b&&done3(a)?[[PI[NX[b]][0],2]]:[])],[[PI[NX[a]][NX[b]],3]]]);
const P10=[1,10,100,1000],P3=[1,3,9,27];
function groupOK(y){let s=0;for(let c=0;c<4;c++)s+=y/P3[c]%3|0;if(!s)return true;let two=false;for(let c=0;c<4;c++)if((y/P3[c]|0)%3==2)two=true;return two?s>=6:s>=3}
const GOK=Array.from({length:81},(_,y)=>groupOK(y));
// o.w(t): 손패 한 장을 낼 때의 점수, o.jw: 손패 조커의 점수
function solve(must,may,o={}){
  const T=Array.from({length:4},()=>Array.from({length:14},()=>[])),R=Array.from({length:4},()=>Array.from({length:14},()=>[])),tj=[],rj=[];
  for(const t of must)isJ(t)?tj.push(t):T[colr(t)][num(t)].push(t);for(const t of may)isJ(t)?rj.push(t):R[colr(t)][num(t)].push(t);
  const nj=tj.length+rj.length,w=o.w||(t=>100+num(t)),jw=o.jw??100;
  let cur=new Map([[0,{s:0,p:null,a:null}]]);                                  // 열쇠: 줄 상태(1만) + 쓴 조커*10000
  for(let n=1;n<=13;n++){
    let mid=new Map;for(const[k,v]of cur)mid.set(k*81,{s:v.s,p:v,a:null});
    for(let c=0;c<4;c++){const t=T[c][n].length,r=R[c][n].length,wt=r?w(R[c][n][0]):0,nx=new Map;
      for(const[k,v]of mid){const y0=k%81,kk=(k-y0)/81,ju=kk/10000|0,rs=kk%10000,st=(rs/P10[c]|0)%10;
        for(let a=t;a<=t+r;a++)for(let j=0;j<=nj-ju&&a+j<=4;j++){const tot=a+j;
          for(let x=0;x<=2&&x<=tot;x++){const y=tot-x;if(y>2)continue;
            for(const[ns,wh]of STEP[st][x]){
              const key=((ju+j)*10000+rs+(ns-st)*P10[c])*81+y0+y*P3[c],s=v.s+(a-t)*wt,e=nx.get(key);
              if(!e||e.s<s)nx.set(key,{s,p:v,a:[c,a-t,j,x,wh,st]})}}}}
      mid=nx}
    cur=new Map;for(const[k,v]of mid){const y=k%81;if(!GOK[y])continue;const kk=(k-y)/81;
      const e=cur.get(kk);if(!e||e.s<v.s)cur.set(kk,v)}
    if(!cur.size)return null}
  let best=null,bj=0;for(const[k,v]of cur){const ju=k/10000|0;if(ju<tj.length)continue;let ok=true;for(let c=0;c<4;c++){const[a,b]=PA[(k%10000/P10[c]|0)%10];if(!done3(a)||!done3(b))ok=false}
    const s=v.s+(ju-tj.length)*jw;if(ok&&(!best||s>best.s)){best={s,v};bj=ju}}
  if(!best)return null;
  // 되짚어 묶음을 만든다
  const acts=[];for(let v=best.v;v;v=v.p)if(v.a)acts.push(v.a);acts.reverse();
  const jk=[...tj,...rj].slice(0,bj),runs=[[[],[]],[[],[]],[[],[]],[[],[]]],sets=[],used=[];
  for(let n=1,i=0;n<=13;n++){const grp=[];
    for(let c=0;c<4;c++,i++){const[,q,j,x,wh,st]=acts[i],ts=[...T[c][n],...R[c][n].slice(0,q)];used.push(...R[c][n].slice(0,q));for(let z=0;z<j;z++)ts.push(jk.shift());
      const L=runs[c];L.sort((a,b)=>Math.min(3,a.length)-Math.min(3,b.length));
      const go=wh==3?[0,1]:wh==1?[0]:wh==2?[1]:[];
      for(const z of[0,1])if(go.includes(z))L[z].push(ts.shift());else if(L[z].length){sets.push(L[z]);L[z]=[]}
      grp.push(ts)}
    const A=[],B=[];if(grp.some(g=>g.length>1)){for(const g of grp)if(g.length>1){A.push(g[0]);B.push(g[1])}for(const g of grp)if(g.length==1)(A.length<=B.length?A:B).push(g[0])}else for(const g of grp)A.push(...g);
    for(const g of[A,B])if(g.length)sets.push(g)}
  for(const L of runs)for(const r of L)if(r.length)sets.push(r);
  used.push(...rj.slice(0,Math.max(0,bj-tj.length)));
  return{s:best.s,sets,used}}

// 되도록 판을 덜 건드리는 배열로 다듬는다: 묶음을 하나씩 얼려 보고 점수가 같으면 그대로 둔다
function tidy(table,rack,o={}){
  let pool=table.filter(s=>meld(s)),loose=table.filter(s=>!meld(s)).flat(),keep=o.keep||[];
  const full=solve([...loose,...pool.flat()],rack,o);if(!full||!full.used.length)return full&&{...full,sets:[...table],keep:table,old:[]};
  // 손패만으로 같은 점수가 나면 바로 끝낸다
  const alone=loose.length?null:solve([],rack,o);if(alone&&alone.s==full.s)return{...alone,keep:pool,old:[],sets:[...pool,...alone.sets],fresh:alone.sets};
  let best=full,frozen=[];const order=[...pool].sort((a,b)=>(o.score?.(b)??b.length)-(o.score?.(a)??a.length));
  let live=order;for(const s of order){const rest=live.filter(x=>x!=s),r=solve([...loose,...rest.flat()],rack,o);if(r&&r.s==full.s){best=r;live=rest;frozen.push(s)}}
  return{...best,keep:frozen,old:live,fresh:best.sets,sets:[...frozen,...best.sets]}}

// 첫 등록: 손패만으로 합 30 이상
function opening(rack,o={}){const r=solve([],rack,{w:t=>num(t)*100+1,jw:o.jw??600});if(!r)return null;const sum=r.sets.reduce((a,s)=>a+meld(s).sum,0);
  if(sum<30){const q=solve([],rack,{w:t=>num(t)*100+1,jw:3000});if(!q)return null;const z=q.sets.reduce((a,s)=>a+meld(s).sum,0);return z>=30?{...q,sum:z}:null}
  return{...r,sum}}

// ───────── 차례 검사 ─────────
// 판과 손패가 바뀐 모습이 규칙에 맞는지 살핀다. {ok, used} 또는 {why}
function check(table,rack,opened,next){
  if(!Array.isArray(next)||next.length>40)return{why:'판을 읽을 수 없습니다.'};
  const fl=[];for(const s of next){if(!Array.isArray(s)||!s.length||s.length>13)return{why:'셋 이상 모인 묶음만 판에 둘 수 있습니다.'};for(const t of s){if(!Number.isInteger(t)||t<0||t>105)return{why:'판을 읽을 수 없습니다.'};fl.push(t)}}
  const S=new Set(fl);if(S.size!=fl.length)return{why:'같은 타일이 두 번 놓였습니다.'};
  const T=new Set(table.flat()),R=new Set(rack);for(const t of T)if(!S.has(t))return{why:'판에 있던 타일은 손으로 가져올 수 없습니다.'};
  const used=fl.filter(t=>!T.has(t));if(used.some(t=>!R.has(t)))return{why:'손에 없는 타일입니다.'};
  if(!used.length)return{why:'손패에서 한 장 이상 내야 합니다.'};
  const bad=next.filter(s=>!meld(s));if(bad.length)return{why:'맞지 않는 묶음이 {0}개 있습니다.',a:[bad.length],bad};
  if(!opened){const old=new Set(table.map(s=>[...s].sort().join())),fresh=next.filter(s=>!old.has([...s].sort().join()));
    if(fresh.some(s=>s.some(t=>T.has(t))))return{why:'첫 등록은 손패만으로 해야 합니다. 판의 타일은 다음 차례부터 쓸 수 있습니다.'};
    const sum=fresh.reduce((a,s)=>a+meld(s).sum,0);if(sum<30)return{why:'첫 등록은 합이 30 이상이어야 합니다. 지금은 {0}입니다.',a:[sum],sum}}
  return{ok:true,used}}

// ───────── 컴퓨터 ─────────
// see: 판에서 한 번에 살펴보는 묶음 수, tries: 살펴보는 횟수, miss: 못 보고 지나칠 확률
const LEVELS={1:{n:'새내기',see:0,tries:1,miss:.35},2:{n:'동네 친구',see:1,tries:4,miss:.1},3:{n:'모임 단골',see:2,tries:8,miss:0},4:{n:'고수',see:4,tries:12,miss:0},5:{n:'달인',see:99,tries:1,miss:0}};
function think(table,rack,opened,lv,left=[],rnd=Math.random){
  const L=LEVELS[lv]||LEVELS[3];if(rnd()<L.miss)return null;
  if(!opened){const r=opening(rack);return r&&{table:[...table,...r.sets],used:r.used}}
  const all=table.flat(),goal=solve(L.see>50?all:[],rack);let o={};
  // 조커는 아껴 둔다. 다만 다 털 수 있거나 상대가 거의 다 냈으면 바로 쓴다
  if(lv>=3&&rack.some(isJ)&&!(goal&&goal.used.length==rack.length)&&!left.some(n=>n<=3))o.jw=-150;
  if(L.see>50){const r=tidy(table,rack,o);return r?.used.length?{table:r.sets,used:r.used}:null}
  let best=null;for(let i=0;i<L.tries;i++){const pool=[...table],pick=[];
    // 손패와 가까운 묶음부터 살핀다
    while(pick.length<L.see&&pool.length)pick.push(pool.splice(rnd()*pool.length|0,1)[0]);
    const r=solve(pick.flat(),rack,o);if(r?.used.length&&(!best||r.s>best.r.s))best={r,pick}}
  if(!best)return null;const td=tidy(best.pick,rack,o);const rest=table.filter(s=>!best.pick.includes(s));return{table:[...rest,...td.sets],used:td.used}}
