// 번역이 빠짐없고 자리표가 맞는지, 한국어가 남지 않았는지 확인한다. node test/lang.js
const fs=require('fs'),keys=require('../tools/strings.js')(),dir=__dirname+'/../web/lang/';let bad=0;const e=(...a)=>{bad++;console.log(...a)};
const ph=s=>[...new Set([...s.matchAll(/\{(\d)/g)].map(m=>m[1]))].sort().join(),tags=s=>(s.match(/<[^>]+>/g)||[]).join();
const ko=JSON.parse(fs.readFileSync(dir+'ko.json'));
for(const f of['en','ja','zh','tw','es']){const d=JSON.parse(fs.readFileSync(dir+f+'.json')),K=new Set([...keys,...Object.keys(ko)]);
  for(const k of keys){const v=d[k];if(!v){e(f,'빠짐',k);continue}if(ph(k)!=ph(v))e(f,'자리표',k,'→',v);if(tags(k)!=tags(v))e(f,'태그',k);if(/[가-힣]/.test(v))e(f,'한국어',v)}
  for(const k in ko)if(d[k]==null)e(f,'빠짐',k);for(const k in d)if(!K.has(k)&&!k.endsWith('@나'))e(f,'안 씀',k);
  if(/^(ja|zh|tw)$/.test(f))for(const k in d)if(/[\u3040-\u9fff][,!?:;]|[,!?:;][\u3040-\u9fff]/.test(d[k]))e(f,'반각 부호',d[k])}
console.log('문장',keys.length,'오류',bad);process.exit(bad?1:0);
