"""여행, 경험치, 도전 과제, 꾸미기, 백업, 음악, 옛 기록 이어받기, 망가진 저장값. python3 test/meta.py"""
import pathlib,json
from playwright.sync_api import sync_playwright
U=(pathlib.Path(__file__).parent.parent/'docs/index.html').as_uri();errs=[]
def page(b,ls):
    c=b.new_context(locale='ko-KR',viewport={'width':390,'height':844});c.add_init_script("window.__fast=1;window.__brokers=[];window.__relays=[];if(!sessionStorage.x){sessionStorage.x=1;const o="+json.dumps(ls)+";for(const k in o)localStorage['rumi.'+k]=o[k]}");p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:d.dismiss());p.goto(U);p.wait_for_timeout(500);return p
def finish(p):
    for i in range(200):
        p.wait_for_function("!document.querySelector('#main1').disabled",timeout=20000)
        if p.inner_text('#main1')=='결과 보기':break
        p.click('#hint');p.wait_for_function("/이렇게/.test(document.querySelector('#hint').textContent)||/없습니다/.test(document.querySelector('#say').textContent)")
        if '이렇게' in p.inner_text('#hint'):p.click('#hint');p.wait_for_function("!document.querySelector('#main1').disabled")
        p.click('#main1')
    p.wait_for_function("!document.querySelector('#end').hidden",timeout=5000)
get=lambda p,k:json.loads(p.evaluate(f"localStorage['rumi.{k}']||'null'"))
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    # 옛 기록에서 단계 이어받기
    p=page(b,{'tips':'1','games':json.dumps([{'id':f'g{i}','w':i%2,'n':3,'lv':3,'solo':1,'s':10,'got':5,'can':6,'m':{},'c':{}} for i in range(20)]),'done':json.dumps({'l0':1,'p1-0':1})})
    print('이어받은 경험치',get(p,'xp'),p.inner_text('#meB').replace('\n',' '));assert get(p,'xp')==20*12+10*20+23;assert p.locator('#first').is_hidden()
    p.click('#skinB');n=p.locator('#dskin button[data-v]:not([disabled])').count();p.click('[data-v="maru"]');p.click('#dskin [data-x]');assert get(p,'opt')['skin']=='maru';print('열린 꾸미기',n)
    # 여행: 두고 나갔다가 잇기, 끝내고 다음 고장
    p.click('#tripB');assert p.locator('[data-g="1"]').is_disabled();p.click('[data-g="0"]');p.click('#sgGo');p.wait_for_function("!document.querySelector('#main1').disabled");p.click('#main1');p.wait_for_timeout(400);p.click('#quit');assert p.locator('#trip').is_visible();p.click('#tripX')
    p.click('#solo');assert '두던 여행 잇기' in p.inner_text('#soloOn');p.click('#soloOn');x0=get(p,'xp');finish(p);t=get(p,'trip');print('여행 결과',p.inner_text('#end h2'),t,'경험치',x0,'->',get(p,'xp'),p.inner_text('#endS').replace('\n',' '));assert get(p,'xp')>x0
    # 무르고 다시 끝내도 판 경험치는 한 번
    p.click('#endX');x1=get(p,'xp');p.click('#undo');p.wait_for_timeout(300);finish(p);assert get(p,'trip')['0']['n']==t['0']['n'];assert get(p,'xp')-x1<=45+25*3;print('무르고 다시 끝냄',x1,'->',get(p,'xp'))
    p.click('#endHome');assert p.locator('#trip').is_visible();p.click('#tripX');p.click('#recB');print('도전',p.locator('.ach .on').count());assert p.locator('.ach .on').count()>=2;p.click('#drec [data-x]')
    # 음악
    p.click('#setB');p.locator('#o-music').click();p.wait_for_timeout(1500);p.locator('#o-music').click()
    # 백업을 새 기기로
    p.evaluate("navigator.clipboard.writeText=async t=>{window.cp=t}");p.click('#bkOut');t=p.input_value('#bkT');q=page(b,{'tips':'1'});q.click('#setB');q.fill('#bkT','RUMI1.zzz');q.click('#bkIn');assert '맞지 않습니다' in q.inner_text('#bkm');q.fill('#bkT',t);q.click('#bkIn');q.wait_for_timeout(1800);assert get(q,'xp')==get(p,'xp') and len(get(q,'games'))==len(get(p,'games'));print('백업 옮기기 ok',len(t),'자')
    # 망가진 저장값
    r=page(b,{'games':'{bad','xp':'"x"','opt':'{"skin":"없음","tile":"없음"}','face':'99','trip':'{}','solo':'{"st":{"ph":"play"}}','cfg':'{"lv":99}'});r.click('#solo');r.click('#soloGo');r.wait_for_timeout(900);print('망가진 값에서도',r.locator('#main').is_visible(),r.locator('#tiles .t:not([hidden])').count(),'장')
    b.close()
print('오류',errs)
