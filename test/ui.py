"""화면 시험: 혼자 두기, 강의, 여럿이 두기(가짜 중계 서버 ws://127.0.0.1:9001 필요). python3 test/ui.py [그림 폴더]"""
import sys, pathlib, functools, threading, http.server
from playwright.sync_api import sync_playwright
D=pathlib.Path(__file__).parent.parent/'docs'; O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp'); errs=[]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(Q,directory=str(D))); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8123/'
def ctx(b,w,h,mob=False,fast=True):
    c=b.new_context(locale='ko-KR',viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob,device_scale_factor=2 if mob else 1)
    c.add_init_script("localStorage['rumi.tips']='1'");c.add_init_script("window.__brokers=['ws://127.0.0.1:9001/mqtt'];window.__relays=[];window.__ice=[];"+('window.__fast=1;' if fast else '')); p=c.new_page()
    p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text and '401' not in m.text else None); p.goto(U); return p
say=lambda p:p.inner_text('#say')
def turn(p,t=30000): p.wait_for_function("!document.querySelector('#main1').disabled",timeout=t)
def playturn(p):
    """훈수대로 두거나 한 장 뽑는다"""
    (None if '이렇게' in p.inner_text('#hint') else p.click('#hint')); p.wait_for_function("/이렇게 놓기/.test(hint.textContent)||/없습니다/.test(document.querySelector('#say').textContent)"); 
    if '이렇게' in p.inner_text('#hint'): p.click('#hint'); p.wait_for_function("/차례 끝내기/.test(main1.textContent)&&!main1.disabled")
    p.click('#main1')
def dbg(p): print('막힘',say(p),p.inner_text('#acts'),p.inner_text('#log')[-60:]); p.screenshot(path=O/'stuck.png')
def nickto(p,n): p.evaluate("n=>{const e=document.querySelector('#nick');e.value=n;e.dispatchEvent(new Event('input'))}",n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    m=ctx(b,390,844,True); m.wait_for_function("/혼자입니다/.test(net.textContent)",timeout=12000); m.wait_for_timeout(500); m.screenshot(path=O/'home.png')
    # 혼자 두기: 훈수대로 끝까지
    m.click('#solo');m.click('#soloGo'); turn(m); m.wait_for_timeout(700); m.screenshot(path=O/'deal.png')
    for i in range(150):
        m.wait_for_function("!main1.disabled||!document.getElementById('end').hidden",timeout=20000)
        if m.inner_text('#main1')=='결과 보기': break
        if i==9: m.wait_for_timeout(400); m.screenshot(path=O/'mid.png')
        if i==10:
            n=m.locator('#log button').count(); m.click('#hint'); m.wait_for_timeout(300); m.screenshot(path=O/'hint.png')
        try: playturn(m); m.wait_for_timeout(60)
        except Exception: dbg(m); print(errs); raise
    m.wait_for_timeout(1500); m.screenshot(path=O/'end.png'); print('혼자 두기 끝',i,m.inner_text('#end h2')); 
    m.click('#endRev'); m.wait_for_timeout(2500); print(say(m)); m.screenshot(path=O/'rev.png',full_page=True)
    print('가로 넘침',m.evaluate('document.documentElement.scrollWidth-innerWidth'))
    # 무르기
    m.locator('#nav [data-n=last]').click(force=True) if m.locator('#nav [data-n=last]').is_enabled() else None
    # 강의: 끌어서 놓기
    m.click('#quit'); m.click('#learn'); m.screenshot(path=O/'course.png'); m.click('[data-l="0"]'); m.wait_for_timeout(500)
    for t in (16,17,18): m.locator(f'#tiles [data-t="{t}"]').tap()
    m.wait_for_timeout(300); bb=m.locator('#board').bounding_box(); m.touchscreen.tap(bb['x']+bb['width']/2,bb['y']+bb['height']-50); m.wait_for_timeout(400); m.screenshot(path=O/'lesson.png'); print('강의',say(m)); m.click('#main1'); print(say(m)); assert '맞았' in say(m)
    m.click('#main1'); m.click('#cexit'); m.click('[data-l="5"]'); m.wait_for_timeout(500)
    m.click('#cexit'); m.click('[data-b="4"]'); m.wait_for_timeout(500); m.screenshot(path=O/'puz.png'); m.context.close()
    # 줄 가르기: 마우스로 끌기
    d=ctx(b,1280,860); d.click('#learn'); d.click('[data-l="5"]'); d.wait_for_timeout(500)
    def mid(s): q=d.locator(s).bounding_box(); return q['x']+q['width']/2,q['y']+q['height']/2
    a=mid('#tiles [data-t="69"]'); z=mid('#tiles [data-t="17"]'); d.mouse.move(*a); d.mouse.down(); d.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2); d.mouse.move(z[0],z[1]+4); d.wait_for_timeout(200); d.screenshot(path=O/'drag.png'); d.mouse.up(); d.wait_for_timeout(300); print('가르기',say(d)); assert '1장을 냈' in say(d); d.click('#cexit'); d.click('#cclose')
    # 여럿이
    x=ctx(b,390,844,True); y=ctx(b,1000,700)
    for i,p in enumerate((d,x,y)): nickto(p,['은석','미영','철수'][i])
    for p in (d,x,y): p.wait_for_function("/3명/.test(net.textContent)",timeout=15000)
    d.wait_for_timeout(500); d.screenshot(path=O/'lobby.png'); x.screenshot(path=O/'lobbym.png')
    x.click('#go'); 
    for p in (d,x,y): p.wait_for_selector('#main:not([hidden])',timeout=8000)
    d.wait_for_timeout(800)
    P=[d,x,y]
    def actor():
        for _ in range(300):
            for p in P:
                if p.locator('#main').is_visible() and p.evaluate("!main1.disabled&&view_ok()"): return p
            d.wait_for_timeout(100)
        raise Exception('차례가 오지 않음 '+' / '.join(say(p) for p in P))
    for p in P: p.evaluate("window.view_ok=()=>/뽑기|끝내기|넘기기|결과/.test(main1.textContent)")
    for i in range(24):
        p=actor(); 
        if p.inner_text('#main1')=='결과 보기': break
        if i==15:
            p.click('#hint'); p.wait_for_timeout(400)
            if '이렇게' in p.inner_text('#hint'): p.click('#hint'); p.wait_for_timeout(1200); [q.screenshot(path=O/f'live{n}.png') for n,q in enumerate(P)]; p.click('#main1'); continue
        playturn(p)
    d.wait_for_timeout(1200); c=[p.locator('#who').inner_text() for p in P]; print([t.replace('\n',' ') for t in c])
    # 한마디, 방장이 나가도 이어지는지
    if x.inner_text('#main1')=='결과 보기': d.screenshot(path=O/'mend.png'); x.click('#endGo'); [p.wait_for_function("document.querySelector('#end').hidden",timeout=8000) for p in P]; print('다음 판',x.locator('#who').inner_text().replace('\n',' '))
    x.click('#talkB'); x.click('[data-s="3"]'); d.wait_for_timeout(500); print('한마디',d.locator('#who q').count()); d.screenshot(path=O/'talk.png')
    host=[p for p in P if p.evaluate("!!localStorage")][0]; host=d
    host.context.close(); P=[x,y]; print('한 사람 나감')
    x.wait_for_function("/자리 비움/.test(who.textContent)",timeout=20000); 
    d=x
    for i in range(6):
        p=actor(); 
        if p.inner_text('#main1')=='결과 보기': break
        playturn(p); p.wait_for_timeout(150)
    print('이어짐',say(x),'|',say(y)); x.screenshot(path=O/'after.png')
    # 새로 고침하면 같은 자리로
    y.reload(); y.wait_for_selector('#main:not([hidden])',timeout=15000); y.wait_for_timeout(800); print('새로 고침',y.locator('#who').inner_text().replace('\n',' '))
    # 늦게 온 사람이 앉기
    z=ctx(b,1280,860); nickto(z,'늦둥이'); z.wait_for_timeout(5000); print('늦게 온 사람',z.locator('#main').is_visible(),say(z)); z.screenshot(path=O/'late.png')
    z.click('#main1'); z.wait_for_function("!/구경/.test(document.querySelector('#say').textContent)",timeout=8000); print('앉음',z.locator('#who').inner_text().replace('\n',' '))
    for p in (x,y,z): p.context.close()
    print('오류',errs); sys.stdout.flush()
    # claude.ai의 room을 흉내 내어 두 창으로, 시간 제한까지
    c=b.new_context(locale='ko-KR',viewport={'width':1000,'height':760}); c.add_init_script('''window.__fast=1;window.claude={use:async n=>n!='room'?null:{join:async t=>{const bc=new BroadcastChannel(t),me=Math.random().toString(36),m=new Map,L=[];let mine={};const f=()=>L.forEach(x=>x({}));const s=()=>{if(JSON.stringify(mine).length>4096)console.error('4KB 넘음');bc.postMessage({me,mine})};
      bc.onmessage=e=>{const d=e.data,nw=!m.has(d.me);if(d.bye)m.delete(d.me);else m.set(d.me,d.mine);if(nw)s();f()};addEventListener('pagehide',()=>bc.postMessage({me,bye:1}));
      return{presence:async p=>{mine={...mine,...JSON.parse(JSON.stringify(p))};s()},peers:()=>[{sameTab:true,presence:mine},...[...m.values()].map(p=>({sameTab:false,presence:p}))],onPeers:g=>{L.push(g)},onConnection:g=>g(true),leave:async()=>bc.close()}}}};''')
    q=[c.new_page(),c.new_page()]
    for p in q: p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text and '401' not in m.text else None); p.goto(U)
    for p in q: p.wait_for_function("/2명/.test(document.querySelector('#net').textContent)",timeout=15000)
    q[0].evaluate("document.querySelector('#ruleB').click();document.querySelector('#lim-60').value=2;document.querySelector('#lim-60').click();document.querySelector('#drule').close()"); q[0].wait_for_timeout(300); q[1].click('#go')
    for p in q: p.wait_for_selector('#main:not([hidden])',timeout=8000)
    q[0].wait_for_timeout(9500); print('room',[p.locator('#who').inner_text().replace('\n',' ')+say(p) for p in q],q[0].locator('#log').inner_text().replace('\n',' ')); q[0].screenshot(path=O/'room.png')
    c.close(); b.close()
print('오류',errs)
