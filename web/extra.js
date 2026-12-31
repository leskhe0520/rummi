// ───────── 초대 ─────────
const HOME='https://leskhe0520.github.io/rummi/';
const newName=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
// 파일로 열었거나 claude.ai 안이면 누구나 열 수 있는 주소를 대신 알려 준다
const addr=()=>(inClaude||!/^https?:/.test(location.protocol)?HOME:location.origin+location.pathname)+(tableName()=='main'?'':'#t-'+tableName());

let priv='';
function drawInv(){const t=tableName(),u=addr();if(t!='main')priv=t;$('which-'+(t=='main'?'main':'priv')).checked=true;
  $('invx').textContent=inClaude?_('claude.ai 안에서는 위쪽 공유 메뉴로 초대합니다. 아래는 로그인 없이 누구나 열 수 있는 주소이고, 이 화면과는 다른 테이블입니다. 함께 두려면 모두 아래 주소로 들어오세요.'):t=='main'?_('주소를 아는 누구나 들어오는 테이블입니다. 카메라로 찍으면 바로 열립니다.'):_('이 주소를 받은 사람만 들어옵니다. 카메라로 찍으면 바로 열립니다.');
  const q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+2} ${y+2}h1v1h-1z`;
  $('qr').innerHTML=`<svg viewBox="0 0 ${n+4} ${n+4}" role="img" aria-label="${_('테이블 주소 QR 코드')}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n+4}v${n+4}H0z"/><path fill="#1c0412" d="${d}"/></svg>`;$('addr').textContent=u;$('share').hidden=!navigator.share||inClaude;$('invm').textContent=''}
$('invB').onclick=()=>{drawInv();$('dinv').showModal()};
$('which').onchange=e=>{const h=e.target.value=='main'?'':'t-'+(priv||newName());if(h)location.hash=h;else{history.replaceState(null,'',location.pathname+location.search);dispatchEvent(new Event('hashchange'))}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(addr());$('invm').textContent=_('주소를 복사했습니다. 카카오톡에 붙여 넣어 보내세요.')}catch{$('invm').textContent=_('주소를 길게 눌러 복사하세요.')}};
$('share').onclick=()=>navigator.share({title:_('루미'),text:_('같이 루미 한 판 해요'),url:addr()}).catch(()=>{});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]')?.closest('dialog')===d)d.close()}));

// ───────── 기록 ─────────
// 판이 끝나면 내 차례를 모두 다시 풀어 보고, 놓친 타일을 갈래별로 센다. 판 번호로 덮어써서 무르고 다시 둬도 한 번만 센다
const KIND={hand:'손패만으로',add:'붙이기',one:'한 묶음 고치기',two:'두 묶음 고치기',big:'세 묶음 이상'};
const kindOf=(b,tb)=>{const U=new Set(b.used);if(!b.old.length)return'hand';const src=new Map;tb.forEach((s,i)=>s.forEach(t=>src.set(t,i)));
  const plain=b.fresh.every(s=>{const g=new Set(s.filter(t=>!U.has(t)).map(t=>src.get(t)));return!g.size||g.size==1&&tb[[...g][0]].every(t=>s.includes(t))});return plain?'add':b.old.length==1?'one':b.old.length==2?'two':'big'};
async function solveMine(){const s=N.st,id=s.id,k=my();for(let i=1;i<H.length;i++){const h=H[i],p=H[i-1];if(h.ev.s!==k||h.miss!=null||h.no!=p.no+1)continue;const b=await calc('best',[p.tb,p.r,p.o]);if(N?.st?.id!==id)return false;h.best=b;h.miss=b?Math.max(0,b.used.length-(h.ev.k=='play'?h.ev.n.length:0)):0}return true}
async function keepGame(){const s=N.st,k=my(),solo=N.solo,q=s.seats[k],g={id:s.id,at:Date.now(),lv:s.opt.lv,n:s.seats.length,solo:solo?1:0,e:q.e?1:0,w:s.win===k?1:0,s:q.s,mx:Math.max(0,...H.filter(h=>h.ev.s===k&&h.ev.k=='play').map(h=>h.ev.n.length))};
  const put=()=>{const L=store.get('games',[]).filter(x=>x.id!==g.id);L.push(g);store.set('games',L.slice(-400))};put();prizes();if(!await solveMine())return;
  const m={},c={};let got=0,can=0;for(let i=1;i<H.length;i++){const h=H[i];if(h.ev.s!==k||!h.best)continue;const t=kindOf(h.best,H[i-1].tb),n=h.best.used.length;can+=n;got+=n-h.miss;c[t]=(c[t]||0)+n;if(h.miss)m[t]=(m[t]||0)+h.miss}
  g.got=got;g.can=can;g.m=m;g.c=c;put();prizes()}
function achHtml(){const got=store.get('ach',{}),c=sums(),n=Object.keys(got).length;return`<h3>${_('도전 과제')} ${n} / ${ACH.length}</h3><div class="ach">${ACH.map(([k,t,d,f])=>{const[a,b]=f(c),on=got[k];return`<div class="${on?'on':''}">${STAR}<b>${_(t)}</b><small>${_(d)}</small><em>${on?_('달성'):b>1?`${Math.min(a,b)}/${b}`:''}</em></div>`}).join('')}</div>`}
function drawRec(){const L=store.get('games',[]),el=$('recs');if(!L.length){el.innerHTML=`<p>${_('아직 끝낸 판이 없습니다. 한 판을 끝내면 승률과 자주 놓치는 수가 여기에 쌓입니다.')}</p>`+achHtml();return}
  const pc=(a,b)=>b?Math.round(100*a/b):0,w=L.filter(g=>g.w).length,got=L.reduce((a,g)=>a+(g.got||0),0),can=L.reduce((a,g)=>a+(g.can||0),0),avg=Math.round(L.reduce((a,g)=>a+(g.s||0),0)/L.length);
  let h=`<div id="big"><div><b>${L.length}</b>${_('판@수')}</div><div><b>${pc(w,L.length)}%</b>${_('승률')}</div><div><b>${avg>0?'+':''}${avg}</b>${_('평균 점수')}</div></div>`;
  const row=(n,p,t,c)=>`<div class="bar"><span>${n}</span><i style="--p:${p}%;${c?`--c:${c}`:''}"></i><span>${t}</span></div>`;
  const lv=[1,2,3,4,5].map(l=>[l,L.filter(g=>g.solo&&g.lv==l)]).filter(x=>x[1].length),mu=L.filter(g=>!g.solo);
  if(lv.length||mu.length){h+=`<h3>${_('상대별 승률')}</h3>`;for(const[l,a]of lv){const x=a.filter(g=>g.w).length;h+=row(_(LEVELS[l].n),pc(x,a.length),_`${x}/${a.length}승`)}if(mu.length){const x=mu.filter(g=>g.w).length;h+=row(_('함께 두기'),pc(x,mu.length),_`${x}/${mu.length}승`)}}
  if(can){h+=`<h3>${_('낼 수 있던 타일')}</h3>${row(_('찾아낸 비율'),pc(got,can),_`${got}/${can}장`)}`;const m={},c={};for(const g of L)for(const k in KIND){m[k]=(m[k]||0)+(g.m?.[k]||0);c[k]=(c[k]||0)+(g.c?.[k]||0)}
    const a=Object.keys(KIND).filter(k=>c[k]),top=[...a].filter(k=>m[k]).sort((x,y)=>m[y]-m[x])[0];h+=`<h3>${_('갈래별로 놓친 비율')}</h3>`+a.map(k=>row(_(KIND[k]),pc(m[k],c[k]),_`${m[k]}/${c[k]}장`,'var(--hot)')).join('');
    if(top){const to={hand:['l',0,'줄 만들기'],add:['l',3,'붙이기'],one:['b',1,'한 묶음 고치기'],two:['b',2,'두 묶음 고치기'],big:['b',3,'세 묶음 고치기']}[top];h+=`<p>${_`가장 많이 놓치는 것은 ‘${_(KIND[top])}’입니다. 일부러 아껴 둔 타일도 놓친 것으로 셉니다.`}</p><button class="go" data-to="${to[0]}${to[1]}" style="width:100%">${_`${_(to[2])} 연습하기`}</button>`}}
  h+=achHtml()+`<p><button id="wipe" style="width:100%">${_('기록 지우기')}</button></p>`;el.innerHTML=h}
$('recB').onclick=()=>{drawRec();$('drec').showModal()};let wipeT=0;
$('recs').onclick=e=>{const t=e.target.dataset.to;if(t){$('drec').close();closeTable();course();const n=+t.slice(1);if(t[0]=='l')lesson({l:n,i:0});else lesson({pz:1,b:n,i:Math.max(0,PZ[n].findIndex((_,i)=>!done[`p${n}-${i}`]))});return}
  if(e.target.id=='wipe'){if(!wipeT){wipeT=setTimeout(()=>{wipeT=0;const w=$('wipe');if(w)w.textContent=_('기록 지우기')},3000);e.target.textContent=_('정말 지울까요?');return}clearTimeout(wipeT);wipeT=0;store.set('games',[]);drawRec()}};
