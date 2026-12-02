# 운영 전환 기록 — 앱 v0.11.0 + 엔진 v0.5.1 + 데이터 2026-09 (2026-12-03 · **운영 전환 4장**)

배포 후보 = v0.10.0 운영본(`35b974e`) 뒤: 13-73 업종 고르기를 분야 + 목록 + 검색창으로, 업종마다 다른 라인 아이콘(`7c4d68f`, D-067). 엔진·데이터·API 는 그대로다.

## 1. 검증 (규칙 F)
| 소스 | 명령 | 결과 |
| --- | --- | --- |
| `7c4d68f` | 전체 check `--jobs 5`(`.venv`) 1회 | **19단계 모두 PASS**(595.6초, frontend 1,137건). 재실행 없음 |
| `7c4d68f` | E2E `--only e2e` 1회 | 5흐름 PASS(63.6초) |

- 테스트 변경: `storeIcons.test`(글리프 12개 묶음 → 29개 모두 다름), `App.test`(업종 화면 구역 이름). 사용자 결정으로 바뀐 규칙이며 지우거나 건너뛴 테스트는 없다.
- GPT 교차 검토는 하지 않았다 — 화면 변경이고 되돌리기 쉬우며, 시안을 사용자가 직접 골랐다.
- 로그 `.gstack/deploy-7c4d68f/`(git 제외). 보호 경로 변경 0.

## 2. 이미지
- `git -c core.autocrlf=false archive 7c4d68f` → blob 대조 1,207개 중 차이 2개 = `eol=crlf` 보호 원본(의도된 차이)·추가 0·누락 0.
- 데이터 2026-09(저장소 원본과 해시 일치), 공고 스냅샷 436건(기업마당 363 · K-Startup 79, **2026-12-03 02:11 기준**).
- 지도 build arg 3개(같은 값). push digest `sha256:c7258ad6fa4224b4fb007ca2271de5b1587ffe6aa60b77fc903ab4b0d6aa1320`.

## 3. 무트래픽 리비전 `<서비스>-7c4d68f-v051`
- `deploy_cloud_run.py candidate 7c4d68f --ai --support --places --apply`, 태그 `preview`, 트래픽 0.
- `smoke_api.py check`(`e396c85` 기대값, `--wait-warm 540`) 1회 **SMOKE PASSED**: 48건 불일치 0(지연 최소 110 · 중앙값 136 · 최대 271ms), warm 87/87.
- 화면(preview 주소): 업종 29개 · 아이콘 그림 29가지 · 분야 8개, 검색 "커피"→카페 · "호프"→생맥주 전문 · "ㄴㄹㅂ"→노래방 · "꽃집"→없음. 콘솔 오류 0.

## 4. 운영 전환 (2026-12-03 02:16 KST, 사용자 승인 "배포해")
- `python scripts/deploy_cloud_run.py switch <서비스>-7c4d68f-v051 --apply`: 전환 뒤 `7c4d68f-v051` 100%. 태그는 고정 `preview` 하나.
- 운영 주소 `smoke_api.py check` **SMOKE PASSED 1회**: 48건 불일치 0(지연 최소 107 · 중앙값 135 · 최대 430ms), warm 87/87. Firebase 짧은 주소 `/health`·`/og.png`·`/manifest.json`·`/favicon.svg` 200.
- 화면(Firebase 짧은 주소, 다크 지도 정상): 업종 화면 29개 · 분야 8개, 콘솔 오류 0.
- 복구: `python scripts/deploy_cloud_run.py rollback <서비스>-35b974e-v051 --apply`(v0.10.0 — 예전 업종 화면·묶음 아이콘).
- 미검증: 실기기(휴대폰 자판이 올라온 상태의 검색)·Safari·Firefox·스크린리더. 분석 뒤 조건 바에는 엔진 업종그룹 이름("목적방문형" 등)이 그대로 나온다.
