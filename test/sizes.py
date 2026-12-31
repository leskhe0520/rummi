"""화면 크기마다 배치를 찍고, 잘리거나 겹치는 것이 없는지 잰다. python3 test/sizes.py [그림 폴더]"""
import sys,pathlib,random
from playwright.sync_api import sync_playwright
O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp'); U='file://'+str(pathlib.Path(__file__).parent.parent/'docs/index.html'); errs=[]
S={'폰작음세로':(320,568),'폰세로':(390,844),'폰큼세로':(430,932),'접는폰겉':(344,882),'접는폰속':(712,768),'폰작음가로':(568,320),'폰가로':(844,390),'폰큼가로':(932,430),'태블릿세로':(820,1180),'태블릿가로':(1180,820),'큰태블릿가로':(1366,1024),'큰태블릿세로':(1024,1366),'작은노트북':(1280,640),'컴퓨터':(1536,864),'큰컴퓨터':(1920,1080),'좁은창':(800,560)}
N=dict(zip(S,'ps p pl fo fi psl pla pll tp tl tL tP nb pc PC win'.split()))
M='''()=>{const out=[],v=[innerWidth,innerHeight],R=e=>e.getBoundingClientRect(),ok=e=>e&&e.offsetParent!==null&&getComputedStyle(e).visibility!='hidden';
const sc=document.scrollingElement;if(sc.scrollHeight>v[1]+1&&!document.getElementById('main').hidden)out.push([...document.querySelectorAll('body *')].filter(e=>ok(e)&&R(e).bottom>v[1]+2&&!e.closest('#side')).slice(0,4).map(e=>(e.id||e.className||e.tagName)+(R(e).bottom|0)).join());if(sc.scrollWidth>v[0]+1)out.push('가로 넘침 '+sc.scrollWidth);if(!document.getElementById('main').hidden&&sc.scrollHeight>v[1]+1)out.push('세로 넘침 '+sc.scrollHeight);
const L=[...document.querySelectorAll('#play>header button,#who .p,#coach,#board,#say,#rack,#acts button')].filter(ok).map(e=>[e.id||e.className||e.textContent,R(e)]);
for(const[n,r]of L)if(r.left<-1||r.top<-1||r.right>v[0]+1||r.bottom>v[1]+1)out.push('화면 밖 '+n+JSON.stringify([r.left|0,r.top|0,r.right|0,r.bottom|0]));
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i][1],b=L[j][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)out.push('겹침 '+L[i][0]+' / '+L[j][0])}
for(const b of document.querySelectorAll('#acts button,#play>header button'))if(ok(b)&&(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1))out.push('글자 넘침 '+b.textContent);
const T=[...document.querySelectorAll('#tiles .t')].filter(e=>!e.hidden).map(R),bo=R(document.getElementById('board')),ra=R(document.getElementById('rack'));let bw=0,rw=0;for(const t of T){const y=t.top+t.height/2,x=t.left+t.width/2,inn=r=>t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+2;if(inn(bo))bw=t.width;else if(inn(ra))rw=t.width;else out.push('타일이 자리 밖')}
return[out,Math.round(bw),Math.round(rw),R(document.getElementById('board')).width|0,R(document.getElementById('board')).height|0]}'''
def nickto(p,n): p.evaluate("n=>{const e=document.querySelector('#nick');e.value=n;e.dispatchEvent(new Event('input'))}",n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); bad=0
    c=b.new_context(locale='ko-KR',viewport={'width':390,'height':844}); c.add_init_script("localStorage['rumi.tips']='1'");c.add_init_script("window.__fast=1;window.__brokers=[];window.__relays=[];if(!localStorage['rumi.cfg'])localStorage['rumi.cfg']='{\"bots\":3,\"lv\":4}'")
    p=c.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); p.goto(U)
    for n,(w,h) in S.items():
        p.set_viewport_size({'width':w,'height':h}); p.wait_for_timeout(200); p.screenshot(path=O/f'h_{N[n]}.png'); x=p.evaluate('''[document.scrollingElement.scrollWidth-innerWidth,Math.round(document.querySelector('#go').getBoundingClientRect().bottom),innerHeight]'''); 
        if x[0]>0 or x[1]>h: bad+=1; print('로비',n,x)
    p.click('#solo');p.click('#soloGo')
    def act():
        p.wait_for_function("!document.querySelector('#main1').disabled",timeout=20000)
        if p.inner_text('#main1')=='결과 보기': return False
        p.click('#hint'); p.wait_for_function("/이렇게/.test(document.querySelector('#hint').textContent)||/없습니다/.test(document.querySelector('#say').textContent)")
        if '이렇게' in p.inner_text('#hint'): p.click('#hint'); p.wait_for_function("!document.querySelector('#main1').disabled")
        p.click('#main1'); return True
    for stage in range(3):
        for i in range((1,7,6)[stage]):
            if not act(): break
        p.wait_for_function("!document.querySelector('#main1').disabled")
        for n,(w,h) in S.items():
            p.set_viewport_size({'width':w,'height':h}); p.wait_for_timeout(420); r=p.evaluate(M); p.screenshot(path=O/f'g{stage}_{N[n]}.png')
            if r[0]: bad+=1
            print(stage,n,f'{w}x{h}','판 타일',r[1],'손패 타일',r[2],'판',r[3:],r[0] or 'ok')
    p.evaluate("document.querySelector('#end').hidden||document.querySelector('#endX').click()")
    # 서랍, 지난 차례, 강의
    for n in ('폰세로','폰가로','태블릿세로'):
        w,h=S[n]; p.set_viewport_size({'width':w,'height':h}); p.wait_for_timeout(300); p.click('#menuB'); p.wait_for_timeout(400); p.screenshot(path=O/f'd_{N[n]}.png'); p.click('#log button:nth-child(3)'); p.wait_for_timeout(350); print(n,'서랍',p.inner_text('#say'),p.inner_text('#acts').replace('\n',' ')); r=p.evaluate(M); print(r[0] or 'ok'); p.screenshot(path=O/f'v_{N[n]}.png'); p.click('#undo'); p.click('#main1')
    p.evaluate("document.querySelector('#quit').click()"); p.click('#learn')
    for n in S:
        w,h=S[n]; p.set_viewport_size({'width':w,'height':h})
        if n=='폰작음세로': p.click('[data-l="6"]')
        p.wait_for_timeout(420); r=p.evaluate(M); p.screenshot(path=O/f'l_{N[n]}.png')
        if r[0]: bad+=1; print('강의',n,r)
    p.click('#cexit'); p.click('#cclose')
    for n in ('폰작음가로','폰가로','폰세로'):
        w,h=S[n]; p.set_viewport_size({'width':w,'height':h}); p.click('#invB'); p.wait_for_timeout(200); p.screenshot(path=O/f'i_{N[n]}.png'); p.click('#dinv [data-x]')
    b.close()
print('문제',bad,'오류',errs)
