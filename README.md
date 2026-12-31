# 루미

브라우저에서 두는 숫자 타일 게임입니다. 같은 주소를 연 사람들이 한 테이블에 앉고, 빈자리는 컴퓨터가 채웁니다.

- 팔도 여행 24단계와 별 72개, 단계와 칭호, 도전 과제 23가지, 얼굴 12가지, 상 4가지와 타일 4가지
- 최대 4명, 넘치면 구경. 진행 중에 온 사람은 컴퓨터 자리에 대신 앉을 수 있습니다. 나간 사람 몫은 컴퓨터가 두고, 돌아오면 이어서 둡니다.
- 기본 주소는 모두가 만나는 테이블, `#t-이름`이 붙은 주소는 그 주소를 받은 사람만의 테이블입니다.
- 초대 QR 코드, 홈 화면 설치, 인터넷 없이 혼자 두기, 내 기록, 사람마다 고르는 쉬운 규칙
- 폰 세로와 가로, 접는 폰, 태블릿 세로와 가로, 컴퓨터마다 다른 배치
- 날마다 바뀌는 오늘의 문제(280개)와 이어 풀기, 자랑하기
- 나만 나가기(컴퓨터가 대신)와 다시 앉기, 오래 멈춘 차례 넘기기, 두 번 두드려 놓기
- 컴퓨터 5단계, 훈수, 지난 차례 보기와 놓친 수 돌아보기, 강의 10강, 문제 120개
- 한국어, 영어, 일본어, 중국어 간체와 번체, 스페인어. 기기 언어를 따라 저절로 골라지고 설정에서 바꿀 수 있습니다. 서로 다른 말로도 함께 둡니다.

## 구성

- `docs/index.html`: 완성본. GitHub Pages에서 `docs` 폴더를 고르면 됩니다.
- `web/rules.js`: 규칙과 풀이기. 판의 타일을 모두 쓰면서 손패를 가장 많이 내는 배열을 동적 계획법으로 찾습니다.
- `web/core.js`, `web/net.js`: 판의 진행, 이어 주기. claude.ai에서는 페이지의 room 기능을 씁니다.
- `web/app.js`, `web/learn.js`, `web/page.html`: 화면, 강의
- `web/i18n.js`, `web/lang/*.json`: 여러 나라 말. 한국어 문장이 열쇠입니다. 문장을 고치면 `node test/lang.js`가 빠진 번역을 알려 줍니다.
- `web/meta.js`: 여행, 경험치, 도전 과제, 꾸미기, 백업, 음악. `web/faces.js`, `web/scene.js`: 캐릭터와 첫 화면 그림
- `tools/stages.js`: 여행 목표를 정한 통계. `tools/og.py`: 공유 그림
- `art/render_art.py`, `art/render_more.py`: 타일과 상 그림. `tools/mine.js`: 문제 뽑기. `python3 build.py`: 합치기

## 이어지는 방식 (가입, 서버, 설정 없음)

1. 같은 주소를 연 기기들이 공개망에서 서로를 찾습니다. MQTT 중계 서버 4곳과 Nostr 릴레이 5곳에 함께 쪽지를 걸어, 그중 한 곳만 닿아도 됩니다. 내용은 테이블 이름에서 만든 열쇠로 잠급니다.
2. 찾고 나면 WebRTC로 기기끼리 바로 잇습니다. 그 뒤에는 공개망이 멈춰도 판이 계속됩니다.
3. 바로 잇지 못하는 사이(일부 회사, 이동통신망)는 공개망을 거쳐 그대로 둡니다.

판 전체를 모든 기기에 보내므로(그래서 방장이 나가도 이어집니다) 개발자 도구로 남의 손패를 볼 수 있습니다. 직접 이으면 상대 기기에 IP 주소가 드러납니다.

## 시험

- `node test/rules.js`: 풀이기를 전수 탐색과 비교, 단계끼리 대국
- `node test/learn.js`: 강의와 문제가 모두 풀리는지 확인
- `python3 test/ui.py`: 혼자 두기, 강의, 세 사람 대국, 방장 이탈, 새로 고침, 시간 제한 (Playwright와 `node test/fake_broker.js` 필요)
- `python3 test/sizes.py`: 화면 크기 16가지에서 겹침, 넘침, 잘림 검사
- `python3 test/meta.py`: 여행, 경험치, 백업, 옛 기록 이어받기, 망가진 저장값
- `python3 test/party.py`: 나가기와 다시 앉기, 재촉, 두 번 두드리기, 오늘의 문제
- `python3 test/more.py`: 길마다 이어지는지, 공개망이 도중에 죽는 경우, 방장 교대, 연결 실패, 오프라인, QR, 기록 (`node test/fake_broker.js`, `node test/fake_nostr.js` 필요, npm의 `aedes ws @noble/secp256k1`)

MIT 라이선스. QR 코드 생성은 Kazuhiko Arase의 qrcode-generator(MIT), 서명은 Paul Miller의 noble-secp256k1(MIT)을 씁니다.
- `node test/lang.js`, `python3 test/langs.py`, `python3 test/mixed.py`: 번역 누락, 말마다 글자 넘침, 말이 다른 두 사람의 대국
