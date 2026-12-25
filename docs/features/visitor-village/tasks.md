# 진행 상태

## 2026-12-25 연말과 새해 마을

- [x] 사용자 승인: [설계](year-end-design.md) VV-YEAREND-001~008, [구현 계획](year-end-plan.md).
- [x] 미커밋 트리 반짝임을 `df589a4` 위의 `feat/year-end-village`로 옮기고 문서 충돌과 제거된 저장소 배지 의존을 정리.
- [x] 방문자가 켜는 트리, 카운트다운 이름표, 새해 하늘과 불꽃, 양, `holiday="off"` 구현.
- [x] 단위 193개, 릴리즈 14개, Chrome 124개(평소 날짜와 1월 1일 각각)와 타입/빌드/서식 통과. [검토와 근거](reviews/year-end-2026-12-25.md).
- [ ] 커밋, PR과 배포. 12월 31일 전에 반영해야 카운트다운과 새해 연출이 보인다.
- [ ] 실제 티스토리 스킨과 iPhone Safari 확인.

## 2026-12-14 무료 픽셀 도구와 원화 마감

- 운영 `deployment.json`은 `e7e62b5`와 `deploy-20-e7e62b5`를 가리킨다. 앞선 캐릭터16종/14프레임과 렌더 최적화는 운영 반영됐다.
- 사용자 무료 대안 진행 요청에 따라 `pixel-art-sprites`를 Codex/Claude Code에 연결하고 Pixelorama1.2.4를 공식 해시 확인 후 사용자 Applications에 설치했다.
- `art/free-pixel-polish`에서 집/식생/기본 흙길의 명암과 작은 반복 무늬를 수정했다. 나무/삽화 배경 원본과 캐릭터/작은 조형물/썸네일/소개 영상은 보존했다.
- [계획](free-pixel-polish-plan.md), [기본 모드 전후](../../assets/free-pixel-polish/comparison-native.png), [삽화 모드 전후](../../assets/free-pixel-polish/comparison-illustrated.png). 공개 배포/커밋/푸시/PR 전의 로컬 작업이다.
- 최종 단위180/릴리즈14/Chrome112와 타입/빌드/서식 통과.30개 실제 화면과 원화30개, 소스 보존29개를 확인했다. 독립 코드/시각 검토의 중요한 지적 없음. [검토와 검증 한계](reviews/free-pixel-polish-2026-12-14.md).

후속 “풀리퀘, 배포” 요청으로 검증한 원화를 커밋/푸시하고 main 대상 PR을 생성한다. CI 성공 후 병합해 기존 자동 배포/릴리즈를 실행하고 실제 공개 반영을 확인한다. 위 로컬/미배포 문구는 요청 전 전달 단계의 기록이다.

아래12월12일의 운영/로컬 상태는 해당 시점 기록이다.

2026-12-12 로컬 전달 뒤 사용자가 PR 생성, 병합과 배포를 요청했다. 아래는 그 요청 직전 확인한 운영/로컬 검증 기록이다. 후속 반영의 실제 소스와 성공 여부는 [최신 릴리즈](https://github.com/hyunolike/pixel-visitor-village/releases/latest), [Actions](https://github.com/hyunolike/pixel-visitor-village/actions/workflows/pages.yml)와 공개 [deployment.json](https://pixel-visitor-village.pages.dev/deployment.json)을 기준으로 확인한다.

## 현재 상태 — 2026-12-12 확인

- **운영:** main `cf47d0c`, [PR #19](https://github.com/hyunolike/pixel-visitor-village/pull/19)까지 병합/배포됐다. [릴리즈 deploy-18-cf47d0c](https://github.com/hyunolike/pixel-visitor-village/releases/tag/deploy-18-cf47d0c), [CI 성공](https://github.com/hyunolike/pixel-visitor-village/actions/runs/45927718733)과 공개 deployment.json이 같은 커밋을 가리킨다. 기존 단위174/릴리즈14/브라우저109 검증 기록을 확인했다.
- **공개 티스토리 실행:** 로그인하지 않은 Chrome에서 https://hyunolike.tistory.com/ 의 독립 모듈 로드,숫자 count 입력,ready/Canvas와 빈 오류 상태를 직접 확인했다. 치환자가 그대로 보이지 않았다. 실제 스킨 편집/설치 과정이나 집계의 정확도/반복 조회 영향 검증으로 확장하지 않는다.
- **실기기:** 사용자가 iPhone을 사용할 수 있다고 답했지만 확인은 나중으로 미뤘다. Safari 실기기 통과로 기록하지 않는다.
- **로컬 완료:** [캐릭터16종과 행동3종, 위젯 GitHub 링크 제거](character-diversity-plan.md)를 구현했다. 단위180개, 릴리즈14개, Chrome112개와 타입/빌드/서식 검사가 통과했다. [원화와 실제 위젯 검증](reviews/character-diversity-2026-12-12.md). 커밋/푸시/PR/배포 전이며 운영에는 아직 적용되지 않았다.
- **앞선 로컬 완료:** [중복 렌더링 최적화](render-performance-plan.md)를 보존했다. 당시 단위174개, 릴리즈14개, Chrome111개와10개 정지 화면 동일성을 확인했다. 화면 동일성은 캐릭터를 늘리기 전 결과다. [측정 기록](reviews/render-performance-2026-12-12.md).
- **범위:** 개별 방문자의 방문 시각/지역 수집은 구현되어 있지 않다. 현재 입력은 오늘 누적 방문 수다.

아래 날짜별 항목의 미커밋/미병합/미배포 문구는 각 구현/미리보기 단계 당시의 기록이다. 이후 실제 반영 여부는 이 현재 상태와 배포/릴리즈 기록을 우선한다.

## 2026-12-12 캐릭터 다양화와 링크 제거

- [x] 국내외 조사와 사용자 진행 승인, VV-CHAR-001~004 및 기존 링크 계약 대체 기록.
- [x] 독립 준비 검토, 수정 전 캐릭터/행동4개와 링크2개 실패 확인.
- [x] 자체 캐릭터16종/14프레임과 세 행동, 위젯 링크 제거 및 네 언어 안내 갱신.
- [x] 단위180/릴리즈14/전체Chrome112, 타입/빌드/서식, 실제320·390·1000px 위젯과 원화 시각 확인.
- [x] 독립 최종 검토 지적 없음. [검토 기록](reviews/character-diversity-2026-12-12.md). 이전 미커밋 작업 보존, 신규 커밋/푸시/PR/배포 없음.

## 2026-12-12 중복 렌더링과 진행 문서 정리

- [x] 기존 pixelfx 검토의 Minor를 VV-PERF-001~003으로 구체화하고 독립 준비 검토 수행.
- [x] 실제 번들의 회귀2개가 수정 전 실패하는 것을 확인하고 동기 렌더 배치/동일 재생 상태 생략 구현.
- [x] 수정 후 전체 검사와10개 화면 비교,3회 반복 측정 및 독립 최종 코드 검토 완료.
- [x] 최신 운영 커밋/릴리즈와 공개 티스토리 실행 확인 범위를 문서 상단에 반영.
- [ ] iPhone Safari 실기기 검증 — 사용자가 나중에 확인하기로 했다.

## 2026-11-28 크리스마스 트리 반짝임

- [x] 첨부 화면과 현재 트리/발광/선택 효과 구조 확인.
- [x] 국내 신세계까사와 해외 록펠러센터/코벤트가든 공식 소개 조사.
- [x] [작은 변경 설계 초안](tree-sparkle-design.md) 준비.
- [x] 사용자 “진행” 승인과 요구사항 연결, [구현 계획](tree-sparkle-plan.md) 작성.
- [x] 독립 준비 검토. 중요 미정 사항 없음.
- [x] 트리 내부 전구16개, 작은 픽셀 반짝임과 별의 밝기 변화 구현.
- [x] 실제 독립 위젯의 데스크톱/모바일 폭 확인과 회귀 검증, 독립 최종 검토.

설계와 구현은 승인됐다. 현재 main에서 진행하며 커밋/푸시와 배포는 포함하지 않는다.

후속 대상 화면 정정: 사용자가 첨부한 짙은 초록 배경의 기본 블로그 위젯을 최종 전달 기준으로 삼는다. 홈페이지/설치 도우미 대신 http://127.0.0.1:5209/examples/tistory.html 에 독립 기본 위젯만 준비했다. 별도 출처에서 실제 배포 모듈을 읽는 신규 검사1/1,300×420CSS크기와320/390px범위, native픽셀 변화/효과 끄기/서비스 에셋 미요청을 확인했다. 기본 풍경의 실제 캡처와 후속 독립 검토도 완료했다. 런타임 코드는 앞 검증 이후 변경하지 않았다. 아래 설치 도우미 링크는 앞선 전달 당시 기록이다.

완료: 단위178/178, 배포 도구14/14, 최종 전체 Chrome114/114, 타입/사이트/독립 위젯 빌드와 서식/공백 검사 통과. 1000/390/320px 캡처에서 오류와 가로 넘침 없음. 소개 영상의 기존 즉시 너비 검사는 ResizeObserver 반영 전 값을 읽는 재현을 확인하고 같은320px기준을 조건 대기로 검사하도록 수정했다. [검토와 근거](reviews/tree-sparkle-2026-11-28.md), [전후 캡처](../../assets/tree-sparkle/README.md). 로컬 미리보기: http://127.0.0.1:5209/install.html?lang=ko&season=christmas . 실제 티스토리 설치와 모바일 실기기 검증은 수행하지 않았다.

## 2026-11-25 자동 배포와 GitHub 릴리즈

- [x] 기존 Direct Upload/인증/Actions와 독립 폰트 PR 상태 확인, VV-CI-001~004와 [계획](ci-release-plan.md) 작성.
- [x] workflow와 배포 산출물/공개 검증/릴리즈 스크립트, 도구14/14와 기존 단위146/146, 타입/빌드/브라우저79/79 검증.
- [x] 독립 검토의 태그 커밋 지적 해결과 재검토. [기록](reviews/ci-release-2026-11-25.md).
- [x] PR #12의 실제 Linux146/14/79 통과와 main0215eb4 병합.
- [x] 기존 계정의 Pages Edit 전용 토큰(2027-11-25 만료)과 계정 ID를 GitHub Secret에 등록.
- [x] main0215eb4의 첫 자동 배포/35파일 SHA와 [릴리즈 deploy-2-0215eb4](https://github.com/hyunolike/pixel-visitor-village/releases/tag/deploy-2-0215eb4), [전체 실행 성공](https://github.com/hyunolike/pixel-visitor-village/actions/runs/45621195668) 확인.

## 2026-11-25 서비스 타이포그래피

- [x] 현재 서비스/공통 CSS와 네 언어, 공식 폰트 라이선스/픽셀 조판 가이드 확인.
- [x] 사용자 폰트 변경 요청을 VV-TYPE-001~003과 [적용 계획](typography-plan.md)에 연결. 레이아웃3안은 선택 전 상태를 유지.
- [x] 원본 폰트/OFL 자체 제공과 제목/브랜드/본문 역할 적용.
- [x] 타입/빌드, 최종 브라우저79/79, 실제 네 언어 조판/폰트 실패와 캡처 [검증 기록](reviews/typography-2026-11-25.md). 썸네일/영상/외부 위젯 번들은 이전과 동일. 로컬5285 미리보기, 커밋/푸시/공개 배포는 실행하지 않았다.

후속 “풀리퀘” 요청으로 폰트 PR #11을 분리하고 독립 검토/전체 검사 후 생성했다. 이후 사용자 자동 배포/릴리즈 요청과 인증 발급 승인에 따라 새 main 자동화를 폰트 브랜치에 병합했다. 문서의 두 요구사항 블록을 모두 보존했고 통합 로컬14/빌드/브라우저79도 확인했다. 운영 반영의 실제 상태는 [PR #11](https://github.com/hyunolike/pixel-visitor-village/pull/11), 해당 main Actions와 [최신 릴리즈](https://github.com/hyunolike/pixel-visitor-village/releases/latest)를 기준으로 확인한다.

## Claude Code brag 재제작과 README 정리

사용자 요청으로 실제 Claude Code brag 스킬을 실행해 새 소개 영상을 만들고 README4개를 짧게 정리한다. 기존 상단 썸네일과 체험 이미지 버튼은 유지하고 상세 사용/개발 정보는 문서로 보존한다. [실행 계획](brag-remake-plan.md)을 따른다.

- [x] 실제 ClaudeCode brag 호출과 새6장면 영상/포스터/GIF 제작.
- [x] 네 README44줄 정리,설치/API/개발 정보 참고 문서 보존과 기존 썸네일 유지.
- [x] 단위146/타입/빌드/Chrome79과독립검토 통과. 후속PR #10 생성과production2e1378ac 공개반영,34파일해시/7범주/pageerror0확인. PR미병합.

## 이미지 버튼과 소개 미디어 최종 동기화

사용자가 README의 마을 구경하기를 이미지 버튼으로 만들고 전체 갱신을 요청했다.4개 언어 버튼은 실제 홈 체험으로 연결하고 상단 소개 썸네일은 기존 원본을 유지하고 최신 작은 조형물로 소개 영상/포스터/GIF를 맞춘다. 검증 후 기존 Pages에 공개 반영한다. [실행 계획](entry-media-plan.md)을 따른다.

- [x] 네 언어 이미지 버튼과 실제 현재 영상/GIF/포스터/구조도 갱신. 상단 썸네일은 기존 원본 유지.
- [x] 단위146/146,타입/빌드,Chrome79/79,HyperFrames오류0/경고0과독립검토수정.
- [x] 기존Pages production0f6d4807 반영과공개7범주/34파일해시/pageerror0 확인. 후속 사용자 요청으로 PR #9를 생성하고 소스c76257b를 production18cb4021에 반영했다. 공개7범주/34파일SHA/pageerror0을 재확인했다. 기존 썸네일 유지,PR미병합.

## 티스토리 장식 크기 후속 수정

- [x] 사용자 요청대로 작은 우물 비율로 축소하고 받침 충돌 영역 조정.
- [x] 단위146/146,타입/빌드,전체Chrome76/76과 실제 데스크톱/모바일 화면 확인. 새 비율은 로컬 반영이며 공개 배포 전이다.

## 2026-11-25 첨부 콘셉트 기반 에셋 전면 수정

- [x] 현재 에셋 평가와 사용자 첨부 콘셉트/수정 요청 확인.
- [x] VV-COZY-001~006와 [구현 계획](cozy-village-plan.md) 기록.
- [x] 독립 구현 준비 확인,나무5종/티스토리 장식과 로딩/실패 경로.
- [x] 캐릭터/환경/소품/효과와 모바일 비율 전면 조정.
- [x] 현재 아트와 Pages 주소로 영상/포스터/GIF 갱신.
- [x] 전체 검사/시각 QA/독립 검토와 로컬 미리보기 전달.


단위144/144,타입/빌드,전체Chrome76/76 통과. [원화와 최종 검토](reviews/cozy-village-2026-11-25.md),[시각 QA](../../../design-qa.md)에 근거를 남겼다. 현재 원화 개편은 로컬 반영이며 신규 커밋/푸시/공개 배포는 수행하지 않았다.

## 2026-11-25 마을 작업실 전면 개편

- [x] 해외 사례/현재 캡처 비교와 세 시안 제시, 추천 첫 시안의 사용자 선택 승인.
- [x] VV-ATELIER-001~006와 [구현 계획](install-atelier-plan.md) 기록.
- [x] 독립 설계/구현 준비 확인, 작업실 구조와 접는 내비게이션.
- [x] 출력/설치 인계 상태와 네 언어/키보드 흐름.
- [x] 전체 검증/선택 시안과의 시각 비교/독립 검토와 [로컬 전달](reviews/install-atelier-2026-11-25.md). 단위128/128, 브라우저72/72, 타입/빌드 통과. 이번 변경은 미커밋이며 운영 배포 전이다.

후속으로 사용자가 로컬 결과 확인 뒤 “진행해줘”라고 요청해 이 개편안의 커밋/푸시와 기존 Pages production 반영을 진행한다. 위 미배포 문구는 로컬 전달 당시 상태다. 검증한 동일 빌드를 업로드하고 실제 공개 사이트의 코드 생성/복사, 네 언어 모바일 메뉴와 홈/문서 연결을 확인한 뒤 배포 결과를 기록한다.

## 2026-11-25 마을 작업실 공개 반영

- [x] 후속 사용자 진행 승인과 기존 계정/프로젝트/직전 production 확인.
- [x] 단위128/128, 타입/빌드/전체 Chrome72/72 재검증과 빌드 입력48개 대조.
- [x] 소스2a4e2b5 커밋/원격 푸시와 production1a1111e3 배포.
- [x] 공개 Chrome8/8, 해시/네 언어/복사/홈·문서/외부37명 검증과 실제 화면 확인. [배포 기록](deployment.md).

## 2026-11-25 디자인 시스템 진단 후 개선

- [x] 사용자 개선 승인과 [실행 계획](design-system-polish-plan.md), VV-DESIGN-001~006 기록.
- [x] 사전 독립 구현 준비 검토.
- [x] 공통 토큰/브랜드/제어 규칙, 모바일 조판/행동 배치와 고급 설정.
- [x] dirty 상태/네 언어 안내, 미리보기 링크와 숨긴 팻말 접근성.
- [x] 전체 검증/실제 화면 캡처/독립 코드 검토와 [결과 기록](reviews/design-system-polish-2026-11-25.md). 단위128/128, 브라우저63/63, 타입/빌드 통과.

구현 단계에서는 미커밋 상태를 보존했다. 이후 사용자가 커밋/푸시와 운영 배포를 승인해 아래 후속 단계에서 완료했다.

## 2026-11-25 디자인 시스템 후속 개선 배포 준비

- [x] 공개 버전과 로컬 개선안의 차이 확인, 현재 Cloudflare 로그인/계정 확인.
- [x] production 빌드와 배포 파일24개/참조 무결성 확인, 해시 manifest와 로컬 배포 묶음 준비.
- [x] 사용자가 준비한 개선안의 커밋/푸시와 Pages production 반영을 승인.
- [x] 승인한 변경 `f67b67d` 커밋/원격 푸시와 기존 Pages production에 배포.
- [x] 공개 Chrome7/7, 번들 SHA-256/헤더와 실제 배포 기록. 공개 주소: https://pixel-visitor-village.pages.dev/install?lang=ko.

## 2026-11-24 설치 페이지 디자인 시스템과 다국어

- [x] 기존 설치 소스와 명세, 공식 외부 레퍼런스 확인.
- [x] VV-INSTALL-001~004와 디자인 시스템/다국어 계약 초안 작성.
- [x] 정적 시각 보드와 fresh-context 설계 점검. 독립 builder check는 중요한 미정 질문 없음으로 종료했다. 전체 EGM 검토 완료로 간주하지 않는다.
- [x] 사용자 설계 승인. 시각 보드와 네 언어 지원을 확인한 후 “진행해줘”로 구현 승인.
- [x] [실행 계획](install-redesign-plan.md)과 독립 구현 준비 검토, 새 디자인 시스템/번역/미리보기 구현.
- [x] 언어 선택/오류/복사 상태 보존과 단위/타입/빌드 검사, 설치 전용 브라우저 검증 및 독립 코드 검토.
- [x] 최종 전체 브라우저 회귀 52/52 통과와 [실제 캡처/검증 기록](reviews/install-redesign-2026-11-24.md) 작성. 단위 110/110, 타입/사이트/독립 위젯 빌드와 diff 검사 통과.

지원 언어는 한국어/영어/일본어/중국어 간체다. 설치 페이지만 대상으로 하며 메인 데모 전체와 운영 배포는 별도 범위다. 기존 방문 수 팻말 작업의 문서/소스 변경은 보존했다. 작업 공간과 미커밋 상태를 유지하며 확인 주소는 http://127.0.0.1:5201/install.html 이다.

## 독립 저장소 준비

- [x] GitHub 비공개 저장소와 `/Volumes/T9/Projects/pixel-visitor-village` 초기화.
- [x] README, 개발 지침과 SDD 문서 준비 및 최초 설정 업로드.

## 승인된 계절 마을 구현

2026-11-20 마을 미리보기를 보여 준 뒤 사용자가 “진행해줘”로 구현을 승인했다.

- [x] VV-005/VV-006: 중앙의 큰 나무, 크리스마스 기본 테마와 계절 변경.
- [x] VV-002: 정확한 방문자 수 생성과 입력 검증. 0~5,000명을 지원하며 초과는 명시적으로 거부한다.
- [x] VV-003: 캐릭터 걷기/쉬기, 줄기 충돌, 화면 경계와 깊이 정렬.
- [x] VV-001/VV-004: Custom Element, Shadow DOM과 독립 ES 모듈 삽입 예제.
- [x] 시연용 수를 명시한 실제 위젯 데모와 조작 연결.
- [x] 계절/수 변경 시 기존 캐릭터 보존, 작은 화면과 모션 줄이기.
- [x] 화면 밖 중지, 비동기 초기화 취소, 자원 해제와 복수 위젯.
- [x] 타입 검사, 배포 빌드, 단위 테스트 28개와 브라우저 테스트 16개.
- [x] 독립 구현 준비/코드 검토 및 중요 지적 5개에 대한 실패 재현 후 수정.
- [ ] 실제 티스토리 스킨에서 설치와 오늘 방문자 집계 연결 확인.

## 실행한 검증

- `pnpm test`: 28/28 통과. 숫자, 1,000명 이동 경계, 긴 프레임 간격과 나무 배치 검증.
- `pnpm build`: 타입 검사와 데모/독립 위젯 빌드 통과.
- `pnpm test:e2e`: 16/16 통과. 5,000명 생성, 잘못된 입력과 복구, 모든 계절의 상태 보존, 복사본 반환과 이벤트, 모션 줄이기, 복수/재연결, 320px 화면과 독립 번들/CSS 격리 검증.
- 추가 회귀: 실제 모바일 터치 드래그, 미완성 숫자 입력, 20회 동기 재연결, 이미지 실패 대체와 60px 높이.
- Chrome에서 크리스마스 마을 화면을 직접 확인했다. 모바일 검증은 에뮬레이션이며 실기기 확인은 아니다.

## 전달 상태와 다음 시작점

소스와 의존성 잠금 파일, 문서와 빌드 산출물을 프로젝트 폴더에 반영한다. 이번 기능 변경은 커밋과 푸시를 하지 않는다. 공개 호스팅은 후속 Vercel 배포 단계에서 완료했다.

다음은 위젯 모듈 호스팅 주소를 정하고 대상 티스토리 스킨에 삽입하는 작업이다. 계정과 스킨 접근이 없어 이 단계를 완료했다고 기록하지 않는다. 합성 크리스마스 PNG의 장식별 분리는 후속 선택사항이다. 저사양 기기의 목표 프레임률은 아직 정하지 않았다.

## 배포와 설치 준비

- [x] 대화 미리보기 호환 문제를 사용자 요청으로 보류.
- [x] Vercel 빌드/정적 출력/CORS/캐시 설정 준비.
- [x] 실제 값 치환 위치를 명시한 티스토리 설치 템플릿과 안내 작성.
- [x] 다른 출처에서 배포 모듈을 읽어 1,234명을 생성하는 추가 브라우저 검증. 기존 16개에 더해 총 17개 시나리오를 보유한다.
- [x] 파일 해시와 실제 설치 코드를 포함한 정적 배포 묶음 생성.
- [x] 사용자의 Vercel 공개 배포 요청 확인. 블로그 주소는 설치 도우미에서 직접 입력한다.
- [x] 승인된 Vercel production에 공개 배포, 실제 CORS/비로그인 접근과 공개 코드의 교차 출처 로드 검증.
- [ ] 실제 티스토리 스킨에 삽입해 오늘 방문자 수와 일치 확인.

Vercel 공개 배포를 완료했다. 실제 블로그 스킨 편집은 실행하지 않았다. 커밋과 푸시는 별도 요청이 없어 보류한다.

## 설치 도우미 검증

주소 정규화와 코드 생성 단위 테스트 12개를 추가해 전체 40개가 통과했다. 교차 출처 삽입과 설치 코드 생성/복사를 포함한 브라우저 시나리오는 전체 18개가 통과했다. 최초 교차 출처 테스트는 모의 내비게이션의 loopback 주소 공간 차단으로 실패했으며, 실제 별도 HTTP 서버 출처로 바꿔 네트워크 동작을 검증했다.

## 전달할 공개 결과

https://pixel-visitor-village.vercel.app/install.html 에서 블로그 주소를 입력하고 코드를 복사한다. 소유자가 최초 한 번 스킨에 붙여 넣어야 한다. 단위 테스트 40개, 브라우저 테스트 18개와 실제 production 공개 설치/교차 출처 smoke test 1개를 통과했다. 현재 남은 외부 확인은 사용자의 실제 스킨 적용이다.

## 2026-11-20 캐릭터 개선

- [x] 공개 픽셀 아트 제작 자료와 현재 구현 조사.
- [x] VV-007~009 요구사항과 자체 제작/공유 아틀라스 설계 기록.
- [x] 캐릭터 픽셀 프레임과 동작 선택 단위 테스트 및 구현.
- [x] 렌더러 연결, 단위/빌드/브라우저 검증.
- [x] 실제 마을과 확대 시트의 시각 확인 및 독립 코드 검토.

사용자가 “관련 레퍼런스 자료 검색해서 조사한다음 진행”을 요청해 기존 마을의 캐릭터 개선을 진행한다. 새 게임 기능과 자동 공개 배포는 포함하지 않는다.

### 캐릭터 개선 검증 결과

- `pnpm test`: 51/51 통과. 기존 40개와 동작 선택 6개, 픽셀 프레임 5개를 포함한다.
- 신규 모듈이 없는 상태에서 테스트가 실패하는 것을 먼저 확인했고, 구현 후 통과했다. 추가로 모자 상단 잘림과 안경 깜박임 가림을 각각 실패하는 픽셀 회귀 검사로 확인한 뒤 수정했다.
- `pnpm build`: TypeScript 검사, 데모와 독립 ES 모듈 빌드 통과. 새 런타임 의존성이나 외부 이미지 다운로드는 추가하지 않았다.
- 최종 빌드의 `pnpm test:e2e`: 18/18 통과. 5,000명, 계절 전환, 모션 줄이기, 재연결과 다른 출처 삽입을 포함한다.
- Chrome에서 실제 로컬 위젯, 8종 확대 시트, 사계절 대비와 390px 화면을 확인했다. 24명과 렌더러 준비 상태를 확인했으며 페이지 스크립트 오류가 없고 가로 넘침도 없었다.
- [독립 코드 검토](reviews/characters-2026-11-20.md): 중요 결함 없음. PixiJS 공유 소스 해제와 위젯별 분리, 동작 선택을 확인했다.
- 구현 단계 종료 시 `feat/pixel-character-art`에 미커밋 상태로 남겼고 공개 배포와 실제 티스토리 설치는 수행하지 않았다. 이후 사용자가 “진행해줘”로 후속 진행을 요청해 같은 브랜치의 커밋/PR과 Vercel 미리보기 배포를 진행한다. 운영 반영은 PR 병합 후 별도 진행한다.

## 2026-11-20 brag 소개 영상

- [x] 요청한 brag 스킬 탐색과 원본 확보, 실제 Claude Code 실행 시작.
- [x] 썸네일/영상 재생 방식과 수용 기준 기록.
- [x] 실제 Claude Code 산출물, 음악 라이선스, 영상 길이/코덱과 샘플 프레임 확인.
- [x] README 움직임 미리보기와 데모 플레이어 통합.
- [x] 자동 재생, 모션 줄이기, 화면 밖 중지, 직접 재생과 실패 안내의 브라우저 검사. 탭 중지와 동적 모션 설정 경로는 독립 코드 검토로 확인했다.
- [x] 기존 단위/빌드/브라우저 검사와 변경 범위 확인.

구현 종료 시 새 브랜치의 미커밋 상태로 제공했다. 이후 사용자가 “진행해줘”로 후속 진행을 요청해 배포용 영상/썸네일/GIF와 통합 코드를 커밋하고 PR 및 Vercel 미리보기를 준비한다. 운영 반영은 PR 병합 후 진행한다. 원본 편집/렌더 폴더는 커밋과 배포 업로드에서 제외한다.

### 소개 영상 검증 결과

- 실제 Claude Code(Claude Opus 5.5)의 `brag:brag` 호출을 실행 로그에서 확인했다. 스킬의 모델 분기 규칙에 따라 brag-slim으로 제작했으며 Hyperframes 0.9.72로 로컬 렌더했다.
- 최종 Hyperframes check: runtime/layout/contrast/craft/audio 오류 0건. 대비 검사 14/14 통과. 로컬 폰트 참조 6건과 타임라인 밀도 1건의 경고는 재현 조건에 기록했다.
- ffprobe: 1920×1080, 30fps, 600프레임, 20.000초, H.264/AAC. MP4 2,979,821bytes. GIF 873,263bytes, 포스터 242,291bytes.
- `pnpm test`: 51/51 통과. `pnpm build`: TypeScript와 데모/독립 위젯 빌드 통과.
- 새 플레이어가 없는 빌드에서 소개 영상 브라우저 검사 4개가 요소 부재로 실패하는 것을 먼저 확인했고, 구현 후 기존 18개를 포함해 `pnpm test:e2e` 22/22 통과했다.
- 로컬 배포 빌드에서 영상의 실제 currentTime 진행, 음소거/인라인 재생, 20초 길이, 390px 가로 넘침 없음과 페이지 스크립트 오류 없음 확인. 포스터는 200 image/jpeg, MP4 구간 요청은 206 video/mp4로 응답했다.
- [독립 읽기 전용 코드 검토](reviews/intro-2026-11-20.md): 중요 결함 없음. 실제 탭 숨김/재표시와 재생 중 모션 설정 변경은 자동 브라우저 검사에 별도 추가하지 않았으며 코드 검토 범위와 구분했다.
- 로컬 미리보기: `http://127.0.0.1:5194/#intro-film`. README 영상 링크의 운영 반영에는 후속 배포가 필요하다.

## 2026-11-20 마을 환경 에셋 개선

- [x] 첨부 화면과 현재 Canvas 에셋/렌더 구조 확인.
- [x] VV-013~015와 기존 구조를 확장한 실행 계획 기록.
- [x] 반응형 소품 배치 검사와 환경/사계절 나무 그림 구현.
- [x] 공유 아틀라스와 앞뒤 정렬 연결 및 수명 검증.
- [x] 실제 마을/확대 시트/계절별 README 그림과 모바일 확인.
- [x] 단위/타입/빌드/브라우저 검사와 독립 코드 검토.

기존 캐릭터와 크리스마스 PNG는 유지하며 커밋과 공개 배포는 아직 수행하지 않는다.


### 환경 개선 검증 결과

- 배치 모듈이 없는 상태에서 신규 검사가 실패함을 먼저 확인했다. 구현 후 정상/모바일/낮은 높이/1px/0 크기의 범위와 중앙 줄기 공간, 결정적 배치와 소품 축소 검사 9개를 통과했다.
- `pnpm test`: 기존 51개와 신규 배치 9개를 포함해 60/60 통과.
- `pnpm build`: TypeScript 검사와 데모/독립 ES 모듈 빌드 통과. 새 런타임 의존성 없음.
- 최종 코드 빌드의 `pnpm test:e2e`: 22/22 통과. 5,000명, 계절/위치 보존, 모션 줄이기, 빠른 재연결, 320px 화면, 60px 호스트, 교차 출처 로드와 소개 영상 회귀를 포함한다.
- 실제 Chrome의 5개 테마를 촬영하고 나무/집/거리 소품 확대 시트와 390px 화면을 확인했다. 방문자 24명과 준비 상태, 테마/크기 변경 시 방문자 위치 보존을 확인했으며 페이지 오류와 가로 넘침이 없었다. 시연 숫자이며 실제 티스토리 집계가 아니다.
- [독립 읽기 전용 코드 검토](reviews/environment-2026-11-20.md): 확정된 중요 문제 없음. 공유 소스 해제와 테마/크기 변경, 프레임별 재생성 방지, 깊이 정렬을 확인했다.
- 계절별 README PNG와 출처 설명을 새 로컬 캡처로 교체했다. 소개 영상/포스터/GIF는 이전 환경 버전의 고정 렌더를 유지한다.
- 구현 단계 종료 시 `feat/village-environment-art`에 미커밋 상태로 전달했다. 이후 사용자가 “커밋 풀리퀘 진행해줘”로 요청해 같은 브랜치에서 최종 검증 후 커밋/푸시와 `main` 대상 PR을 진행한다. 공개 배포와 실제 티스토리 스킨 검증은 이번 요청에 포함하지 않는다. 로컬 확인 주소는 `http://127.0.0.1:5196/`다.

## 2026-11-21 Cloudflare Pages 이전

- [x] Vercel 402/DEPLOYMENT_DISABLED와 무료 플랜 조건 확인, 사용자 Pages 이전 요청 확인.
- [x] 최신 main `234e854`로 동기화 후 `feat/cloudflare-pages` 생성, 기준 단위 60/60 통과.
- [x] Wrangler OAuth와 대상 계정/무료 프로젝트 확인.
- [x] Pages 헤더/404/설정과 배포 파일 중복 제거.
- [x] 실제 주소와 README/설치 예제/배포 문서 갱신.
- [x] 로컬 단위/타입/빌드/브라우저/Pages 응답 검증과 독립 검토.
- [x] 무료 공개 배포와 비로그인 HTTPS/외부 삽입/영상/모바일 검증.

배포는 사용자 요청으로 승인됐다. 커밋/푸시와 GitHub 자동 배포, 유료 서비스나 도메인 구매는 수행하지 않는다. 실제 티스토리 스킨과 모바일 실기기 확인은 완료로 기록하지 않는다.


### 2026-11-23 재개와 공개 검증 결과

- 앱 업데이트로 중단된 상태에서 재개했다. 기존 사용자 OAuth의 계정/Pages 권한을 확인했으며 새 인증을 요청하거나 토큰을 출력/저장소에 기록하지 않았다.
- Wrangler 4.166.0의 최초 create 명령이 Workers로 위임돼 entry-point 오류로 실패했다. 설치된 공식 CLI 구현과 오류를 확인한 뒤 `pages project create --force`로 요청한 Pages 프로젝트를 생성했다. 이후 deploy는 `--force` 없이 기존 Pages 프로젝트를 대상으로 성공했다.
- 정식 주소: https://pixel-visitor-village.pages.dev/ ; 고유 배포: https://d2990b28.pixel-visitor-village.pages.dev/ . Production branch는 main이다. 소스는 `234e854`에 이번 미커밋 호스팅 설정을 더한 작업 트리로, 새 커밋이나 자동 Git 배포로 설명하지 않는다.
- 현재 작업 트리의 `pnpm test` 60/60, `pnpm build`의 타입/사이트/위젯 빌드, `pnpm test:e2e` 22/22 통과.
- Pages 로컬 런타임 4186과 실제 공개 HTTPS에서 홈/설치/포스터 200, 없는 위젯 파일 404, JS MIME/CORS/5분 캐시/보안 헤더를 확인했다.
- 공개 위젯 SHA-256 `ca2e663fd4cb478b6fe0e81d80e66265746df8c9aca42e306315e24fc19af37e`는 검증한 로컬 빌드와 일치한다. 공개 캐시 헤더: `public, max-age=300, must-revalidate`.
- 로그인 없는 Chrome에서 5개 계절/24명/방문자 ID와 위치 보존, 390px 화면과 넘침 없음, 새 origin의 설치 코드와 치환자 보존, 별도 출처 37명 위젯 로드를 확인했다. 24와 37은 시연/검증 값이다. 페이지 스크립트 오류 없음.
- MP4 Range 요청 응답은 200 `video/mp4`였다. 실제 영상은 20초, 음소거/인라인 재생과 currentTime 진행을 확인했다. 206 지원이나 Safari/iOS 실기기 호환을 검증했다고 기록하지 않는다.
- [독립 읽기 전용 설정 검토](reviews/cloudflare-2026-11-23.md): 확정된 중요 문제 없음. 첫 검토는 앱 중단으로 결과를 받지 못해 완료로 세지 않았고, 재개 후 별도 검토 결과를 받았다.
- 커밋/푸시/새 PR과 GitHub 자동 배포, 유료 서비스, 기존 Vercel 프로젝트 삭제는 수행하지 않았다. 실제 티스토리 스킨 설치는 소유자가 새 설치 코드로 적용한 후 확인해야 한다.


### 2026-11-23 PR 진행

공개 배포와 검증 후 사용자가 “풀리퀘 해줘”로 요청했다. 같은 `feat/cloudflare-pages` 브랜치에서 최종 검증 후 호스팅 설정과 문서를 커밋/푸시하고 `main` 대상 PR을 생성한다. 위 배포 당시 미커밋 소스 기록은 당시 상태로 유지한다. 이번 Git 반영을 새 Cloudflare 배포나 GitHub 자동 배포 설정으로 설명하지 않는다.


## 2026-11-24 방문 수 팻말과 저장소 링크

- [x] 공개 블로그의 설치 HTML과 스킨 코드, 외부 UI/기술 레퍼런스 조사.
- [x] 진행 승인 후 요구사항과 [실행 계획](visitor-notice-plan.md) 준비.
- [x] 변화 계산/공유 조회기와 의미 있는 단위 테스트.
- [x] 나무 팻말/저장소 링크/설치 옵션과 브라우저 검증.
- [x] 네 언어 안내와 독립 검토, 결과 기록.

기준 24010fc, feat/visitor-notice에서 진행한다. 이번 진행 승인은 구현과 검증 범위이며 커밋/푸시/공개 배포는 별도 요청 전 수행하지 않는다.

### 검증과 전달

단위 테스트 81/81, 타입 검사/사이트 및 독립 번들 빌드, Chrome 브라우저 검사 34/34를 통과했다. [실제 독립 검토와 조치 기록](reviews/visitor-notice-2026-11-24.md)에 사전 검토 항목과 구현 후 중요 문제 네 건의 실패 재현/수정 결과를 남겼다. 네 언어 문서의 링크와 API 안내도 확인했다.

로컬 미리보기는 http://127.0.0.1:5198/ 이다. 설치 도우미에서 1분 확인을 선택할 수 있지만 기본은 끄기다. 공개 배포와 커밋/푸시는 수행하지 않았으며 실제 티스토리 집계 영향은 미검증으로 남긴다.


## 2026-11-24 직각 프레임과 크리스마스 손님

- [x] 사용자 요청과 현재 미커밋 변경, 기존 렌더러/픽셀 그림 구조 확인.
- [x] VV-022~024와 [실행 계획](holiday-cameo-plan.md) 준비.
- [x] 실패하는 모델/그림/브라우저 테스트 후 구현.
- [x] 기존 팻말/조회/방문자 회귀와 시각 확인.
- [x] 독립 검토와 네 언어 설명, 실제 검사 결과 기록.

기존 feat/visitor-notice에서 이어 가며 커밋/푸시/공개 배포는 이번 요청에 포함하지 않는다. 설치 페이지의 동시 다국어 작업은 별도 변경으로 보존한다.

검증: 단위 110/110, 타입/빌드 통과, 고정 빌드의 전체 브라우저 52/52 및 320px의 두 손님 검사 2/2 통과. [실제 독립 검토와 검사 경계](reviews/holiday-cameo-2026-11-24.md)를 남겼다. 외부 게임 에셋과 새 의존성을 추가하지 않았다. 로컬 구현을 마쳤으며 공개 배포/커밋/푸시는 하지 않았다.


## 2026-11-24 캐릭터 간 상호작용 조사

- [x] 기존 직각 프레임/크리스마스 손님 작업 완료 뒤 공식 게임/개발 자료 조사.
- [x] 자동 인사/짧은 말풍선/동행과 현재 저장소 링크 입력 충돌, 5,000명 성능 경계 정리.
- [x] 자동 인사/아이콘 반응 범위 확정과 명세/구현. 동행/선물 전달은 조사 제안으로 남긴다.

자료와 첫 범위 제안은 design.md의 캐릭터 상호작용 조사 절에 있다. 실제 방문 데이터 수집과 이름표는 이 조사에서 구현하지 않았다.


## 2026-11-25 자동 인사 구현과 환경 아트 조사

- [x] 사용자 진행 승인과 현재 이동/그림/렌더 구조, 기존 변경 확인.
- [x] VV-025~027과 실행 계획 작성.
- [x] 상태/그림/브라우저 검사 실패 확인 후 구현.
- [x] 기존 위젯 전체 회귀와 실제 화면, 독립 검토.
- [x] 집/나무 원 제작자 레퍼런스와 현재 그림 비교, 개선 방향과 출처 기록.

기존 미커밋 위젯/설치 변경을 보존하고 커밋/푸시/공개 배포는 하지 않는다. 실제 방문 데이터 수집은 이 작업의 실행 범위에 넣지 않는다.

자동 인사/아이콘 반응의 로컬 구현과 주변 환경 조사를 마쳤다. 단위 128/128, 타입/앱/독립 위젯 빌드, 고정 번들의 전체 Chrome 56/56, 기본 시연 24명의 데스크톱/320px 확인과 네 언어 README 계약 검사를 통과했다. 독립 검토에서 발견한 모션 설정/재연결 문제는 실패 재현 후 수정했고 검토자가 재확인했다. [검토 기록과 검증 경계](reviews/social-2026-11-25.md), design.md의 주변 환경 조사, docs/assets의 실제 장면 캡처를 참고한다.

## 2026-11-25 커밋과 공개 배포

- [x] 사용자 커밋/푸시/배포 요청 확인, 미완료 디자인 개선을 보존한 별도 배포 소스 준비.
- [x] 단위 128/128, 타입/빌드와 전체 Chrome 56/56 확인 후 기능 커밋 91aa12f 생성 및 origin/feat/visitor-notice 푸시.
- [x] 기존 Cloudflare Pages production에 직접 업로드하고 공개 모듈 해시/CORS/404, 네 언어 설치 코드, 인사/크리스마스 장식/모션 줄이기, 320px와 외부 출처 37명 삽입 검증.

공개 주소는 https://pixel-visitor-village.pages.dev/ 이며 고유 배포는 https://09738faa.pixel-visitor-village.pages.dev/ 이다. 자세한 검증과 제외 범위는 [배포 기록](deployment.md)의 2026-11-25 절에 있다. main 병합은 수행하지 않았다.

## 2026-11-25 홈·설치·사용 문서 개편

- [x] 레퍼런스 비교와 사용자 3페이지 구성 승인, 최신 깨끗한 HEAD 0fcdb54 확인.
- [x] VV-SITE-001~004와 [실행 계획](site-pages-plan.md) 작성.
- [x] 독립 준비 검토와 실패하는 브라우저 흐름 검사.
- [x] 홈 소개/데모/설치/FAQ와 정적 사용자 문서, 네 언어 설치 메뉴 연결.
- [x] 전체 단위/타입/빌드/브라우저, 데스크톱/320px 화면과 독립 코드 검토.
- [x] README 진입점과 실제 결과/다음 시작점 기록.

기존 공개 배포는 유지하며 새 변경은 로컬 구현으로 전달한다. 실제 티스토리 설치와 새 커밋/푸시/배포는 수행하지 않는다.

구현을 마쳤다. 단위128/128, 타입/앱/독립 모듈 빌드, 고정 빌드의 전체 Chrome67/67과 163개 README 상대 Markdown 링크/문서 로컬 앵커를 확인했다. 실제 데스크톱/320px 화면과 독립 검토/보완 내역은 [검증 기록](reviews/site-pages-2026-11-25.md)에 있다. 로컬 미리보기는 http://127.0.0.1:5198/ 와 /install.html, /docs/ 이다. 공개 Pages는 이전 배포를 유지한다.

### 홈·설치·문서 공개 반영 완료

후속 진행 승인에 따라3fb60b2를 커밋하고 origin/feat/visitor-notice로 푸시했다. 검증한 소스110개/빌드와 일치하는 묶음을 기존 Pages production에 배포했다. 단위128/128, 타입/빌드/브라우저67/67 및 공개6개 범주의 검증을 통과했다. 공개 홈과 /install, /docs/를 사용할 수 있다. main 병합은 수행하지 않았으며 별도 조사 문서는 로컬에 보존했다. 상세한 고유 URL과 해시는 [배포 기록](deployment.md)에 있다.

## 2026-11-25 한국어 기본 README와 소개 썸네일

- [x] 사용자 요청으로 기본 README를 한국어로 전환하고 기존 영문 본문을 README.en.md로 보존했다. 이전 README.ko.md는 기본 문서로 안내하는 호환 링크로 유지했다.
- [x] 공식 티스토리 로고와 기존 자체 픽셀 캐릭터를 참고한 image_gen 소개 썸네일을 생성하고 네 언어 문서 상단에 연결했다.
- [x] 일본어/중국어의 기본 언어 설명과 상호 링크, 문서 구조 안내를 갱신했다. 본문의 실제 캡처와 썸네일 일러스트를 구분하고 출처/최종 프롬프트를 docs/assets에 기록했다.
- [x] 링크/제목 앵커/이미지/언어 이동과 삽입 코드 보존 검사. 상대 링크/이미지222개와 제목 앵커36개가 유효하고, 네 언어의 HTML 삽입 코드/개발/API 코드 블록이 기존 내용과 같음을 확인했다. 썸네일1734×907px, PNG 1,489,880bytes와 생성 원본 해시 일치를 확인했다.

이 요청은 README와 이미지 변경이다. 실행 코드/설치 페이지는 변경하지 않는다. 로컬 전달 뒤 사용자가 진행을 요청해 문서/이미지를 커밋하고 기존 origin/feat/visitor-notice에 푸시한다. 웹사이트 재배포는 필요하지 않으며 main 병합은 수행하지 않는다.

## 2026-11-25 소개 영상과 동작 구조 갱신

- [x] 사용자 요청과 기존 영상/실제 최신 코드/원본 음악과 스킬 확인, 실행 계획과 VV-MEDIA-001~003 준비.
- [x] 최소 독립 준비 검토와 현재 코드 기반 캡처. 마지막 좌표/진단 수정까지 포함한 최종 모듈25226667…과 촬영 해시가 같다.
- [x] HyperFrames 편집/렌더/20초 포스터·GIF 갱신과 장면 확인.1920×1080/30fps/600frames H264/AAC,7초 GIF84frames.
- [x] 공식 로고를 사용한 한국어/영어 SVG·PNG 동작 구조와 네 언어 README 연결. 기존 Mermaid는 접힌 대안으로 보존.
- [x] 실제 렌더/문서/단위144/144·타입·빌드·최종 브라우저76/76 확인과 독립 최종 검토 기록. [결과와 해시](reviews/intro-refresh-2026-11-25.md) 참조.

로컬 편집 원본은 brag-output/intro-refresh에 두고 재현 스크립트/출처를 보존한다. 커밋/푸시/공개 배포는 수행하지 않는다.
# 2026-11-26 Interactive homepage

- [x] Research domestic/foreign references, capture existing homepage and present three independent visual concepts.
- [x] User selected the recommended first concept; existing assets and small monument preserved in scope.
- [x] Prepare [implementation plan](interactive-home-plan.md) and VV-HOME-001–005.
- [x] Independent readiness review and boundary tests before implementation.
- [x] Actual tap/keyboard greeting and demo arrival, opt-in widget behavior.
- [x] Scene-first homepage, season dock and installer handoff.
- [x] Full regression, desktop/mobile visual QA, independent final review and local preview.

PR follow-up: the user requested a pull request on 2026-11-26. Commit and push the verified scope to feat/interactive-village-home and open against main; do not merge or deploy in this step.

## 2026-11-26 Unified pages

- [x] Confirm deployed homepage as the selected design source and capture existing pages.
- [x] Prepare VV-UNIFY-001–004 and the scoped implementation plan.
- [x] Independent readiness review and failing chrome check.
- [x] Shared header/tokens, installer styling and static guide layout.
- [x] Four-locale/mobile/no-JS regression and visual comparison.
- [x] Independent final review, actual results and local preview handoff.

Unified-pages PR follow-up: the user requested a pull request on 2026-11-26. Commit and push the verified scope to feat/unified-village-pages and open against main; keep merge/deployment separate.

## 2026-11-26 Header consistency correction

- [x] Reproduce differing header structures and define VV-HEADER-001–003.
- [x] Add a failing cross-page geometry/menu regression and translated701px regression.
- [x] Share layout and controller; retain static guide and installer locale behavior.
- [x] Verify all pages, four locales, responsive boundaries and existing regressions (unit151, release14, type/build, Chrome87).
- [x] Independent review, visual comparison and local handoff. [Results](reviews/header-consistency-2026-11-26.md). New commit/push/deploy requires a user request.

Header PR follow-up: the user requested a pull request on 2026-11-26. Commit and push the verified scope to fix/consistent-service-header and open against main. Keep merge and deployment separate.

## 2026-11-26 Product refinement

- [x] Audit current public pages, generated-code behavior, source, artwork and video; user authorized improvements.
- [x] Define VV-REFINE-001–007 and [implementation plan](refinement-plan.md).
- [x] Independent implementation-readiness review and targeted failing regressions. Four material plan gaps (write boundary, runnable media recipe, legacy test migration and optional-address copying) were clarified and the fresh reviewer rechecked them as ready.
- [x] Primary installation action, optional domain/admin behavior, concrete copy and single season control.
- [x] Runtime art refinement and current-design introduction media.
- [x] Consolidate/format service styles and source; update public docs and provenance.
- [x] Full verification, visual/media inspection, independent final review and local preview. No commit/push/deployment in this step.

Execution ledger: mobile CTA and optional-address regressions failed against baseline; after implementation, all8 targeted behavior/locale cases passed. After CSS consolidation,10/11 focused layout/keyboard/contrast checks passed; the remaining assertion used the intentionally replaced title and was migrated. Unit151/151, release tooling14/14, type/app/widget build, service-format checks and the full90-test Chrome run pass. The first generated summer-tree edit was rejected for remaining gradients. The user explicitly authorized deterministic Python/Pillow pixel/palette/alpha finishing in the asynchronous reply; processing began only after that authorization. Asset validation first reproduced14,272 partial-alpha pixels in summer; the finishing pipeline now enforces binary alpha, bounded palette and identical visible silhouettes for all six assets. Current media capture is refreshed after the final asset build.

Final refinement acceptance: final production build with completed media passes all90 Chrome tests in55.4s. Unit151, release14, formatting, artwork validation and type/build pass. Fresh independent whole-branch review found no material defect; actual media hashes and8decoded samples were checked. [Review and evidence](reviews/refinement-2026-11-26.md). Local production preview is http://127.0.0.1:5208/; public service remains unchanged pending a separate PR/deployment request.

Refinement PR follow-up: the user requested a pull request after local acceptance. Commit and push the verified scope to feat/refined-village-experience and open against main. Merge and public deployment remain separate.

## Playable map implementation

- [x] User selected exact concept1 in the public comparison page.
- [x] Inspect current service and define VV-MAP-001–007 and implementation plan.
- [x] Fresh implementation-readiness review, targeted regressions and asset production.
- [x] Optional service background presentation and real map/HUD navigation.
- [x] Shared game-style installer, guide and interaction states.
- [x] Full verification, visual comparison, independent review and public preview.

Acceptance: unit157/157, release14/14, type/build/format and final Chrome100/100 pass. Public three-page/six-width matrix and interaction smoke pass. [Review and evidence](reviews/playable-map-2026-11-26.md). Working preview: https://playable-map.pixel-visitor-village.pages.dev/ . Production main remains46b3058; no commit/push/PR or promotion in this step. The original comparison gallery remains available.

PR follow-up: the user requested a pull request after accepting the public preview. Commit and push the verified scope to `feat/playable-village-map` and open against `main`. Preserve the worktree for review; do not merge or promote production in this step.


## Cohesive pixel artwork

- [x] Baseline capture, style contract and fresh readiness review.
- [x] Shared palette, native artwork refinement and raster finishing.
- [x] All-season/pose visual QA, regression, final review and public preview.

No commit/push/production promotion in this step. [Plan](cohesive-art-plan.md).

Cohesive-art acceptance: unit164, release14, browser100, type/build/format and261-source native alpha/palette checks pass. Eleven raster exports are reproducible;53 public files match dist. [Review](reviews/cohesive-art-2026-11-26.md). Preview https://cohesive-art.pixel-visitor-village.pages.dev/ . No source commit/push/production promotion.


## Corrected target: installed blog widget

- [x] Reproduce missing standalone illustrated scene and preserve user correction in plan.
- [x] Component-owned lifecycle and generated appearance attribute; targeted cross-origin exact-canvas regression.
- [x] Final focused source review and full regression (unit164, release14, browser102, type/build/format).
- [x] Publish and anonymously verify corrected public blog-body preview: https://cohesive-art.pixel-visitor-village.pages.dev/examples/blog (bc8f9ef0),54 file hashes,3 widths,5seasons and0/24 count transitions.

Earlier homepage-centric screenshots are historical, not acceptance of this corrected scope.


Integration follow-up: the user requested proceeding after the corrected installed-widget preview. Create the pull request against main, wait for CI, merge the verified change, and verify automatic production deployment and its release record. Earlier no-commit/no-promotion statements describe the preview stage.


## Installed widget pixel effects

The user requested installing pixelfx and improving the blog-installed widget. VV-FX-001–005, design, interfaces, implementation tasks and acceptance are in [pixelfx-plan.md](pixelfx-plan.md). Scope is restrained arrival and seasonal effects on the actual standalone widget; no homepage redesign or production promotion.

Pixelfx implementation complete: skill installed at pinned5294518c; five authored motifs11.47KB, upstream5/5 checks,174unit/14release/109browser and type/build/format pass. One readiness review and one fresh final review performed; significant findings directly fixed and verified. [Final review](reviews/pixelfx-final-2026-11-27.md). Public blog-body preview: https://blog-pixelfx.pixel-visitor-village.pages.dev/examples/blog. Production remainsf9315b7; no source integration in this request. A duplicate-render performance Minor remains documented.


PR follow-up: the user requested a pull request for the verified pixelfx widget changes. Commit and push feat/blog-pixelfx and open against main. Preserve the preview and worktree. Merge and production promotion remain outside this request. Earlier no-commit statements describe the implementation/preview stage.
