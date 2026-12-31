// ───────── 단계, 칭호, 꾸미기 ─────────
const TITLES=[[1,'새내기'],[3,'동네 재주꾼'],[6,'장터 고수'],[10,'고을 명수'],[15,'팔도 명인'],[22,'타일 신선']];
const need=n=>40+n*40,levelOf=xp=>{let n=1;while(xp>=need(n)){xp-=need(n);n++}return{n,at:xp,of:need(n)}},titleOf=n=>TITLES.filter(t=>t[0]<=n).at(-1)[1];
// 예전부터 하던 사람은 그동안의 기록으로 시작한다
let xp=store.get('xp',null);if(!Number.isFinite(xp)){const g=store.get('games',[]),d=store.get('done',{});xp=g.length*12+g.filter(x=>x.w).length*20+Object.keys(d).reduce((a,k)=>a+(k[0]=='l'?15:8),0)+Object.values(store.get('daily',{})).filter(x=>x.ok).length*30;store.set('xp',xp)}
const SKINS={skin:[['najeon','옻칠 자개',1],['jogak','조각보',1],['maru','대청마루',3],['dalbam','달밤',6]],tile:[['tile','상아',1],['baekja','백자',2],['ok','옥',4],['odong','오동나무',8]]};
function gain(n){const a=levelOf(xp).n;xp+=n;store.set('xp',xp);const b=levelOf(xp).n;if(b>a){const u=[...SKINS.skin,...SKINS.tile].filter(s=>s[2]>a&&s[2]<=b).map(s=>_(s[1]));toast(sent(_`${b}단계가 되었습니다!`,u.length?_`${list(u)} 꾸미기가 열렸습니다.`:''));if(opt.sound)[523,659,784,988,1175].forEach((h,i)=>tone(h,.09,.35,i*.09,'triangle'))}return n}
let toQ=[],toT=0;function toast(t){toQ.push(t);if(!toT)nextToast()}
function nextToast(){const t=toQ.shift(),e=$('toast');if(!t){toT=0;e.hidden=true;return}e.textContent=t;e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';toT=setTimeout(nextToast,3400)}

// ── 도전 과제 ──
const allDone=()=>{const d=store.get('done',{});return{l:LESSONS.every((_,i)=>d['l'+i]),p:Object.keys(d).filter(k=>k[0]=='p').length}};
const run=L=>{let b=0,c=0;for(const g of L){c=g.w?c+1:0;b=Math.max(b,c)}return b},stars=()=>Object.values(store.get('trip',{})).reduce((a,t)=>a+[0,1,2].filter(i=>t.s>>i&1).length,0);
const ACH=[['g1','첫 판','한 판을 끝까지 두기',c=>[c.L.length,1]],['w1','첫 승','한 번 이기기',c=>[c.W,1]],['w10','열 번의 승리','열 번 이기기',c=>[c.W,10]],['w50','쉰 번의 승리','쉰 번 이기기',c=>[c.W,50]],['r3','세 판 내리','세 판을 이어서 이기기',c=>[c.R,3]],['r6','여섯 판 내리','여섯 판을 이어서 이기기',c=>[c.R,6]],
 ['m7','한 번에 일곱 장','한 차례에 일곱 장 내기',c=>[c.M,7]],['m11','한 번에 열한 장','한 차례에 열한 장 내기',c=>[c.M,11]],['s100','큰 판','한 판에 100점 얻기',c=>[c.P,100]],['q4','넷 중 으뜸','네 사람 판에서 이기기',c=>[c.L.filter(g=>g.w&&g.n==4).length,1]],['x5','달인을 넘어','달인과 겨뤄 이기기',c=>[c.L.filter(g=>g.w&&g.solo&&g.lv==5).length,1]],['z','빈틈없는 판','낼 수 있던 타일을 하나도 놓치지 않고 끝내기',c=>[c.L.filter(g=>g.can>9&&g.got==g.can).length,1]],
 ['t1','함께라서 좋다','다른 사람과 한 판 두기',c=>[c.L.filter(g=>!g.solo).length,1]],['tw','모임의 주인공','다른 사람과 둔 판에서 이기기',c=>[c.L.filter(g=>!g.solo&&g.w).length,1]],['l','배움을 마치다','강의 열 편 모두 마치기',c=>[LESSONS.filter((_,i)=>c.d['l'+i]).length,LESSONS.length]],['p30','서른 문제','모두 내기 문제 30개 풀기',c=>[c.pz,30]],['p120','백스무 문제','모두 내기 문제를 다 풀기',c=>[c.pz,120]],
 ['d3','사흘 이어','오늘의 문제를 사흘 이어 풀기',c=>[c.S,3]],['d7','이레 이어','오늘의 문제를 이레 이어 풀기',c=>[c.S,7]],['d30','한 달 이어','오늘의 문제를 서른 날 이어 풀기',c=>[c.S,30]],['v12','길을 나서다','여행에서 별 12개 모으기',c=>[c.V,12]],['v36','길에 익다','여행에서 별 36개 모으기',c=>[c.V,36]],['v72','유람을 마치다','여행에서 별 72개 모으기',c=>[c.V,72]]];
function sums(){const L=store.get('games',[]),d=store.get('done',{});return{L,d,W:L.filter(g=>g.w).length,R:run(L),M:Math.max(0,...L.map(g=>g.mx||0)),P:Math.max(0,...L.map(g=>g.s||0)),pz:Object.keys(d).filter(k=>k[0]=='p').length,S:streak(),V:stars()}}
function prizes(){const got=store.get('ach',{}),c=sums(),nw=[];for(const[k,n,,f]of ACH){if(got[k])continue;const[a,b]=f(c);if(a>=b){got[k]=today();nw.push(n)}}if(nw.length){store.set('ach',got);nw.forEach(n=>{gain(25);toast(_`도전 과제 달성: ${_(n)}`)})}return nw}

// ───────── 여행 ─────────
// 목표: w 이기기, s 점수, t 내 차례 수, m 한 번에 낸 장수, h 훈수 없이, u 무르기 없이. 숫자는 tools/stages.js의 통계로 정했다
const GOAL={w:()=>_('이기기'),s:n=>_`${n}점 이상 얻고 이기기`,t:n=>_`내 차례 ${n}번 안에 이기기`,m:n=>_`한 차례에 ${n}장 이상 내기`,h:()=>_('훈수를 쓰지 않고 이기기'),u:()=>_('차례를 무르지 않고 이기기')};
const TRIP=[['한양',[['종로 장터',[5,1],2,10,'m5','s40'],['남산 길',[6,2],2,10,'t32','s55'],['북촌 골목',[4,7],2,14,'m6','t30'],['광화문 앞',[10,5],2,14,'s70','h'],['한강 나루',[2,6,1],2,14,'t18','m7'],['경복궁 뜰',[0,3],3,10,'u','s45']]],
 ['전주',[['남부 시장',[7,6],3,10,'m6','s40'],['한지 공방',[8,1],3,14,'t26','h'],['오목대',[9,5],3,14,'s45','m7'],['전주천',[10,2],3,14,'u','t24'],['한옥 마을',[4,7,6],3,14,'s60','m7'],['경기전',[3,0,9],3,14,'t14','h']]],
 ['경주',[['첨성대',[9,8],3,14,'s50','t23'],['대릉원',[2,7,10],3,14,'m8','u'],['월지의 밤',[8,3],4,10,'s30','m6'],['불국사 앞',[1,4],4,14,'t18','h'],['토함산',[0,9],4,14,'s40','m7'],['황룡사 터',[3,8,0],4,14,'t13','s50']]],
 ['제주',[['동문 시장',[6,10],4,14,'m7','u'],['귤밭',[1,5,7],4,14,'s55','t13'],['오름 길',[2,4],4,14,'h','s45'],['용머리 해안',[8,9,3],4,14,'m8','t12'],['성산 일출봉',[0,4],5,14,'s25','m7'],['한라산',[11,0,9],5,14,'h','s60']]]];
const STG=TRIP.flatMap(([r,l],i)=>l.map(x=>({r,i,n:x[0],c:x[1],lv:x[2],hand:x[3],g:['w',x[4],x[5]]})));
const goalText=g=>GOAL[g[0]](+g.slice(1)),goalOK=(g,c)=>({w:c.w,s:c.w&&c.s>=+g.slice(1),t:c.w&&c.t<=+g.slice(1),m:c.m>=+g.slice(1),h:c.w&&!c.h,u:c.w&&!c.u})[g[0]];
// 이기거나 세 번 도전하면 다음 고장이 열린다
const openTo=()=>{const t=store.get('trip',{});let i=0;while(i<STG.length-1&&(t[i]?.s&1||t[i]?.n>=3))i++;return i};
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.600 6 20.900l1.300-6.700-5-4.700 6.800-.8z"/></svg>',star3=s=>`<span class="stars" role="img" aria-label="${_`별 ${[0,1,2].filter(i=>s>>i&1).length}개`}">${[0,1,2].map(i=>`<i class="${s>>i&1?'on':''}">${STAR}</i>`).join('')}</span>`;
function drawTrip(){const t=store.get('trip',{}),o=openTo();$('tripN').textContent=`${stars()} / ${STG.length*3}`;let k=0;
  $('tripMap').innerHTML=TRIP.map(([r,l],ri)=>`<section class="land l${ri}"><h2>${_(r)}</h2><ol>${l.map(([n,c])=>{const i=k++,lock=i>o;return`<li><button data-g="${i}" ${lock?'disabled':''} class="${i==o?'now':''}"><span class="face">${lock?'<svg viewBox="0 0 64 64"><path d="M20 30v-6a12 12 0 0 1 24 0v6" fill="none" stroke="#fff" stroke-width="5" opacity=".75"/><rect x="15" y="29" width="34" height="24" rx="6" fill="#fff" opacity=".75"/></svg>':faceSvg(c[0])}</span><b>${_(n)}</b>${lock?`<small>${_('잠김')}</small>`:star3(t[i]?.s||0)}</button></li>`}).join('')}</ol></section>`).join('')}
let sgSel=0;function askStage(i){sgSel=i;const g=STG[i],s=store.get('trip',{})[i]?.s||0;$('sgT').textContent=`${_(g.r)} · ${_(g.n)}`;
  $('sgX').innerHTML=`<div class="cast">${g.c.map(v=>`<span><span class="face">${faceSvg(v)}</span>${_(FACE_N[v])}</span>`).join('')}</div><p>${_`${_(LEVELS[g.lv].n)} 실력의 상대 ${g.c.length}명과 ${g.hand}장으로 겨룹니다.`}</p><ul class="goals">${g.g.map((x,j)=>`<li class="${s>>j&1?'on':''}">${STAR}${goalText(x)}</li>`).join('')}</ul>`;if(!$('dstage').open)$('dstage').showModal()}
function playStage(i){const g=STG[i];$('dstage').close();T=null;openTable('solo');N.P.t=0;const base={...lobby({...cfg,lim:0,lv:g.lv,hand:g.hand,bots:g.c.length}),host:me,term:1,v:1,sg:i};
  put(deal(base,[{i:me,n:nick,b:0,e:cfg.easy,v:face0},...g.c.map(v=>({i:null,n:FACE_N[v],b:g.lv,v}))],Math.random()*(g.c.length+1)|0));go('game')}
// 판이 끝났을 때: 별과 경험치. 같은 판을 무르고 다시 끝내도 경험치는 한 번만
function reward(){const s=N.st,k=my();if(k<0)return null;const q=s.seats[k],w=s.win===k,mine=H.filter(h=>h.ev.s===k),mx=Math.max(0,...mine.map(h=>h.ev.k=='play'?h.ev.n.length:0)),paid=store.get('paid',[]);let x=0,out={mx};
  if(s.sg!=null&&STG[s.sg]){const g=STG[s.sg],c={w,s:q.s,t:mine.length,m:mx,h:N.st.uh||N.uh,u:N.uu},b=g.g.reduce((a,y,j)=>a|(goalOK(y,c)?1<<j:0),0),t=store.get('trip',{}),o=t[s.sg]||{s:0,n:0},nw=b&~o.s,again=paid.includes(s.id);t[s.sg]={s:o.s|b,n:o.n+(again?0:1)};store.set('trip',t);out.b=b;out.g=g.g;out.next=s.sg+1<STG.length&&openTo()>s.sg;x+=[0,1,2].filter(j=>nw>>j&1).length*15}
  if(!paid.includes(s.id)){x+=10+(w?(N.solo?14+s.opt.lv*8:44):0);store.set('paid',[...paid,s.id].slice(-60))}out.x=x?gain(x):0;return out}

// ───────── 얼굴과 이름, 꾸미기 창 ─────────
let face0=store.get('face',null);if(!int(face0,0,11)){face0=Math.random()*11|0;store.set('face',face0)}
function drawMe(){const l=levelOf(xp);$('meB').innerHTML=`<span class="face">${faceSvg(face0)}</span><span><b>${esc(nick)}</b><small>${_`${l.n}단계 ${_(titleOf(l.n))}`}</small><i style="--p:${100*l.at/l.of}%"></i></span>`}
function drawFaces(){const l=levelOf(xp);$('meL').innerHTML=`<b>${_`${l.n}단계 ${_(titleOf(l.n))}`}</b><span>${_`다음 단계까지 ${l.of-l.at}`}</span><i style="--p:${100*l.at/l.of}%"></i>`;$('faces').innerHTML=FACE_N.map((n,i)=>`<button data-f="${i}" aria-label="${_(n)}" aria-pressed="${i==face0}">${faceSvg(i)}</button>`).join('')}
$('meB').onclick=()=>{drawFaces();$('dme').showModal()};
$('faces').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;face0=+b.dataset.f;store.set('face',face0);if(N){N.P.v=face0;publish();if(hosting())lead()}drawFaces();drawMe();home()};
function drawSkins(){const l=levelOf(xp).n;for(const k of['skin','tile'])$('sk-'+k).innerHTML=SKINS[k].map(([v,n,u])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${opt[k]==v}" ${u>l?'disabled':''}><span style="background-image:url(${k=='skin'?IMG[v][1]:IMG[v][0]})">${k=='tile'?'<b class="c1">8</b>':''}</span>${_(n)}<small>${u>l?_`${u}단계에 열림`:opt[k]==v?_('쓰는 중'):_('고르기')}</small></button>`).join('')}
$('skinB').onclick=()=>{drawSkins();$('dskin').showModal()};
$('dskin').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;opt[b.dataset.k]=b.dataset.v;store.set('opt',opt);redress();skin();drawSkins();draw();clack(2)});
function redress(){for(let t=0;t<106;t++)els[t].style.setProperty('--tile',`url(${IMG[opt.tile][t%3]})`);document.querySelectorAll('.flat').forEach((e,i)=>e.style.setProperty('--tile',`url(${IMG[opt.tile][i%3]})`))}

// ───────── 설정 ─────────
const OPTS=[['sound','효과음'],['music','배경 음악'],['buzz','내 차례에 진동'],['shape','색마다 모양 표시'],['live','상대가 옮기는 모습 보기'],['quick','컴퓨터 빨리 두기'],['chat','컴퓨터의 말풍선']];
const drawOpts=()=>$('opts').innerHTML=OPTS.map(([k,t])=>`<label class="sw"><span>${_(t)}</span><input type="checkbox" role="switch" id="o-${k}" ${opt[k]?'checked':''}></label>`).join('');
$('opts').onchange=e=>{const k=e.target.id.slice(2);opt[k]=e.target.checked;store.set('opt',opt);if(k=='music')music(opt.music);skin();draw()};
$('setB').onclick=$('setB2').onclick=()=>{drawer(false);$('bkm').textContent='';$('dset').showModal()};$('legalB').onclick=()=>$('dlegal').showModal();
// 백업: 이 게임의 기록만 글자로 옮긴다
const BK=['games','done','daily','trip','xp','ach','face','nick','opt','cfg','paid'];
$('bkOut').onclick=async()=>{const o={};for(const k of BK){const v=store.get(k,null);if(v!=null)o[k]=v}const t='RUMI1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));$('bkT').value=t;try{await navigator.clipboard.writeText(t);$('bkm').textContent=_('백업 글자를 복사했습니다. 메모장이나 나에게 보내는 메시지에 붙여 넣어 두세요.')}catch{$('bkT').select();$('bkm').textContent=_('아래 글자를 모두 복사해 두세요.')}};
$('bkIn').onclick=()=>{const t=$('bkT').value.trim();try{if(!t.startsWith('RUMI1.'))throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(t.slice(6)))));if(!o||typeof o!='object'||Array.isArray(o)||o.games&&!Array.isArray(o.games)||o.xp!=null&&!Number.isFinite(o.xp))throw 0;for(const k of BK)if(o[k]!=null)store.set(k,o[k]);$('bkm').textContent=_('불러왔습니다. 새로 고칩니다…');setTimeout(()=>location.reload(),900)}catch{$('bkm').textContent=_('백업 글자가 맞지 않습니다. 빠진 글자가 없는지 확인하세요.')}};

// ───────── 배경 음악 ─────────
// 가야금처럼 뜯는 소리를 그 자리에서 만든다. 다섯 음만 쓰는 가락을 흘러가는 대로 이어 간다
let mus=null;const pluck=new Map;
function string(hz){if(pluck.has(hz))return pluck.get(hz);const sr=ac.sampleRate,n=Math.round(sr*2.6),b=ac.createBuffer(1,n,sr),x=b.getChannelData(0),p=Math.max(2,Math.round(sr/hz)),r=new Float32Array(p);for(let i=0;i<p;i++)r[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/p);let l=0;for(let i=0;i<n;i++){const j=i%p,v=r[j];const y=.5*(v+r[(j+1)%p]);r[j]=y*(hz>300?.9955:.9975);l+=.35*(v-l);x[i]=l*Math.min(1,(n-i)/4000)}pluck.set(hz,b);return b}
function music(on){if(!on||document.hidden){if(mus){clearInterval(mus.t);mus.g.gain.setTargetAtTime(0,ac.currentTime,.3);mus=null}return}if(mus)return;try{ac??=new AudioContext;if(ac.state=='suspended')ac.resume()}catch{return}
  const g=ac.createGain(),d=ac.createDelay(1),f=ac.createGain();g.gain.value=.16;d.delayTime.value=.33;f.gain.value=.28;g.connect(ac.destination);g.connect(d);d.connect(f);f.connect(d);f.connect(ac.destination);
  const SC=[146.83,174.61,196,220,261.63,293.66,349.23,392,440,523.25],m=mus={g,at:ac.currentTime+.2,i:4,n:0};
  const note=(hz,t,v)=>{const s=ac.createBufferSource(),a=ac.createGain();s.buffer=string(hz);s.playbackRate.setValueAtTime(1,t);if(Math.random()<.22)s.playbackRate.setValueCurveAtTime(new Float32Array([1,1.03,1,1.025,1]),t+.12,.5);a.gain.value=v;s.connect(a).connect(g);s.start(t)};
  const step_=()=>{while(m.at<ac.currentTime+1){const bar=m.n%16;if(bar%8==0)note(SC[[0,2,0,3][(m.n/8|0)%4]]/2*(1),m.at,.8);if(bar!=7&&bar!=15&&Math.random()<(bar%2?.42:.86)){m.i=Math.max(2,Math.min(9,m.i+[-2,-1,-1,1,1,2][Math.random()*6|0]));note(SC[m.i],m.at,.45+Math.random()*.3)}m.at+=.36*(bar%2?1.12:.88)*(bar==15?2.2:1);m.n++}};step_();m.t=setInterval(step_,300)}
addEventListener('pointerdown',()=>{if(opt.music&&!mus)music(true)});document.addEventListener('visibilitychange',()=>music(opt.music));

// ───────── 처음 두는 사람 길잡이 ─────────
const TIPS=[['rack','내 손패입니다. 같은 색으로 이어지는 셋이나, 숫자가 같고 색이 다른 셋을 찾으세요.'],['board','찾은 타일을 끌어다 여기에 놓습니다. 손패를 두 번 두드리면 알아서 놓이기도 합니다.'],['main1','낼 것이 없으면 여기를 눌러 한 장 뽑습니다. 타일을 놓으면 ‘차례 끝내기’로 바뀝니다.'],['hint','막히면 훈수를 누르세요. 낼 수 있는 타일을 찾아 줍니다.']];
let tipI=-1;function guide(i=0){tipI=i;const g=$('guide');if(i<0||i>=TIPS.length||screen!='game'){g.hidden=true;tipI=-1;if(i>0)store.set('tips',1);return}
  const r=$(TIPS[i][0]).getBoundingClientRect(),P=$('play').getBoundingClientRect();g.hidden=false;const s=$('spot').style;s.left=r.left-P.left-6+'px';s.top=r.top-P.top-6+'px';s.width=r.width+12+'px';s.height=r.height+12+'px';
  $('guideT').textContent=_(TIPS[i][1]);$('guideN').textContent=i==TIPS.length-1?_('시작하기'):_('다음');const c=$('guideC'),w=Math.min(340,P.width-24);c.style.width=w+'px';const h=c.offsetHeight,up=r.top-P.top>h+20;c.style.left=Math.max(12,Math.min(P.width-w-12,r.left-P.left+r.width/2-w/2))+'px';c.style.top=(TIPS[i][0]=='board'?r.top-P.top+r.height/2-h/2:up?r.top-P.top-h-16:Math.min(P.height-h-12,r.bottom-P.top+16))+'px'}
$('guideN').onclick=()=>guide(tipI+1);$('guideQ').onclick=()=>guide(TIPS.length);
$('tripB').onclick=()=>{closeTable();drawTrip();go('trip');$('tripMap').querySelector('.now')?.scrollIntoView({block:'center'})};$('tripX').onclick=()=>go('home');
$('tripMap').onclick=e=>{const b=e.target.closest('[data-g]');if(b)askStage(+b.dataset.g)};$('sgGo').onclick=()=>playStage(sgSel);
