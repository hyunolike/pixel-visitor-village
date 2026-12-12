# 캐릭터 다양화와 위젯 링크 정리 Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task. 기존 작업 공간과 미커밋 렌더 최적화를 보존한다.

**Goal:** 승인한 캐릭터16종, 새 행동3종과 위젯 내부 GitHub 링크 제거.
**Architecture:** 기존20×28 자체 픽셀 그림과 공유 아틀라스를 확장한다. 모델의 쉬는 구간에서 행동 프레임을 결정적으로 선택하고 방문 수/이벤트 계약을 보존한다.
**Tech Stack:** TypeScript, PixiJS8, Vitest, Playwright. 새 의존성 없음.
**Spec:** [spec.md](spec.md)의 VV-CHAR-001~004와 아래 설계. 앞선 조사 제안에 대한 사용자 “진행해줘” 승인이 실행 범위다. 세부 외형과 타이밍은 구현자 선택이다.

## Global Constraints

- 오늘 누적 방문 수0~5,000명 계약, 기존8종, 정지/모션 줄이기/인사/사회적 반응/수명 주기 유지.
- 외부 게임 에셋과 새 의존성, 개별 방문 정보 수집은 추가하지 않는다.
- 위젯 안 배지와 전체 클릭 링크 제거. 서비스 홈/설치/문서 GitHub 링크 유지.
- 커밋/푸시/PR/배포는 이번 실행 범위 밖이다. iPhone 실기기는 사용자 확인 보류.

## 설계와 대안

기존8종에 단발, 포니테일, 곱슬머리, 제빵사, 화가, 여행자, 사진가, 여우 후드를 더한다. 머리 윤곽과 옷/소품을 함께 구분하며 방향과 발 기준선은 유지한다. 검수한16개 조합으로 아틀라스를 제한한다. 완전한 부위 편집기와 설치 테마 선택기는 후속이다.

기존8프레임 뒤에 책 읽기2, 사진 찍기2, 둘러보기2를 추가한다. 쉬는 주기의 가운데 구간에서 ID로 행동을 선택하고 모델 시간으로만 진행한다. 사회적 반응/직접 인사가 우선하며 별도 Canvas/텍스처/타이머를 매 프레임 만들지 않는다. 좁은 화면용 아틀라스에도 동일하게 적용한다.

repository 앵커와 CSS/설정 코드를 제거한다. label 객체의 repository 필드는 호환성을 위해 유지해도 링크를 생성하지 않는다. 기존 전체 클릭 계약은 이번 승인으로 대체한다.

## Review Focus

- 작은 위젯에서 머리/소품 잘림과 Canvas 경계 이탈이 없어야 한다.
- 쉬는 동작 중 모델 위치가 움직이지 않고 정지 시간에서 같은 프레임이어야 한다.
- 인사/사회적 동작 우선과 수 감소/재연결 후 텍스처 참조가 유효해야 한다.
- 일반/interactive/과거 repository-link 속성 모두 클릭으로 외부 이동하지 않아야 한다.
- 서비스 GitHub 링크와 네 언어/오류 복구가 유지되어야 한다.

## Task 1: 자체 캐릭터와 행동

**Files:** src/characters.ts, src/characters.test.ts, src/character-motion.ts, src/character-motion.test.ts, src/renderer.ts.
**Interfaces:** visitorPixels는20×28 RGBA, CHARACTER_FRAMES=14, visitorPose는 frame0~13. renderer는 동일 상수 사용.

- [x] 16종 고유 그림과14프레임, 세 행동의 구분/결정성/쉬는 구간 검사 작성, `pnpm test`에서 RED 확인.
- [x] 새8종과 행동6프레임 구현. 모델 시간과 ID에 따른 프레임 선택.
- [x] 전체 단위와 타입 GREEN. 좁은 화면과 실제 아틀라스는 Task2에 통합.

## Task 2: 링크 제거와 통합

**Files:** src/visitor-village.ts, src/widget.css, src/install.ts, tests/widget.spec.ts, docs/reference/widget.*.md, docs/features/visitor-village/{spec,design,tasks}.md.
**Interfaces:** 공개 API/이벤트/count 유지. 위젯 내부 링크0개, 서비스 링크 유지.

- [x] 실제 번들의 기본/interactive/설치 미리보기 링크0개, 빈 땅/캐릭터 클릭 팝업0개의 RED 확인.
- [x] 앵커/CSS/설정 제거와 문서 갱신.
- [x] 실제16종/14프레임, 행동 프레임 변경/위치 정지/정지 재개/인사 우선 및320px 경계 검사.
- [x] 단위/릴리즈/타입/빌드/서식/전체Chrome, 기본/삽화/작은 화면 시각 확인.
- [x] 별도 문맥 최종 코드 검토와 문제 수정, 실제 결과/미배포 상태 기록.

## 참고 조사

[메이플스토리](https://gi.maplestory.nexon.com/Guide/GameInformation/InfoForNewbie/MapleBeauty)의 외형 조합, [ZEP 모션](https://docs.channel.io/zep-support/ko/articles/261008-아바타-꾸미기-업데이트-모션-410ac316)의 소품 동작, [Gather1.0](https://support.gather.town/articles/9272295499-customize-your-avatar)의 의상, [WorkAdventure](https://workadventu.re/faq/what-is-a-woka-2/)의 외형/소품을 참고했다. [Stardew Valley1.6](https://www.stardewvalley.net/stardew-valley-1-6-update-full-changelog/)의 계절 의상은 후속 참고이며 이번16종에 계절 의상을 추가하는 것은 아니다.

## 실행 기록

로컬 구현/검증 완료. 준비 검토의 모델 정지/기존 픽셀 보존 제안을 반영했고 최종 코드 검토에 지적은 없었다. 단위180/릴리즈14/Chrome112와 타입/빌드/서식, 원화 및 실제1000·390·320px 화면을 확인했다. [검토 기록](reviews/character-diversity-2026-12-12.md). 이전 렌더 최적화는 보존한다. EGM-lite는 명시 호출 전용으로 자동 단계에 사용하지 않는다. 기존 SDD 문서와 독립 준비/최종 검토를 사용하며 정식 전체 EGM 완료로 표현하지 않는다.
