#!/usr/bin/env python3
"""타일, 상, 받침대 그림을 만든다. 결과: art.json (webp data URI). 숫자는 화면에서 글자로 새긴다.
  najeon  옻칠 상에 자개 끊음질 테두리
  jogak   조각보를 깐 상"""
import base64, io, json, pathlib, numpy as np, cv2
from PIL import Image
OUT = pathlib.Path(__file__).parent; f32 = np.float32
def noise(h, w, fy, fx, oct=4, seed=0):
    r = np.random.default_rng(seed); o = np.zeros((h, w), f32); a = 1; t = 0
    for i in range(oct):
        g = r.random((max(2, int(fy*2**i))+3, max(2, int(fx*2**i))+3)).astype(f32)
        o += a*cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
    return o/t
def mix(a, b, t): t = np.asarray(t, f32); t = t[..., None] if t.ndim == 2 else t; return a*(1-t)+b*t
def col(h): return np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)], f32)**2.2
def srgb(a): return (np.clip(a, 0, 1)**(1/2.2)*255+.5).astype(np.uint8)
def uri(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def lit(H, light=(-.42, -.6, .68)):
    gy, gx = np.gradient(H); n = np.dstack([-gx, -gy, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array(light, f32); L /= np.linalg.norm(L); hv = L+np.array([0, 0, 1]); hv /= np.linalg.norm(hv)
    return np.clip(n@L, 0, 1)/L[2], np.clip(n@hv, 0, 1)
def rr(X, Y, w, h, r):                                           # 둥근 네모까지의 거리(안쪽이 음수)
    qx, qy = abs(X)-w/2+r, abs(Y)-h/2+r; return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0))+np.minimum(np.maximum(qx, qy), 0)-r

# ───────── 타일: 본체 120×160, 둘레 여백 16 (그림자 포함) ─────────
def tile(seed, tone='#f6efdc', deep='#e4d6b4'):
    S = 3; W, H = 152*S, 196*S; y, x = np.mgrid[0:H, 0:W].astype(f32)/S; X, Y = x-76, y-92
    d = rr(X, Y, 120, 160, 15); th = rr(X, Y-9, 120, 160, 15)     # 앞면, 아래로 보이는 두께
    h = 9*(1-np.clip(1+d/9, 0, 1)**2)**.5; dif, sp = lit(cv2.GaussianBlur((h*S).astype(f32), (0, 0), 2.2*S))
    grain = noise(H, W, 2.2, 26, 3, seed)*.6+noise(H, W, 5, 5, 3, seed+5)*.4                                   # 상아빛 결
    base = mix(np.broadcast_to(col(tone), (H, W, 3)), np.broadcast_to(col(deep), (H, W, 3)), np.clip(grain*1.3-.38, 0, 1)*.5)
    sheen = np.exp(-(((X+34)/46)**2+((Y+58)/44)**2))
    face = base*(.42+.58*np.clip(dif, 0, 1.35))[..., None]+(.09*sheen+.35*sp**60*(d > -11))[..., None]
    # 손끝이 닿는 아래쪽 오목한 자리
    dim = np.hypot(X/1.0, (Y-50)/1.0)/19; dh = -5*np.clip(1-dim**2, 0, 1)**1.5; dd, ds = lit(cv2.GaussianBlur((dh*S).astype(f32), (0, 0), 1.6*S)); face = face*(.35+.65*dd)[..., None]
    side = np.broadcast_to(col('#b99c66'), (H, W, 3))*(1-.35*np.clip((Y-78)/12, 0, 1))[..., None]
    af, at = np.clip(.5-d*S, 0, 1), np.clip(.5-th*S, 0, 1); a = np.maximum(af, at); rgb = mix(side, face, af)
    sh = lambda dy, b, k: k*cv2.GaussianBlur((rr(X, Y-dy, 118, 160, 15) < 0).astype(f32), (0, 0), b*S)
    sd = np.clip(sh(15, 5, .55)+sh(11, 1.6, .35), 0, .85); A = a+(1-a)*sd; sm = lambda t: cv2.resize(t.astype(f32), (W//S, H//S), interpolation=cv2.INTER_AREA)
    pre = sm(np.clip(rgb, 0, 1)*a[..., None]+col('#120608')*((1-a)*sd)[..., None]); A = sm(A)
    return Image.fromarray(np.dstack([srgb(pre/np.maximum(A, 1e-3)[..., None]), (A*255).astype(np.uint8)]), 'RGBA')

# ───────── 상: 테두리 60, 전체 960×960 (9조각으로 잘라 쓴다) ─────────
N, B = 960, 60
y, x = np.mgrid[0:N, 0:N].astype(f32); edge = np.minimum.reduce([x, N-1-x, y, N-1-y])
def pearl(u, v, t):                                              # 자개 빛: 보는 각도에 따라 분홍, 옥색, 보라로 흐른다
    p = np.stack([.70+.22*np.cos(6.283*(t+.00)+u), .72+.17*np.cos(6.283*(t+.36)+u), .74+.20*np.cos(6.283*(t+.62)+u)], -1); return np.clip(p, 0, 1).astype(f32)**1.7*(.72+.5*v)[..., None]
def rim(c, side):
    H = np.where(edge < B, 10*(1-(1-np.clip(edge/8, 0, 1))**2)-7*np.clip((edge-B+9)/9, 0, 1), 3); d, s = lit(cv2.GaussianBlur(H.astype(f32), (0, 0), 1.2))
    ao = 1-.55*np.exp(-np.clip(edge-B, 0, 99)/9)*(edge >= B)
    return c*(.45+.55*d)[..., None]*ao[..., None]+(.22*s**40*(edge < B+2))[..., None]
def najeon():
    lac = mix(np.broadcast_to(col('#1c1013'), (N, N, 3)), np.broadcast_to(col('#2b161a'), (N, N, 3)), np.clip(noise(N, N, 2, 2, 3, 3)*1.5-.3, 0, 1))
    lac = lac*(.92+.16*noise(N, N, 160, 5, 2, 9))[..., None]+(.012*np.exp(-(((x-330)/360)**2+((y-250)/260)**2)))[..., None]
    # 끊음질: 가는 자개 조각을 이어 붙인 거북등과 마름모 띠 (모서리에서 대칭)
    xs, ys = np.minimum(x, N-1-x), np.minimum(y, N-1-y); hz = ys < xs; al, ac = np.where(hz, xs, ys), np.where(hz, ys, xs)
    P = 28.0; k = al/P; q = ac-14; hgt = 34.0
    a1, b1 = (al/P+q/hgt), (al/P-q/hgt); ia, ib = np.floor(a1), np.floor(b1); fa, fb = a1-ia, b1-ib
    cell = np.minimum.reduce([fa, 1-fa, fb, 1-fb])
    inside = (ac > 14) & (ac < 48); r = np.random.default_rng(2); tab = r.random((97, 89)).astype(f32); t = tab[(ia.astype(int)*7+x.astype(int)//300)%97, (ib.astype(int)*5+hz*11+y.astype(int)//300)%89]
    sheet = noise(N, N, 9, 9, 3, 12); pc = pearl(sheet*5+t*6, noise(N, N, 60, 60, 2, 14), t*1.4+sheet*.6)
    m = np.clip((cell-.075)*26, 0, 1)*inside*(.55+.45*(t > .22))
    ln = lambda at, w: np.clip(w-abs(edge-at)+.5, 0, 1); m = np.maximum.reduce([m, ln(10.5, 1.1), ln(51, 1.1)])
    c = mix(lac, pc, m*.94); return rim(c, None)
def jogak():
    r = np.random.default_rng(12); pal = ['#2f6f78', '#8f3f52', '#3c5a8c', '#a77a35', '#5e4478', '#37725a', '#7c4a35', '#4d6f97']
    c = np.zeros((N, N, 3), f32); seam = np.full((N, N), 99., f32); last = -1
    def cut(x0, y0, x1, y1, dep):                                # 네모를 비스듬히 나누어 조각을 만든다
        nonlocal last
        w, h = x1-x0, y1-y0
        if dep == 0 or (min(w, h) < 150 and r.random() < .6) or min(w, h) < 90:
            k = int(r.integers(len(pal))); k = (k+1) % len(pal) if k == last else k; last = k
            sl = r.uniform(-.07, .07); X, Y = x[y0:y1, x0:x1], y[y0:y1, x0:x1]
            c[y0:y1, x0:x1] = col(pal[k])*r.uniform(.85, 1.12); e = np.minimum.reduce([X-x0, x1-1-X, Y-y0, y1-1-Y]); seam[y0:y1, x0:x1] = e
            if r.random() < .45:                                 # 조각 안을 한 번 더 비스듬히
                k2 = (k+3) % len(pal); L = (X-x0)/w+(Y-y0)/h*(1+sl)-1; c[y0:y1, x0:x1][L > 0] = col(pal[k2]); seam[y0:y1, x0:x1] = np.minimum(e, abs(L)*w*h/np.hypot(w, h))
            return
        f = r.uniform(.34, .66)
        if w > h: m = int(x0+w*f); cut(x0, y0, m, y1, dep-1); cut(m, y0, x1, y1, dep-1)
        else: m = int(y0+h*f); cut(x0, y0, x1, m, dep-1); cut(x0, m, x1, y1, dep-1)
    cut(0, 0, N, N, 6)
    warp, weft = .5+.5*np.sin(x*2.2+noise(N, N, 40, 3, 2, 5)*3), .5+.5*np.sin(y*2.2+noise(N, N, 3, 40, 2, 6)*3); fib = .5*noise(N, N, 300, 6, 1, 7)+.5*noise(N, N, 6, 300, 1, 8)
    H = 1.1*warp*weft+3.2*np.exp(-seam**2/14)-2.4*np.exp(-(seam-5.5)**2/2.2); d, s = lit(cv2.GaussianBlur(H.astype(f32), (0, 0), .7))
    c = c*(.42+.5*d+.2*fib)[..., None]; st = np.clip(1.3-abs(seam-5.5), 0, 1)*((np.floor((x+y)/7) % 2) == 0); c = mix(c, np.broadcast_to(col('#f3ead2'), (N, N, 3)), st*.6)
    g = noise(N, N, 1.4, 60, 3, 31); g2 = noise(N, N, 60, 1.4, 3, 32); hz = np.minimum(y, N-1-y) < np.minimum(x, N-1-x)
    wood = mix(np.broadcast_to(col('#4a2417'), (N, N, 3)), np.broadcast_to(col('#8a4c2a'), (N, N, 3)), np.clip(np.where(hz, g2, g)*1.9-.5, 0, 1)); wood = np.where((edge > 50)[..., None], wood*.6, wood)
    return rim(np.where((edge < B)[..., None], wood, c), None)
def rack():                                                     # 손패 받침대: 호두나무
    H, W = 420, 1200; y, x = np.mgrid[0:H, 0:W].astype(f32); u = y+(noise(H, W, 1.5, 3, 3, 41)-.5)*120; ph = u/17+2.2*np.sin(u/60); ph -= np.floor(ph)
    c = mix(np.broadcast_to(col('#6b3a25'), (H, W, 3)), np.broadcast_to(col('#93583a'), (H, W, 3)), np.clip(noise(H, W, 2, 3, 3, 42)*1.6-.3, 0, 1)); c = mix(c, np.broadcast_to(col('#3f1f14'), (H, W, 3)), np.clip(ph**3, 0, 1)*.45)
    c = c*(.9+.2*noise(H, W, W/8, 6, 2, 43))[..., None]*(1.05-.3*y/H)[..., None]; return c
def frame(c):                                                    # 테두리만 남기고 가운데는 비운다
    return Image.fromarray(np.dstack([srgb(c), np.where(edge < B, 255, 0).astype(np.uint8)]), 'RGBA')
def mid(c): return Image.fromarray(srgb(c)[B:N-B, B:N-B])
nj, jg = najeon(), jogak()
art = {'tile': [uri(tile(s), 88) for s in (1, 2, 3)], 'najeon': [uri(frame(nj), 80), uri(mid(nj), 74)], 'jogak': [uri(frame(jg), 80), uri(mid(jg), 80)], 'rack': uri(Image.fromarray(srgb(rack())), 78)}
(OUT/'art.json').write_text(json.dumps(art)); print({k: (len(v) if isinstance(v, str) else sum(map(len, v)))//1024 for k, v in art.items()})
