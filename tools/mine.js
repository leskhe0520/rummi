// 컴퓨터끼리 둔 판에서 '손패를 모두 내는' 문제를 뽑는다. node tools/mine.js [판수] -> web/puzzles.json
const {deck,rnd}=require('../test/rules.js'),fs=require('fs');const N=+process.argv[2]||150,out={1:[],2:[],3:[],4:[]},seen=new Set;
for(let g=0;g<N;g++){const d=deck(),P=[0,1,2].map(()=>({r:d.splice(0,14),o:false}));let table=[];
  for(let i=0;i<200;i++){const p=P[i%3];
    if(p.o&&table.length>3){const r=tidy(table,p.r,{});
      if(r?.used.length&&r.old.length){const u=r.used,old=r.old,ch=old.length;
        // 바뀌는 묶음에 상관없는 묶음을 한둘 섞는다
        const extra=[...r.keep].sort(()=>rnd()-.5).slice(0,ch>3?1:2),tb=[...old,...extra].sort(()=>rnd()-.5);
        const add=u.every(t=>old.some(s=>meld([...s,t]))),lv=add&&ch==1?0:ch==1?1:ch==2?2:ch==3?3:4;
        if(lv&&u.length<=5&&tb.flat().length<=38){const back=tidy(tb,u,{});if(back&&back.used.length==u.length&&back.old.length>=ch){const key=[...u].map(t=>t%52).sort()+'|'+tb.length;if(!seen.has(key)){seen.add(key);out[lv].push({t:tb.map(s=>meld(s).tiles),h:u})}}}}}
    const m=think(table,p.r,p.o,5,[9],rnd);if(m){table=m.table;p.r=p.r.filter(x=>!m.used.includes(x));p.o=true;if(!p.r.length)break}else if(d.length)p.r.push(d.pop());else break}}
const pick={1:30,2:40,3:30,4:20},res={};for(const k in out){out[k].sort((a,b)=>a.h.length-b.h.length||a.t.flat().length-b.t.flat().length);const a=out[k],n=Math.min(pick[k],a.length);res[k]=Array.from({length:n},(_,i)=>a[i*a.length/n|0]);console.log(k,a.length,n)}
// 오늘의 문제: 책에 없는 것 가운데 두 묶음 이상 고치는 것만, 쉬운 날과 어려운 날이 섞이게
// 이미 있는 책은 그대로 둔다: 푼 기록이 문제 번호에 묶여 있다
const F=__dirname+'/../web/puzzles.json';if(fs.existsSync(F)){const o=JSON.parse(fs.readFileSync(F));for(const k in pick)res[k]=o[k]}
const kk=p=>JSON.stringify([p.h,p.t.flat().length]),book=new Set([1,2,3,4].flatMap(k=>res[k]).map(kk)),pool=[2,3,4].map(k=>out[k].filter(p=>!book.has(kk(p))&&p.h.length>=2).sort(()=>rnd()-.5));
res.d=Array.from({length:280},(_,i)=>pool[[0,0,1,0,1,1,2][i%7]].pop()).filter(Boolean);console.log('오늘의 문제',res.d.length);
fs.writeFileSync(F,JSON.stringify(res));
