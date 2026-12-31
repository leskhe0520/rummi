// 화면에 나오는 한국어를 빠짐없이 뽑는다. node tools/strings.js  (test/lang.js 가 번역과 대조한다)
const fs=require('fs'),R=f=>fs.readFileSync(__dirname+'/../web/'+f,'utf8'),H=/[가-힣]/;
function js(src){const out=new Set;                                              // 문자열과 서식 문자열의 한국어. ${}는 {0}, {1}…로 바꾼다
  function tmpl(s,i){let k='',n=0,j=i+1;while(s[j]!='`'){if(s[j]=='\\'){k+=s[j+1];j+=2;continue}if(s[j]=='$'&&s[j+1]=='{'){j=code(s,j+2,true)+1;k+=`{${n++}}`;continue}k+=s[j++]}if(H.test(k.replace(/<[^>]*>/g,'')))out.add(k);return j+1}
  function code(s,i,inner){let d=0,last='';while(i<s.length){const c=s[i];
      if(c=='/'&&s[i+1]=='/'){i=s.indexOf('\n',i);if(i<0)return s.length;continue}
      if(c=='/'&&/[=(,!&|?:{;\s]/.test(last||'(')&&s[i+1]!='*'&&!/[\w)\]]\s*$/.test(s.slice(Math.max(0,i-3),i))){let cl=0;i++;while(s[i]!='/'||cl){if(s[i]=='\\')i++;else if(s[i]=='[')cl=1;else if(s[i]==']')cl=0;i++}i++;last='x';continue}
      if(c=='`'){i=tmpl(s,i);last='x';continue}
      if(c=="'"||c=='"'){let j=i+1,k='';while(s[j]!=c){if(s[j]=='\\'){j++}k+=s[j++]}if(H.test(k)&&k.length>0)out.add(k);i=j+1;last='x';continue}
      if(inner&&c=='{')d++;if(inner&&c=='}'){if(!d)return i;d--}
      last=c;i++}return i}
  code(src,0);return out}
function page(){const s=R('page.html').replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|<title>.*?<\/title>/g,''),o=new Set;
  const b=s.replace(/<li>([\s\S]*?)<\/li>/g,(m,x)=>{if(H.test(x))o.add(x.trim());return''});
  for(const m of b.matchAll(/(?:aria-label|placeholder)="([^"]*)"/g))if(H.test(m[1]))o.add(m[1]);
  for(const m of b.replace(/<[^>]*>/g,'\n').split('\n'))if(H.test(m))o.add(m.trim());return o}
const IGNORE=new Set('을를이가은는'.split('').concat('내가','@나'));
module.exports=()=>{const a=new Set;for(const f of['rules','core','app','learn','extra','pwa','faces','meta','scene'])for(const k of js(R(f+'.js')))if(!IGNORE.has(k))a.add(k);for(const k of page())a.add(k);return[...a]};
if(require.main===module)module.exports().forEach((k,i)=>console.log(i+'\t'+k));
