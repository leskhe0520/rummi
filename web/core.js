// ───────── 판의 진행 ─────────
// 방장(또는 혼자 둘 때는 이 기기)만 판을 바꾼다. 나머지는 하고 싶은 일을 쪽지에 적는다.
const shuffle=a=>{const r=new Uint32Array(a.length);crypto.getRandomValues(r);for(let i=a.length-1;i>0;i--){const j=r[i]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const BOTS=['복순이','덕구','만복이','초롱이'],BOTV=[5,2,6,1];
const rid=()=>Math.random().toString(36).slice(2,9);
const lobby=(opt)=>({id:rid(),ph:'lobby',seats:[],tb:[],pool:[],turn:0,no:0,pass:0,ev:null,opt:{lim:0,bots:1,lv:3,hint:1,hand:14,...opt},rd:0,ack:{}});
function deal(st,seats,first){const d=shuffle(Array.from({length:106},(_,i)=>i));
  return{...st,id:rid(),ph:'play',rd:(st.rd||0)+1,seats:seats.map(s=>({i:s.i,n:s.n,b:s.b||0,t:s.t||0,v:s.v||0,e:s.e?1:0,r:d.splice(0,[7,10,14].includes(st.opt.hand)?st.opt.hand:14),o:s.e?1:0})),tb:[],pool:d,turn:first%seats.length,no:1,pass:0,ev:{k:'deal'},win:null}}
const left=s=>s.r.reduce((a,t)=>a+val(t),0);
// 한 차례를 처리한다. 규칙에 어긋나면 {why}
function step(st,a){
  const s=st.seats[st.turn],n=st.seats.length,x={...st,seats:st.seats.map(q=>({...q})),no:st.no+1,turn:(st.turn+1)%n},me=x.seats[st.turn];
  if(a.k=='play'){const c=check(st.tb,s.r,s.o,a.tb);if(!c.ok)return c;x.tb=a.tb.map(q=>meld(q).tiles);me.r=s.r.filter(t=>!c.used.includes(t));me.o=1;x.pass=0;x.ev={k:'play',s:st.turn,n:c.used}}
  else if(st.pool.length){x.pool=st.pool.slice(0,-1);me.r=[...s.r,st.pool.at(-1)];x.pass=0;x.ev={k:a.k=='late'?'late':'draw',s:st.turn}}
  else{x.pass=st.pass+1;x.ev={k:'pass',s:st.turn}}
  if(!me.r.length||x.pass>=n){                                                 // 판이 끝났다
    const L=x.seats.map(left),w=me.r.length?L.indexOf(Math.min(...L)):st.turn;x.ph='over';x.win=w;let sum=0;
    x.seats.forEach((q,i)=>{if(i!=w){q.s=-(L[i]-L[w]);sum-=q.s}});x.seats[w].s=sum;x.seats.forEach(q=>q.t+=q.s||0);x.turn=st.turn}
  return x}
// 밖에서 온 판은 모양을 꼼꼼히 확인하고 받는다
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,ids=a=>Array.isArray(a)&&a.length<=106&&a.every(t=>int(t,0,105));
const okTable=t=>Array.isArray(t)&&t.length<=60&&t.every(s=>ids(s)&&s.length&&s.length<=26)&&new Set(t.flat()).size==t.flat().length;
function okState(s){try{
  if(!s||typeof s.id!='string'||!['lobby','play','over'].includes(s.ph)||!int(s.term,0,1e9)||!int(s.v,0,1e9)||typeof s.host!='string'||!int(s.no,0,1e6)||!int(s.pass,0,9)||!int(s.rd,0,1e6))return false;
  if(!Array.isArray(s.seats)||s.seats.length>4||!s.seats.every(q=>q&&(q.i===null||typeof q.i=='string')&&typeof q.n=='string'&&q.n.length<=12&&int(q.b,0,5)&&(s.ph=='lobby'||ids(q.r)&&Number.isFinite(q.t))))return false;
  const o=s.opt;if(!o||!int(o.lim,0,600)||!int(o.bots,0,3)||!int(o.lv,1,5)||!s.ack||typeof s.ack!='object')return false;
  if(s.ph=='lobby')return true;
  if(s.seats.length<2||!int(s.turn,0,s.seats.length-1)||!okTable(s.tb)||!ids(s.pool))return false;
  if(s.ph=='over'&&!int(s.win,0,s.seats.length-1))return false;
  const e=s.ev;if(!e||!['deal','play','draw','late','pass'].includes(e.k)||(e.k!='deal'&&!int(e.s,0,s.seats.length-1))||(e.k=='play'&&!ids(e.n)))return false;
  const all=[...s.tb.flat(),...s.pool,...s.seats.flatMap(q=>q.r)];return all.length==106&&new Set(all).size==106}catch{return false}}
const newer=(a,b)=>!b||a.term!=b.term&&a.term>b.term||a.term==b.term&&(a.v>b.v||a.v==b.v&&a.host<b.host);
