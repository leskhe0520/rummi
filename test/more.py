"""길마다 이어지는지(MQTT, Nostr, 직접 연결), 도중에 공개망이 끊겨도 이어지는지, 연결 실패 안내, 오프라인, QR, 기록, 쉬운 규칙. test/fake_broker.js와 test/fake_nostr.js가 떠 있어야 한다. python3 test/more.py [그림 폴더]"""
import sys, pathlib, functools, threading, http.server, json, subprocess
from playwright.sync_api import sync_playwright
import cv2
D=pathlib.Path(__file__).parent.parent/'docs'; O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp'); errs=[]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def serve(): s=http.server.ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(Q,directory=str(D))); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
srv=serve(); U='http://127.0.0.1:8124/'
MQ="window.__brokers=['ws://127.0.0.1:9001/mqtt'];"; NO="window.__brokers=[];"; NS="window.__relays=['ws://127.0.0.1:9003'];"; NN="window.__relays=[];"; ICE="window.__ice=[];"; NORTC="delete window.RTCPeerConnection;"
def ctx(b,w=1000,h=760,mob=False,js='',name=None,hash='',cfg=None):
    c=b.new_context(locale='ko-KR',viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob,device_scale_factor=2 if mob else 1); c.add_init_script("localStorage['rumi.tips']='1'");c.add_init_script('window.__fast=1;'+js+(f"if(!localStorage['rumi.cfg'])localStorage['rumi.cfg']='{json.dumps(cfg)}';" if cfg else ''))
    p=c.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); p.goto(U+hash)
    if name: nickto(p,name)
    return p
who=lambda p:p.inner_text('#who').replace('\n',' '); say=lambda p:p.inner_text('#say'); wf=lambda p,j,t=15000:p.wait_for_function(j,timeout=t)
def play(p):
    p.click('#hint'); wf(p,"/이렇게 놓기/.test(document.querySelector('#hint').textContent)||/없습니다/.test(document.querySelector('#say').textContent)")
    if '이렇게' in p.inner_text('#hint'): p.click('#hint'); wf(p,"/차례 끝내기/.test(document.querySelector('#main1').textContent)&&!document.querySelector('#main1').disabled")
    p.click('#main1')
def rounds(P,n):
    for i in range(n):
        for _ in range(250):
            a=[p for p in P if p.evaluate("!main1.disabled&&/뽑기|끝내기|넘기기|결과/.test(main1.textContent)")]
            if a: break
            P[0].wait_for_timeout(80)
        else: raise Exception('막힘 '+' / '.join(say(p) for p in P))
        if a[0].inner_text('#main1')=='결과 보기': return 'over'
        play(a[0])
def nickto(p,n): p.evaluate("n=>{const e=document.querySelector('#nick');e.value=n;e.dispatchEvent(new Event('input'))}",n)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for tag,js,direct in (('MQTT로 찾고 직접',MQ+NN+ICE,1),('Nostr로 찾고 직접',NO+NS+ICE,1),('Nostr만 거쳐서',NO+NS+NORTC,0),('섞여서',None,0)):
        J=[js]*3 if js else [MQ+NS+ICE,NO+NS+NORTC,MQ+NS+ICE]
        P=[ctx(b,name=n,js=J[i]) for i,n in enumerate(('은석','미영','철수'))]
        for p in P: wf(p,"/3명/.test(document.querySelector('#net').textContent)",25000)
        if direct:
            for p in P: wf(p,"/2명과 바로/.test(document.querySelector('#path').textContent)",20000)
        P[0].wait_for_timeout(500); print(tag,[p.inner_text('#path') for p in P]); P[0].screenshot(path=O/'f0.png'); P[1].click('#go')
        for p in P: p.wait_for_selector('#main:not([hidden])',timeout=9000)
        r=rounds(P,6); P[0].wait_for_timeout(600); a=[p.locator('.p .n').all_inner_texts() for p in P]; print(' ',a[0]); assert a[0]==a[1]==a[2]
        if direct and js.startswith(NO):
            subprocess.run(['pkill','-9','-f','nostr.js']); P[0].wait_for_timeout(2000); r=rounds(P,8); P[0].wait_for_timeout(16000); r=rounds(P,2) if r!='over' else r; print('  공개망이 모두 죽어도 이어짐',[say(p) for p in P]); assert not any('끊겨' in say(p) or '자리 비움' in who(p) for p in P)
            subprocess.Popen(['node','nostr.js'],cwd='/tmp/bk',start_new_session=True,stdout=open('/tmp/bk/nostr.log','w')); P[0].wait_for_timeout(1500)
        if tag=='섞여서' and r!='over':
            P[0].context.close(); R=P[1:]; wf(R[0],"/자리 비움/.test(document.querySelector('#who').textContent)",25000); R[0].wait_for_timeout(5500); r=rounds(R,5); R[0].wait_for_timeout(600); print('  방장이 나간 뒤',[who(p) for p in R])
            if r!='over':
                R[1].reload(); R[1].wait_for_selector('#main:not([hidden])',timeout=20000); R[1].wait_for_timeout(600); print('  새로 고침',who(R[1])); rounds(R,3)
            P=R
        for p in P: p.context.close()
    # 연결 실패
    x=ctx(b,390,844,True,"window.__brokers=['ws://127.0.0.1:1/'];window.__relays=['ws://127.0.0.1:1/'];",cfg={'easy':1,'lv':1}); wf(x,"/닿지 않습니다/.test(document.querySelector('#net').textContent)",20000); x.screenshot(path=O/'fail.png'); assert x.inner_text('#go')=='혼자 두기로 시작'
    # 초대와 QR
    x.click('#invB'); x.click('label:has(#which-priv)'); x.wait_for_timeout(300); a=x.inner_text('#addr'); x.screenshot(path=O/'inv.png'); x.locator('#qr').screenshot(path=O/'qr.png'); got=cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(O/'qr.png')))[0]; print('QR',got); assert got==a and '#t-' in a
    x.click('label:has(#which-main)'); x.wait_for_timeout(200); assert x.inner_text('#addr')==U; x.click('#dinv [data-x]')
    # 쉬운 규칙으로 세 판
    x.click('#go');x.click('#soloGo')
    for g in range(3):
        for i in range(150):
            wf(x,"!main1.disabled",20000)
            if x.inner_text('#main1')=='결과 보기': break
            if g==0 and i==0: wf(x,"/파란 테두리|낼 타일이 없/.test(document.querySelector('#say').textContent)"); x.wait_for_timeout(300); x.screenshot(path=O/'easy.png'); print('쉬운',say(x))
            if i%4==3: x.click('#main1')
            else: play(x)
        wf(x,"!document.getElementById('end').hidden"); x.wait_for_timeout(1200)
        if g<2: x.click('#endGo'); wf(x,"document.getElementById('end').hidden")
    x.click('#endHome'); x.click('#recB'); x.wait_for_timeout(300); x.screenshot(path=O/'rec.png'); print('기록',x.inner_text('#recs').replace('\n',' ')[:260]); x.click('[data-to]'); x.wait_for_timeout(500); assert x.locator('#coach').is_visible(); x.click('#cexit'); x.click('#cclose')
    # 오프라인
    x.wait_for_timeout(800); srv.shutdown(); srv.server_close(); x.context.set_offline(True); x.reload(); x.wait_for_timeout(1500); print('오프라인',x.title(),x.inner_text('#go'),'|',x.inner_text('#net')); x.wait_for_timeout(11000); print(x.inner_text('#net')); x.click('#solo');x.click('#soloGo'); x.wait_for_timeout(500); print(say(x)); print('넘침',x.evaluate('document.documentElement.scrollWidth-innerWidth')); b.close()
print('오류',errs)
