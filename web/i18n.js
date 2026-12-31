// ───────── 여러 나라 말 ─────────
// 열쇠는 한국어 문장 그대로다. _('문장') 또는 _`문장 ${값}`으로 쓰고, 번역은 web/lang/*.json에 있다.
// {0|tile|tiles}는 0번 값이 1이면 앞, 아니면 뒤를 고른다. '@뒤'는 한국어로는 같고 다른 말로는 달라지는 낱말을 가른다.
const LANGS=[['ko','한국어'],['en','English'],['ja','日本語'],['zh','简体中文'],['tw','繁體中文'],['es','Español']],TAG={ko:'ko',en:'en',ja:'ja',zh:'zh-Hans',tw:'zh-Hant',es:'es'};
const DICT=JSON.parse(document.getElementById('dict').textContent);
const sysLang=()=>{for(const t of navigator.languages?.length?navigator.languages:[navigator.language||'en']){const l=t.toLowerCase();if(/^zh/.test(l))return/hant|-tw|-hk|-mo/.test(l)?'tw':'zh';const k=l.split('-')[0];if(DICT[k]&&k!='tw')return k}return'en'};
let LANG=(()=>{try{const v=JSON.parse(localStorage.getItem('rumi.lang'));if(DICT[v])return v}catch{}return sysLang()})();
function _(k,...a){const raw=Array.isArray(k)?k.reduce((x,s,i)=>x+`{${i-1}}`+s):String(k);let s=DICT[LANG][raw]??raw.replace(/@[가-힣]+$/,'');
  if(s.includes('{'))s=s.replace(/\{(\d)\|([^|{}]*)\|((?:[^{}]|\{\d\})*)\}/g,(m,i,x,y)=>+a[i]==1?x:y).replace(/\{(\d)\}/g,(m,i)=>a[i]??'');
  return LANG=='es'&&a.length?s.replace(/\b([Dd]e|[Aa]) el (?=grupo)/g,(m,p)=>p+'l '):s}
const list=l=>l.join(_('_sep')),sent=(...l)=>l.filter(Boolean).join(_('_join'));
// 페이지에 적어 둔 글자. 처음 모습을 기억해 두고 말이 바뀔 때마다 다시 채운다
const FIXED=[];(()=>{const H=/[가-힣]/,own=e=>e.closest('script,style,pre');
  for(const e of document.querySelectorAll('details li'))FIXED.push([e.innerHTML.trim(),v=>e.innerHTML=v]);
  const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const t=n;if(H.test(t.data)&&!own(t.parentElement)&&!t.parentElement.closest('details li')){const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(t.data);FIXED.push([m[2],v=>t.data=m[1]+v+m[3]])}}
  for(const e of document.querySelectorAll('[aria-label],[placeholder]'))for(const a of['aria-label','placeholder'])if(H.test(e.getAttribute(a)||''))FIXED.push([e.getAttribute(a),v=>e.setAttribute(a,v)])})();
const FONT={ko:'Hahmlet:wght@600;800&family=IBM+Plex+Sans+KR:wght@400;600',en:'Hahmlet:wght@600;800&family=IBM+Plex+Sans:wght@400;600',es:'Hahmlet:wght@600;800&family=IBM+Plex+Sans:wght@400;600',ja:'Shippori+Mincho+B1:wght@600;800&family=IBM+Plex+Sans+JP:wght@400;600',zh:'Noto+Serif+SC:wght@600;900&family=Noto+Sans+SC:wght@400;600',tw:'Noto+Serif+TC:wght@600;900&family=Noto+Sans+TC:wght@400;600'};
function speak(){const h=document.documentElement;h.lang=TAG[LANG];h.dataset.lang=LANG;document.title=_('루미');document.querySelector('meta[name=description]').content=_('_desc');
  let l=document.getElementById('font');if(!l){l=document.createElement('link');l.id='font';l.rel='stylesheet';document.head.append(l)}const u=`https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@700&family=${FONT[LANG]}&display=swap`;if(l.href!=u)l.href=u;
  const m=document.querySelector('link[rel=manifest]');if(m)m.href=LANG=='ko'?'manifest.json':`manifest-${LANG}.json`;for(const[k,f]of FIXED)f(_(k))}
speak();
