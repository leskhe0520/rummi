#!/usr/bin/env python3
"""꾸미기 그림: 대청마루, 달밤 상과 백자, 옥, 오동나무 타일. render_art.py의 도구를 그대로 쓴다. 결과: more.json"""
import pathlib
src = (pathlib.Path(__file__).parent/'render_art.py').read_text().split('nj, jg = ')[0]
src = src.replace("deep='#e4d6b4')", "deep='#e4d6b4', side_c='#b99c66', gloss=1.)").replace("col('#b99c66')", 'col(side_c)').replace('(.09*sheen+', 'gloss*(.09*sheen+')
exec(src)
flat = lambda h: np.broadcast_to(col(h), (N, N, 3))
xs, ys = np.minimum(x, N-1-x), np.minimum(y, N-1-y); al, ac = np.where(ys < xs, xs, ys), np.where(ys < xs, ys, xs)
ln = lambda at, w: np.clip(w-abs(edge-at)+.5, 0, 1); E3 = (edge < B)[..., None]
def maru():                                                      # 넓은 널, 놋쇠 못을 박은 옻칠 틀
    W = 140; row = (y//W).astype(int); off = np.random.default_rng(5).uniform(0, 1, 12)
    g = noise(N, N, 70, 2.2, 4, 51); u = y+(noise(N, N, 5, 3, 3, 52)-.5)*46; ph = u/11+1.6*np.sin(u/37+off[row]*9); ph -= np.floor(ph)
    tone = np.array([.0, .35, .15, .55, .25, .45, .1, .5, .2, .4, .3, .6], f32)[row]
    c = mix(flat('#875733'), flat('#5a351f'), np.clip(tone*.6+g*.5-.1, 0, 1)); c = mix(c, flat('#3d2114'), ph**4*.42)
    dy = np.minimum(y % W, W-y % W); jx = (x+off[row]*960) % 480; dx = np.minimum(jx, 480-jx)
    c = c*(1-.75*np.exp(-(dy/1.7)**2)+.1*np.exp(-((dy-4)/2)**2))[..., None]*(1-.65*np.exp(-(dx/1.5)**2))[..., None]
    q = al % 40-20; d = np.hypot(q, ac-30); hi = np.clip(1-np.hypot(q+3, ac-27)/5, 0, 1); br = flat('#d8aa4e')
    f = flat('#2a0f10')*(.9+.3*noise(N, N, 90, 5, 2, 53))[..., None]; f = mix(f, br*(.55+.9*hi)[..., None], np.clip(9-d, 0, 1)); f = mix(f, br, np.maximum(ln(13, 1.2), ln(47, 1.2))*.9)
    return rim(np.where(E3, f, c), None)
def dalbam():                                                    # 쪽빛 비단에 달과 구름, 은실 물결 틀
    n1, n2 = noise(N, N, 2, 3, 4, 61), noise(N, N, 5, 9, 4, 62); c = mix(flat('#131c46'), flat('#26397a'), np.clip(n1*1.5-.35, 0, 1)); md = np.hypot(x-700, y-260)
    c = c+col('#9fb0e8')*(.16*np.exp(-md/170))[..., None]; c = mix(c, flat('#8f9bd0'), np.clip(70-md, 0, 1)*(.34+.12*n2))
    c = mix(c, flat('#5367ad'), np.clip(np.sin(y/52+n2*7+x/260)*2-1.15, 0, 1)*np.clip(n1*2-.55, 0, 1)*.4); c = c*(.93+.06*(1+np.sin((x+y)*1.9)*np.sin((x-y)*1.9)))[..., None]
    r = np.random.default_rng(8); st = np.zeros((N, N), f32)
    for a, b in r.integers(70, 890, (90, 2)): st[b, a] = r.uniform(3, 9)
    c = c+cv2.GaussianBlur(st, (0, 0), 1.1)[..., None]*.5
    P, v, w = 30., ac-10, np.zeros((N, N), f32)
    for k in range(4, -1, -1):
        cy = k*10.; cx = (al+(k % 2)*P/2) % P-P/2; dd = np.hypot(cx, v-cy); w = np.where((dd < 16) & (v < cy+1), np.maximum.reduce([np.clip(1.1-abs(dd-t), 0, 1) for t in (15, 10.5, 6)]), w)
    f = mix(flat('#1a2559'), flat('#d5dcf2'), w*.85*(ac < 52)); f = mix(f, flat('#e6ebfa'), np.maximum(ln(8, 1.3), ln(52, 1.3))); return rim(np.where(E3, f, c), None)
T = {'baekja': ('#fbfcfd', '#e1eaf1', '#9fb2c6', 1.5), 'ok': ('#dcefdf', '#b4d9c0', '#6a9f81', 1.3), 'odong': ('#ecd2a4', '#cfa468', '#87572c', .45)}
im = {k: [tile(i, *v) for i in (1, 2, 3)] for k, v in T.items()}; tb = {'maru': maru(), 'dalbam': dalbam()}
art = {**{k: [uri(i, 86) for i in v] for k, v in im.items()}, **{k: [uri(frame(c), 78), uri(mid(c), 72)] for k, c in tb.items()}}
(OUT/'more.json').write_text(json.dumps(art)); print({k: sum(map(len, v))//1024 for k, v in art.items()})
pv = Image.new('RGBA', (1940, 960))
for i, c in enumerate(tb.values()): pv.paste(Image.fromarray(srgb(c)).convert('RGBA'), (i*980, 0)); [pv.alpha_composite(t[0], (120+j*140+i*980, 380)) for j, t in enumerate(im.values())]
pv.convert('RGB').save('/tmp/art2.jpg')
