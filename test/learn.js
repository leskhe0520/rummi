// 강의 장면과 문제가 모두 풀리는지, 문제는 판을 고쳐야만 풀리는지 확인한다. node test/learn.js
const fs=require('fs'),R=f=>fs.readFileSync(__dirname+'/../web/'+f,'utf8');
const L=R('learn.js').split("const PZ=")[0]+"const tableOf=t=>(t||'').split(' ').filter(Boolean).map(rd);";
eval(R('rules.js')+L+`;let bad=0;LESSONS.forEach(([n,l],a)=>l.forEach((q,i)=>{const h=rd(q.h),t=tableOf(q.t),all=[...t.flat(),...h];const e=m=>{bad++;console.log(n,i+1,m)};
 if(new Set(all).size!=all.length)e('타일 겹침');if(!t.every(meld))e('판이 틀림');const o=q.t==null?q.o:1,r=o?tidy(t,h):opening(h);if((r?.used.length||0)!=(q.n||h.length))e('낼 수 있는 수 '+(r?.used.length)+' / '+(q.n||h.length));
 if(a>3&&q.t&&a!=9&&!r?.old?.length)e('판을 안 고쳐도 됨')}));
 const P=JSON.parse(R('puzzles.json'));let c=0;for(const k in P)for(const p of P[k]){c++;const r=tidy(p.t,p.h);if(!p.t.every(meld)||r?.used.length!=p.h.length||!r.old.length||!check(p.t,p.h,1,r.sets).ok){bad++;console.log('문제',k,p)}}console.log('문제',c,'오류',bad)`);
