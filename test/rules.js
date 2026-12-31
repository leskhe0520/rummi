// 풀이기를 무식한 전수 탐색과 견주고, 단계끼리 맞붙인다. node test/rules.js [판수]
const fs=require('fs');eval(fs.readFileSync(__dirname+'/../web/rules.js','utf8')+';Object.assign(globalThis,{solve,tidy,meld,check,think,opening,isJ,num,colr,LEVELS})');
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const deck=()=>{const d=Array.from({length:106},(_,i)=>i);for(let i=105;i;i--){const j=rnd()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d};
// 전수: 가장 작은 타일부터 그 타일이 든 묶음을 모두 시도
function brute(tiles){const all=[];const n=tiles.length;for(let m=1;m<1<<n;m++){const a=[];for(let i=0;i<n;i++)if(m>>i&1)a.push(tiles[i]);if(a.length>=3&&a.length<=13&&meld(a))all.push(m)}
  const reach=new Set([0]);let fr=[0];while(fr.length){const nx=[];for(const x of fr)for(const m of all)if(!(x&m)&&!reach.has(x|m)){reach.add(x|m);nx.push(x|m)}fr=nx}return reach}
let bad=0;for(let i=0;i<400;i++){const d=deck().filter(t=>isJ(t)||num(t)<=(i%2?5:4)&&(i%3||colr(t)<3)).slice(0,11);if(i%3==0&&!d.some(isJ))d[0]=104;const k=rnd()*5|0,must=d.slice(0,k),may=d.slice(k);
  const reach=brute(d),mm=(1<<k)-1;let b=-1;for(const r of reach)if((r&mm)==mm){let s=0;for(let j=k;j<d.length;j++)if(r>>j&1)s+=isJ(d[j])?100:100+num(d[j]);b=Math.max(b,s)}
  const r=solve(must,may),s=r?r.s:-1;if(s!=b){bad++;if(bad<4)console.log('다름',must,may,b,s)}
  if(r){const f=r.sets.flat();if(!r.sets.every(meld)||new Set(f).size!=f.length||!must.every(t=>f.includes(t))||f.length!=must.length+r.used.length){bad++;console.log('배열 오류',r)}}}
console.log('풀이기 전수 비교 400건, 틀림',bad);
let tm=[];function game(lv){const d=deck(),n=lv.length,P=lv.map(l=>({l,r:d.splice(0,14),o:false}));let table=[],pass=0,t=rnd()*n|0;
  for(let i=0;i<600;i++,t=(t+1)%n){const p=P[t],a=performance.now(),m=think(table,p.r,p.o,p.l,P.filter(x=>x!=p).map(x=>x.r.length),rnd);tm.push(performance.now()-a);
    if(m){const c=check(table,p.r,p.o,m.table);if(!c.ok)throw Error(c.why+JSON.stringify([table,p,m]));table=m.table;p.r=p.r.filter(x=>!m.used.includes(x));p.o=true;pass=0;if(!p.r.length)return t}
    else if(d.length){p.r.push(d.pop());pass=0}else if(++pass>=n)break}
  const v=P.map(p=>p.r.reduce((a,x)=>a+(isJ(x)?30:num(x)),0));return v.indexOf(Math.min(...v))}
module.exports={game,deck,rnd};
if(require.main==module){const N=+process.argv[2]||60;for(let l=1;l<5;l++){let w=0;for(let i=0;i<N;i++){const s=i%2;if(game(s?[l,l+1]:[l+1,l])==(s?1:0))w++}console.log(`${l+1}단계 대 ${l}단계: ${w}/${N}`)}
tm.sort((a,b)=>a-b);console.log('한 수 시간 ms 중앙',tm[tm.length>>1].toFixed(1),'99%',tm[tm.length*.99|0].toFixed(0),'최대',tm.at(-1).toFixed(0));}
