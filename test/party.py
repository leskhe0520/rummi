"""나만 나가기, 다시 앉기, 재촉, 두 번 두드리기, 오늘의 문제, 결과 화면. test/fake_broker.js 필요. python3 test/party.py [그림 폴더]"""
import sys,pathlib,functools,threading,http.server
from playwright.sync_api import sync_playwright
D=pathlib.Path(__file__).parent.parent/'docs';O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp');errs=[]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8126),functools.partial(Q,directory=str(D)));threading.Thread(target=s.serve_forever,daemon=True).start();U='http://127.0.0.1:8126/'
wf=lambda p,j,t=15000:p.wait_for_function(j,timeout=t);say=lambda p:p.inner_text('#say');who=lambda p:p.inner_text('#who').replace('\n',' ')
def ctx(b,w,h,name,hash=''):
    c=b.new_context(locale='ko-KR',viewport={'width':w,'height':h});c.add_init_script("localStorage['rumi.tips']='1'");c.add_init_script("window.__fast=1;window.__stuck=5000;window.__brokers=['ws://127.0.0.1:9001/mqtt'];window.__relays=[];window.__ice=[];if(!localStorage['rumi.cfg'])localStorage['rumi.cfg']='{\"bots\":1,\"lv\":3}';const N0=Date.now;window.__sk=0;Date.now=()=>N0()+window.__sk")
    p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.goto(U+hash);nickto(p,name) if name else 0;return p
mine=lambda p:p.evaluate("!main1.disabled&&/뽑기|끝내기|넘기기/.test(main1.textContent)")
def play(P,n):
    for i in range(n):
        for _ in range(200):
            a=[p for p in P if mine(p)]
            if a: break
            P[0].wait_for_timeout(60)
        else: raise Exception('막힘 '+' / '.join(say(p) for p in P))
        p=a[0];p.click('#hint');wf(p,"/이렇게/.test(document.querySelector('#hint').textContent)||/없습니다/.test(document.querySelector('#say').textContent)")
        if '이렇게' in p.inner_text('#hint'):p.click('#hint');wf(p,"!document.querySelector('#main1').disabled")
        p.click('#main1')
def nickto(p,n): p.evaluate("n=>{const e=document.querySelector('#nick');e.value=n;e.dispatchEvent(new Event('input'))}",n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    x=ctx(b,390,844,'은석');y=ctx(b,1180,820,'미영');z=ctx(b,844,390,'철수');P=[x,y,z];assert x.locator('#first').is_visible();x.screenshot(path=O/'n_home.png')
    for p in P:wf(p,"/3명/.test(document.querySelector('#net').textContent)")
    x.click('#go')
    for p in P:p.wait_for_selector('#main:not([hidden])',timeout=9000)
    x.wait_for_timeout(300);[p.screenshot(path=O/f'n_flash{i}.png') for i,p in enumerate(P)];play(P,4)
    # 방장(은석)이 나만 나가기: 나머지는 이어지고, 은석은 로비에 머문다
    x.click('#quit');x.wait_for_timeout(150);x.screenshot(path=O/'n_quit.png');x.click('#leave');x.wait_for_timeout(300);assert x.locator('#home').is_visible();play([y,z],3);x.wait_for_timeout(600)
    assert x.locator('#home').is_visible();assert '컴퓨터가 대신' in who(y);print('나만 나가기',who(y),'| 로비:',x.inner_text('#go'),x.inner_text('#seats').replace('\n',' '))
    x.click('#go');wf(x,"document.querySelector('#who').textContent.includes('나')");x.wait_for_timeout(400);assert '컴퓨터가 대신' not in who(y);print('다시 앉음',who(y));play(P,3)
    # 재촉: 2분이 지나면 다른 사람이 컴퓨터에게 한 차례를 맡길 수 있다
    while not any(mine(p) for p in P):x.wait_for_timeout(60)
    t=[p for p in P if mine(p)][0];o=[p for p in P if p is not t][0]
    wf(o,"/대신 두기/.test(document.querySelector('#main1').textContent)",12000)
    n=o.locator('#log button').count();print('재촉',o.inner_text('#main1'),who(o));assert '대신 두기' in o.inner_text('#main1');o.click('#main1');wf(o,f"document.querySelectorAll('#log button').length>{n}");o.wait_for_timeout(900);play(P,2)
    # 끝까지
    for i in range(200):
        if y.inner_text('#main1')=='결과 보기':break
        play(P,1);y.wait_for_timeout(50)
    y.wait_for_timeout(2000);[p.screenshot(path=O/f'n_end{i}.png') for i,p in enumerate(P)];print('끝',y.inner_text('#end h2'),y.inner_text('#end ol').replace('\n',' ')[:200])
    # 끝난 뒤 한 명이 로비로 나가 있으면 다음 판에 끌려오지 않는다
    y.click('#endGo');wf(x,"document.querySelector('#end').hidden");x.wait_for_timeout(500);print('다음 판',who(x))
    z.click('#quit');z.click('#stop');[wf(p,"!document.querySelector('#home').hidden") for p in P];print('모두 끝내기 ok');[p.context.close() for p in P]
    # 두 번 두드리기
    d=ctx(b,390,844,'');d.click('#learn');d.click('[data-l="3"]');d.wait_for_timeout(500)
    for k in(16,20,21):d.locator(f'#tiles [data-t="{k}"]').dblclick();d.wait_for_timeout(450)
    print('두 번 두드리기',say(d));assert '3장' in say(d);d.locator('#tiles [data-t="21"]').dblclick();d.wait_for_timeout(300);assert '2장' in say(d)
    d.click('#cexit');d.click('[data-l="0"]');d.wait_for_timeout(400);d.locator('#tiles [data-t="16"]').dblclick();d.wait_for_timeout(300);print('새 묶음',say(d));assert '3장' in say(d);d.click('#cexit');d.click('#cclose')
    # 오늘의 문제
    d.click('#daily');d.wait_for_timeout(500);d.screenshot(path=O/'n_daily.png')
    d.evaluate("window.__sk+=65000");d.click('#hint');wf(d,"/이렇게/.test(document.querySelector('#hint').textContent)");d.click('#hint');d.click('#main1');print('오늘',say(d));assert '답을 보고' in say(d);d.click('#main1');assert d.locator('#home').is_visible();d.context.close()
    e=ctx(b,844,390,'','#daily');e.wait_for_timeout(1500);print('링크로',e.inner_text('#ctitle'),e.inner_text('#ccount'));e.screenshot(path=O/'n_daily2.png');b.close()
print('오류',errs)
