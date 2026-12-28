# botc-wiki-ko (시계피 wiki 한국어 도감) — Claude 작업 메모

- 규약은 PG+(`CastleQ/pocket-grimoire`) `CLAUDE.md`와 같다: 한국어·쉬운 말, **배포(main에 합치기)는 매번 CastleQ 허가 후(C-14)** — 이전 요청의 "배포해"는 다음 작업에 이어지지 않는다.
- 배포 = main에 합치기 → GitHub Pages가 1~2분 뒤 반영. `curl -s https://castleq.github.io/botc-wiki-ko/<파일> | grep og:title`로 확인.
- **시트를 고치면 이미 퍼진 공유 링크도 언제나 함께 새 내용으로 바뀌어야 한다(CastleQ 2026-12-28, 영구 지침).** 시트 정본은 PG+(`CastleQ/pocket-grimoire`) `public/scripts/*.json`이고, PG+가 링크를 열 때 최신 시트로 자동으로 바꾼다 → 시트 수정은 언제나 이 원본을 고쳐 배포한다. 캐릭터를 넣고 빼거나 id를 바꿔도 따라간다. 시트 파일 이름을 바꾸거나 시트를 빼면 안 따라가므로 **고치기 전에 CastleQ에게 알리고 묻는다.** 자세한 규칙은 PG+ `CLAUDE.md` §5 첫 항목.
- 작업 세션 기록은 `CastleQ/BOTC-project-note`의 `sessions/`에 남긴다.
- 사고·복구가 필요하면 같은 저장소의 `복구안내.md`부터 본다(BOTC 저장소 전체 공용, 비공개). 새 사고는 세션 기록 + 그 표에 한 줄.

## 이름
- 사이트 이름: `시계탑에 흐른 피(시계피) WIKI 한글위키`(2026-12-25 변경) (탭 제목·상단·og:site_name·주석). 바꿀 때 `git grep`으로 전부 + `tools/build-og.js`의 `SITE_NAME`.
- 링크 미리보기 제목: `{이름} - 시계피 wiki` (`SHORT_NAME`). 메인만 사이트 이름 그대로(`index.html`에 직접 적음).

## 링크 미리보기(오픈그래프) 페이지
- 미리보기 봇은 스크립트를 안 돌리고 `?id=`도 구분 못 함 → 페이지마다 고정 파일: `c/<id>.html`, `edition-<id>.html`, `type-<id>.html`, `doc-<키>.html`. **직접 고치지 말고** 틀(`character.html`·`edition.html`·`type.html`·`doc.html`) 또는 `common.js` 목록을 고친 뒤 `node tools/build-og.js <guide/data 폴더>`.
- PG+ 저장소가 옆에 없으면 데이터만 받아서 실행: `curl -sSfO https://castleq.github.io/pocket-grimoire/guide/data/{catalog,roles}.json` → 그 폴더를 인자로. 다시 돌려 "새로 씀 0"이면 정상.
- 판·유형·문서 고정 파일은 **저장소 맨 위에 둔다**(하위 폴더 + `<base href>`면 목차 `#앵커` 링크가 메인으로 튐). 캐릭터 `c/`는 `<base href="/botc-wiki-ko/">`를 쓰고 목차가 없어 괜찮다.
- 페이지 키 읽기는 `W.pageKey(prefix, param)` (고정 주소 → 예전 `?param=` 순). 예전 주소도 계속 열려야 한다.
- 미리보기 그림 `og/edition-*.jpg`·`og/type-*.jpg`·`og/site.jpg`는 PG+ 판 로고·유형 아이콘·로고를 `convert`로 400×400 양피지색(`#efe6d6`) 바탕에 얹어 한 번 만든 것.

## 홈브류 스크립트 (2026-11-06~)
- `common.js`의 `HOMEBREW`(지금 `lotr` 반지의 제왕: 반지 원정대, `fallofrome` 로마의 몰락(제작 Alex S, 2026-11-17), `jeomsoi` 점소이! 여기 술 한잔!(제작 Zonas_Liu, 2026-11-20)). 메인 "홈브류 스크립트" 칸(유형별 캐릭터 아래)·`edition-<id>.html`(여행자·전설 포함 — 홈브류 여행자는 유형 페이지에 안 나와 여기 없으면 고아가 됨)·왼쪽 메뉴 "홈브류 캐릭터" 묶음(이름 뒤 "(홈브류)" 없이, 2026-11-18)에 나오고, 공식 유형 페이지(`typeSections`)에는 섞지 않는다. 캐릭터 페이지는 "제작 CastleQ"(이름 뒤 "(홈브류)" 없이, 2026-11-20)·"수록 스크립트 (홈브류)"·아래 문구 "CastleQ가 만든 홈브류 스크립트 「…」의 캐릭터 문서입니다."(원문 보기 없음). "공식 캐릭터가 아닙니다" 같은 안내는 넣지 않는다(CastleQ 2026-11-07).
- 캐릭터 id에 숫자가 있다(`pippin1`) → 주소·`{c:id}` 정규식은 `[a-z0-9_]`. 데이터·아이콘은 PG+ 쪽(PG+ `tools/wiki/README.md` "홈브류 캐릭터 문서").
- 새 홈브류 판: `HOMEBREW`에 추가 → `og/edition-<id>.jpg`(대표 아이콘이나 PG+ `guide/img/logo_<id>.webp`를 400×400 양피지색에 `convert`) → `tools/build-og-images.js`·`tools/build-og.js`. 판 소개 글은 PG+ `pages/<id>.json`(`"homebrew"` 칸 → TPI 출처 문구 안 붙음).
- 남의 홈브류 문서(연감 md 등)는 PG+ 시트 JSON이 정본: 이름·용어·능력은 시트에 맞추고, 다른 캐릭터 이름은 `{c:id}`(대제사장처럼 이름이 겹치면 제외), 예시 사람 이름은 공식 예시 이름 10명(에이미·마리아나·사라·브리아나·미아/더그·압달라·에빈·줄리언·라클런)을 성별 맞춰 쓰고 받침 조사(괄호 뒤 포함)를 고친다.
- 클라우드 세션에서 `git push origin HEAD:main`은 자동 안전 장치에 막힐 수 있다 → 배포 = PR 만들고 `gh api -X POST repos/CastleQ/botc-wiki-ko/pulls/<n>/ccr/ready_for_review` → `gh api -X PUT …/pulls/<n>/merge -f merge_method=squash`(배포 허가가 있을 때만, GitHub MCP 도구는 없음). push 직후 합치기가 `405 Base branch was modified`로 거절되면 몇 초 뒤 다시 부르면 된다(2026-12-25).
- 작업 가지가 이미 squash로 합쳐졌으면: `git checkout -B <가지> origin/main` → 작업·커밋 → `git fetch origin <가지> && git merge -X ours FETCH_HEAD` → 보통 push(강제 push는 막힘). 그 뒤 `doc.html` 등 틀을 고쳤으면 `build-og.js`를 다시 돌려 "새로 씀 0" 확인. ⚠️ 옛 가지를 합치면 **main에서 지운 줄이 되살아날 수 있다**(옛 가지에 그 줄을 넣은 커밋이 있으면, 2026-12-28 예전 용어 표시 재발) → PR 전에 `git diff origin/main` 으로 이번 변경만 있는지 본다.
- 커밋+push를 한 명령으로 묶었다가 안전 검사에 막히면 커밋도 안 된 것 → 다시 돌린 뒤 `git status`로 커밋됐는지 확인(2026-12-21, 빈 PR 사고).

## 검색 (index.html, 2026-12-21)
- 섹션별: 캐릭터(이름) / 능력에 나오는 캐릭터 / 징크스 / 용어·규칙(용어집은 용어 하나씩, 다른 문서는 소제목). 두 글자 이상일 때만 이름 밖까지 찾음. 섹션마다 앞 12·6·3개 + "+ N개 더 보기"(가는 줄 가운데 글자).
- 캐릭터 별칭 `search-alias.json`(id → [영어 이름, 영어 한글 발음, 정발 전 예전 이름…]) — **새 캐릭터는 손으로 추가**. 점소이(muhub)는 영어 이름이 없어 빠짐. 같은 정도로 맞으면 정발 이름이 별칭보다 앞(예전 이름 "곡예사"=기예꾼).
- 용어집 예전 용어: 같은 파일의 `"_terms"`(용어집 영어 이름 `Mad` → ["광기"]). 맞으면 그 용어가 용어·규칙 칸에 나온다(예전 용어 표시는 붙이지 않음, 2026-12-28). 용어집에 없는 예전 용어는 관련 캐릭터 별칭으로(붉은 청어(현 허상) → 점쟁이). 지금 용어와 띄어쓰기만 다른 것은 넣지 않는다(검색이 띄어쓰기를 무시).
- 판(에디션): `common.js` `EDITIONS`·`HOMEBREW`의 `keywords`(PG+ 시나리오 검색 키워드와 같게) 또는 판 이름에 들어 있으면 결과 맨 위 "에디션" 칸에 판 로고로(2026-12-25). PG+ 키워드를 바꾸면 여기도 함께.
- 검색 결과 문서 링크는 "← 메인으로"(`.crumbs a`)와 같은 갈색 굵은 글씨. 캐릭터 이름의 선(파랑)·악(빨강) 색은 건드리지 않는다.

## 🔗 링크 복사·#주소 이동 (common.js, 2026-12-21)
- `addShareLinks()`가 대제목·소제목·용어집 용어·`doc.html`의 `PARA_LINKS` 문서(이야기꾼 조언·참가자 전략) 문단/목록 항목 끝에 🔗를 붙인다(검색 결과·목차·퀴즈 제외). 마우스를 올리면 보이고, 누르면 주소 복사 + 🔗 오른쪽 말풍선(자리가 없으면 왼쪽), 1초 뒤 0.5초에 걸쳐 흐려짐.
- id: 용어집 `term-<영어>`(`W.termId`), 판 `team-N`, 유형 `group-N`, 없으면 제목 글자(문단은 앞 20글자)로 만든다 → 번역 글자가 바뀌면 그 링크는 끊긴다. **이런 글자·순서·파일 이름·id 규칙을 바꾸는 작업은 고치기 전에 CastleQ에게 어떤 링크가 바뀌는지 알리고 물어본다**(2026-12-24).
- #주소로 들어오면 맨 위에서 열린 뒤 0.8초 가파른 이즈 인아웃(5제곱)으로 굴러감(`glideTo`). 메인처럼 제목이 처음부터 있는 페이지는 `<head>`에서 #을 떼어 `window.WIKI_HASH`에 두고 **굴러간 뒤에** 되돌린다(페이지를 다 읽기 전에 되돌리면 브라우저가 다시 순간이동).
- 굴러간 뒤 도착한 요소에 `.is-arrived`를 0.8초 붙여 깜빡 강조(왼쪽 갈색 막대+옅은 띠 `::before` + 옅은 금빛 `text-shadow`, 0.3 나타남·0.2 유지·0.3 사라짐, `style.css`).

## 로컬 확인
- 페이지가 `/pocket-grimoire/…` 절대 경로를 읽으므로 `<dir>/botc-wiki-ko`에 저장소를 링크하고 `python3 -m http.server`로 띄운 뒤, Playwright `route`에서 `/pocket-grimoire/**`를 `route.fetch({url: 실제 사이트 주소})` → `fulfill`로 대신 응답(`continue`로 주소만 바꾸면 http→https라 거부됨). Playwright는 `require('playwright')`로 바로 된다. 서버는 `run_in_background`로 띄우거나 `(cd 폴더 && timeout 120 python3 -m http.server 8765 &)`(시간이 지나면 꺼짐 — 확인 중 `ERR_CONNECTION_REFUSED`면 다시 띄움). 복사 시험은 `ctx.grantPermissions(["clipboard-read","clipboard-write"])`.

## 이야기꾼 퀴즈 (quiz.html)
- 번역 원고·원본 데이터·만드는 스크립트는 `CastleQ/BOTC-project-note`의 `tools/quiz-ko/`(비공개). 번역 수정: `ko/<퀴즈>.json` 고친 뒤 `node build.js` → `quiz/data.json`.
- 알림 토큰 이름은 `build.js`가 PG+ `ko_KR.json`에서 가져온다 → PG+ 토큰 이름이 바뀌면 `node build.js <PG+ 폴더> <도감 폴더>`로 다시 만든다(도감 자체 퀴즈 원고 `custom/`의 토큰 글자는 손으로).
- 원본 퀴즈는 React 앱이라 curl로는 빈 껍데기. 문제는 Google 시트에서 오며, 원본 페이지를 브라우저로 열면 `localStorage.QUIZ_DATA`에 정리된 데이터가 남는다(코드 속 API 키로 직접 부르는 건 권한 검사에서 막힘).
- 예시 이름은 `names.js`가 문제마다 정한다(자주 나오는 21명 고정 짝, 드문 이름은 그 문제에서 안 쓰인 이름). 모든 이름 2번 이상은 build.js가 검사.
- 점검: BOTC-project-note `tools/quiz-ko/check.js` (206문제를 브라우저로 돌며 좌석 수·보기 수·정답 표시·만점 결과 확인, 실패 0이어야 함).
- 도감 추가 기능(원본에 없음): 이름 입력(`botcquiz_name`, 비면 시작 버튼 비활성), 결과 공유 링크 `#/<퀴즈>/score/<점수>/<이름>` → "○○님은 … n점입니다." + [나도 해보기] 인입 화면, 퀴즈별 최고 점수(`botcquiz_best_<퀴즈>`). 두 사람 문제별 비교는 CastleQ 요청으로 제거(2026-10-15, 예전 `#/…/vs/…` 링크는 첫 화면으로).
- 오답이면 해설 아래 [🤔 왜 틀렸는지 모르겠어요] → 문제 하나만 여는 링크 `#/<퀴즈>/q/<번호>` 공유(받은 쪽 답은 퀴즈 진행에 저장 안 함, 아래 버튼은 [이 퀴즈 처음부터 풀기]).
- 도감 자체 퀴즈 '마스터 이야기꾼 · 초고난도'(`master-ultra`, 24문제, 2026-10-16 · 10-20 개정): 원고는 BOTC-project-note `tools/quiz-ko/custom/`의 명세 md + 그 md에서 만든 json. build.js가 그대로 옮기며 검사. 원본에 없는 항목: `multi`(복수 선택, `a` 배열, 완전 일치 채점) · `playersAfter`(해설 화면은 처리 후 마도서 + 바뀐 좌석 노란 테두리, 마도서 오른쪽 아래 전환 버튼은 지금 보는 화면 이름 [정답 보기]/[문제 보기], 바뀐 것은 화면이 자동 판정) · `center`(마도서 가운데 토큰) · `refs`(근거 링크) · `time`(마도서 왼쪽 위 시점 글, build.js가 명세 '시점'의 앞부분만 잘라 넣음 — 문제 글에 'N째 날'이 없거나 문항에 `hideTime`이면 안 넣음) · `noHighlight`(처리 후 좌석: 바뀌어도 노란 테두리 안 함) · `altIcon`(build.js가 뒤집힌(flipped) 좌석에 붙임 → 뒤집는 대신 진영 색 그림 `<id>_1.webp`) · 문제 글 `\n` 줄바꿈 · `intro`(문장 안 `\n`은 줄바꿈)(카드에서 들어올 때만 `#/<퀴즈>/intro`, 한 번 본 사람(`botcquiz_intro_<퀴즈>`)은 [건너뛰기]; 단독 문항 링크·결과 화면 [다시 도전하기]는 인트로 없이 1번으로).
- 점수표(2026-10-22): 카테고리(= 그룹 5개: fundamentals·troublebrewing·badmoonrising·sectsviolets·master) 안의 퀴즈를 **모두 한 번 이상 끝냈을 때만** 기록. 점수 = 퀴즈마다 최고 점수(`botcquiz_best_<퀴즈>`) 합계, 사람(브라우저마다 무작위 `botcquiz_player`)당 한 줄·최고 점수만. 서버는 **PG+ Supabase 프로젝트**의 `wiki_` 함수(무료 프로젝트 2개 한도라 따로 안 만듦, 설정 글·방어 설명은 BOTC-project-note `tools/quiz-ko/supabase/`). 화면: 결과 화면 — 다 못 끝냈으면 안내 상자("○○까지 마치고 기록 확인" + [다음 퀴즈 풀러 가기]), 다 끝냈으면 **왼쪽 그림 자리에 바로 점수표**(기록 보내고 표시, 안내 상자 없음). 점수표 `#/board/<카테고리>`("○○ 님은 총 N문제 중 M문제를 맞췄습니다.", 상위 50 + 내 줄 강조, 표는 가운데 정렬·맞힌 수 파란색·날짜 yy/mm/dd, 아래 [홈 화면으로], 열 때 기록 확인 — 점수·이름이 지난번 보낸 것(`botcquiz_sent_<카테고리>`)과 같으면 쓰지 않고 `wiki_quiz_my_rank`만 읽음, 서버에 내 줄이 없으면 다시 보냄), 고르기 화면 카드 아래 [점수표 보기](다 끝낸 카테고리만). 이름(`botcquiz_name`)이 비어 있으면 기록 전에 묻고, [기록 안 함]이면 보내지 않음('익명' 기록 없음). **문제 수가 바뀌면 서버 함수 `wiki_quiz_total()` 만점도 고쳐야 함.**
- 보류(CastleQ, 2026-10-15): CastleQ가 직접 만든 퀴즈 추가 기능. 지금은 만들지 않고 기억만. 착수 시 `quiz/data.json` 형식(퀴즈 = 문제·좌석·정답·결과 문구)에 그룹을 더하는 방식이 가장 단순.
