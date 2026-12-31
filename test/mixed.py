"""한국어 폰과 영어 폰이 한 판을 두고, 두는 도중에 말을 바꾼다 (가짜 중계 서버 필요). python3 test/mixed.py"""
import pathlib
from playwright.sync_api import sync_playwright
U=(pathlib.Path(__file__).parent.parent/'docs/index.html').as_uri()+'#t-mixed'+str(__import__('random').randrange(9999));errs=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);P=[]
    for l in('ko-KR','en-US'):
        c=b.new_context(locale=l,viewport={'width':390,'height':844});c.add_init_script("localStorage['rumi.tips']='1';window.__brokers=['ws://127.0.0.1:9001/mqtt'];window.__relays=[];window.__ice=[];window.__fast=1");p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.goto(U);P.append(p);p.wait_for_timeout(5000)
    k,e=P;k.wait_for_function("document.querySelectorAll('.seat.in').length==2",timeout=20000);print(k.inner_text('#seats').split('\n'),e.inner_text('#seats').split('\n'))
    k.click('#go');e.wait_for_selector('#main:not([hidden])',timeout=15000);k.wait_for_timeout(1500);print(k.inner_text('#who').split('\n'),'|',e.inner_text('#who').split('\n'));print(k.inner_text('#say'),'|',e.inner_text('#say'))
    assert not __import__('re').search('[가-힣]',e.evaluate("document.querySelector('#main').innerText")),'영어 화면에 한국어'
    r=e.evaluate("[...document.querySelectorAll('#tiles .t')].filter(x=>!x.hidden).length")
    e.click('#menuB');e.wait_for_timeout(300);e.click('#setB2');e.select_option('#langS','es');e.click('#dset [data-x]');e.wait_for_timeout(500);print(e.inner_text('#who').split('\n'),e.inner_text('#say'),e.inner_text('#main1'));assert r==e.evaluate("[...document.querySelectorAll('#tiles .t')].filter(x=>!x.hidden).length")
print('오류',errs)
