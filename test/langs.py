"""말마다 자동 선택, 남은 한국어, 넘치는 글자를 잰다. python3 test/langs.py [그림 폴더] [말...]"""
import sys,pathlib,json
from playwright.sync_api import sync_playwright
O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp');src=(pathlib.Path(__file__).parent.parent/'docs/index.html').read_text();tmp=pathlib.Path('/tmp/rummi_langs.html');assert '\nboot();\n}' in src;tmp.write_text(src.replace('\nboot();\n}','\nwindow.__x=s=>eval(s);boot();\n}'));U=tmp.as_uri()   # 안쪽 상태를 볼 창구를 낸 사본
LOC={'en':'en-US','ja':'ja-JP','zh':'zh-CN','tw':'zh-TW','es':'es-MX','ko':'ko-KR'};want=sys.argv[2:] or list(LOC)
S=[(320,568),(390,844),(568,320),(844,390),(820,1180),(1366,768)];errs=[];bad=0
M='''ko=>{const out=[],ok=e=>e.offsetParent!==null&&getComputedStyle(e).visibility!='hidden',H=/[가-힣]/,dl=document.querySelector('dialog[open]'),R=e=>e.getBoundingClientRect();
if(!ko){const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const p=n.parentElement;if(H.test(n.data)&&!p.closest('script,style,#langS,#lic'))out.push('한국어: '+n.data.trim().slice(0,40))}
for(const e of document.querySelectorAll('[aria-label],[placeholder]'))for(const a of['aria-label','placeholder'])if(H.test(e.getAttribute(a)||''))out.push('한국어 '+a+': '+e.getAttribute(a));if(H.test(document.title))out.push('제목 '+document.title)}
for(const e of (dl||document).querySelectorAll('button,.seg label,h1,h2,.p b,.seat b,.p small,#who small,.bar span,#flash,#big div'))if(ok(e)&&!e.closest('#modes')&&!e.classList.contains('t')&&!e.classList.contains('set')){if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline'||e.tagName=='BUTTON'&&e.scrollHeight>e.clientHeight+1)out.push('넘침 '+(e.closest('[id]')?.id||'')+' '+e.tagName+': '+e.textContent.slice(0,40))}
const sy=document.querySelector('#say');if(!dl&&ok(sy)&&sy.scrollHeight>sy.clientHeight+3)out.push('안내 넘침: '+sy.textContent);for(const e of document.querySelectorAll('.p q'))if(ok(e)){const r=R(e);if(r.right>innerWidth+1||r.left<-1)out.push('말풍선 '+e.textContent)}if((dl||document.scrollingElement).scrollWidth>(dl?dl.clientWidth:innerWidth)+1)out.push('가로 넘침');const m=document.querySelector('#main');if(!m.hidden&&!dl&&document.scrollingElement.scrollHeight>innerHeight+1)out.push('세로 넘침');return[...new Set(out)]}'''
G=[{'id':f'g{i}','w':i%2,'n':4,'lv':1+i%5,'solo':int(i%6>0),'s':10,'got':5,'can':12,'m':{'hand':1,'add':2,'one':3,'two':1,'big':1},'c':{'hand':3,'add':5,'one':4,'two':2,'big':2}} for i in range(20)]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for L in want:
        c=b.new_context(locale=LOC[L],viewport={'width':390,'height':844});c.add_init_script("window.__fast=1;window.__brokers=[];window.__relays=[];if(!localStorage['rumi.games']){localStorage['rumi.tips']='1';localStorage['rumi.games']="+json.dumps(json.dumps(G))+";localStorage['rumi.cfg']='{\"bots\":3,\"lv\":2,\"hand\":14}'}")
        p=c.new_page();p.on('pageerror',lambda e:errs.append(L+' '+str(e)));p.goto(U);assert p.evaluate('LANG')==L and p.input_value('#langS')==L,(L,p.evaluate('LANG'))
        def look(n,sizes=S):
            global bad
            for w,h in sizes:
                p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(260);r=p.evaluate(M,L=='ko')
                if r:bad+=len(r);print(L,n,f'{w}x{h}',r[:8])
                p.screenshot(path=O/f'{L}_{n}_{w}.png')
            p.set_viewport_size({'width':390,'height':844})
        D=[(320,568),(390,844),(844,390)]
        def dlg(btn,id,n):p.click(btn);p.wait_for_timeout(100);look(n,D);p.click(f'#{id} [data-x]')
        look('home');dlg('#setB','dset','set');dlg('#ruleB','drule','rule');dlg('#solo','drule','solo');dlg('#meB','dme','me');dlg('#skinB','dskin','skin');dlg('#recB','drec','rec');dlg('#invB','dinv','inv');dlg('#setB','dset','set')
        p.evaluate("document.querySelector('#legalB').click()");look('legal',D);p.click('#dlegal [data-x]')
        p.click('#tripB');look('trip');p.click('[data-g="0"]');look('stage',D);p.click('#dstage [data-x]');p.click('#tripX')
        p.click('#learn');look('course')
        for l in range(10):
            p.evaluate(f"document.querySelector('[data-l=\"{l}\"]').click()");look(f'les{l}',S if l==9 else D[:1]+D[2:]);p.click('#cexit')
        p.evaluate("document.querySelector('[data-b=\"2\"]').click()");p.click('#hint');p.wait_for_timeout(900);look('puz',D);p.click('#cexit');p.click('#cclose')
        p.click('#solo');p.click('#soloGo');W="!document.querySelector('#main1').disabled";seen=set();mid=0
        for i in range(260):
            p.wait_for_function(W,timeout=30000);s=p.inner_text('#say')
            if p.evaluate("__x('N.st.ph')")=='over':break
            p.click('#hint');p.wait_for_function("__x('HN||note')");t=p.inner_text('#say')
            if not mid and i>=4:look('game');mid=1
            if p.evaluate("__x('!!HN')"):
                p.click('#hint');p.wait_for_function(W);t2=p.evaluate("__x('HN?.txt')||''")or p.inner_text('#say');seen|={t2}
                if i==6:look('play',D)
            p.click('#main1')
        p.wait_for_function("!document.querySelector('#end').hidden",timeout=9000);look('end')
        p.click('#endRev');p.wait_for_function("__x('view!=null||note')",timeout=90000);p.wait_for_timeout(800);look('review')
        p.set_viewport_size({'width':390,'height':844});p.click('#menuB');p.wait_for_timeout(400);look('side',D[:2])
        lines=p.evaluate("()=>__x(`H.slice(0,26).map((h,i)=>evText(h,N.st)).concat(H.filter(h=>h.miss).slice(0,6).map(h=>{const i=H.indexOf(h);return tell(H[i-1].tb,h.best.used,h.best.fresh).join(' | ')}))`)");(O/f'{L}_lines.txt').write_text('\n'.join(lines+['']+sorted(seen)))
        c.close();print(L,'끝')
    # 고른 말은 남고, 화면을 새로 열지 않아도 바뀐다
    c=b.new_context(locale='fr-FR',viewport={'width':390,'height':844});p=c.new_page();p.goto(U);assert p.evaluate('LANG')=='en'
    p.click('#setB')
    for l in('ja','ko','es','zh'):p.select_option('#langS',l);assert p.evaluate("document.documentElement.dataset.lang")==l
    p.reload();assert p.evaluate('LANG')=='zh';print('고른 말 유지 ok')
print('문제',bad,'오류',errs)
