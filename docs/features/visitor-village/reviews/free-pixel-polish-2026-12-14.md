# 무료 픽셀 도구와 원화 마감 검토

[계획](../free-pixel-polish-plan.md)의 VV-ARTFREE-001~003을 대상으로 했다. 기준은 운영/원격 main `e7e62b5`이며 변경은 `art/free-pixel-polish`의 미커밋 작업이다. 커밋/푸시/PR/공개 배포는 수행하지 않았다.

## 도구와 실제 작업

`skill-installer`로 omer-metin/skills-for-antigravity의 e8dcf4e8737921a10088bd5c9eb65e81f74c051f에서 `pixel-art-sprites`와 참고 문서3개를 Codex에 설치했다. Claude Code는 같은 폴더를 심볼릭 링크로 참조한다. 스킬/참고 파일과 링크 일치를 확인했다. 저장소 라이선스는 Apache-2.0이다.

공식 Pixelorama1.2.4 Mac DMG를 내려받아 GitHub가 제공한 SHA-256과 일치하는지 확인하고 `~/Applications/Pixelorama.app`에 복사했다. 앱 번들과 초기화 로그의1.2.4를 확인했다. headless 초기화에서 Godot shader/독점 자식 창 경고가 출력됐고3프레임 후 정상 종료했다. GUI 조작과 이미지 내보내기는 검증하지 않았다. 앱에 전달한 `--help`는 도움말로 처리되지 않아 대기 프로세스를 종료했다. 이번 원화 제작은 기존 TypeScript 코드에서 수행했으며 Pixelorama로 그렸다고 설명하지 않는다.

집은 왼쪽 위의 넓은 밝은 면, 오른쪽/처마 아래 음영과 성긴 타일 이음으로 수정했다. 건물/식생/지면의 그리기 지시만 바꾸고 좌표/크기/API/렌더 수명 주기/이동/효과를 유지했다. 삽화 모드는 공유 집/소품이 바뀌며 기본 모드는 지면/숲도 바뀐다. 별도의 삽화 래스터는 교체하지 않았다. 유료 생성 서비스, 외부 게임 에셋과 새 제품 의존성은 사용하지 않았다.

## 독립 검토

별도 문맥 `free_pixel_final_review`가 읽기 전용으로 전체 소스 차이, 계획/명세/설계, 캡처 도구와 두 비교 이미지/원화 시트/320px 계절 화면을 검토했다. Critical/Important 없음. 창/문/꽃 상자, 겨울 눈/야간 창, 배치와 모드별 수정 범위를 확인했다. 검토자는 실제 테스트나 설치/티스토리/Safari를 대신 검증하지 않았다. 이 변경의 코드/시각 검토이며 전체 EGM 다단계 검토 완료로 설명하지 않는다.

Minor1건: 캡처 JSON의 width가 실제 위젯 폭으로 덮여 요청 viewport 폭을 분리할 수 없었다. viewportWidth/widgetWidth로 이름을 분리하고 최종30개 화면을 다시 캡처했다. 기존 before 자료는 당시 실제 캡처 조건1000→758,390→358을 명시적으로 복원했다. 최종 JSON의30개 고유 조합과 두 폭 필드를 검증했다. 제품 코드 변경은 없다.

## 실제 검사

| 검사 | 결과 |
| --- | --- |
| 기준 단위/빌드 | 180/180, 타입/앱/독립 위젯 빌드 통과 |
| 최종 단위 | `pnpm test` 180/180 |
| 릴리즈 | `pnpm test:release` 14/14 |
| 타입/빌드 | `pnpm typecheck`, `pnpm build` 통과 |
| 서식 | `pnpm format:check`, 캡처 스크립트 Prettier와 node 구문 검사 통과 |
| 최종 실제 Chrome | `pnpm test:e2e` 112/112,1.7분 |
| 실제 장면 | 다섯 계절×기본/삽화×viewport1000/390/320px=30개, ready/내부 링크0/오류0/가로 넘침0 |
| 원화 | 집/가로등/벤치/팻말30개 불투명 RGB의 기존 팔레트 이탈0 |
| 문서/변경 | 수정 문서5개의 상대 링크173개와 `git diff --check` 통과 |
| 보존 | 캐릭터/동작/렌더러/로더/래스터/썸네일/영상29개 소스를 HEAD와 바이트 비교, 모두 동일 |

첫 브라우저 실행 도중 구현자가 dist를 재빌드해 문서 이동 시 `/docs/`404가 발생했다.111개 통과/1개 실패를 제품 통과로 기록하지 않았다. 같은 최종 고정 빌드에서 해당 흐름을 재실행해1/1 통과했고, 이후 빌드 변경 없이 전체112/112를 다시 확인했다. 제품 코드나 기존 테스트를 실패에 맞춰 수정하지 않았다.

초기 캡처 도구도 기본 모드의 metadata 조건과 반투명 그림자의 RGB 반올림을 잘못 검사해 실패했다. 기존 제품의 native 상태 계약과 불투명 RGB 팔레트 검사에 맞춰 도구를 수정한 후 기준/최종 캡처를 다시 확인했다. 계절 소품 팔레트 검사는 장면 전체 픽셀 검사와 구분한다.

## 전달과 한계

[기본 모드 전후](../../../assets/free-pixel-polish/comparison-native.png), [삽화 모드 전후](../../../assets/free-pixel-polish/comparison-illustrated.png), [실제 결과](../../../assets/free-pixel-polish/after-checks.json), [해시/도구 출처](../../../assets/free-pixel-polish/evidence.json), [편집기용 팔레트](../../../assets/free-pixel-polish/village-palette.gpl)를 보존했다. 캡처는 로컬 독립 번들의 합성 블로그 예제와 시연32명이다. 실제 티스토리 스킨, 집계 정확도나 iPhone Safari 검증으로 확대하지 않는다. 다음 시작점은 필요 시 이 브랜치의 커밋/PR/배포이며 이번 실행에는 포함하지 않는다.

이후 사용자의 별도 “풀리퀘, 배포” 요청에 따라 PR/CI/병합/자동 배포 검증을 진행한다. 이 검토의 미커밋/미배포 문구는 최초 로컬 전달 당시의 상태이며 실제 후속 상태는 GitHub PR/Actions/릴리즈와 공개 deployment.json을 기준으로 한다.
