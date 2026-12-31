// ───────── 앱으로 설치 ─────────
const hideInst=()=>{$('inst').hidden=true;$('foot').style.gridTemplateColumns='1fr 1fr'};let ask=null;const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
if(!inClaude&&/^https?:/.test(location.protocol)){const l=document.createElement('link');l.rel='manifest';l.href=LANG=='ko'?'manifest.json':`manifest-${LANG}.json`;document.head.append(l);const a=document.createElement('link');a.rel='apple-touch-icon';a.href='icon-192.png';document.head.append(a);
  navigator.serviceWorker?.register('sw.js').catch(()=>{});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});addEventListener('appinstalled',()=>{hideInst();ask=null})}
$('inst').onclick=async()=>{if(ask){const a=ask;ask=null;a.prompt();return}
  const ua=navigator.userAgent;$('insx').textContent=/iPhone|iPad|Macintosh.*Mobile/.test(ua)||navigator.maxTouchPoints>1&&/Mac/.test(ua)?_('사파리 아래쪽의 공유 단추를 누르고 ‘홈 화면에 추가’를 고르세요.'):/Android/.test(ua)?_('크롬 오른쪽 위 메뉴(⋮)에서 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 고르세요. 카카오톡 안에서 열었다면 먼저 크롬으로 여세요.'):_('크롬이나 엣지 주소창 오른쪽의 설치 단추를 누르세요. 보이지 않으면 메뉴에서 ‘설치’를 고르세요.');$('dins').showModal()};
if(app||inClaude||!/^https?:/.test(location.protocol))hideInst();
