# 무료 픽셀 도구와 설치 위젯 원화 개선 Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans. 기존 호스트 작업 공간을 보존하고, 구현은 이 세션에서 수행한다. 최종 검토만 별도 문맥에서 진행한다.

**Goal:** 무료 제작 도구를 준비하고 블로그에 삽입되는 마을의 집, 숲과 바닥을 같은 픽셀 문법으로 정리한다.
**Architecture:** 기존 PixiJS와 TypeScript 원화를 유지한다. `createVillageScene`의 공개 인터페이스, 레이아웃과 자원 수명은 바꾸지 않고 그리기 지시의 색과 형태만 수정한다. 외부 이미지 생성 API와 새 제품 의존성은 추가하지 않는다.
**Tech Stack:** 기존 TypeScript/PixiJS/Chrome, pixel-art-sprites 지침, Pixelorama 1.2.4.
**Spec:** spec.md의 VV-ARTFREE-001~003, design.md의 무료 픽셀 제작 절.

## 범위와 결정

사용자의 무료 대안 검토 후 “진행”은 추천한 스킬/편집기 준비와 기존 에셋 개선 실행 승인이다. 세부 색과 형태는 구현자 선택이다. 유료 생성 플랫폼으로 원화를 교체하는 방식, 별도 pixelcore 엔진 도입과 기존 PixiJS 원화 정리 중 마지막 방식을 사용한다. 기존 장면/움직임 계약을 유지하면서 무료로 수정 가능한 원본을 남길 수 있기 때문이다.

## Global Constraints

- 기본/삽화 위젯, 다섯 계절, 320px 화면과 네 언어를 유지한다.
- 16종 캐릭터, 14프레임, 작은 티스토리 우물, README 썸네일과 소개 영상은 유지한다.
- 방문 수/사회적 반응/효과/입력/정지/모션 줄이기/자원 수명 로직은 바꾸지 않는다.
- 커밋/푸시/PR/공개 배포는 이번 작업에 포함하지 않는다.
- 실제 티스토리 설치와 Safari 실기기 검증으로 확대하지 않는다.

## Review Focus

- 작은 집의 창/문/꽃 상자가 지붕과 겹쳐 형태가 읽히지 않는 경우.
- 크리스마스 야간 창과 겨울 눈의 명암이 사라지는 경우.
- 320px 및 축소 아틀라스에서의 배치/잘림/투명 배경.
- 기본 지면만 수정되어 삽화 위젯 개선으로 오해하는 경우: 두 모드를 각각 캡처한다.
- 무료 편집기 설치와 실제 도구 사용/제품 검증을 구분한다.

## Task 1: 무료 도구 준비

**Files:** 사용자 전역 스킬과 Applications. 프로젝트 의존성은 변경하지 않는다.
**Interfaces:** Codex `~/.codex/skills/pixel-art-sprites`를 정본으로 Claude Code가 같은 폴더를 참조한다. Pixelorama는 `~/Applications/Pixelorama.app`에 설치한다.

- [x] 스킬 원문/참고 문서와 Apache-2.0 라이선스 확인, 커밋 e8dcf4e8737921a10088bd5c9eb65e81f74c051f 고정 설치.
- [x] Claude Code 링크 검증. Pixelorama 공식 v1.2.4 DMG의 GitHub SHA-256과 다운로드 일치 후 설치.
- [x] 실행 가능한 Mac 앱과 전역 스킬의 참고 파일 확인. 앱1.2.4 headless 초기화/정상 종료, GUI 검증은 미실행.

## Task 2: 원화 정리와 실제 장면 검증

**Files:** src/environment.ts, scripts/media/capture-free-pixel-polish.mjs, docs/assets/free-pixel-polish/, 기존 명세/설계/작업 문서.
**Interfaces:** `createVillageScene(width,height,season,map): VillageScene`과 모든 객체 좌표/크기를 유지한다. 건물은 왼쪽 위 빛/오른쪽 음영, 흙길은 성긴 돌 군집, 숲은 깊이에 따른 덩어리로 정리한다. 래스터 나무는 기준 원화로 보존하며 집/숲/바닥을 그 색에 맞춘다.

- [x] 변경 전 실제 독립 번들의 기본/삽화 모드와 원화 캡처.
- [x] 집의 반복 무늬와 균일한 가장자리 명암, 바닥의 규칙적인 작은 잡음을 정리한다.
- [x] 같은 조건 전후와 다섯 계절/세 폭 캡처, 팔레트/준비/넘침/오류 검사.
- [x] 기존 단위180/릴리즈14/타입/빌드/서식/전체 브라우저112 통과. 단순 그리기 좌표를 그대로 따라가는 테스트는 추가하지 않았다.
- [x] 독립 최종 검토, 실제 결과와 다음 시작점 기록. 커밋/배포 없음. [검토 결과](reviews/free-pixel-polish-2026-12-14.md).

## PR과 공개 배포 후속 요청

사용자가 로컬 결과 전달 후 “풀리퀘, 배포”를 요청했다. 앞선 로컬 단계의 커밋/푸시/배포 제외 문구는 이 요청 이전의 경계다. 검증한 변경을 이 브랜치에 커밋/푸시하고 main 대상 PR을 만든 뒤, CI 통과를 확인해 병합한다. 기존 Pages 자동 배포와 릴리즈를 사용하며 공개 deployment.json/파일 검증과 독립 위젯 확인까지 수행한다. 호스트 작업 공간은 보존한다.
