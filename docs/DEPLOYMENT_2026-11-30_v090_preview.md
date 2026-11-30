# 운영 전환 기록 — 앱 v0.9.0(+v0.8.1) + 엔진 v0.5.1 + 데이터 2026-09 (2026-11-30 · **운영 전환 4장**)

배포 후보 = v0.8.0 운영본(`cc371b5`) 뒤: 13-70 내린 대시보드 아래 여백 없애기(`0eceac3`·`1e5a9c9`, v0.8.1, D-064) + 13-71 결정 노트 인터뷰(`9f83c9d`, v0.9.0, D-065 — 새 API `POST /note-draft`). 엔진·데이터는 그대로다.

## 0. AI 키 교체 (사용자 작업)
- 13-71 초안 품질 시험에서 Secret `anthropic-api-key`(2026-10-31 버전)가 401 `invalid x-api-key`. 운영 로그에도 같은 날 21:14 KST 새 AI 요약 502(캐시된 요약은 정상). 사용자 확인: 키 만료.
- 사용자가 새 키를 발급해 같은 Secret 에 새 버전으로 넣었다. 실행 중 리비전은 시작할 때 값을 읽으므로 이번 리비전부터 새 키.
- 새 키로 초안 품질 시험(실제 모델 3사례 — 카페·노래방·치킨, $0.0164): 입력에 없는 숫자 0줄, 추천·매출 예측 없음, 30분 기록을 하루치로 늘리지 않음. 빈 답 칸은 "기준 정하기"로 되묻는다.

## 1. 검증 (규칙 F)
| 소스 | 명령 | 결과 |
| --- | --- | --- |
| `9f83c9d` | 전체 check `--jobs 5`(`.venv`) 1회 | **19단계 모두 PASS**(818.6초, frontend 1,122건). 재실행 없음 |
| `9f83c9d` | E2E `--only e2e` 1회 | 5흐름 PASS(115.7초) |

- 작업 중 전체 vitest 에서 1건 실패: `layout.test` 가 D-064 로 바꾼 규칙(지도 bottom `--sheet-peek`)을 옛 기대값으로 검사 → 새 규칙 검사로 바꿈(`1e5a9c9`, 지우지 않음).
- 백엔드: `/note-draft` 3건(점수·좌표 미전송, 지어낸 숫자 줄 제거, 원문 로그 없음, 하루 5회, 키 없음 503, 예산 닫힘 429).
- 로그 `.gstack/deploy-9f83c9d/`(git 제외). 보호 경로 변경 0.

## 2. 이미지
- `git -c core.autocrlf=false archive 9f83c9d` → blob 대조 1,194개 중 차이 2개 = `eol=crlf` 보호 원본(의도된 차이)·추가 0·누락 0.
- 데이터 2026-09(저장소 원본과 해시 일치), 공고 스냅샷 500건(기업마당 406 · K-Startup 101, **2026-11-30 22:50 기준**).
- 지도 build arg 3개(같은 값). push digest `sha256:bd35e94f43afcdc06a52c102fa3d33af24a6c23c4489225b7e6c4c3c5e91db7a`.

## 3. 무트래픽 리비전 `<서비스>-9f83c9d-v051`
- `deploy_cloud_run.py candidate 9f83c9d --ai --support --places --apply`, 태그 `preview`, 트래픽 0.
- `smoke_api.py check`(`e396c85` 기대값, `--wait-warm 540`) 1회 **SMOKE PASSED**: 48건 불일치 0(지연 최소 128 · 중앙값 144 · 최대 266ms), warm 87/87.
- 화면(preview 주소): `/health` ai enabled·budget ok. 내 검증 › 질문에 답하며 채우기 → 질문 3개 답·3개 건너뛰기 → AI 초안 만들기 → "AI 초안 · 틀릴 수 있어요" 세 칸(답하지 않은 기준은 "정하기"로), 오류 없음.

## 4. 운영 전환 (2026-11-30 22:59 KST, 사용자 승인 "시험하고 배포해")
- `python scripts/deploy_cloud_run.py switch <서비스>-9f83c9d-v051 --apply`: 전환 뒤 `9f83c9d-v051` 100%. 태그는 고정 `preview` 하나.
- 운영 주소 `smoke_api.py check` **SMOKE PASSED 1회**: 48건 불일치 0(지연 최소 133 · 중앙값 146 · 최대 269ms), warm 87/87. Firebase 짧은 주소 `/health`·`/og.png`·`/manifest.json`·`/favicon.svg` 200.
- 화면(Firebase 짧은 주소): 새 조건(남동구 구월3동 · 노래방 · 300m)의 AI 요약 생성(좋은 점 3개 — 새 키 동작), 대시보드를 내리면 지도 아래 끝 = 화면 아래(837/837), 로고·축척 가림 없음.
- 복구: `python scripts/deploy_cloud_run.py rollback <서비스>-cc371b5-v051 --apply`(v0.8.0 — 인터뷰·지도 여백 수정 없음. 단 그 리비전은 옛 키로 떠 있으면 새 AI 요약이 실패할 수 있다 — 복구 뒤 AI 확인).
- 미검증: 라이트 모드 인터뷰 화면, 실기기·Safari·Firefox·스크린리더, 운영에서 `/note-draft` 실제 호출(preview 에서 1회 확인).
