# 운영 전환 기록 — 앱 v0.8.0 + 엔진 v0.5.1 + 데이터 2026-09 (2026-11-30 · **운영 전환 4장**)

배포 후보 = v0.7.6 운영본(`9d196b0`) 뒤: 13-69 내 검증 — 결정 노트·현장 유동 세기·손익분기 손님 수·입지 검토 요약·내 영업시간(`cc371b5`, D-063, 제안 `docs/FEATURE_PROPOSAL_2026-11-30.md`). 엔진·데이터·API 는 그대로다(새 기능은 브라우저 저장만).

## 1. 검증 (규칙 F)
| 소스 | 명령 | 결과 |
| --- | --- | --- |
| `cc371b5` | 전체 check `--jobs 5`(`.venv`) 1회 | **19단계 모두 PASS**(925.0초). 재실행 없음 |
| `cc371b5` | E2E `--only e2e` 1회 | 5흐름 PASS(1.7분) |

- 커밋 전 vitest 전체 76파일 1,117건 PASS(작업 중 1건 실패 — 새 결과 칸의 `role="status"` 가 기존 "링크 복사" 테스트의 status 조회와 겹침 → 결과 칸을 `aria-live` 로 바꿔 해결. 한 번은 worker 시작 시간 초과, 재실행에서 사라짐).
- 로컬 확인에서 고친 것: 내 검증 좌우 여백, "+1" 빠른 연속 누름이 일부만 세어지던 것(함수형 갱신).
- 로그 `.gstack/deploy-cc371b5/`(git 제외). 보호 경로 변경 0.

## 2. 이미지
- `git -c core.autocrlf=false archive cc371b5` → blob 대조 1,189개 중 차이 2개 = `eol=crlf` 보호 원본(의도된 차이)·추가 0·누락 0.
- 데이터 2026-09(저장소 원본과 해시 일치), 공고 스냅샷 500건(기업마당 406 · K-Startup 101, **2026-11-30 19:32 기준**).
- 지도 build arg 3개(v0.7.6 과 같은 값). push digest `sha256:edf50b3f6a249a841e1f5c51cf1c14cb6cc262c44d40d26a517e06b3c6662667`.

## 3. 무트래픽 리비전 `<서비스>-cc371b5-v051`
- `deploy_cloud_run.py candidate cc371b5 --ai --support --places --apply`, 태그 `preview`, 트래픽 0.
- `smoke_api.py check`(`e396c85` 기대값, `--wait-warm 540`) 1회 **SMOKE PASSED**: 48건 불일치 0(지연 최소 126 · 중앙값 152 · 최대 314ms), warm 87/87.
- 화면(preview 주소): 결과 구역 탭 [다섯 관점 · AI 요약 · 시간대와 사람 · 지원사업 · 내 검증 · 더 보기], 내 검증 세 블록, 입지 검토 요약에 지원사업 3건과 "공고 원문에서 다시 확인" 제목, 콘솔 오류 0.

## 4. 운영 전환 (2026-11-30 19:50 KST, 사용자 승인 "배포해")
- `python scripts/deploy_cloud_run.py switch <서비스>-cc371b5-v051 --apply`: 전환 뒤 `cc371b5-v051` 100%.
- 운영 주소 `smoke_api.py check` **SMOKE PASSED 1회**: 48건 불일치 0(지연 최소 132 · 중앙값 152 · 최대 300ms), warm 87/87. Firebase 짧은 주소 `/health`·`/og.png`·`/manifest.json`·`/favicon.svg` 200.
- 화면(Firebase 짧은 주소): 내 검증 탭·세 블록, 콘솔 오류 0. 태그는 고정 `preview` 하나(최소 인스턴스 0, 비용 없음).
- 복구: `python scripts/deploy_cloud_run.py rollback <서비스>-9d196b0-v051 --apply`(v0.7.6 — 내 검증 없음. 사용자 브라우저의 기록은 남는다).
- 미검증: 라이트 모드의 내 검증·요약 창, 요약 인쇄 화면(PDF 저장), 실기기 현장 세기·Safari·Firefox·스크린리더.
