"""공유할 때 보이는 그림 docs/og.png를 찍는다. python3 tools/og.py"""
import pathlib
R=pathlib.Path(__file__).parent.parent
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);p=b.new_page(viewport={'width':1200,'height':630});p.add_init_script("window.__brokers=[];window.__relays=[];const M=matchMedia;window.matchMedia=q=>/landscape/.test(q)?{matches:false,addEventListener(){}}:M(q)");p.goto((R/'docs/index.html').as_uri());p.wait_for_timeout(600)
    p.add_style_tag(content="body>*:not(#home),#home>*:not(#hero){display:none!important}#home{padding:0!important;max-width:none!important;display:block!important}#hero{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;max-height:none!important;border-radius:0!important}#hero h1{font-size:150px!important;left:5%!important;top:3%!important}#hero p{display:none!important}")
    p.wait_for_timeout(300);p.screenshot(path=R/'docs/og.png');b.close()
