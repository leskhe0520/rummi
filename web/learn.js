// ───────── 강의와 문제 ─────────
// 타일 적는 법: r5 = 빨강 5, 두 번째 장은 R5. k 검정, r 빨강, b 파랑, y 노랑, j와 J는 조커
const rd=s=>[...s.matchAll(/([krby])(\d+)|j/gi)].map(m=>m[1]?(m[1]==m[1].toLowerCase()?0:52)+'krby'.indexOf(m[1].toLowerCase())*13+ +m[2]-1:m[0]=='j'?104:105);
const LESSONS=[
 ['줄 만들기',[{s:'같은 색으로 이어지는 숫자가 셋 이상이면 줄입니다. 손패에서 줄 하나를 찾아 상에 내려놓으세요.',h:'r4 r5 r6 k9 b12 y2',n:3,o:1},{s:'줄은 길수록 좋습니다. 손패를 모두 써서 줄 하나를 만드세요.',h:'b7 b8 b9 b10 b11',n:5,o:1},{s:'13 다음에 1은 이어지지 않습니다. 이 손패로 만들 수 있는 줄은 하나뿐입니다.',h:'y11 y12 y13 y1',n:3,o:1}]],
 ['묶음 만들기',[{s:'같은 숫자에 색이 서로 다른 타일 셋이나 넷이면 묶음입니다. 8 묶음을 만드세요.',h:'k8 r8 b8 r3 y10',n:3,o:1},{s:'같은 색 두 장은 한 묶음에 들어갈 수 없습니다. 네 장짜리 묶음을 만드세요.',h:'k5 K5 r5 b5 y5',n:4,o:1}]],
 ['첫 등록',[{s:'처음 내려놓을 때는 손패만으로 합이 30을 넘거나 같아야 합니다. 10 묶음은 10이 셋이라 딱 30입니다.',h:'k10 r10 y10 b2 b3',n:3,o:0},{s:'한 묶음으로 모자라면 여러 묶음을 한꺼번에 내면 됩니다. 합이 30 이상이 되게 내세요.',h:'r3 r4 r5 b6 b7 b8 k1',n:6,o:0},{s:'조커는 대신하는 숫자로 셉니다. 조커를 넣어 30을 채우세요.',h:'k11 k12 j r2 y4',n:3,o:0}]],
 ['붙이기',[{s:'등록을 마친 다음 차례부터는 판의 타일에 이어 붙일 수 있습니다. 손패를 모두 붙이세요.',t:'r5r6r7 k9b9y9',h:'r4 r8 r9'},{s:'줄 끝에도, 세 장짜리 묶음에도 붙일 수 있습니다.',t:'b2b3b4 k12r12y12 k4k5k6',h:'b5 b12 k3'}]],
 ['떼어 오기',[{s:'네 장짜리 묶음에서 한 장을 떼어도 남은 셋은 그대로 맞습니다. 떼어 온 타일로 줄을 만드세요.',t:'k7r7b7y7',h:'r8 r9'},{s:'네 장 넘는 줄은 양 끝을 떼어 쓸 수 있습니다.',t:'b3b4b5b6 k10k11k12',h:'k6 y6'}]],
 ['줄 가르기',[{s:'긴 줄 가운데 숫자를 한 장 더 가지고 있으면 줄을 둘로 가를 수 있습니다. 가진 타일을 줄 위에 놓아 보세요.',t:'r3r4r5r6r7',h:'R5'},{s:'가운데 타일을 빼서 쓸 수도 있습니다. 앞뒤로 셋씩 남으면 됩니다.',t:'y4y5y6y7y8y9y10',h:'k7 r7'}]],
 ['조커 다루기',[{s:'조커는 아무 타일이나 대신합니다. 한 장이 비는 줄을 조커로 이으세요.',h:'k5 k6 k8 j',n:4,o:1},{s:'판의 조커 자리에 진짜 타일을 넣으면 조커를 다른 곳에 쓸 수 있습니다. 풀려난 조커도 판에 남아 있어야 합니다.',t:'r7jr9',h:'r8 b2 b3'},{s:'조커는 손에 남으면 30점을 잃는 타일입니다. 반대로 한 장으로 막힌 손패를 풀어 주기도 합니다. 조커까지 모두 내 보세요.',t:'k1r1b1 y9y10y11',h:'j y13'}]],
 ['두 번 옮기기',[{s:'한 번에 안 되면 두 묶음을 이어서 고칩니다. 묶음에서 떼고, 줄에서도 떼어 새 묶음을 만드세요.',t:'k6r6b6y6 r8r9r10r11 b3b4b5',h:'k11 b11'},{s:'떼어 온 타일이 줄을 이어 주면, 그 줄에서 다른 타일을 풀어 줄 수 있습니다.',t:'k4r4b4y4 b5b6b7',h:'k7 r7'}]],
 ['통째로 허물기',[{s:'같은 숫자로 나란한 줄 셋은 묶음 셋으로 바꿀 수 있습니다. 모두 허물고 숫자끼리 다시 모으세요.',t:'k5k6k7 r5r6r7 b5b6b7',h:'y5 y7'},{s:'거꾸로 묶음 셋을 줄 셋으로 바꿀 수도 있습니다.',t:'k1r1y1 k2r2y2 k3r3y3',h:'k4 r4 y5 y4'}]],
 ['언제 낼까',[{s:'낼 수 있어도 꼭 내야 하는 것은 아닙니다. 한 장 뽑고 아껴 둘 수도 있습니다. 다만 누가 먼저 털면 손에 남은 숫자만큼 잃으니, 상대의 남은 장수를 늘 살피세요. 이번에는 모두 내서 판을 끝내세요.',t:'k2r2b2 y3y4y5y6 r9r10r11r12',h:'k12 b12 y2 y7'}]]];
const PZ=JSON.parse($('puzzles').textContent),BOOK={1:'한 묶음 고치기',2:'두 묶음 고치기',3:'세 묶음 고치기',4:'크게 허물기'};
const tableOf=t=>{const out=[];for(const p of(t||'').split(' ').filter(Boolean))out.push(rd(p));return out};
const done=store.get('done',{});
function course(){$('lessons').innerHTML=LESSONS.map(([n,l],i)=>`<button data-l="${i}">${_(n)}<span>${done['l'+i]?_('마침'):_`${l.length}장면`}</span></button>`).join('');
  $('books').innerHTML=Object.keys(BOOK).map(k=>{const c=PZ[k].filter((_,i)=>done[`p${k}-${i}`]).length;return`<button data-b="${k}" style="--p:${100*c/PZ[k].length}%"><b>${_(BOOK[k])}</b><span>${_`${c}/${PZ[k].length}문제`}</span><i></i></button>`}).join('')}
// ── 오늘의 문제: 날짜로 고르므로 모두 같은 문제를 받는다 ──
const today=(d=0)=>{const x=new Date;x.setDate(x.getDate()-d);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
const dayNo=k=>{const[y,m,d]=k.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,11,28))/864e5)};
function streak(){const d=store.get('daily',{});let n=0,i=d[today()]?.ok?0:1;while(d[today(i)]?.ok){n++;i++}return n}
const clock=ms=>{const s=Math.max(1,Math.round(ms/1000));return s<60?_`${s}초`:_`${s/60|0}분 ${s%60}초`};
$('daily').onclick=()=>{closeTable();const k=today(),n=PZ.d.length;lesson({pz:1,daily:k,b:'d',i:((dayNo(k)%n)+n)%n})};
async function dailyShare(){const d=store.get('daily',{})[T.daily],dt=T.daily.slice(5).replace('-','/'),t=d?.ok?_`루미 오늘의 문제 ${dt}: ${clock(d.ms)}에 풀었어요!`:_`루미 오늘의 문제 ${dt}: 같이 풀어요!`,u=HOME+'#daily';
  try{if(navigator.share&&!inClaude&&innerWidth<1000)await navigator.share({title:_('루미 오늘의 문제'),text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);note=_('자랑할 글을 복사했습니다. 붙여 넣어 보내세요.');draw()}}catch{}}
function coachText(){const x=T,c=x.pz,q=c?null:LESSONS[x.l][1][x.i];const dd=x.daily&&store.get('daily',{})[x.daily];$('cshare').hidden=!dd;$('cexit').textContent=x.daily?_('닫기'):_('목록');$('ctitle').textContent=x.daily?_('오늘의 문제'):c?_(BOOK[x.b]):_(LESSONS[x.l][0]);$('ccount').textContent=x.daily?new Intl.DateTimeFormat(TAG[LANG],{month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(x.daily+'T00:00Z')):`${x.i+1} / ${c?PZ[x.b].length:LESSONS[x.l][1].length}`;$('ctext').textContent=c?sent(_`판을 고쳐서 손패 ${x.n}장을 모두 내세요.`,dd?.ok?_`오늘은 이미 ${clock(dd.ms)}에 풀었습니다.`:''):_(q.s);}
function lesson(x){T={...x,ok:false,peek:false,t0:Date.now()};const c=x.pz?{t:PZ[x.b][x.i].t,h:PZ[x.b][x.i].h}:null,q=x.pz?null:LESSONS[x.l][1][x.i],tb=c?c.t:tableOf(q.t),h=c?c.h:rd(q.h);
  T.goal=q?.n||h.length;T.n=h.length;T.st={id:rid(),ph:'play',seats:[{i:me,n:nick,b:0,t:0,r:h,o:q&&q.t==null?q.o:1}],tb,pool:[],turn:0,no:1,opt:{lim:0,hint:1},ev:{k:'deal'},rd:1};
  coachText();
  D=null;H=[];view=null;lastTb=[];pos.fill(null);els.forEach(e=>e.hidden=true);HN=null;sel.clear();go('game')}
function learnGo(){if(T.ok){if(T.daily){T=null;D=null;return go('home')}const x=T.pz?PZ[T.b].length:LESSONS[T.l][1].length;if(T.i+1<x)return lesson({l:T.l,b:T.b,pz:T.pz,i:T.i+1});if(!T.pz){if(!done['l'+T.l])gain(15);done['l'+T.l]=1;store.set('done',done);prizes();if(LESSONS[T.l+1])return lesson({l:T.l+1,i:0})}return leaveLearn()}
  const s=T.st,c=check(s.tb,s.seats[0].r,s.seats[0].o,D.tb);if(!c.ok){note=_(c.why,...c.a||[]);return draw()}
  if(c.used.length<T.goal){note=_`맞게 놓았습니다. ${T.goal}장까지 낼 수 있으니 더 찾아보세요.`;return draw()}
  T.ok=true;if(T.daily){const d=store.get('daily',{}),ms=Date.now()-T.t0;if(!d[T.daily]){d[T.daily]=T.peek?{ok:0}:{ok:1,ms};for(const k of Object.keys(d).sort().slice(0,-400))delete d[k];store.set('daily',d);if(!T.peek)gain(30);setTimeout(prizes,600)}
    fanfare(true);const n=streak();$('cshare').hidden=false;note=T.peek?_('답을 보고 풀었습니다. 내일 새 문제가 나옵니다.'):sent(_`${clock(ms)}에 풀었습니다!`,n>1?_`${n}일째 이어 풀고 있습니다.`:_('내일 새 문제가 나옵니다.'));sel.clear();return draw()}
  if(T.pz&&!T.peek){if(!done[`p${T.b}-${T.i}`])gain(4+T.b*4);setTimeout(prizes,300);done[`p${T.b}-${T.i}`]=1;store.set('done',done)}fanfare(true);note=T.peek?_('답을 보고 풀었습니다. 다음에 다시 풀어 보세요.'):_('맞았습니다!');sel.clear();draw()}
function leaveLearn(){const d=T?.daily;T=null;D=null;if(d)return go('home');course();go('course')}
$('cshare').onclick=dailyShare;$('first').onclick=()=>{closeTable();lesson({l:0,i:0})};
$('learn').onclick=()=>{closeTable();course();go('course')};$('cclose').onclick=()=>go('home');$('cexit').onclick=leaveLearn;
$('lessons').onclick=e=>{const b=e.target.closest('[data-l]');if(b)lesson({l:+b.dataset.l,i:0})};
$('books').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;const k=b.dataset.b,i=PZ[k].findIndex((_,i)=>!done[`p${k}-${i}`]);lesson({pz:1,b:k,i:Math.max(0,i)})};
