#!/usr/bin/env python3
"""web/ + art/ -> docs/index.html (한 파일에 모두 담는다)"""
import html, json, pathlib
R = pathlib.Path(__file__).parent; rd = lambda p: (R/p).read_text()
app = rd('web/app.js')
for k in ('net', 'core', 'extra', 'pwa', 'faces', 'learn', 'meta', 'scene'): app = app.replace(f'/*{k.upper()}*/', rd(f'web/{k}.js'))
secp = rd('vendor/secp256k1.js'); secp = secp[:secp.index('\nexport ')]
app = app.replace('/*SECP*/', 'const SECP=(()=>{' + secp + '\nreturn {schnorr}})();')
app = app.replace('/*QR*/', rd('vendor/qrcode.js').split('// UTF-8 text')[0])
page = rd('web/page.html').replace('<!--DATA-->', f'<script id="art" type="application/json">{json.dumps({**json.loads(rd("art/art.json")), **json.loads(rd("art/more.json"))})}</script>\n<script id="puzzles" type="application/json">{rd("web/puzzles.json")}</script>')
page = page.replace('/*RULES*/', rd('web/rules.js')).replace('/*APP*/', app)
page = page.replace('/*LICENSES*/', html.escape(rd('vendor/LICENSES.txt')))
langs = {f.stem: json.loads(f.read_text()) for f in sorted((R/'web/lang').glob('*.json'))}
page = page.replace('/*I18N*/', rd('web/i18n.js')).replace('/*DICT*/', json.dumps(langs, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
(R/'docs').mkdir(exist_ok=True)
for f in ('sw.js', 'manifest.json'): (R/'docs'/f).write_text(rd('web/'+f))
for k, d in langs.items():                                       # 앱으로 설치했을 때의 이름도 그 나라 말로
    if k == 'ko': continue
    m = json.loads(rd('web/manifest.json')); m.update(name=d['루미'], short_name=d['루미'], description=d['_title'], lang={'zh': 'zh-Hans', 'tw': 'zh-Hant'}.get(k, k)); m['shortcuts'][0]['name'] = d['오늘의 문제']
    (R/f'docs/manifest-{k}.json').write_text(json.dumps(m, ensure_ascii=False))
(R/'docs/index.html').write_text(page); (R/'docs/.nojekyll').touch(); print(len(page)//1024, 'KB')
