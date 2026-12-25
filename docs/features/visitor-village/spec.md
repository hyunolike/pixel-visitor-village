# 방문자 픽셀 위젯 요구사항

## 2026-12-12 캐릭터 다양화와 위젯 링크 제거

- VV-CHAR-001: 기존8종을 유지하고 자체 픽셀 그림16종을 제공한다. 새8종은 헤어/의상/소품 형태로 구분하며20×28 기준선과 앞/옆/뒤 방향, 걷기와 인사를 유지한다.
- VV-CHAR-002: 쉬는 동안 책 읽기/사진 찍기/둘러보기 세 행동을 짧게 보여준다. 모델 시간으로만 진행하고 같은 시간/ID에서 결과가 같으며 행동 중 위치는 고정된다. 직접 인사와 사회적 반응이 우선한다.
- VV-CHAR-003: 삽입 위젯과 설치 미리보기의 GitHub 배지/전체 클릭 링크를 제거한다. 빈 땅을 눌러도 외부로 이동하지 않는다. 서비스 홈/설치/문서의 별도 GitHub 링크는 유지한다. 과거 VV-020, VV-DESIGN-005, VV-HOME-002의 위젯 링크 보존 부분을 대체한다.
- VV-CHAR-004: 기본/삽화/작은 화면,0~5,000명, 모션 줄이기와 정지/재연결/선택 에셋 실패를 보존한다. 새 라이브러리/개별 방문 정보 수집은 추가하지 않는다.

[구현 계획과 조사 출처](character-diversity-plan.md). 사용자 진행 승인을 받은 범위이며 커밋/푸시/PR/배포는 별도다.

## 2026-11-25 자동 배포와 GitHub 릴리즈

- VV-CI-001: PR/main에서 기존 단위/타입/빌드/브라우저와 배포 도구 검사를 실행하고 실패 시 배포를 막는다. PR은 production 인증을 받지 않는다.
- VV-CI-002: main의 검증된 동일 산출물을 기존 Pages에 순차 배포한다. 오래된 커밋은 게시하지 않고 배포 커밋을 공개 metadata로 확인한다. 공개 파일 SHA/CORS/404 검증 뒤 성공 처리한다.
- VV-CI-003: 성공한 production 소스 태그/실행/배포 URL, 전체 dist 묶음과 위젯/manifest/해시를 GitHub Release에 남긴다. 같은 실행 재시도는 같은 태그로 처리하며 잘못된 SHA/미검증 배포를 정식 릴리즈로 표시하지 않는다.
- VV-CI-004: 현재 Pages 계정의 배포 전용 Secret을 사용한다. 부족한 인증은 명시적으로 실패하며 OAuth 장기 로그인 정보를 CI로 옮기지 않는다. [계획](ci-release-plan.md).

## 2026-11-25 서비스 타이포그래피 — 사용자 변경 요청

- VV-TYPE-001: 한국어/영어 사이트 브랜드와 큰 제목, 시연 수는 픽셀 글꼴 Neo둥근모로 표현한다. 읽는 본문/입력/버튼과 섹션 제목은 Pretendard, 코드는 고정폭을 유지한다.
- VV-TYPE-002: 홈페이지/설치/문서에서 역할을 공유한다. 일본어/중국어는 언어용 시스템 글꼴로 일관되게 표시하고 320px 이상 및 확대에서 조작/링크를 가리지 않는다. 글꼴 로딩 실패에도 대체 글꼴로 읽고 설치할 수 있다.
- VV-TYPE-003: 공식 WOFF2 원본과 OFL 전문, 출처를 자체 제공한다. 기존 썸네일과 영상, 픽셀 에셋, 외부 위젯 번들은 유지한다. 레이아웃 3안 선택은 별개이며 이번 요청으로 확정하지 않는다.

## Claude Code brag 재제작과 README 정리

사용자 요청으로 실제 Claude Code brag 스킬을 실행해 새 소개 영상을 만들고 README4개를 짧게 정리한다. 기존 상단 썸네일과 체험 이미지 버튼은 유지하고 상세 사용/개발 정보는 문서로 보존한다. [실행 계획](brag-remake-plan.md)을 따른다.

## 이미지 버튼과 소개 미디어 최종 동기화

사용자가 README의 마을 구경하기를 이미지 버튼으로 만들고 전체 갱신을 요청했다.4개 언어 버튼은 실제 홈 체험으로 연결하고 상단 소개 썸네일은 기존 원본을 유지하고 최신 작은 조형물로 소개 영상/포스터/GIF를 맞춘다. 검증 후 기존 Pages에 공개 반영한다. [실행 계획](entry-media-plan.md)을 따른다.

## 2026-11-25 티스토리 조형물 크기 후속 조정

사용자가 나무 앞 로고를 우물처럼 작게 요청했다. 나무가 주인공이 되도록 조형물의 선형 크기를 직전의 약44%로 줄인다. 데스크톱/320·375px에서 나무 크기의1/3 이하로 표시하고 받침 충돌 영역도 축소한다. 원본 PNG와 방문자 수/계절/설치 계약은 유지한다.

## 2026-11-25 첨부 콘셉트 기반 픽셀 에셋 전면 수정

사용자가 평가 후 첨부 이미지의 콘셉트로 전면 수정을 요청했다. 첨부 원본이 선택된 아트 디렉션이며 재선택 절차를 요구하지 않는다. [구현 계획](cozy-village-plan.md)을 따른다.

| ID | 수용 기준 |
| --- | --- |
| VV-COZY-001 | 첨부의 짙은 청록/크림/테라코타/따뜻한 녹색,굵고 단순한 픽셀 묶음과 윗왼쪽 광원을 나무/인물/집/소품/배경에 일관되게 적용한다. |
| VV-COZY-002 | 크리스마스 포함5개 계절 나무를 같은 그림 규칙으로 교체하고,빨간 티스토리 조형물과 돌 받침을 독립 장식으로 추가한다. 정적인 포스터로 위젯을 대체하지 않는다. |
| VV-COZY-003 | 캐릭터8종/3방향/걷기/깜박임/손 인사,소품7종,산타/루돌프,말풍선과 계절 효과를 정돈한다. 기존 오늘 방문자 수/0~5000명/계절 전환/깊이 정렬/일시정지/모션 줄이기를 유지한다. |
| VV-COZY-004 | 320/375px에서 캐릭터와 랜드마크가 잘리지 않고 작은 화면용 묘사/배치를 사용한다. 일부 인원을 임의로 숨기지 않는다. 에셋 실패 시 폼/집계는 동작하고 새 그림과 비슷한 대체 그림을 제공한다. |
| VV-COZY-005 | 소개 영상/포스터/GIF를 현재 아트와 Pages 주소로 갱신한다. 음악/효과음의 기존 크레딧을 유지한다. |
| VV-COZY-006 | 실제 데스크톱/모바일/5계절/프레임 시트,첨부 원본과의 시각 비교,전체 단위/타입/빌드/브라우저 검사와 독립 최종 검토를 마친다. 생성 에셋/프롬프트/출처를 저장소에 남긴다. |



## 2026-11-25 마을 작업실 전면 개편 — 선택 승인

해외 사례와 새 캡처를 검토한 뒤 표시한 세 시안 중 사용자가 추천한 첫 번째 마을 작업실을 선택하고 구현을 승인했다. [실행 계획](install-atelier-plan.md)의 시각/상태 계약을 따른다.

| ID | 수용 기준 |
| --- | --- |
| VV-ATELIER-001 | 선택 시안의 소나무/눈빛 팔레트, 큰 실제 미리보기와 좁은 설정, 각진 형태를 구현한다. 공통 역할은 홈/문서에도 일관되게 적용한다. |
| VV-ATELIER-002 | 모바일 헤더는80px 이하이며 메뉴/언어 선택에 접근할 수 있고 첫 화면에 마을과 생성 행동이 보인다.320px 네 언어에서 넘치지 않는다. |
| VV-ATELIER-003 | 계절을 먼저 고르고 주소의 관리자 링크 용도를 설명한다. 기존 필수 주소 검증과5개 계절/24명 시연/420px 생성 코드 계약을 유지한다. |
| VV-ATELIER-004 | 출력은 미리보기 아래에 연결하며 pristine/ready/dirty/복사 성공과 fallback을 구분한다. 수동 설치를 실제 완료로 표시하지 않는다. |
| VV-ATELIER-005 | 네 언어/포커스/라디오 키보드/메뉴 Escape/안내 접힘 상태를 보존하고 고급 기능을 켠 동안 경고를 숨기지 않는다. |
| VV-ATELIER-006 | 원본과 같은 뷰포트의 시각 비교,375/320px 및 전체 단위/타입/빌드/브라우저 검증과 독립 검토를 수행한다. |

## 2026-11-25 디자인 시스템 진단 후 개선 — 구현 승인

사용자가 실제 화면/소스 진단 뒤 “진행해줘”로 아래 개선을 승인했다.

| ID | 요구사항 | 수용 기준 |
| --- | --- | --- |
| VV-DESIGN-001 | 제품 공통 토큰/브랜드/제어 규칙 | 시연과 설치가 역할 토큰, 동일 브랜드 마크와 제어 크기/포커스 규칙을 사용한다. 어두운/밝은 테마와 기존 시연 기능은 유지한다. |
| VV-DESIGN-002 | 모바일 조판과 주요 행동 | 375px에서 한글 제목 어절이 음절 중간에서 끊기지 않고 첫 화면에서 코드 생성 버튼이 보인다. 320px/네 언어에서 가로 넘침이 없고 고정 버튼이 입력/결과 포커스와 하단 내용을 가리지 않는다. |
| VV-DESIGN-003 | 선택 기능과 주의의 위계 | 자동 확인은 고급 설정이며 기본 꺼짐. 켠 뒤 닫아도 선택 상태를 summary에서 알리고 관련 경계를 읽을 수 있다. 주의/오류/일반 안내를 구분한다. |
| VV-DESIGN-004 | 생성 결과의 변경 상태 | 생성 후 주소/계절/조회 변경 시 오래된 코드와 관리자 링크를 무효화하고 재생성이 필요함을 안내한다. 언어 변경은 dirty 상태를 유지하고 성공 재생성은 해제한다. |
| VV-DESIGN-005 | 미리보기 클릭 범위 | 설치 미리보기의 GitHub 표시 부분만 링크이고 중앙은 외부 이동하지 않는다. 독립 삽입 위젯의 기존 전체 링크와 키보드/스크롤 계약은 유지한다. |
| VV-DESIGN-006 | 숨긴 알림의 접근성 | 표시하지 않는 팻말을 접근성 트리에서 제외하고 언어 변경 시 과거 한국어를 노출하지 않는다. 표시 중 알림의 번역/증가/타이머 동작은 유지한다. |

로컬 구현과 검증을 완료했다. [검토와 검증 기록](reviews/design-system-polish-2026-11-25.md)에 결과와 확인 범위를 기록했다. 구현 완료 후 별도 승인을 받아 커밋/푸시와 기존 Pages production 반영 및 공개 검증7/7도 완료했다. 실제 티스토리 스킨 검증은 수행하지 않았다.

## 2026-11-24 설치 페이지 개편과 다국어 — 구현 승인

사용자는 외부 레퍼런스를 참고한 새 디자인 시스템과 설치 페이지 개편 및 다국어 처리를 요청했고, 시각 보드와 아래 네 언어 범위를 확인한 뒤 “진행해줘”로 구현을 승인했다. 기존 요구사항은 아래에 유지한다.

| ID | 요구사항 | 수용 기준 |
| --- | --- | --- |
| VV-INSTALL-001 | 설치 화면에 재사용 가능한 디자인 시스템을 적용한다. | 색상/글자/간격/컴포넌트 상태가 문서와 CSS 토큰에 대응한다. 320px 이상에서 페이지 가로 넘침이 없다. |
| VV-INSTALL-002 | 선택 계절을 설치 전에 확인한다. | 기존 위젯으로 5개 계절을 미리 본다. 24명은 시연용임을 명시한다. 미리보기 실패에도 코드 생성이 가능하다. |
| VV-INSTALL-003 | 설치 화면을 한국어, 영어, 일본어와 중국어 간체로 제공한다. | 문서 lang/title, 폼, 계절명, 오류, 복사 상태, 설치 안내와 접근성 문구가 전환된다. 언어 전환 시 주소/계절/코드/포커스를 유지한다. |
| VV-INSTALL-004 | 언어 결정과 오류 복구가 예측 가능하다. | URL → 저장 선택 → 브라우저 → 한국어 순이며 잘못된 언어와 저장소 실패를 처리한다. 오류와 결과는 보조 기술에 전달한다. |

현재 호스트의 위젯 주소, 티스토리 치환자, URL 검증과 직접 스킨에 붙여 넣는 계약을 유지한다. 외국어 안내에서도 티스토리 실제 메뉴명은 한국어 원문을 함께 제공한다. 미리보기 위젯 UI는 선택 언어를 따르고 외부 삽입 위젯의 기본 한국어 계약은 유지한다. 메인 데모 전체 개편/번역, 커밋/푸시/배포와 실제 스킨 쓰기는 별도 범위다.

상태: 초안. 픽셀 방문자 마을에 더해 중앙의 큰 나무와 계절별 꾸미기, 현재 크리스마스 장식을 요청받았다. 2026-11-20 미리보기 확인 후 구현 승인을 받았다.

## 목적과 첫 사용 가치

블로그 운영자가 방문자 수를 살아 있는 픽셀 풍경으로 표현한다. 독자는 블로그를 열었을 때 오늘의 방문 규모에 따라 캐릭터들이 돌아다니는 모습을 본다.

첫 흐름: 운영자가 스킨에 위젯을 삽입한다 → 독자가 페이지를 연다 → 오늘 방문자 수에 해당하는 캐릭터가 생성되어 움직인다.

## 요청에서 확인한 내용

| ID | 요구사항 | 관찰 가능한 수용 기준 |
| --- | --- | --- |
| VV-001 | 티스토리 웹 화면에 삽입할 수 있다. | 실제 대상 스킨에서 설치 후 위젯이 표시된다. |
| VV-002 | 오늘 방문자 수만큼 캐릭터가 생성된다. | 입력 0, 1, 37일 때 각각 0, 1, 37개의 캐릭터가 존재한다. 시연 숫자는 실제 집계로 표시하지 않는다. |
| VV-003 | 귀여운 픽셀 캐릭터가 스스로 움직인다. | 사용자 조작 없이 걷기와 멈추기를 반복하며 정해진 활동 영역을 벗어나지 않는다. |
| VV-004 | iframe 외의 삽입 기술을 검토한다. | 설계에 Web Components 방식과 대안, 티스토리 연결 방법이 기록된다. |
| VV-005 | 마을 중앙에 계절마다 꾸밀 수 있는 큰 나무를 둔다. | 화면 크기가 달라져도 중앙에 유지되고 계절 장식을 교체할 수 있다. 방문자 수와 캐릭터 상태는 장식 교체로 초기화되지 않는다. |
| VV-006 | 첫 나무 장식은 크리스마스 트리다. | 처음 표시되는 테마가 크리스마스이며 꼭대기 별, 전구와 장식이 보인다. 날짜가 12월이 아니어도 요청한 테마를 유지한다. |

## 구현 전 확정할 제안

- 첫 버전은 페이지를 열었을 때의 오늘 방문자 수를 사용한다. 열린 페이지에 새 방문을 실시간 반영하는 기능은 후속 범위로 둔다.
- 잘못된 숫자는 임의의 방문자 수로 바꾸지 않고 안내하거나 위젯만 표시하지 않는다. 블로그 본문은 정상적으로 사용할 수 있어야 한다.
- 모션 줄이기를 요청한 환경에서는 자동 이동을 줄이거나 정지한다.
- 방문자가 많아도 입력 수를 조용히 잘라 내지 않는다. 표시 수 제한이나 화면 밖 관리가 필요하면 표시 정책을 먼저 합의한다.

- 계절 변경은 운영자가 테마 설정으로 선택하는 방식을 우선 제안한다. 자동 날짜 전환과 장식을 드래그하는 편집기는 별도 범위로 둔다.

## 미정 사항

1. 중앙 나무를 담을 마을 영역의 크기와 블로그 내 설치 위치. 중앙 나무 배치는 사용자 요청으로 확정했다.
2. 캐릭터 종류와 픽셀 크기, 걷기와 쉬기 동작의 시각적 스타일.
3. 예상 최대 일일 방문자 수와 저사양 기기에서의 표시 정책.
4. 대상 블로그 주소와 스킨, 모바일 스킨 적용 범위.

## 현재 범위 밖

동시 접속자 표시, 방문자 신원 추적, 채팅, 멀티플레이, 캐릭터 계정, 유료 서비스와 게임 캐릭터 에셋 재사용.

## 검증 계획

구현 후 숫자 입력과 이동 경계의 단위 테스트, 작은 화면과 모션 줄이기 검증, 실제 티스토리 스킨 설치를 확인한다. 방문자 규모에 따른 성능 목표는 예상 최대 수를 확인한 뒤 정한다.

## 승인 후 구체화한 첫 버전 범위

계절은 운영자가 직접 선택한다. 동작 가능한 독립 마을 영역과 5개 계절 외형을 만든다. 안전 한도는 5,000명이며 초과 입력은 오류로 안내하고 절삭하지 않는다. 다른 계절 그림은 자체 제작한 픽셀 외형이고 크리스마스는 생성 PNG다. 실제 티스토리 계정/스킨 접근이 없어 설치 예제와 배포 번들까지 검증하고 실제 스킨 연결은 후속으로 남긴다.

## 배포 준비 범위

2026-11-20 사용자가 대화 미리보기 표시 문제를 보류하고 진행을 요청했다. 정적 배포 설정, 외부 블로그의 ES 모듈 로드와 설치 코드, 배포 묶음을 준비한다. 실제 블로그 주소와 공개 배포 여부를 확인 중이며 공개 업로드나 스킨 쓰기를 자동 승인으로 간주하지 않는다.

## 주소 입력 설치 도우미

사용자가 Vercel 공개 배포를 요청했고 티스토리 주소만으로 적용할 수 있는지 질문했다. 설치 도우미는 주소 검증 → 실제 배포 주소가 들어간 코드 생성/복사 → 해당 블로그 관리자 링크로 이동하는 흐름을 제공한다. 스킨은 소유자가 최초 한 번 직접 수정한다. 주소만으로 설치되었다고 표시하지 않는다. 계정 비밀번호와 인증키는 받지 않는다.

## 2026-11-20 캐릭터 외형 개선

사용자가 관련 레퍼런스를 검색한 뒤 픽셀 캐릭터 개선을 진행하도록 요청했다. 기존 VV-003의 귀여운 캐릭터와 자율 이동을 구체화한다.

- VV-007: 20×28px 원본에 얼굴, 머리 모양, 옷과 소품이 구분되는 자체 제작 캐릭터 8종을 제공한다. 마을의 픽셀 배율을 유지한다.
- VV-008: 앞, 뒤, 옆 방향과 좌우 반전, 걷기 4프레임, 정지 자세와 눈 깜박임을 제공한다. 모델의 실제 걷기/쉬기 상태와 방향이 화면에 일치해야 한다.
- VV-009: 스프라이트는 위젯당 하나의 공유 아틀라스로 만들고 방문자 수에 따라 다시 생성하지 않는다. 제거 시 공유 GPU 소스를 한 번 해제한다.
- 방문자 수, 위치, 줄기 충돌, 계절 선택, 모션 줄이기와 공개 컴포넌트 계약을 유지한다.
- 외부 작가의 이미지나 게임 캐릭터는 배포에 포함하지 않는다. 레퍼런스는 비율, 가독성과 동작 제작 방법에만 사용한다.

수용 확인: 동작 선택 단위 테스트, 8종×3방향×6자세의 픽셀 프레임 검사, 실제 Chrome에서 마을/확대 시트 확인, 기존 5,000명·계절·재연결·모션 줄이기 브라우저 검사.

## 2026-11-20 소개 영상과 썸네일

사용자가 Claude Code에서 brag 스킬을 사용해 썸네일과 바로 재생할 수 있는 소개 영상을 추가하도록 요청했다. 구현은 `feat/brag-intro`, 기준 `a9c5ff5`에서 진행한다.

- VV-010: 실제 제품의 마을과 캐릭터가 움직이는 약 20초의 한국어 소개 영상, 가장 잘 읽히는 장면의 썸네일과 README용 자동 움직임 미리보기를 제공한다. 제작은 실제 Claude Code의 brag 스킬로 수행하고 사용 출처를 기록한다.
- VV-011: 데모 안에 음소거 자동 재생과 반복, 인라인 재생, 기본 재생/소리 조절, 포스터와 영상 파일 링크를 제공한다. README의 움직임 미리보기에서 해당 영상 영역으로 이동할 수 있다.
- VV-012: 모션 줄이기 설정에서는 자동 재생하지 않으며 사용자가 직접 재생할 수 있다. 화면 밖과 숨긴 탭에서는 재생을 중지하고, 자동 중지 이전에 재생 중이었을 때만 다시 보이면 재개한다. 사용자의 일시 정지를 자동으로 취소하지 않는다.
- 영상이 로드되지 않으면 썸네일과 오류 안내, 영상 파일 링크를 남긴다. 작은 화면에서 가로 넘침 없이 사용할 수 있어야 한다.
- 실제 티스토리 집계/설치, 동시 접속자와 원격 자동 설치를 영상의 검증된 기능으로 주장하지 않는다. 영상 속 방문자 수는 시연용이다.

사용 위치 선호를 비동기 질문으로 확인했고, 답변 전에는 추천 기본값인 README와 데모 양쪽으로 구현했다. 영상 생성은 이 선택과 독립적으로 진행했다. 커밋과 외부 공개는 후속 요청에서 진행한다.

## 2026-11-20 마을 환경 에셋 개선

사용자는 계절별 마을의 기존 README 화면을 첨부하고 캐릭터 이외 주변 마을 에셋 개선을 요청했다.

- VV-013: 집, 지붕, 창문/문, 돌길, 가로등, 울타리, 숲과 작은 거리 소품의 픽셀 디테일을 높인다. 기존 캐릭터의 외형과 이동/수/계절 계약을 유지한다.
- VV-014: 중앙 사계절 나무를 층과 명암이 있는 둥근 수관, 꽃/잎/단풍, 겨울 가지와 눈으로 구분한다. 기존 크리스마스 PNG는 유지한다. 주변 장식도 계절에 따라 꽃/초록 식생/낙엽과 호박/눈으로 달라진다.
- VV-015: 고정 소품은 발 기준 깊이로 캐릭터와 함께 정렬한다. 집 뒤로 걸으면 집에 가려지고 앞으로 걸으면 앞에 보인다. 환경은 테마/크기 변경 때만 만들고 매 프레임 다시 그리거나 방문자 수에 따라 재생성하지 않는다.
- 좁은 화면은 필수 집과 가로등을 우선 배치하고 추가 작은 집/벤치/표지판을 줄인다. 아주 작거나 0인 호스트 크기에서도 유효한 양수 캔버스를 만든다. 중앙 줄기와 진입로를 고정 소품으로 막지 않는다.
- 외부 게임 에셋과 새 런타임 의존성을 추가하지 않는다. 기존 Canvas 코드 기반 에셋을 직접 그린다. 새 장애물/상호작용이나 캐릭터 이동 모델 변경은 이번 범위 밖이다.

수용 확인: 반응형 소품 배치 단위 검사, 모든 계절의 실제 마을과 소품 확대 시트 확인, 320px/작은 높이/재연결/계절 및 위치 보존/5,000명 기존 브라우저 검사. README의 계절별 그림을 개선 버전으로 갱신한다. 기존 소개 영상은 이전 제품 버전의 고정 렌더로 유지한다.

## 2026-11-21 Cloudflare Pages 이전

사용자는 Vercel 이외 무료 플랜 비교 뒤 Cloudflare Pages로 진행하도록 요청했다. 기존 공개 Vercel 주소는 402/DEPLOYMENT_DISABLED로 응답하며 PR #5까지 병합된 기준 커밋은 `234e854`다.

- VV-016: 무료 Pages 프로젝트에 최신 데모, 설치 도우미, 독립 위젯과 소개 영상을 공개 정적 파일로 제공한다. 계정 로그인은 사용자 OAuth로 수행하며 유료 플랜/도메인/Functions/DB를 만들지 않는다.
- VV-017: `/widget/visitor-village.js`는 실제 HTTPS에서 JavaScript MIME, `Access-Control-Allow-Origin: *`, 5분 캐시와 재검증, `nosniff`를 제공한다. 없는 파일은 HTML 성공 응답으로 위장하지 않고 404다.
- VV-018: 설치 도우미는 실제 Pages origin으로 코드를 만들고 README와 스킨 예제는 확인된 공개 주소를 가리킨다. 임시/후보 주소를 실제 배포 주소로 기록하지 않는다. 기존의 시연 숫자/실제 티스토리 구분을 유지한다.
- 기존 캐릭터/마을/영상/공개 API와 0~5,000명 계약을 유지한다. 기존 Vercel 프로젝트와 설정은 삭제하지 않는다. 커밋/푸시/새 PR과 GitHub 자동 배포는 이번 요청에 포함하지 않는다.

수용 확인: 단위/타입/빌드와 기존 브라우저 회귀, Pages 로컬 런타임의 헤더/라우팅, 실제 비로그인 HTTPS에서 위젯 해시/CORS와 별도 출처 삽입, 설치 코드의 origin과 5개 테마/모바일/영상 재생을 확인한다. Range 지원은 실제 응답대로 기록하며 206을 가정하지 않는다. 실제 스킨과 모바일 실기기는 별도 확인이다.


## 2026-11-24 방문 수 팻말과 저장소 링크

사용자가 실제 블로그 화면과 URL을 제공하고 조사 후 진행을 승인했다.

- VV-019: 작은 자체 제작 나무 팻말로 첫 오늘 방문 수와 같은 한국 날짜의 증가분을 알린다. 동일 값/감소/날짜 변경을 새 방문으로 오인하지 않는다. 화면 밖 중지와 모션 줄이기를 지원한다.
- VV-020: 마을 전체 클릭과 키보드 링크 활성화로 프로젝트 저장소를 새 탭에서 연다. 목적지를 표시하고 모바일 스크롤을 유지한다.
- VV-021: 명시적으로 켠 경우 60초 이상 간격으로 같은 블로그 HTML의 오늘 방문 수를 확인한다. 중복/중첩 요청과 숨김 상태의 요청을 막으며 실패 시 마지막 상태를 보존한다. 티스토리 공식 실시간 스트림으로 설명하지 않는다.

상세 수용 조건과 파일별 실행 순서는 [방문 수 팻말 계획](visitor-notice-plan.md)에 있다. 반복 조회의 실제 집계 영향은 미검증이므로 기본으로 켜지 않는다.


## 2026-11-24 직각 모서리와 크리스마스 손님

- VV-022: 위젯과 데모의 프레임/안내/조작 요소를 직각 모서리로 표시한다.
- VV-023: 크리스마스 테마에서 자체 제작 산타와 루돌프 중 하나를 무작위로 잠시 표시했다 숨긴다. 실제 방문자 수와 상태에 영향을 주지 않는다.
- VV-024: 화면 밖/탭 숨김/수동 정지에 따라 연출 시계가 멈추고 모션 줄이기와 다른 계절에서는 손님을 숨긴다. 재연결과 작은 화면에서 자원과 배치를 보존한다.

사용자가 직접 요청한 범위에서 진행한다. 상세 시간/배치/검증 계약은 [크리스마스 손님 계획](holiday-cameo-plan.md)에 있다.


## 2026-11-25 자동 인사와 말풍선

- VV-025: 가까운 두 캐릭터가 서로 바라보고 손을 흔들며 짧은 아이콘 말풍선으로 반응한 뒤 걷기로 복귀한다. 실제 방문 수와 ID는 유지한다.
- VV-026: 화면에 따른 동시 쌍 한도와 휴식, 근처 후보 검색 한도를 두고 5,000명의 전수 쌍 비교를 하지 않는다. count 감소/계절 변경/모션 줄이기와 해제 경계를 처리한다.
- VV-027: 기존 정지/화면 밖 제어, GitHub 링크와 4개 언어 표시를 유지하며 자체 픽셀 그림을 사용한다.

사용자가 조사 뒤 진행을 승인한 첫 범위는 자동 인사/아이콘 반응이다. 동행과 선물 전달은 후속 선택이며 집/나무는 이번에 레퍼런스 조사만 한다. 시간/거리/검증 계약은 [실행 계획](social-plan.md)에 있다.

## 2026-11-25 홈·설치·사용 문서 개편 — 구현 승인

사용자가 유사 프로젝트 레퍼런스와 3페이지 구성안을 확인하고 진행을 승인했다.

- VV-SITE-001: 홈에서 제품의 용도, 실제 동작하는 시연, 주요 기능과 설치 순서/FAQ를 이해하고 설치로 이동할 수 있다. 기존 방문자/계절 제어와 소개 영상은 보존한다.
- VV-SITE-002: 홈·설치·문서에서 마을 체험/설치/문서/GitHub로 이동한다. 설치 화면의 네 언어와 생성 결과/dirty/키보드/모바일 행동을 유지하고 한국어 문서임을 안내한다.
- VV-SITE-003: /docs/에서 JS 없이 빠른 시작/설정 표/집계 방식/문제 해결/개발과 출처를 읽는다. count 0~5,000, boolean paused, 선택 조회 0 또는 60~3600초 계약과 집계/시연/수집의 경계를 정확히 설명한다.
- VV-SITE-004: 320px와 데스크톱에서 링크/표/코드/헤더가 페이지를 넘치거나 포커스를 가리지 않는다. 기존 /install.html, #intro-film과 위젯 삽입 API를 보존한다.

세부 설계/검증은 [실행 계획](site-pages-plan.md)에 있다. 홈/문서는 한국어이며 실제 방문 데이터 수집과 새 커밋/푸시/공개 배포는 이번 실행 범위가 아니다.

## 2026-11-25 최신 소개 영상과 로고 구조도

- VV-MEDIA-001: 최신 실제 위젯/설치 작업실로20초 소개 영상과 포스터/GIF를 갱신하며0→24 시연, 인사/말풍선, 크리스마스 손님, 다섯 계절과 코드 생성이 실제 코드와 일치한다.
- VV-MEDIA-002: 공식 로고와 프로젝트 그림을 사용한 직접 그린 SVG/PNG 구조도를 추가한다. count/ES모듈/모델/렌더러/ShadowDOM/자체그림과 선택 조회를 정확히 구분하고 텍스트 설명을 보존한다.
- VV-MEDIA-003: 음소거/모션 줄이기/자동재생/실패 대체와 네 언어README의 링크를 보존한다. 음악/로고/그림의 출처와 현재 영상·과거 제작 이력을 구분한다.

[실행 계획](intro-refresh-plan.md)을 따른다. 실제 티스토리 스킨 설치와 새 커밋/푸시/배포는 포함하지 않는다.


## PR #7 검토: 자정 이후 재연결된 집계 날짜

- VV-NOTICE-RECONNECT-001: count 재입력/새 조회 없이 한국 자정을 지나 위젯을 다시 연결해도 마지막 집계 날짜를 바꾸지 않는다. 진행 중이던 팻말은 최근 확인 값으로 표시하고 이미 끝난 팻말을 오늘의 새 집계처럼 재생하지 않는다. 분리 중 유효한 count 입력은 그 입력 시점의 새 집계로 처리한다. 실제 count 재입력은 같은 숫자여도 날짜가 바뀌면 오늘 집계로 갱신한다.
# 2026-11-26 Interactive homepage requirements

The user selected Living Village Square and authorized implementation. These requirements supersede the homepage-only full-canvas repository link and static hero layout; the default embedded widget remains compatible.

- VV-HOME-001: First desktop viewport presents the real village as the main surface, with source pixel assets, NeoDunggeunmo/Pretendard typography, angular forest/cream/gold controls and the existing small monument. README thumbnail remains unchanged.
- VV-HOME-002: Homepage character taps and a keyboard greeting button produce an actual wave/heart response; blank ground never opens GitHub. Opt-in interaction must not change default embedded links. Pause/reduced motion still allow static explicit feedback.
- VV-HOME-003: Inviting a synthetic guest adds exactly one at the foreground path, retains existing people, updates the demo count and refuses overflow. Zero visitors disables greetings. No real visitor data is collected.
- VV-HOME-004: All five seasons immediately change the real scene, remain selected across homepage controls, and carry into installer preview and generated code. Invalid query input falls back safely; four installer locales remain usable.
- VV-HOME-005: Keyboard, touch scrolling, 320px screens, reduced motion, loading/failure and offscreen sleep remain usable. Desktop/mobile browser evidence, unit boundaries, full regression checks and independent review are required before handoff.

Implementation and acceptance checks: [interactive-home-plan.md](interactive-home-plan.md).

## 2026-11-26 Unified installation and guide

The user requested all pages match the selected Living Village Square homepage. VV-UNIFY-001–004 in [unified-pages-plan.md](unified-pages-plan.md) define shared chrome, four-locale installation compatibility, a static readable guide and responsive verification. This extends the existing visual system without a new concept selection.

## 2026-11-26 Header consistency correction

The user observed different mobile header arrangements after PR #14. Matching colors alone does not satisfy the request to unify pages.

- VV-HEADER-001: Home, installer and guide use the same brand/nav/toggle structure, link order (demo, docs, GitHub, install), spacing and responsive breakpoint. Only current-page state and translated labels vary. Korean headers have equal geometry at 320, 390, 700, 701 and 1440px.
- VV-HEADER-002: At ≤700px the shared header has a 64px row plus a 1px divider with a brand and menu button. Above 700px it keeps a 76px row plus divider in all four installer locales, including the 701px boundary. The same dropdown contains all four links, focuses its first link on opening and returns focus on Escape. Same-page navigation closes the dropdown. Desktop resizing preserves visible focus. Without JS, guide navigation and content remain accessible.
- VV-HEADER-003: Installer language selection moves into its settings panel, retaining four locales, accessible labeling, focus, storage/query behavior and generated code. Homepage season handoff, source assets, README thumbnail and intro video remain unchanged.

## 2026-11-26 Product refinement after audit — implementation authorized

The user requested implementation of the audit recommendations. The selected pixel-village concept and its real interactions remain the visual source. This is refinement of the selected product, not another concept-selection exercise.

- VV-REFINE-001: At390×844 and320×850, the homepage explains that this is a Tistory visitor widget and exposes an installation link before scrolling or opening a menu. It carries the selected season and retains the common header geometry.
- VV-REFINE-002: All four installer locales can generate/copy code with a blank blog address. The address is labeled optional and used only for an admin shortcut. A supplied invalid address still produces a localized actionable error. Adding/removing/changing the address updates the admin shortcut without implying that the code is bound to that domain. No blog is modified automatically.
- VV-REFINE-003: Keep one homepage season control group, visitor-count controls and explicit greeting/invitation/pause. Show Christmas glow controls only in Christmas. Use concrete section/action labels and keep synthetic-count/privacy/untested-refresh facts where relevant.
- VV-REFINE-004: Refine runtime trees/monument to fit the established pixel character/environment style. Preserve the chosen silhouettes, season identity, small monument and source provenance. Inspect the actual180px runtime and scene at desktop/mobile sizes. README's original top thumbnail remains byte-identical.
- VV-REFINE-005: Refresh the existing20-second introduction with the current logo, display/UI fonts, installation interface and source village. Keep mute/manual/reduced-motion/fallback behavior and music credits. Update MP4, poster/GIF, reproducible sources and truthful provenance together. Earlier brag production remains historical; do not claim a new external skill invocation unless it happened.
- VV-REFINE-006: Consolidate old/new installer styles, remove unused old homepage/brand rules, and format affected service code without changing embedded widget APIs, counts, model motion or language storage semantics. Keep no-JS documentation and keyboard/mobile behavior.
- VV-REFINE-007: Meaningful regressions cover optional-address state transitions, four locales, selected-season handoff and primary mobile action. Complete unit/type/build/release/browser checks, current before/after screenshots, media decoding and independent review before local handoff. Commit/push/deployment are not part of this implementation request.

## Playable map design system

The user selected concept1 after reviewing the public gallery. VV-MAP-001–007 and acceptance are defined in [playable-map-plan.md](playable-map-plan.md). The request covers the home, existing installer and guide. Preserve the real widget and synthetic-demo truth, four installation languages, static guide and original README thumbnail.


## Cohesive pixel artwork

The user approved completing the remaining art consistency work. VV-ART-001–006 and concrete acceptance live in [cohesive-art-plan.md](cohesive-art-plan.md): shared palettes/grid/lighting across terrain, trees, well, native props/characters/holiday/emotes, with original identities and behavior retained.


## Installed blog widget art — user correction

The user clarified that artwork after blog installation is the target. VV-EMBED-ART-001–003 in [cohesive-art-plan.md](cohesive-art-plan.md) supersede the homepage-centric handoff: generated standalone code must reproduce selected illustrated art without service initializers, retain legacy unflagged behavior and be verified in a blog-body fixture on another origin.


## Installed widget pixel effects

The user requested installing pixelfx and improving the blog-installed widget. VV-FX-001–005, design, interfaces, implementation tasks and acceptance are in [pixelfx-plan.md](pixelfx-plan.md). Scope is restrained arrival and seasonal effects on the actual standalone widget; no homepage redesign or production promotion.


## 2026-12-12 중복 렌더와 상태 문서 정리

VV-PERF-001~003과 VV-STATUS-001의 계약/관찰 조건은 [실행 계획](render-performance-plan.md)에 있다. 동기 Canvas/이벤트 계약과 기존 애니메이션을 보존하며 같은 상태 재생 호출0회,한 속성당 명시적 그리기 최대1회를 검증한다. 실제 배포/공개 티스토리 실행과 미검증 항목을 구분한다.

## 무료 픽셀 제작과 원화 마감

- VV-ARTFREE-001: 유료 생성 API와 새 제품 의존성 없이 기존 원화를 수정하고, 무료 스킬과 편집기 출처/버전을 기록한다.
- VV-ARTFREE-002: 집/숲/바닥의 빛 방향, 명암 단계와 디테일 밀도를 정리한다. 16종 캐릭터/14프레임과 작은 조형물, 원본 나무/삽화 배경 및 README 썸네일/소개 영상은 보존한다.
- VV-ARTFREE-003: 기본/삽화 독립 위젯의 다섯 계절과 320/390/1000px, 준비 상태/팔레트/가로 넘침/오류를 확인한다. 실제 전후 캡처로 변경 범위를 설명하며 공개 배포와 구분한다.

구현과 검사 조건은 [계획](free-pixel-polish-plan.md)을 따른다.

## 2026-11-28 Christmas tree twinkle

The user approved warm asynchronous bulbs, sparse pixel glints and a slow star pulse on the actual installed Christmas tree. VV-TWINKLE-001–005 and suppression/lifecycle acceptance are in [tree-sparkle-design.md](tree-sparkle-design.md). Work remains on main as explicitly requested; commit, push and production deployment are outside this request.

## 2026-12-25 연말과 새해

VV-YEAREND-001~008의 요구사항과 수용 기준은 [연말과 새해 마을 설계](year-end-design.md)에 있다. 켜지는 전구 수는 VV-YEAREND-006이 VV-TWINKLE-001을 대체한다.
