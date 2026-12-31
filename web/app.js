{
const $=i=>document.getElementById(i);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('rumi.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('rumi.'+k,JSON.stringify(v))}catch{}}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const inClaude=!!window.claude?.use;
/*SECP*/
/*NET*/
/*CORE*/
/*QR*/
const opt=Object.assign({sort:'color',shape:true,sound:true,music:false,buzz:true,chat:true,skin:'najeon',tile:'tile',live:true},store.get('opt',{}));
const cfg=Object.assign({bots:2,hand:14,lv:3,lim:0,hint:1,easy:0},store.get('cfg',{}));
// 저장값이 망가졌어도 게임은 열려야 한다
for(const[k,v,d]of[['bots',[0,1,2,3],2],['hand',[7,10,14],14],['lv',[1,2,3,4,5],3],['lim',[0,60,120],0]])if(!v.includes(cfg[k]))cfg[k]=d;
if(!['najeon','jogak','maru','dalbam'].includes(opt.skin))opt.skin='najeon';if(!['tile','baekja','ok','odong'].includes(opt.tile))opt.tile='tile';
const anon=10+Math.random()*90|0;let nick=store.get('nick','')||_`손님${anon}`;

// ───────── 계산 일꾼 ─────────
const JOBS={think:(a)=>think(...a),best:([tb,r,o])=>best(tb,r,o)};
function best(tb,r,o){if(!o){const x=opening(r);return x&&x.used.length?{used:x.used,sets:[...tb,...x.sets],fresh:x.sets,old:[]}:null}const x=tidy(tb,r);return x?.used.length?{used:x.used,sets:x.sets,fresh:x.fresh,old:x.old}:null}
let wk=null,wn=0;const wq=new Map;
try{wk=new Worker(URL.createObjectURL(new Blob([$('rules').textContent,best+`;const JOBS={think:a=>think(...a),best:([t,r,o])=>best(t,r,o)};onmessage=e=>postMessage([e.data[0],JOBS[e.data[1]](e.data[2])])`],{type:'text/javascript'})));
  wk.onmessage=e=>{const f=wq.get(e.data[0]);wq.delete(e.data[0]);f?.[0](e.data[1])};wk.onerror=()=>{wk=null;for(const[r,j,a]of wq.values())r(JOBS[j](a));wq.clear()}}catch{wk=null}
const calc=(j,a)=>wk?new Promise(r=>{wq.set(++wn,[r,j,a]);wk.postMessage([wn,j,a])}):new Promise(r=>setTimeout(()=>r(JOBS[j](a)),30));

// ───────── 상태 ─────────
// N: 테이블(혼자 둘 때는 net이 null). H: 지나온 차례. D: 내가 이번 차례에 옮겨 놓은 모습. T: 강의
let me='',N=null,H=[],D=null,T=null,view=null,sel=new Set,note='',HN=null,screen='home',rackOrder=[],snap=[],shownBest=null;
const S=()=>T?T.st:N?.st,my=()=>{const s=S();return s?s.seats.findIndex(q=>q.i===me):-1};
const isTurn=()=>{const s=S();return!!s&&s.ph=='play'&&view==null&&s.turn===my()&&!N?.wait};
const touched=()=>D&&D.tb.map(s=>[...s].sort().join()).sort().join('|')!=S().tb.map(s=>[...s].sort().join()).sort().join('|');

// ───────── 테이블 ─────────
function openTable(name,net){closeTable();N={name,net:null,solo:!net,P:{id:me,n:nick,t:Date.now(),e:cfg.easy,v:face0},born:Date.now(),st:null,cnt:Date.now()%1e9,t0:0,alone:0};H=[];D=null;view=null;snap=[];net&&net(N);N.iv=setInterval(pull,500)}
function closeTable(){if(!N)return;clearInterval(N.iv);N.net?.close();N=null}
const alive=()=>{const m=new Map(N.net?.peers()||[]);m.set(me,N.P);return m};
const hosting=()=>N?.st?.host===me;
function pull(){if(!N)return;const n=N,ps=alive();
  if(n.net){const up=n.net.up;if(up&&!n.t0)n.t0=Date.now();if(!up)n.t0=0;
    for(const p of ps.values())if(p.id!==me&&p.st&&p.st!==n.st&&p.st.host===p.id&&newer(p.st,n.st)&&okState(p.st))adopt(p.st,p.left);
    if(up)n.down=0;else{n.down=n.down||Date.now();if(screen=='home')home();else if(screen=='game'&&!T){drawWho();say()}return}
    if(n.wait&&Date.now()-n.wait>9000){n.wait=0;draw()}
    if(!n.st||!ps.has(n.st.host)){                                             // 방장이 없다: 가장 먼저 온 사람이 이어받는다
      n.lost??=Date.now();const first=[...ps.values()].sort((a,b)=>(+a.t||0)-(+b.t||0)||(a.id<b.id?-1:1))[0];
      if(Date.now()-n.lost>(n.net.claimWait||2600)&&Date.now()-n.t0>(n.net.claimWait||2600)&&first.id===me){n.lost=null;const o=n.st||saved(n.name)||lobby(cfg);put({...o,term:(o.term||0)+1,v:(o.v||0)+1,host:me})}}
    else n.lost=null}
  if(hosting())lead();chat(ps);if(screen=='home')home();else{drawWho();if(screen=='game'&&!T&&n.st?.ph=='play'&&canNudge()&&!n.nud){n.nud=1;drawActs()}}}
const saved=t=>{const s=store.get('tbl.'+t,null);return s&&Date.now()-s.at<18e5&&okState(s.st)&&s.st.seats.some(q=>q.i===me)?s.st:null};
function publish(){if(!N)return;N.P.st=hosting()&&N.net?N.st:undefined;N.P.left=N.dl?Math.max(0,Math.round((N.dl-Date.now())/1000)):undefined;N.net?.set({...N.P})}
// 새 판을 받아들인다(내가 방장이면 내가 만든 판도 이리로 온다)
function put(st){adopt(st);publish()}
function adopt(st,leftSec){const o=N.st;N.st=st;const nw=!o||o.id!=st.id,mv=nw||o.no!=st.no;
  if(mv){N.nud=0;N.at=Date.now();N.dl=st.ph=='play'&&st.opt.lim?Date.now()+1000*(leftSec??st.opt.lim):0;N.wait=0}
  if(nw){N.uh=N.uu=0;H=[];rackOrder=[];snap=[];view=null;$('end').hidden=true}
  if(st.ph!='lobby'&&mv){const k=my();H.push({no:st.no,ev:st.ev,tb:st.tb,r:k<0?[]:st.seats[k].r,o:k<0?0:st.seats[k].o});if(H.length>400)H.shift();fresh(o,st,nw)}
  if(N.solo)store.set('solo',{st,H,snap,uh:N.uh,uu:N.uu});else store.set('tbl.'+N.name,{st,at:Date.now()});
  if(st.ph=='lobby'){if(N.P.out){N.P.out=undefined;publish()}if(screen=='game'&&!T){go('home')}else home()}else if(screen!='course'&&!T){if(screen=='game')draw();else if(!o||nw&&my()>=0)go('game');else home()}
  if(st.ph=='over'&&mv&&o)finish()}
// 하고 싶은 일을 쪽지에 적는다
function act(k,x={}){if(!N?.st)return;N.P.in={k,n:++N.cnt,g:N.st.id,no:N.st.no,...x};if(hosting())lead();publish()}

const STUCK=window.__stuck||120000;
function lead(){let st=N.st,ch=false;const n=N,ps=alive(),has=q=>q.i!=null&&ps.has(q.i);const mod=x=>{st={...st,...x};ch=true};
  for(const p of ps.values()){const a=p.in;if(!a||typeof a!='object'||!Number.isInteger(a.n)||a.n<=(st.ack[p.id]||0))continue;mod({ack:{...st.ack,[p.id]:a.n}});
    const k=st.seats.findIndex(q=>q.i===p.id),nm=name(p);if(a.g!==st.id)continue;
    if(st.ph=='play'&&k===st.turn&&a.no===st.no&&(a.k=='play'||a.k=='draw')){if(a.k=='play'&&!okTable(a.tb))continue;const r=step(st,{k:a.k,tb:a.tb});if(!r.why)mod(r)}
    else if(a.k=='opt'&&st.ph!='play'){const o={...st.opt,...a.o};if(int(o.lim,0,600)&&int(o.bots,0,3)&&int(o.lv,1,5))mod({opt:{lim:o.lim,bots:o.bots,lv:o.lv,hint:o.hint?1:0,hand:[7,10,14].includes(o.hand)?o.hand:14}})}
    else if(a.k=='go'&&st.ph!='play'&&(k>=0||st.ph=='over')){const s=party(st,ps);if(s.length>1)mod(deal(st,s,st.rd?(st.f||0)+1:Math.random()*s.length|0)),mod({f:st.turn})}
    // 앉기: 내가 비운 자리 > 원래 컴퓨터 자리 > 남이 비운 자리
    else if(a.k=='sit'&&st.ph=='play'&&k<0){const f=g=>st.seats.findIndex(q=>q.i==null&&g(q)),b=[f(q=>q.was===p.id),f(q=>!q.was),f(()=>1)].find(x=>x>=0);if(b!=null)mod({seats:st.seats.map((q,i)=>i==b?{...q,i:p.id,n:nm,v:vis(p),b:0,t:q.was===p.id?q.t:0,e:p.e?1:0,o:p.e?1:q.o,was:undefined}:q)})}
    // 혼자 나가기: 자리는 컴퓨터가 맡고 판은 이어진다
    else if(a.k=='leave'&&st.ph=='play'&&k>=0){n.think='';mod({seats:st.seats.map((q,i)=>i==k?{...q,i:null,b:3,was:p.id}:q)})}
    // 오래 멈춘 차례는 컴퓨터가 한 번 대신 둔다
    else if(a.k=='nudge'&&st.ph=='play'&&k>=0&&k!==st.turn&&a.no===st.no&&Date.now()-n.at>STUCK-3000)n.force=st.id+st.no
    else if(a.k=='home'&&st.ph!='lobby'&&(k>=0||!st.seats.some(has)))mod({...lobby(st.opt),ack:st.ack})}
  if(n.net){
    if(st.ph=='lobby'){const keep=st.seats.filter(has).map(q=>q.i),add=[...ps.values()].filter(p=>!keep.includes(p.id)).sort((a,b)=>a.t-b.t).map(p=>p.id),l=[...keep,...add].slice(0,4).map(i=>({i,n:name(ps.get(i)),b:0,v:vis(ps.get(i)),e:ps.get(i).e?1:0}));
      if(JSON.stringify(l)!=JSON.stringify(st.seats))mod({seats:l})}
    else if(!st.seats.some(has)){n.alone=n.alone||Date.now();if(Date.now()-n.alone>15000){mod({...lobby(st.opt),ack:{}});n.alone=0}}else n.alone=0}
  if(Object.keys(st.ack).length>24)mod({ack:Object.fromEntries(Object.entries(st.ack).filter(([k])=>ps.has(k)))});
  if(ch)put({...st,v:n.st.v+1});
  st=n.st;if(st.ph!='play')return;const q=st.seats[st.turn],key=st.id+st.no;
  if(n.dl&&Date.now()>n.dl+1500&&has(q)&&!q.b)return put({...step(st,{k:'late'}),v:st.v+1});
  if((q.i==null||!has(q)||n.force==key)&&n.think!=key){n.think=key;const t=Date.now(),R=st.seats.filter(z=>z!=q).map(z=>z.r.length);
    calc('think',[st.tb,q.r,q.o,q.b||3,R]).then(m=>setTimeout(()=>{if(N!=n||!hosting()||n.st.id+n.st.no!=key)return;const w=n.st.seats[n.st.turn];if(w.i!=null&&alive().has(w.i)&&n.force!=key){n.think='';return}
      let r=m?step(n.st,{k:'play',tb:m.table}):null;if(!r||r.why)r=step(n.st,{k:'draw'});put({...r,v:n.st.v+1})},Math.max(0,(window.__fast?20:opt.quick?450:1100+Math.random()*700+(m?500:0))-(Date.now()-t))))}}
// 컴퓨터 이름은 판에는 한국어 원래 이름으로 적고, 보는 사람의 말로 옮겨 보여 준다
const GUEST='손님',GN=/^(?:손님|Guest |ゲスト|访客|訪客|Invitado )(\d\d)$/,nm=q=>{const g=GN.exec(q.n);return g?_('손님{0}',g[1]):q.n===GUEST||q.i==null&&!q.was?_(q.n):q.n};
const vis=p=>int(p?.v,0,11)?p.v:0;
const name=p=>String(p?.n||GUEST).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').slice(0,12)||GUEST;
function party(st,ps){const old=st.seats.filter(q=>q.i!=null&&ps.has(q.i)&&!ps.get(q.i).out).map(q=>({i:q.i,n:name(ps.get(q.i)),v:vis(ps.get(q.i)),t:st.ph=='over'?q.t:0,e:ps.get(q.i).e?1:0})),inn=old.map(q=>q.i);
  for(const p of [...ps.values()].sort((a,b)=>a.t-b.t))if(!inn.includes(p.id)&&!p.out&&old.length<4)old.push({i:p.id,n:name(p),v:vis(p),t:st.ph=='over'?st.seats.find(q=>q.was===p.id)?.t||0:0,e:p.e?1:0});
  const nb=Math.max(old.length<2?1:0,Math.min(st.opt.bots,4-old.length)),bt=st.ph=='over'?st.seats.filter(q=>q.b&&!q.was):[];for(let i=0;i<nb;i++)old.push({i:null,n:BOTS[i],v:BOTV[i],b:st.opt.lv,t:bt[i]?.t||0});return old}

// ───────── 그림과 소리 ─────────
const SH=['<circle cx="7" cy="7" r="5"/>','<path d="M7 1.5 12.5 7 7 12.5 1.5 7z"/>','<path d="M2.3 2.3h9.4v9.4H2.3z"/>','<path d="M7 1.8 12.8 12H1.2z"/>'];
const JK=`<svg viewBox="0 0 50 50"><g stroke="#2a1420" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M14 38 9 43l6 .5L17 49l5-3.5 3 4 3-4 5 3.500 2-5.500 6-.5-5-5z" fill="#2f8f74"/><path d="M12.500 25c0 12 5 19 12.500 19s12.500-7 12.500-19z" fill="#fffaf0"/><path d="M12 27C11 20 9 18 5.500 21.500 2 14 8 6 16 8c5 1.500 8 6 9 11l0 8z" fill="#c4161c"/><path d="M38 27c1-7 3-9 6.500-5.500C48 14 42 6 34 8c-5 1.500-8 6-9 11l0 8z" fill="#1450b4"/><path d="M17.500 24C18 14 21 8 25 3.500 29 8 32 14 32.500 24z" fill="#f0b429"/><path d="M11 24.500q14-5 28 0v4.500q-14-5-28 0z" fill="#2f8f74"/><g fill="#f7d774"><circle cx="5.500" cy="23" r="3.500"/><circle cx="44.500" cy="23" r="3.500"/><circle cx="25" cy="4.300" r="3.500"/></g><path d="M18.800 35.600q6.200 1.800 12.400 0-1.600 6.200-6.200 6.200t-6.200-6.200z" fill="#c4161c" stroke-width="1"/></g><g fill="#2a1420"><ellipse cx="20" cy="30.800" rx="1.700" ry="2.300"/><ellipse cx="30" cy="30.800" rx="1.700" ry="2.300"/></g><circle cx="25" cy="33.600" r="2.200" fill="#e23b32"/><g fill="#f4a59a"><circle cx="17.300" cy="34.300" r="1.400"/><circle cx="32.700" cy="34.300" r="1.400"/></g></svg>`;
const ART=JSON.parse($('art').textContent),els=[],pos=[];
function blob(u){const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:'image/webp'}))}
const IMG={tile:ART.tile.map(blob),...Object.fromEntries(['najeon','jogak','maru','dalbam','baekja','ok','odong'].map(k=>[k,ART[k].map(blob)])),rack:blob(ART.rack)};
const face=t=>isJ(t)?`<span class="jk">${JK}</span>`:`<b>${num(t)}</b><i><svg viewBox="0 0 14 14" fill="currentColor">${SH[colr(t)]}</svg></i>`;
function dress(e,t){e.className='t '+(isJ(t)?'j':'c'+colr(t));e.style.setProperty('--tile',`url(${(IMG[opt.tile]||IMG.tile)[t%3]})`);e.innerHTML=face(t);e.setAttribute('aria-label',tname(t))}
function skin(){for(const e of[$('board'),$('salon')]){const a=IMG[opt.skin]||IMG.najeon,w=parseFloat(getComputedStyle(e).borderLeftWidth);e.style.borderImage=`url(${a[0]}) 60 / ${w}px round`;e.style.backgroundImage=`url(${a[1]})`}
  document.documentElement.style.setProperty('--rackimg',`url(${IMG.rack})`);document.body.classList.toggle('noshape',!opt.shape);document.querySelectorAll('.t i').forEach(i=>i.hidden=!opt.shape)}
let ac;
function tone(hz,a,l,d=0,type='sine'){try{ac??=new AudioContext;if(ac.state=='suspended')ac.resume();const t=ac.currentTime+d,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+l+.02)}catch{}}
function clack(n=1){if(!opt.sound)return;for(let i=0;i<Math.min(n,6);i++){const v=.92+Math.random()*.16,d=i*.07;try{ac??=new AudioContext;const b=ac.createBuffer(1,1200,ac.sampleRate),x=b.getChannelData(0);for(let j=0;j<1200;j++)x[j]=(Math.random()*2-1)*Math.exp(-j/90);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=4200*v;f.Q.value=2;g.gain.value=.8;s.connect(f).connect(g).connect(ac.destination);s.start(ac.currentTime+d)}catch{}tone(1750*v,.12,.04,d);tone(720*v,.14,.06,d)}}
const chime=()=>{if(opt.sound){tone(660,.12,.25);tone(880,.12,.35,.12)}if(opt.buzz)try{navigator.vibrate?.(60)}catch{}};
const fanfare=w=>{if(opt.sound)(w?[523,659,784,1047]:[440,392,330]).forEach((h,i)=>tone(h,.13,.4,i*.13,'triangle'))};

// ───────── 배치 ─────────
// 묶음의 자리는 앞서 놓였던 순서를 따라가게 맞춘다
let lastTb=[];
function align(tb){const w=new Map;lastTb.forEach((s,i)=>s.forEach(t=>w.set(t,i)));
  const k=tb.map((s,i)=>{const c={};let b=-1,m=0;for(const t of s){const j=w.get(t);if(j!=null){c[j]=(c[j]||0)+1;if(c[j]>m){m=c[j];b=j}}}return[b<0?1e3+i:b,m,i]});
  return k.sort((a,b)=>a[0]-b[0]||b[1]-a[1]||a[2]-b[2]).map(x=>tb[x[2]])}
const bySort=(a,b)=>isJ(a)||isJ(b)?isJ(a)-isJ(b)||a-b:opt.sort=='num'?num(a)-num(b)||colr(a)-colr(b)||a-b:colr(a)-colr(b)||num(a)-num(b)||a-b;
function arrange(r){if(opt.sort!='free')return[...r].sort(bySort);const h=new Set(r);rackOrder=rackOrder.filter(t=>h.has(t));const k=new Set(rackOrder);return rackOrder=[...rackOrder,...r.filter(t=>!k.has(t)).sort(bySort)]}
function draft(){const s=S();if(!s||s.ph=='lobby')return;const k=my(),key=s.id+'/'+s.no+'/'+k;if(D?.key==key)return;const tb=align(s.tb);D={key,tb,r:k<0?[]:s.seats[k].r,hist:[]};lastTb=tb;sel.clear();HN=null}
// 지금 보여 줄 판
function scene(){const s=S();if(!s||s.ph=='lobby')return{tb:[],r:[]};
  if(shownBest)return{tb:shownBest.sets,r:shownBest.r,past:1,mark:new Set(shownBest.used)};
  if(view!=null){const h=H[view];return{tb:h.tb,r:h.r,past:1,mark:new Set(h.ev.k=='play'?h.ev.n:[])}}
  draft();if(isTurn()||N?.wait)return{tb:D.tb,r:D.r,mark:N?.wait?new Set:new Set(s.ev?.k=='play'?s.ev.n:[])};
  // 다른 사람이 옮기는 모습을 그대로 비춘다
  const q=s.seats[s.turn],p=!T&&s.ph=='play'&&q.i&&opt.live?N.net?.peers().get(q.i):null;
  if(p?.dr&&p.dr.g===s.id&&p.dr.no===s.no&&okTable(p.dr.tb)){const f=p.dr.tb.flat(),h=new Set(f),tb=new Set(s.tb.flat()),ok=new Set(q.r);if([...tb].every(t=>h.has(t))&&f.every(t=>tb.has(t)||ok.has(t)))return{tb:p.dr.tb,r:D.r,live:1,mark:new Set}}
  return{tb:D.tb,r:D.r,mark:new Set(s.ev?.k=='play'?s.ev.n:[])}}
let zones=[],box={};
function flow(ns,W,H,max){let lo=8,hi=max,o=null;const run=w=>{const g=w*.42,rh=w*1.333+w*.34,out=[];let x=0,y=0;for(const n of ns){const L=n*w;if(x&&x+L>W){x=0;y+=rh}out.push([x,y,L]);x+=L+g}return[y+rh-w*.3<=H&&ns.every(n=>n*w<=W),out,w,y+rh]};
  for(let i=0;i<13;i++){const m=(lo+hi)/2,r=run(m);if(r[0]){lo=m;o=r}else hi=m}return o||run(8)}
let ghosts=0;
function layout(sc){const P=$('play').getBoundingClientRect(),b=$('board').getBoundingClientRect(),k=$('rack').getBoundingClientRect(),bw=parseFloat(getComputedStyle($('board')).borderLeftWidth);
  const flat=k.height<100,B={x:b.left-P.left+bw+6,y:b.top-P.top+bw+7,w:b.width-2*bw-12,h:b.height-2*bw-12},rp=k.height<100?4:9,R={x:k.left-P.left+10,y:k.top-P.top+rp,w:k.width-20,h:k.height-2*rp};box={B,R};
  const can=isTurn()&&!sc.past,ns=sc.tb.map(s=>s.length);if(can)ns.push(3);
  const[,f,w,hh]=flow(ns,B.w,B.h,P.width<600?46:flat?44:P.width<800?64:P.width<1000?72:84),dy=Math.max(0,(B.h-hh)/2)*(sc.tb.length<4?.6:.25),at=new Map;zones=[];
  sc.tb.forEach((s,i)=>{const[x,y,L]=f[i];zones.push({i,x:B.x+x,y:B.y+dy+y,w:L,h:w*1.333,s});s.forEach((t,j)=>at.set(t,[B.x+x+j*w,B.y+dy+y,w/60,2+i]))});
  if(can){const[x,y,L]=f.at(-1);zones.push({i:-1,x:B.x+x,y:B.y+dy+y,w:L,h:w*1.333,s:[]})}
  // 손패: 줄 수는 타일이 가장 커지는 쪽으로
  const r=arrange(sc.r);let g=null;for(let rows=1;rows<=4;rows++){const per=Math.max(flat?12:7,Math.ceil(r.length/rows)),s=Math.min(R.w/(per*1.05),R.h/rows/1.42,P.width<600?54:P.width<800?66:P.width<1000?74:88);if(!g||s>g.s)g={s,rows,per}}
  const rh=g.s*1.42,x0=R.x+(R.w-Math.min(r.length,g.per)*g.s*1.05)/2,y0=R.y+Math.max(0,(R.h-Math.ceil(r.length/g.per)*rh)/2);
  r.forEach((t,i)=>at.set(t,[x0+(i%g.per)*g.s*1.05,y0+(i/g.per|0)*rh,g.s/60,1,i]));box.g={...g,x0,y0,rh,r};return at}
const seatPt=k=>{const e=$('who').children[k];if(!e||T)return[$('play').clientWidth/2,-40];const P=$('play').getBoundingClientRect(),b=e.getBoundingClientRect();return[b.left-P.left+b.width/2-10,b.top-P.top+8]};
const TALK={big:['이 맛이지요!','한꺼번에 털었습니다','허허, 어떻습니까','판이 확 바뀌었네요'],one:['한 장 남았어요!','거의 다 왔습니다'],late:['끙…','안 보이네요','한 장 더 받아야겠네'],you:['우와, 잘하시네요','어이쿠, 많이 내셨네','한 수 배웠습니다']};
function chatter(st){if(!opt.chat||st.ph!='play')return;const e=st.ev,q=st.seats[e.s];if(!q)return;const put=(k,w)=>says.set('b'+k,{w:_(w[Math.random()*w.length|0]),till:Date.now()+3200});
  if(q.i==null&&!q.was){if(e.k=='play'&&q.r.length==1)put(e.s,TALK.one);else if(e.k=='play'&&e.n.length>5)put(e.s,TALK.big);else if(e.k=='draw'&&Math.random()<.07)put(e.s,TALK.late)}
  else if(e.k=='play'&&e.n.length>5){const b=st.seats.map((x,i)=>x.i==null&&!x.was?i:-1).filter(i=>i>=0);if(b.length)put(b[Math.random()*b.length|0],TALK.you)}}
let from=new Map,flT=0;
function flash(t,hot){const f=$('flash');f.textContent=t;f.className=hot?'hot':'';f.hidden=false;f.style.animation='none';void f.offsetWidth;f.style.animation='';clearTimeout(flT);flT=setTimeout(()=>f.hidden=true,1500)}
let lock=null;async function awake(on){try{if(on&&!lock&&!document.hidden){lock=await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null)}else if(!on&&lock){lock.release();lock=null}}catch{}}
function fresh(o,st,nw){from=new Map;if(nw){lastTb=[];if(st.no==1)clack(5);if(st.ph=='play'&&st.turn===my()&&!N.solo){chime();flash(_('내 차례'))}return}const e=st.ev;chatter(st);if(e.k=='play'){e.n.forEach(t=>from.set(t,e.s));if(e.s!==my())clack(e.n.length)}else if(e.s===my())clack();
  const w=st.seats[e.s];if(st.ph=='play'&&e.k=='play'&&e.s!==my()&&w.r.length==1){flash(_`${nm(w)} 한 장 남음`,1);if(opt.sound)tone(990,.1,.2,.2)}
  else if(st.ph=='play'&&st.turn===my()&&!N.solo)flash(_('내 차례'));if(st.ph=='play'&&st.turn===my()&&!N.solo)chime()}
function drawTiles(){const sc=scene(),at=layout(sc),turn=isTurn()&&!sc.past,new_=[],mineOld=S()?new Set(S().seats[my()]?.r||[]):new Set,tb0=new Set(sc.tb.flat());
  for(let t=0;t<106;t++){const p=at.get(t),e=els[t];if(!p){if(pos[t]){e.hidden=true;pos[t]=null}continue}
    const on=tb0.has(t),c=['t',isJ(t)?'j':'c'+colr(t)];if(turn)c.push('can');else if(!on&&!sc.past)c.push('can');if(sel.has(t))c.push('sel');else if(!on&&(HN?.st==1?HN.used.includes(t):turn&&glow?.key===D.key&&glow.used.includes(t)))c.push('tip');else if(turn&&on&&mineOld.has(t))c.push('fresh');else if(sc.mark?.has(t)&&on)c.push('last');
    if(dragging?.ids.includes(t)){c.push('drag');e.className=c.join(' ');continue}
    e.className=c.join(' ');e.style.zIndex=p[3];
    if(!pos[t]){const k=from.get(t),q=k!=null?seatPt(k):on?[p[0],p[1]-14]:[$('play').clientWidth/2,$('board').offsetTop+20];e.hidden=false;e.style.transition='none';e.style.transform=`translate(${q[0]}px,${q[1]}px) scale(${p[2]*.6})`;new_.push([e,p])}
    else e.style.transform=`translate(${p[0]}px,${p[1]}px) scale(${p[2]})`;pos[t]=p}
  if(new_.length){void $('play').offsetWidth;new_.forEach(([e,p],i)=>{e.style.transition='';e.style.transitionDelay=Math.min(i*25,300)+'ms';e.style.transform=`translate(${p[0]}px,${p[1]}px) scale(${p[2]})`;setTimeout(()=>e.style.transitionDelay='',600)})}
  const old=new Set((S()?.tb||[]).map(s=>[...s].sort().join()));
  $('sets').innerHTML=zones.map(z=>{const ok=z.i<0||meld(z.s),ch=turn&&z.i>=0&&!old.has([...z.s].sort().join()),c=z.i<0?'new':!ok&&(turn||sc.live)?'bad':ch?'good':'';
    return`<button class="set ${c}" data-z="${z.i}" ${turn?'':'tabindex="-1" disabled'} style="left:${z.x-3}px;top:${z.y-3}px;width:${z.w+6}px;height:${z.h+6}px;opacity:1" aria-label="${z.i<0?_('새 묶음 자리'):list(z.s.map(tname))}">${z.i<0?(z.h>44?_('새 묶음'):''):''}</button>`}).join('')}

// ───────── 화면 글자 ─────────
const pill=q=>`<span class="face">${faceSvg(vis(q))}</span>`;
function drawWho(){const s=S();if(!s||T||s.ph=='lobby'||screen!='game')return;const ps=alive(),h=view!=null?H[view]:null;
  const lim=s.opt.lim,lf=N.dl?Math.max(0,(N.dl-Date.now())/1000):0;
  $('who').className=['','','two','three','four'][s.seats.length];$('who').innerHTML=s.seats.map((q,k)=>{const off=q.i!=null&&!ps.has(q.i),on=s.ph=='play'&&k==s.turn,slow=on&&!lim&&!N.solo&&q.i!=null&&!off?(Date.now()-N.at)/60000|0:0,sy=says.get(q.i??'b'+k);
    return`<div class="p ${on?'on':''} ${s.ph=='play'&&q.r.length<3?'low':''}">${pill(q)}<span><b>${esc(q.i===me?_('나'):nm(q))}</b><small>${off?_('자리 비움'):q.was?_('컴퓨터가 대신'):slow?_`${slow}분째 생각 중`:q.o?(q.t||s.rd>1?_`${q.t}점`:_('등록함')):_('등록 전')}${q.e?' · '+_('쉬움'):''}</small></span><span class="n" aria-label="${_('남은 타일')}">${q.r.length}</span>${on&&lim?`<u class="${lf<10?'hurry':''}" style="transform:scaleX(${lf/lim})"></u>`:''}${sy&&sy.till>Date.now()?`<q>${esc(sy.w||_(SAY[sy.t]))}</q>`:''}</div>`}).join('')}
const setName=s=>{const m=meld(s);if(!m)return list(s.map(tname));const r=m.tiles.findIndex(t=>!isJ(t));if(m.k=='run'){const a=num(m.tiles[r])-r;return _('_run',_(CN[colr(m.tiles[r])]),a,a+s.length-1)}return _`숫자 ${num(m.tiles[r])} 묶음`};
const bat=w=>{const c=w.at(-1);return/\d/.test(c)?[1,1,0,1,0,0,1,1,1,0][c]:(c.charCodeAt(0)-44032)%28>0},J=(w,a,b)=>LANG=='ko'?w+(bat(w)?a:b):w;
// 바뀐 묶음을 어디서 온 타일로 만들었는지 말해 준다
function tell(tb,used,sets){const U=new Set(used),src=new Map;tb.forEach((s,i)=>s.forEach(t=>src.set(t,i)));const out=[];
  for(const s of sets){const a=s.filter(t=>U.has(t)),o=s.filter(t=>!U.has(t));if(!o.length){out.push(_`손패만으로 ${J(setName(s),'을','를')} 만듭니다.`);continue}
    const g={};o.forEach(t=>(g[src.get(t)]??=[]).push(t));const k=Object.keys(g);
    if(k.length==1&&g[k[0]].length==tb[k[0]].length)out.push(a.length?_`판의 ${setName(tb[k[0]])}에 ${J(list(a.map(tname)),'을','를')} 붙입니다.`:'');
    else out.push(k.map(i=>g[i].length==tb[i].length?_`${setName(tb[i])} 전체`:_`${setName(tb[i])}에서 ${list(g[i].map(tname))}`).join(' + ')+(a.length?' + '+_`손패 ${list(a.map(tname))}`:'')+' → '+setName(s)+_('_end'))}
  const o=out.filter(Boolean).map(x=>x[0].toUpperCase()+x.slice(1));return o.length>3?[_`판을 크게 고쳐 묶음 ${sets.length}개를 새로 맞췄습니다.`]:o}
function state(){                                                              // 지금 옮겨 놓은 모습에 대한 안내
  const s=S(),q=s.seats[my()],c=check(s.tb,q.r,q.o,D.tb);if(c.ok)return T?_`${c.used.length}장을 냈습니다. 확인을 누르세요.`:_`${c.used.length}장을 냈습니다. 차례 끝내기를 누르세요.`;
  const used=D.tb.flat().filter(t=>q.r.includes(t));if(!used.length)return _('판만 바꿨습니다. 손패를 한 장 이상 내거나 처음으로 되돌리세요.');
  return _(c.why,...c.a||[])}
function say(){const s=S();let t='';if(!s||s.ph=='lobby')return;const e=s.ev;
  if(!T&&N.net&&!N.net.up&&N.down&&Date.now()-N.down>1500)t=_('연결이 끊겨 다시 잇고 있습니다…');
  else if(note)t=note;else if(shownBest)t=_('이렇게 낼 수 있었습니다.');
  else if(view!=null)t=sent(_`${view}번째 차례.`,evText(H[view],s),H[view].miss?_`${H[view].miss}장을 더 낼 수 있었습니다.`:'');
  else if(T)t=touched()?state():T.idle||_('타일을 끌어다 놓거나, 눌러서 고른 뒤 놓을 곳을 누르세요.');
  else if(s.ph=='over')t=s.win===my()?_('이겼습니다!'):_`${J(nm(s.seats[s.win]),'이','가')} 이겼습니다.`;
  else if(N.wait)t=_('보내는 중입니다…');
  else if(isTurn()){if(touched())t=state();else{const pre=e.k=='play'&&e.s!==my()?_`${nm(s.seats[e.s])}: ${e.n.length}장 냄.`:'';const q=s.seats[my()];t=sent(pre,q.e?glow?.key===D.key&&!glow.wait?glow.used.length?_('내 차례입니다. 파란 테두리 타일을 낼 수 있습니다.'):_('내 차례입니다. 낼 타일이 없으니 한 장 뽑으세요.'):_('내 차례입니다.'):q.o?_('내 차례입니다.'):_('내 차례입니다. 첫 등록은 손패만으로 합이 30 이상이어야 합니다.'))}}
  else{const q=s.seats[s.turn];t=sent(my()<0?_('구경하고 있습니다.'):'',e.k=='deal'?'':evText({ev:e},s),q.i==null?_`${J(nm(q),'이','가')} 생각하고 있습니다…`:_`${nm(q)} 차례입니다.`)}
  const y=$('say');if(y.textContent===t&&y.offsetWidth===y._w&&y.offsetHeight===y._h)return;y.textContent=t;y.style.fontSize=y.style.lineHeight='';y._w=y.offsetWidth;y._h=y.offsetHeight;
  for(let f=parseFloat(getComputedStyle(y).fontSize);y.scrollHeight>y.clientHeight+3&&f>10.5;){f-=.5;y.style.fontSize=f+'px';y.style.lineHeight=1.15}}          // 긴 안내는 줄여서라도 다 보이게

const said=(mine,k,...a)=>_(mine&&DICT[LANG][k+'@나']?k+'@나':k,...a);
function evText(h,s){const e=h.ev;if(e.k=='deal')return _('타일을 나눠 받은 장면입니다.');const q=s.seats[e.s],m=q.i===me,w=m?_('나'):nm(q);if(e.k=='play'){const l=list(e.n.map(tname).slice(0,6));return e.n.length>6?said(m,'{0}: {1} 등 {2}장 냄.',w,l,e.n.length):said(m,'{0}: {1} 냄.',w,l)}return said(m,e.k=='late'?'{0}: 시간이 다 되어 한 장 뽑음.':e.k=='draw'?'{0}: 한 장 뽑음.':'{0}: 넘김.',w)}
const missOf=i=>H[i]?.miss??0;
function drawSide(){const s=S();if(T||!s||s.ph=='lobby')return;const cur=view??H.length-1;
  $('log').innerHTML=H.map((h,i)=>{const e=h.ev;if(e.k=='deal')return`<button data-i="${i}" class="${i==cur?'cur':''}"><span>0</span>${_('시작')}</button>`;return`<button data-i="${i}" class="${i==cur?'cur':''}"><span>${h.no-1}</span>${esc(s.seats[e.s].i===me?_('나'):nm(s.seats[e.s]))} · ${e.k=='play'?_`${e.n.length}장 냄`:e.k=='pass'?_('넘김'):e.k=='late'?_('시간 넘김'):_('뽑음')}${missOf(i)?`<em>${_`${missOf(i)}장 더 가능`}</em>`:''}</button>`}).join('');
  const c=$('log').querySelector('.cur');if(c)$('log').scrollTop=c.offsetTop-90;
  document.querySelectorAll('#nav button').forEach(b=>b.disabled=/first|prev/.test(b.dataset.n)?cur<1:view==null);
  $('review').hidden=s.ph!='over'||my()<0;
  const h=view!=null?H[view]:null,w=$('why');w.hidden=!(h&&h.miss!=null);if(h&&h.miss!=null){w.firstChild.textContent=h.miss?sent(h.ev.k=='play'?_`손패 ${h.best.used.length}장을 낼 수 있었는데 ${h.ev.n.length}장만 냈습니다.`:_`손패 ${h.best.used.length}장을 낼 수 있었는데 한 장을 뽑았습니다.`,...tell(H[view-1].tb,h.best.used,h.best.fresh)):h.ev.k=='play'?_('낼 수 있는 만큼 모두 냈습니다.'):_('낼 수 있는 타일이 없던 차례입니다.');$('seeBest').hidden=!h.miss;$('seeBest').textContent=shownBest?_('실제 장면 보기'):_('이렇게 낼 수 있었습니다');$('nextMiss').disabled=nextMiss()<0}}
const canNudge=()=>{const s=S(),q=s.seats[s.turn];return !T&&!N.solo&&s.ph=='play'&&my()>=0&&s.turn!==my()&&!s.opt.lim&&q.i!=null&&alive().has(q.i)&&Date.now()-N.at>STUCK};
const canSit=()=>{const s=S();return s.ph=='play'&&my()<0&&s.seats.some(q=>q.i==null)};
function drawActs(){const s=S();if(!s||s.ph=='lobby')return;const t=isTurn(),ch=t&&touched(),q=s.seats[my()],m=$('main1');
  $('sort').disabled=false;$('sort').textContent=opt.sort=='color'?_('색 순서'):opt.sort=='num'?_('숫자 순서'):_('내 순서');
  $('undo').disabled=!(t&&D.hist.length)&&!(!T&&N.solo&&snap.length&&(t||s.ph=='over')&&view==null);$('undo').textContent=t&&!D.hist.length&&!T&&N.solo&&snap.length?_('한 차례 무르기'):_('되돌리기');
  $('reset').disabled=!ch;$('hint').hidden=false;$('reset').textContent=_('처음으로');$('hint').disabled=!t||!T&&!N.solo&&!s.opt.hint;$('hint').textContent=HN?.st==1?_('이렇게 놓기'):T?.pz?_('답 보기'):_('훈수');
  if(T){m.textContent=T.ok||!T.goal?T.daily?_('끝내기'):_('다음'):_('확인');m.disabled=!T.ok&&T.goal&&!(ch&&check(s.tb,q.r,q.o,D.tb).ok);return}
  // 지난 차례를 볼 때는 같은 단추로 앞뒤를 넘긴다
  if(view!=null){const h=H[view];$('sort').textContent=_('이전');$('undo').textContent=_('다음');$('undo').disabled=false;$('sort').disabled=view<1;$('reset').textContent=shownBest?_('실제 장면'):_('가능했던 수');$('reset').disabled=!h.miss;$('hint').textContent=_('다음 놓친 차례');$('hint').disabled=nextMiss()<0;m.textContent=_('지금 판으로');m.disabled=false}
  else if(s.ph=='over'){m.textContent=_('결과 보기');m.disabled=false}
  else if(!t&&canNudge()){m.textContent=_('컴퓨터가 대신 두기');m.disabled=false}
  else if(!t){const c=canSit();m.textContent=c?_('컴퓨터 대신 앉기'):my()<0?_('구경 중'):_('기다리는 중');m.disabled=!c}
  else if(ch){m.textContent=_('차례 끝내기');m.disabled=!check(s.tb,q.r,q.o,D.tb).ok}
  else{m.textContent=s.pool.length?_`한 장 뽑기 ${s.pool.length}`:_('넘기기');m.disabled=false}}
// 쉬운 규칙: 내 차례가 오면 낼 수 있는 타일을 미리 알려 준다
let glow=null;function shine(){const s=S(),q=s.seats[my()];if(T||!q?.e||!isTurn()||glow?.key===D.key)return;const g=glow={key:D.key,used:[],wait:1};calc('best',[s.tb,q.r,q.o]).then(b=>{g.wait=0;g.used=b?.used||[];if(glow===g&&screen=='game')draw()})}
function emptyNote(){const s=S(),sc=D,e=$('boardX'),none=!T&&view==null&&!shownBest&&s.ph=='play'&&!s.tb.length&&!(sc?.tb.length);e.hidden=!none;if(none)e.innerHTML=`<b>${my()<0?_('아직 비어 있는 판'):isTurn()?s.seats[my()].o?_('먼저 내려놓아 보세요'):_('합이 30을 넘으면 내려놓기'):_('첫 등록을 기다리는 중')}</b>`}
function draw(){if(screen!='game')return;emptyNote();document.title=!T&&isTurn()&&!N.solo?'● '+_('내 차례')+' · '+_('루미'):_('루미');const s=S();if(!s||s.ph=='lobby')return;drawWho();drawTiles();shine();say();drawActs();drawSide()}

// ───────── 옮기기 ─────────
let dragging=null;
const pushHist=()=>D.hist.push({tb:D.tb.map(s=>[...s]),r:[...D.r]});
// 묶음을 가지런히: 맞는 배열이면 순서대로, 둘로 나누면 맞을 때는 나눈다
function neat(s){const m=meld(s);if(m)return[m.tiles];if(s.length>5){const r=solve(s,[]);if(r)return r.sets.map(x=>meld(x).tiles)}
  const js=s.filter(isJ),r=s.filter(t=>!isJ(t)).sort((a,b)=>num(a)-num(b)||colr(a)-colr(b));return[[...r,...js]]}
// 타일을 떼어 낸 자리: 줄 가운데가 비면 두 줄로 가른다
function cutOut(s,out){const m=meld(s);if(!m||m.k=='group')return[s.filter(t=>!out.has(t))];const o=[[]];for(const t of s)if(out.has(t))o.push([]);else o.at(-1).push(t);return o.filter(x=>x.length)}
function move(ids_,z,front){const q=S().seats[my()],own=new Set(q.r),mv=ids_.filter(t=>z!='rack'||own.has(t));
  if(!mv.length){note=z=='rack'?_('판에 있던 타일은 손으로 가져올 수 없습니다.'):'';return false}
  if(z=='rack'&&mv.every(t=>D.r.includes(t)))return false;
  if(!q.o&&mv.some(t=>!own.has(t))){note=_('첫 등록을 한 다음 차례부터 판의 타일을 옮길 수 있습니다.');return false}
  const tgt=typeof z=='number'&&z>=0?D.tb[z]:null;if(tgt&&mv.every(t=>tgt.includes(t))&&!(mv.length==1&&isJ(mv[0])))return false;
  pushHist();const out=new Set(mv),nt=[];D.tb.forEach(s=>{if(s===tgt){const rest=s.filter(t=>!out.has(t));nt.push(...neat(front?[...mv,...rest]:[...rest,...mv]))}else if(s.some(t=>out.has(t)))nt.push(...cutOut(s,out));else nt.push(s)});
  if(z=='rack')D.r=[...D.r,...mv];else{D.r=D.r.filter(t=>!out.has(t));if(!tgt)nt.push(...neat(mv))}
  D.tb=nt.filter(s=>s.length);lastTb=D.tb;sel.clear();note='';HN=null;clack();share();return true}
let shareT=0;function share(){if(T||!N?.net)return;clearTimeout(shareT);shareT=setTimeout(()=>{if(!N||!D)return;N.P.dr=isTurn()?{g:N.st.id,no:N.st.no,tb:D.tb}:undefined;publish()},150)}
const pt=e=>{const P=$('play').getBoundingClientRect();return[e.clientX-P.left,e.clientY-P.top]};
function zoneAt(x,y){const{B,R}=box;let b=null,bd=1e9;for(const z of zones){const dx=Math.max(z.x-x,0,x-z.x-z.w),dy=Math.max(z.y-y,0,y-z.y-z.h),d=Math.hypot(dx,dy);if(d<bd){bd=d;b=z}}
  if(b&&bd<13)return b;if(x>B.x-20&&x<B.x+B.w+20&&y>B.y-30&&y<B.y+B.h+12)return{i:-1,x:0,w:1};if(y>R.y-14&&y<R.y+R.h+12)return'rack';return null}
const tileAt=e=>{const b=e.target.closest?.('#tiles .t');return b?+b.dataset.t:null};
$('play').addEventListener('pointerdown',e=>{if(e.button||screen!='game'||!S()||view!=null||shownBest)return;const t=tileAt(e);if(t==null)return;const mine=D?.r.includes(t);if(!isTurn()&&!mine)return;
  const p=pt(e);dragging={t,ids:[],x:p[0],y:p[1],x0:p[0],y0:p[1],id:e.pointerId,go:false};try{$('play').setPointerCapture(e.pointerId)}catch{}});
$('play').addEventListener('pointermove',e=>{const d=dragging;if(!d||e.pointerId!=d.id)return;const[x,y]=pt(e);if(!d.go){if(Math.hypot(x-d.x0,y-d.y0)<7)return;d.go=true;d.ids=sel.has(d.t)?[...sel]:[d.t];d.ids.sort((a,b)=>a==d.t?-1:b==d.t?1:bySort(a,b));d.ids.forEach(t=>els[t].classList.add('drag'))}
  const sc=Math.max(pos[d.t][2],.6);d.ids.forEach((t,i)=>{els[t].style.transform=`translate(${x-30*sc+i*22*sc}px,${y-(e.pointerType=='mouse'?40:78)*sc}px) scale(${sc})`});
  const z=isTurn()?zoneAt(x,y-(e.pointerType=='mouse'?0:38*sc)):null;document.querySelectorAll('.set.aim').forEach(q=>q.classList.remove('aim'));if(z&&z!='rack')$('sets').querySelector(`[data-z="${z.i}"]`)?.classList.add('aim')});
function drop(e,cancel){const d=dragging;if(!d||e.pointerId!=d.id)return;dragging=null;if(!d.go){if(!cancel)tap(d.t);return}
  if(!cancel){const[x,y0]=pt(e),y=y0-(e.pointerType=='mouse'?0:38*Math.max(pos[d.t][2],.6)),z=zoneAt(x,y),r=y0>box.R.y-10?'rack':z;
    if(r=='rack'&&d.ids.every(t=>D.r.includes(t))){                            // 손패 안에서 순서 바꾸기
      const g=box.g,row=Math.max(0,Math.floor((y0-g.y0)/g.rh)),col=Math.round((x-g.x0)/(g.s*1.05)),rest=g.r.filter(t=>!d.ids.includes(t)),i=Math.max(0,Math.min(rest.length,row*g.per+Math.min(col,g.per)));rackOrder=[...rest.slice(0,i),...d.ids,...rest.slice(i)];opt.sort='free';store.set('opt',opt)}
    else if(isTurn()&&r)move(d.ids,r=='rack'?'rack':r.i,r!='rack'&&x<r.x+r.w/2)}
  draw()}
$('play').addEventListener('pointerup',e=>drop(e));$('play').addEventListener('pointercancel',e=>drop(e,true));
// 두 번 두드리면 알아서: 손패는 붙일 곳에 붙이거나 새 묶음으로, 이번에 낸 타일은 손으로
let last={t:-1,at:0};
function auto(t){const q=S().seats[my()],own=new Set(q.r);sel.clear();if(!D.r.includes(t)){if(own.has(t))move([t],'rack');return}
  let b=-1,m=0;D.tb.forEach((s,i)=>{if((q.o||s.every(x=>own.has(x)))&&meld([...s,t])&&s.length+1>m){m=s.length+1;b=i}});
  if(b<0)D.tb.forEach((s,i)=>{if(b<0&&s.length>=5&&(q.o||s.every(x=>own.has(x)))&&solve([...s,t],[]))b=i});
  if(b>=0)return move([t],b);const x=solve([t],D.r.filter(y=>y!=t),{w:()=>-1,jw:-9});if(x)return move([t,...x.used],-1);note=_`${J(tname(t),'은','는')} 바로 놓을 곳이 없습니다.`}
function tap(t){note='';const inR=D.r.includes(t);if(!isTurn()){return draw()}
  const now=Date.now(),twice=last.t==t&&now-last.at<380;last={t:twice?-1:t,at:now};if(twice){auto(t);return draw()}
  if(sel.size&&!sel.has(t)&&!inR){const z=D.tb.findIndex(s=>s.includes(t)),same=[...sel].every(x=>D.tb[z].includes(x));if(!same){move([...sel],z,false);return draw()}}
  if(!inR&&!S().seats[my()].o&&!S().seats[my()].r.includes(t)){note=_('첫 등록을 한 다음 차례부터 판의 타일을 옮길 수 있습니다.');return draw()}
  sel.has(t)?sel.delete(t):sel.add(t);if(sel.size==1)note=_('놓을 묶음이나 빈 곳을 누르세요. 두 번 두드리면 알아서 놓습니다.');draw()}
$('tiles').addEventListener('click',e=>{if(e.detail)return;const t=tileAt(e);if(t!=null)tap(t)});     // 글쇠로 누를 때
$('sets').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b||!isTurn())return;e.stopPropagation();if(sel.size){move([...sel],+b.dataset.z,false);draw()}});
$('board').addEventListener('click',()=>{if(isTurn()&&sel.size){move([...sel],-1);draw()}});
$('rack').addEventListener('click',()=>{if(!isTurn()||!sel.size)return;if([...sel].every(t=>D.r.includes(t)))sel.clear();else move([...sel],'rack');draw()});

// ───────── 단추 ─────────
$('acts').addEventListener('click',e=>{if(view==null||T)return;const f={sort:()=>show(view-1),undo:()=>view+1>H.length-1?$('main1').click():show(view+1),reset:()=>$('seeBest').click(),hint:()=>show(nextMiss())}[e.target.id];if(f){e.stopPropagation();f()}},true);
$('sort').onclick=()=>{opt.sort=opt.sort=='color'?'num':'color';store.set('opt',opt);draw()};
$('undo').onclick=()=>{note='';if(isTurn()&&D.hist.length){Object.assign(D,D.hist.pop());lastTb=D.tb;sel.clear();HN=null;share();return draw()}
  if(!T&&N.solo&&snap.length){N.uu=1;const s=snap.pop();H=H.filter(h=>h.no<=s.no);H.pop();N.think='';N.st={...N.st,no:-1};$('end').hidden=true;put({...s,v:N.st.v+1})}};
$('reset').onclick=()=>{pushHist();const s=S();D.tb=align(s.tb);D.r=s.seats[my()].r;lastTb=D.tb;sel.clear();note='';HN=null;share();draw()};
$('hint').onclick=async()=>{const s=S(),q=s.seats[my()];note='';if(HN?.st==1){pushHist();D.tb=align(HN.sets.map(x=>meld(x)?.tiles||x));D.r=q.r.filter(t=>!HN.used.includes(t));lastTb=D.tb;note=HN.txt;HN=null;clack(3);share();return draw()}
  if(!T)N.uh=1;const key=D.key;$('hint').disabled=true;const b=await calc('best',[s.tb,q.r,q.o]);if(D?.key!=key)return;if(T)T.peek=true;
  if(!b){note=q.o?_('지금 낼 수 있는 타일이 없습니다. 한 장 뽑으세요.'):_('아직 30을 채울 수 없습니다. 한 장 뽑으세요.');return draw()}
  if(touched()){pushHist();D.tb=align(s.tb);D.r=q.r;lastTb=D.tb;share()}sel.clear();
  HN={...b,st:1,txt:sent(...tell(s.tb,b.used,b.fresh))};note=sent(_`손패 ${b.used.length}장을 낼 수 있습니다. 파란 테두리 타일입니다.`,b.old.length?_`판의 묶음 ${b.old.length}개를 고쳐야 합니다.`:'');draw()};
$('main1').onclick=()=>{const s=S();if(T)return learnGo();if(view!=null){view=null;shownBest=null;note='';return draw()}if(s.ph=='over'){$('end').hidden=false;return}if(canSit())return act('sit');if(canNudge())return act('nudge');if(!isTurn())return;note='';sel.clear();HN=null;
  if(N.solo){snap.push(s);if(snap.length>60)snap.shift()}
  N.P.dr=undefined;if(touched()){const tb=D.tb.map(x=>[...x]);if(!hosting())N.wait=Date.now();act('play',{tb})}else{if(!hosting())N.wait=Date.now();act('draw')}if(N?.wait)draw()};
let prize=null;
function finish(){const s=N.st,w=s.win===my();fanfare(w);const id=s.id;prize=reward();setTimeout(()=>{if(N?.st?.id===id&&N.st.ph=='over'&&screen=='game'&&view==null){endBox();$('end').hidden=false}},900);
  if(my()>=0)keepGame()}
function endBox(){const s=N.st,sg=s.sg!=null&&STG[s.sg];$('endGo').textContent=sg?prize?.next&&(prize.b&1)?_('다음 고장으로'):_('다시 겨루기'):_('다음 판');$('endHome').textContent=sg?_('여행 지도'):_('로비로');
  $('endS').innerHTML=(sg&&prize?star3(prize.b)+`<ul class="goals">${prize.g.map((g,j)=>`<li class="${prize.b>>j&1?'on':''}">${STAR}${goalText(g)}</li>`).join('')}</ul>`:'')+(prize?.x?`<em>${_`경험치 +${prize.x}`}</em>`:'');$('end').querySelector('h2').textContent=s.win===my()?_('이겼습니다!'):_`${nm(s.seats[s.win])} 승리`;
  $('endp').textContent=s.seats[s.win].r.length?_('더 뽑을 타일이 없어 남은 합으로 가렸습니다.'):_('손패를 모두 냈습니다.');
  $('end').querySelector('ol').innerHTML=[...s.seats].sort((a,b)=>b.t-a.t).map(q=>`<li>${esc(q.i===me?_('나'):nm(q))}<span>${_`이번 판 ${(q.s>0?'+':'')+q.s}`}</span><b>${q.t}</b>${q.r.length?`<p aria-label="${_('남은 타일')}">${[...q.r].sort(bySort).map(t=>`<i class="${isJ(t)?'j':'c'+colr(t)}">${isJ(t)?_('조커'):num(t)}</i>`).join('')}</p>`:''}</li>`).join('');
  const c=$('fall');c.innerHTML='';if(s.win===my())c.innerHTML=Array.from({length:22},(_,i)=>{const t=Math.random()*104|0;return`<i class="c${colr(t)}" style="left:${(i*4.6+Math.random()*4)%98}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s;--r:${Math.random()*500-250|0}deg">${num(t)}</i>`}).join('')}
$('endGo').onclick=()=>{const g=N.st.sg;if(g!=null&&STG[g])return playStage(prize?.next&&(prize.b&1)?g+1:g);act('go')};$('endX').onclick=()=>$('end').hidden=true;$('endRev').onclick=()=>{$('end').hidden=true;review()};
$('endHome').onclick=()=>{if(N.st.sg!=null){closeTable();drawTrip();return go('trip')}N.solo?go('home'):act('home')};
const stepOut=()=>{N.P.out=1;N.P.dr=undefined;publish();go('home')};
$('quit').onclick=()=>{const s=S(),ps=alive();if(N.solo){if(s.sg!=null){closeTable();drawTrip();return go('trip')}return go('home')}if(my()<0)return stepOut();if(s.ph=='over')return act('home');
  const mates=s.seats.filter(q=>q.i!=null&&q.i!==me&&ps.has(q.i)).length;$('quitx').textContent=mates?_`다른 ${mates}명은 판을 이어 갑니다. 내 자리는 컴퓨터가 맡고, 돌아오면 다시 앉을 수 있습니다.`:_('함께 두는 사람이 없어서 나가면 판이 끝납니다.');$('leave').textContent=mates?_('나만 나가기'):_('판을 끝내고 나가기');$('stop').hidden=!mates;$('dquit').showModal()};
$('leave').onclick=()=>{const s=S(),ps=alive();$('dquit').close();if(!s||s.ph!='play')return;if(!s.seats.some(q=>q.i!=null&&q.i!==me&&ps.has(q.i)))return act('home');act('leave');stepOut()};
$('stop').onclick=()=>{$('dquit').close();act('home')};$('stay').onclick=()=>$('dquit').close();
// 돌아보기
async function review(){note=_('내 차례마다 낼 수 있던 타일을 찾고 있습니다…');draw();if(!await solveMine())return;
  note='';view=0;const n=nextMiss();if(n>0)show(n);else{view=null;note=_('낼 수 있는 타일을 한 번도 놓치지 않았습니다.');draw()}}
const nextMiss=()=>H.findIndex((h,i)=>i>(view??-1)&&h.miss);
function show(i){shownBest=null;note='';i=Math.max(0,Math.min(H.length-1,i));view=i==H.length-1&&!H[i].miss?null:i;lastTb=align(H[i].tb);sel.clear();$('end').hidden=true;draw()}
const drawer=o=>{$('side').classList.toggle('open',o);$('veil').hidden=!o};
$('menuB').onclick=()=>{drawer(true);drawSide()};$('sideX').onclick=$('veil').onclick=()=>drawer(false);
$('review').onclick=()=>{drawer(false);review()};$('nextMiss').onclick=()=>show(nextMiss());
$('seeBest').onclick=()=>{const h=H[view],p=H[view-1];shownBest=shownBest?null:{...h.best,r:p.r.filter(t=>!h.best.used.includes(t))};draw()};
$('log').onclick=e=>{const b=e.target.closest('[data-i]');if(b){drawer(false);show(+b.dataset.i)}};
$('nav').onclick=e=>{const n=e.target.dataset.n,c=view??H.length-1;if(n)show({first:0,prev:c-1,next:c+1,last:H.length-1}[n]),n=='last'&&(view=null,draw())};
addEventListener('keydown',e=>{if(screen!='game'||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key=='Escape'){drawer(false);sel.clear();note='';HN=null;$('talk').hidden=true;draw()}if(!T&&e.key=='ArrowLeft'&&(view??H.length-1)>0)show((view??H.length-1)-1);if(!T&&e.key=='ArrowRight'&&view!=null)show(view+1)});
// 한마디
const SAY=['안녕하세요!','잠깐만요','빨리요~','좋은 수네요!','아이고…','한 판 더!'],says=new Map;
$('talkB').onclick=()=>$('talk').hidden=!$('talk').hidden;
$('talk').onclick=e=>{const s=e.target.dataset.s;if(s==null)return;$('talk').hidden=true;N.P.say={t:+s,n:Date.now()};says.set(me,{t:+s,till:Date.now()+4500,n:N.P.say.n});publish();drawWho()};
function chat(ps){for(const p of ps.values()){const s=p.say;if(!s||!int(s.t,0,SAY.length-1))continue;const o=says.get(p.id);if(o?.n===s.n)continue;says.set(p.id,{t:s.t,n:s.n,till:o||Date.now()-s.n<9000?Date.now()+4500:0})}}

// ───────── 로비 ─────────
function go(s){screen=s;awake(s=='game');document.title=_('루미');if(s!='game')$('flash').hidden=true;drawer(false);document.body.classList.toggle('solo',!!N?.solo);document.body.classList.toggle('T',!!T);$('home').hidden=s!='home';$('main').hidden=s!='game';$('course').hidden=s!='course';$('trip').hidden=s!='trip';$('coach').hidden=!T;$('end').hidden=true;$('talk').hidden=true;note='';view=null;shownBest=null;
  if(s=='home'){if(N?.solo||!N)joinTable();drawMe();home()}else if(s=='game'){if(!T&&my()>=0&&!store.get('tips',0)&&N.st?.ph=='play'&&!Object.keys(done).length)setTimeout(()=>screen=='game'&&!T&&tipI<0&&guide(0),700);$('talkB').hidden=!!N?.solo;skin();draw()}scrollTo(0,0)}
const tableName=()=>/^#t-([a-z0-9]{3,16})$/.exec(location.hash)?.[1]||'main';
let room;
function joinTable(){const t=tableName();openTable(t,n=>{if(inClaude){if(room)n.net=new RoomNet(room,t,me,pull);else n.net={up:false,none:room===null,peers:()=>new Map,set(){},close(){}}}else {n.net=new OpenNet(t,me,pull)}n.net.set({...n.P})})}
const setSeg=(k,l)=>{$('setup').querySelector(`[data-k=${k}]`).innerHTML=l.map(([v,t])=>`<label><input type="radio" name="${k}" id="${k}-${v}" value="${v}">${t}</label>`).join('')};
function home(){if(screen!='home'||!N||N.solo)return;const n=N,s=n.st,ps=alive(),up=n.net.up,o=s?.opt||cfg,priv=n.name!='main',w=$('net');
  w.className=up?'on':'';const cnt=ps.size,bad=!up&&!n.net.none&&Date.now()-(n.down||n.born)>11000;
  w.textContent=n.net.none?_('이 화면에서는 함께 두기가 되지 않습니다. 로그인하고 열어 주세요.'):bad?(navigator.onLine===false?_('인터넷에 연결되어 있지 않습니다. 혼자 두기와 강의는 그대로 할 수 있습니다.'):_('다른 사람을 찾는 공개망에 닿지 않습니다. 회사나 학교 인터넷이 막는 경우가 있으니 휴대폰 데이터로 바꿔 보세요. 계속 다시 시도하고 있습니다.')):!up?_('연결하고 있습니다…'):!s?_('테이블을 살피고 있습니다…'):s.ph!='lobby'?_('판이 진행 중입니다.'):cnt>1?_`${cnt}명이 들어와 있습니다.`:_('지금은 혼자입니다. 주소를 보내 불러 보세요.');
  $('tblname').textContent=priv?_`우리끼리 테이블 ${n.name}`:_('함께 두기');
  const f=n.net.info?.();$('path').textContent=!f?'':cnt>1&&f.direct?_`${f.direct}명과 바로 이어짐`:f.up?_`찾는 곳 ${f.all}곳 중 ${f.up}곳 연결`:'';
  const L=s?.ph=='lobby'?s.seats:s?s.seats:[{i:me,n:nick}],bots=s&&s.ph!='lobby'?0:Math.max(L.length<2?1:0,Math.min(o.bots,4-L.length));if(!s&&L[0])L[0].v=face0;
  const h=Array.from({length:4},(x,k)=>{const q=L[k];if(q&&q.i!=null)return`<div class="seat in">${pill(q,k)}<span><b>${esc(nm(q))}</b><small>${ps.has(q.i)?[q.i===me?_('나'):q.e?'':_('들어옴'),q.e?_('쉬운 규칙'):''].filter(Boolean).join(' · '):_('자리 비움')}</small></span></div>`;
    if(q||k<L.length+bots)return`<div class="seat bot">${pill(q||{v:BOTV[k-L.length]})}<span><b>${esc(nm(q||{n:BOTS[k-L.length]}))}</b><small>${q?.was?_('컴퓨터가 대신 두는 중'):_(LEVELS[q?.b||o.lv].n)}</small></span></div>`;return`<div class="seat"><small>${_('빈자리')}</small></div>`}).join('');
  if($('seats').dataset.h!==h){$('seats').dataset.h=h;$('seats').innerHTML=h}
  const g=$('go');n.offer=bad||n.net.none;g.disabled=!n.offer&&(!up||!s||s.ph=='lobby'&&my()<0);g.textContent=n.offer?_('혼자 두기로 시작'):s&&s.ph!='lobby'?(my()>=0?_('판으로 돌아가기'):s.seats.some(q=>q.was===me)?_('다시 앉기'):_('들어가서 보기')):s&&my()<0&&up?_('자리가 찼습니다'):_('시작하기');
  for(const k of['bots','lv','lim','hand']){const r=$(`${k}-${o[k]}`);if(r&&!r.checked)r.checked=true}$('ohint').checked=!!o.hint;$('oeasy').checked=!!cfg.easy;
  $('first').hidden=!!Object.keys(done).length||!!store.get('games',[]).length;const dy=store.get('daily',{}),td=today();$('daily').lastChild.textContent=[dy[td]?_('오늘 것은 풀었습니다'):_('새 문제가 나왔습니다'),streak()?_`${streak()}일째`:''].filter(Boolean).join(' · ');const go_=openTo();$('tripS').textContent=_`${_(STG[go_].r)} ${_(STG[go_].n)} · 별 ${stars()}개`;
  const sv=store.get('solo',null),on=sv?.st?.ph=='play';$('solo').lastChild.textContent=on?_('두던 판이 있습니다'):_('컴퓨터와 한 판')}
$('setup').addEventListener('change',e=>{const k=e.target.name||(e.target.id=='ohint'?'hint':e.target.id=='oeasy'?'easy':'');if(!k)return;const v=k=='hint'||k=='easy'?+e.target.checked:+e.target.value;cfg[k]=v;store.set('cfg',cfg);if(k=='easy'){if(N){N.P.e=v;publish();if(hosting())lead();home()}return}if(!ruleSolo&&N?.st?.ph=='lobby')act('opt',{o:{[k]:v}})});
$('nick').value=nick;$('nick').addEventListener('input',e=>{nick=e.target.value.trim().slice(0,12)||_('손님');store.set('nick',nick);drawMe();if(N){N.P.n=nick;publish();if(hosting())lead()}});
$('go').onclick=()=>{if(N.offer)return rules(true);if(N.st.ph!='lobby'){const b=N.st.seats.some(q=>q.was===me)&&N.st.ph=='play';N.P.out=undefined;publish();if(b)act('sit');go('game')}else act('go')};
// 규칙 창은 혼자 둘 때와 함께 둘 때가 같이 쓴다
let ruleSolo=false;function rules(solo){ruleSolo=solo;const sv=store.get('solo',null);$('dru').textContent=solo?_('혼자 두기'):_('테이블 규칙');$('soloGo').hidden=!solo;$('hintL').hidden=solo;$('soloOn').hidden=!(solo&&sv?.st?.ph=='play');$('soloOn').textContent=sv?.st?.sg!=null&&STG[sv.st.sg]?_`두던 여행 잇기: ${_(STG[sv.st.sg].n)}`:_('두던 판 이어 두기');
  const o=solo?cfg:N?.st?.opt||cfg;for(const k of['bots','lv','lim','hand']){const r=$(`${k}-${o[k]??14}`);if(r)r.checked=true}const z=$('bots-0');z.parentElement.hidden=solo;if(solo&&z.checked)$('bots-1').checked=true;$('drule').showModal()}
$('solo').onclick=()=>rules(true);$('ruleB').onclick=()=>rules(false);$('soloOn').onclick=()=>{$('drule').close();solo(true)};$('soloGo').onclick=()=>{$('drule').close();solo(false)};
$('go').ondblclick=null;
function solo(on){const sv=on?store.get('solo',null):null;T=null;openTable('solo');N.P.t=0;screen='game';if(sv?.st?.ph=='play'&&okState(sv.st)&&(sv.st.seats=sv.st.seats.map(q=>q.i!=null?{...q,i:me}:q))){H=(sv.H||[]).slice(0,-1);snap=sv.snap||[];const h=H,sn=snap;N.st={...sv.st,no:-1};adopt({...sv.st,host:me});H=h.concat(H.slice(-1));snap=sn;N.uh=sv.uh;N.uu=sv.uu;go('game')}
  else{N.st={...lobby({...cfg,bots:cfg.bots||1}),seats:[{i:me,n:nick,v:face0,b:0,e:cfg.easy}],host:me,term:1,v:1};act('go');go('game')}}
addEventListener('hashchange',()=>{if(T||N?.solo)return;const t=tableName();if(N?.name==t)return;screen='home';joinTable();go('home');if($('dinv').open)drawInv()});
/*EXTRA*/
// 말이 바뀌면 다시 채워야 하는 글자
function texts(){$('talk').innerHTML=SAY.map((t,i)=>`<button data-s="${i}">${_(t)}</button>`).join('');setSeg('hand',[7,10,14].map(n=>[n,_`${n}장`]));setSeg('bots',[[0,_('없음')],...[1,2,3].map(n=>[n,_`${n}명`])]);setSeg('lv',[1,2,3,4,5].map(i=>[i,_(LEVELS[i].n)]));setSeg('lim',[[0,_('없음@시간')],...[1,2].map(n=>[n*60,_`${n}분`])]);$('which').innerHTML=[['main','모두의 테이블'],['priv','우리끼리 테이블']].map(([v,t])=>`<label><input type="radio" name="which" id="which-${v}" value="${v}">${_(t)}</label>`).join('');drawOpts();$('langS').innerHTML=LANGS.map(([k,n])=>`<option value="${k}" lang="${TAG[k]}" ${k==LANG?'selected':''}>${n}</option>`).join('');
  $('about').textContent=inClaude?_('같은 페이지를 연 사람들끼리 이어집니다. 컴퓨터의 수 계산은 이 기기 안에서 합니다.'):_('가입이나 서버 없이 이어집니다. 서로를 찾을 때만 공개망(MQTT 중계 서버, Nostr 릴레이)을 쓰고, 찾고 나면 기기끼리 바로 잇습니다. 바로 잇지 못하면 공개망을 거쳐 계속 둡니다. 공개망에 지나가는 내용은 테이블 이름으로 잠급니다. 바로 이으면 같은 테이블 사람의 기기에 내 IP 주소가 전달됩니다. 기본 테이블은 주소를 아는 누구나 들어올 수 있고, 판 전체가 각 기기에 전달되므로 개발자 도구를 쓰면 남의 손패를 볼 수 있습니다. 컴퓨터의 수 계산은 이 기기 안에서 합니다.');}
$('langS').onchange=e=>{LANG=e.target.value;try{localStorage.setItem('rumi.lang',JSON.stringify(LANG))}catch{}if(!store.get('nick','')){nick=$('nick').value=_`손님${anon}`;if(N){N.P.n=nick;publish();if(hosting())lead()}}
  speak();texts();note='';HN=null;drawMe();if($('dinv').open)drawInv();home();if(T)coachText();if(screen=='course')course();if(screen=='trip')drawTrip();if(screen=='game'){draw();if(!$('end').hidden)endBox()}};
/*FACES*/
/*LEARN*/
/*META*/
/*SCENE*/
/*PWA*/
// ───────── 시작 ─────────
// 같은 브라우저에서 두 창을 열면 두 번째 창은 다른 사람으로 앉는다
async function whoami(){let id=store.get('id','');if(!/^[a-z0-9]{8,20}$/.test(id)){id=rid()+rid();store.set('id',id)}
  try{const ok=await Promise.race([new Promise(r=>navigator.locks.request('rumi-'+id,{ifAvailable:true},l=>{r(!!l);return l?new Promise(()=>{}):null}).catch(()=>r(null))),new Promise(r=>setTimeout(()=>r(null),800))]);if(ok===false)return rid()+rid();if(ok)return id}catch{}
  try{return sessionStorage.getItem('rumi')||(sessionStorage.setItem('rumi',id=rid()+rid()),id)}catch{return rid()+rid()}}
async function boot(){texts();for(let t=0;t<106;t++){const e=els[t]=document.createElement('button');dress(e,t);e.dataset.t=t;e.hidden=true;$('tiles').append(e)}
  drawScene();skin();
  me=await whoami();go('home');if(location.hash=='#daily')$('daily').click();
  if(inClaude){const r=await window.claude.use('room').catch(()=>null);room=r||null;if(!N?.solo&&!T){joinTable();home()}}
  const ro=new ResizeObserver(()=>{if(screen!='game')return;skin();$('tiles').classList.add('still');draw();void $('tiles').offsetWidth;$('tiles').classList.remove('still')});ro.observe($('play'));const rs=new ResizeObserver(skin);rs.observe($('salon'));addEventListener('orientationchange',()=>{if(dragging)drop({pointerId:dragging.id},true)});
  addEventListener('pagehide',()=>N?.net?.bye?N.net.bye():N?.net?.push?.(true));addEventListener('pageshow',()=>pull());document.addEventListener('visibilitychange',()=>{if(!document.hidden){pull();awake(screen=='game')}})}
boot();
}
