# CLAUDE.md

## Project Goal
인천 지역에서 사용자가 지도상의 위치와 업종을 선택하면 버전 선택형 scoring engine으로 상권을 분석하는 웹 애플리케이션이다. 현재 운영은 앱 v0.11.0 + 엔진 v0.5.1(300·500·1,000m) + **데이터 버전 2026-09**(2026-12-03 02:16 KST 전환 `7c4d68f` — 13-73 업종 고르기를 화면용 분야 8개 + 목록 + 검색창으로·업종마다 다른 아이콘 29개(D-067, 엔진 업종그룹은 그대로), 복구 대상 `35b974e` v0.10.0 — `docs/DEPLOYMENT_2026-12-03_v0110_preview.md`). 직전 전환: 앱 v0.10.0(2026-12-01 00:22 KST 전환 `35b974e` — 13-72 직접 경쟁점·계약 전 확인 10항목·비교 근거표(D-066, 이 브라우저에만 저장), 복구 대상 `9f83c9d` v0.9.0 — `docs/DEPLOYMENT_2026-12-01_v0100_preview.md`). 직전 전환: 앱 v0.9.0(2026-11-30 22:59 KST 전환 `9f83c9d` — 13-71 결정 노트 인터뷰(D-065: 고정 질문 6개 + `POST /note-draft` AI 초안 한 번, 원문 로그 없음)·13-70 내린 대시보드 아래 여백 없애기(D-064, v0.8.1), Anthropic 키 2026-11-30 교체, 복구 대상 `cc371b5` v0.8.0 — `docs/DEPLOYMENT_2026-11-30_v090_preview.md`). 직전 전환: 앱 v0.8.0(2026-11-30 19:50 KST 전환 `cc371b5` — 13-69 내 검증(D-063: 결정 노트·현장 유동 세기·손익분기·입지 검토 요약·내 영업시간, 이 브라우저에만 저장), 복구 대상 `9d196b0` v0.7.6 — `docs/DEPLOYMENT_2026-11-30_v080_preview.md`). 직전 전환: 앱 v0.7.6(2026-11-30 17:29 KST 전환 `9d196b0` — 13-68 휴대폰 화면 다듬기(D-062: 지도 시트 두 줄·터치 44px·그래프 축 글자·확인 필요 한 줄), 복구 대상 `ef50503` v0.7.5 — `docs/DEPLOYMENT_2026-11-30_v076_preview.md`). 직전 전환: 앱 v0.7.5(2026-11-29 02:31 KST 전환 `ef50503` — 13-67 글자 전체 +2px·참고 문구 진하게(D-061), 복구 대상 `8d013c5` v0.7.4 — `docs/DEPLOYMENT_2026-11-29_v075_preview.md`). 직전 전환: 앱 v0.7.4(2026-11-29 01:53 KST 전환 `8d013c5` — 13-66 첫 화면을 시안 G 처럼(D-060: 위치 고르기·업종 고르기 두 줄과 패널 안 선택 화면, 업종 select 제거), 복구 대상 `0ccb869` v0.7.3 — `docs/DEPLOYMENT_2026-11-29_v074_preview.md`). 직전 전환: 앱 v0.7.3(2026-11-29 00:58 KST 전환 `0ccb869` — 13-65 인천 외곽선·구 경계를 가늘고 옅은 무채색 선으로, 복구 대상 `7feac49` v0.7.2 — `docs/DEPLOYMENT_2026-11-29_v073_preview.md`). 직전 전환: 앱 v0.7.2(2026-11-28 22:50 KST 전환 `7feac49` — 13-62 전시 모드는 주소 `?kiosk=1` 로만·업종 지도 켜고 끄기(기본 끔)(D-058), 13-63 지도를 Style Editor 무채색 스타일로(다크·라이트 — 이미지 build arg `VITE_NAVER_MAP_STYLE_ID`·`VITE_NAVER_MAP_LIGHT_STYLE_ID`, 색 기준 `docs/MAP_STYLE_COLORS.md`)·스타일 판정 보강(D-059), 복구 대상 `447a68d` v0.7.1 — `docs/DEPLOYMENT_2026-11-28_v072_preview.md` 4장). 직전 전환: 앱 v0.7.1(2026-11-28 20:57 KST 전환 `447a68d` — 13-57 분석 전 화면 두 칸·라이트 색(D-054), 13-58 비교 요약 맞대기 막대·겹쳐보기(D-055), 13-59 50 기준 문구 통일(D-056), 13-60 지도 바탕 색 맞춤(D-057: CSS filter), 복구 대상 `bbda097` v0.7.0 — `docs/DEPLOYMENT_2026-11-28_v071_preview.md` 4장). 직전 전환: 앱 v0.7.0(2026-11-28 15:37 KST 전환 `bbda097` — 13-53~13-55 화면 개편(D-051 새 로고·Pretendard·무채색 다크, D-052 점수 고리·관점 고리, D-053 결과 구역 탭 5개 — `FoldSection` 제거)과 13-56 일부, 복구 대상 `7e21393` v0.6.1 — `docs/DEPLOYMENT_2026-11-28_v070_preview.md` 4장). 직전 전환: 앱 v0.6.1(2026-11-26 20:55 KST 전환 `7e21393` — 13-52 주소·장소 이름 검색을 검색창 하나로(D-050: `LocationSearch`, 둘 다 되면 "검색으로 찾기"·하나만 되면 기존 이름), 복구 대상 `771607d` v0.6.0 — `docs/DEPLOYMENT_2026-11-26_v061_preview.md` 4장). 직전 전환: 앱 v0.6.0(2026-11-26 20:17 KST 전환 `771607d` — 13-51 화면 단순화(D-049: 결과 두 단 "더 알아보기" 접힌 줄 `FoldSection`·비교 버튼을 결과 활용 줄로·분석 전 반경 한 줄·mobile 더보기 메뉴)·장소 이름 검색 켬(NAVER API HUB, Secret `naver-search-client-id`·`naver-search-client-secret`, 배포는 `candidate --ai --support --places`)·링크 미리보기 `og:image`, 복구 대상 `f10be10` v0.5.0 — `docs/DEPLOYMENT_2026-11-26_v060_preview.md` 4장). 직전 전환: 앱 v0.5.0(2026-11-26 19:28 KST 전환 `f10be10` — 13-50 상용 수준 다듬기(D-048: 터치 목표 44px `styles/touch.css`·최소 글자 12px·서비스 안내 창·현재 위치로 고르기·홈 화면 아이콘/manifest·AI 요약을 다섯 관점 바로 아래로), 복구 대상 `15ad44e` v0.4.3 — `docs/DEPLOYMENT_2026-11-26_v050_preview.md` 4장). 직전 전환: 앱 v0.4.3(2026-11-26 18:39 KST 전환 `15ad44e` — 13-49 첫 방문 테마 다크(D-047: 저장된 선택이 없으면 시스템 설정과 상관없이 다크), 복구 대상 `151ca36` v0.4.2 — `docs/DEPLOYMENT_2026-11-26_v043_preview.md` 4장). 직전 전환: 앱 v0.4.2(2026-11-10 21:49 KST 전환 `151ca36` — 13-48 상세 근거 정리(구현 `0999fde`, D-046), 복구 대상 `2aab21d` v0.4.1 — `docs/DEPLOYMENT_2026-11-10_v042_preview.md` 5장). 직전 전환: 앱 v0.4.1(2026-11-10 19:21 KST 전환 `2aab21d` — 13-47 결과 화면 읽기 쉽게(D-046: AI 요약 색 패널·관점 칩·근거 접기, AI 프롬프트 r4-1, 지원사업 공고 카드, 결론·시간대·확인 필요 정리), 복구 대상 `d95b91f` v0.4.0 — `docs/DEPLOYMENT_2026-11-10_v041_preview.md` 5장). 직전 전환: 앱 v0.4.0(2026-11-10 18:23 KST 전환 `d95b91f` — 13-46 전시 개선(D-045: 업종별 인천 지도 `frontend/public/heatmap.json` — 데이터 버전을 바꾸면 `scripts/build_heatmap.py` 로 다시 만든다, 결과 공개 연출, 휴대폰 QR, 전시 모드 `?kiosk=1`), 복구 대상 `875ebed` v0.3.4 — `docs/DEPLOYMENT_2026-11-10_v040_preview.md` 5장). 직전 전환: 앱 v0.3.4(2026-11-10 16:35 KST 전환 `875ebed` — 13-45 위치 핀 로고, 복구 대상 `9e96e6f` v0.3.3 — `docs/DEPLOYMENT_2026-11-10_v034_preview.md` 5장). 직전 전환: 앱 v0.3.3(2026-11-02 02:54 KST 전환 `9e96e6f` — 13-44 대시보드 시트(D-044: 지도 전체 배경 + 끌어올리는 결과 시트, DESIGN 20.1), 복구 대상 `1c95e66` v0.3.2 — `docs/DEPLOYMENT_2026-11-02_v033_preview.md` 6장). 직전 전환: 앱 v0.3.2 + 데이터 2026-09(2026-11-01 05:19 KST 전환 `1c95e66` — 12-9 보안 헤더·9-C5 새 자료 알림·12-29 Firebase Hosting 앞단 대응(D-042: 짧은 주소 `.web.app`, `scripts/firebase_hosting.py`), 복구 대상 `e396c85` v0.3.1 — `docs/DEPLOYMENT_2026-11-01_v032_preview.md` 7장). 직전 전환: 앱 v0.3.1 + 데이터 2026-09(이미지 build arg `DATA_VERSION`, `data/versions/2026-09` — 데이터 파일은 git 밖이라 배포 작업 폴더가 컨텍스트에 넣는다)이다(2026-11-01 04:20 KST 전환 `e396c85` — 12-7 데이터 첫 갱신·12-8 CI·12-10 사용 현황 로그·지원사업 구 이름·공고 스냅샷(`scripts/build_support_snapshot.py --secrets` 를 배포마다), 복구 대상 `bae906e` v0.3.0·데이터 2026-06 — `docs/DEPLOYMENT_2026-11-01_v031_preview.md` 7장). 직전 전환: `bae906e` v0.3.0(2026-11-01 02:59 KST — R3 지원사업 연계(13-30~13-34, D-039: 기업마당·K-Startup, Secret `bizinfo-api-key`·`data-go-kr-api-key`)·가까운 역 승하차(13-40·13-41, D-040, `data/extra/`)·엔진 v0.6 요청서(13-42), 복구 대상 `9d22d1c` v0.2.0 — `docs/DEPLOYMENT_2026-11-01_v030_preview.md` 7장). 직전 전환: `9d22d1c` v0.2.0(2026-10-31 23:37 KST — R2 AI 요약·질문(13-23~13-29, D-037: Sonnet 5.5, 월 $30·하루 $3, 키는 Secret `anthropic-api-key`), 복구 대상 `0cfb689` v0.1.1 — `docs/DEPLOYMENT_2026-10-31_v020_preview.md` 7장). 직전 전환: `0cfb689` v0.1.1(09:20 KST — R1 미착수분 13-21·D7: 보관함 저장 당시 요약·인쇄 요약 카드·비교 요약 거미줄·첫 방문 안내 한 번의 흐름, 복구 대상 `2542152` v0.1.0 — `docs/DEPLOYMENT_2026-10-31_v011_preview.md` 7장). 직전 전환: `2542152` v0.1.0(2026-10-31 08:39 KST, R1 대시보드 리디자인 + Codex 검수 R1-1~R1-10, `docs/DEPLOYMENT_2026-10-31_v010_preview.md`). 그 전: `ef32cc5` v0.0.16(02:20 KST, R0 긴급 수정). R3 까지 계획(2026-10-30) 묶음을 모두 운영에 올렸다. 엔진 v0.6 은 엔진 담당 회신 뒤 별도 단위다. 다음 작업은 사용자 지시로 시작한다. 직전의 직전: `b7979c4` v0.0.15(2026-10-29 14:07 KST). 장소 이름 검색은 v0.6.0 부터 운영에서 켜져 있다(그 전 기록의 "꺼진 채"는 당시 상태). 직전 전환: `c0ebd5b` v0.0.14(09:59 KST, 0차 "정확한 의미", `docs/DEPLOYMENT_2026-10-29_v0014_preview.md`). 운영 화면 확인은 NAVER 등록 주소(프로젝트 번호 형식)에서만 한다(D-018). **Cloud Run 배포·전환·태그 정리는 `scripts/deploy_cloud_run.py` 로만 한다**(후보 리비전 최소 인스턴스 0·운영 최소는 서비스 단위·비용 설정 명시, 검증 태그는 끝나면 제거 — D-038, `docs/COST_2026-10-31.md`).
**1차 "활용"(앱 v0.0.15, D-036)**: 2026-10-29 저장소 반영(`docs/TASKS.md` 12-3·12-26·12-27·12-25·12-15·12-14: 조건 공유 링크·반경별 비교 표·현장 확인 카드·후보 보관함·인쇄·장소 이름 검색 프록시) → Codex 검수 3차 통과(R1~R5 수정 `b5b8746`·`b7979c4`, `docs/CODEX_REVIEW_2026-10-29_v0015.md`) → 무트래픽 검증(13:52 KST) → **운영 전환(14:07 KST)**. 다음 단계(2차 체계·3차 모델 검증, `docs/IMPROVEMENT_PLAN_2026-10-29.md` 4·5장)는 사용자 지시로 시작한다. 장소 검색의 운영 반영은 사용자가 NAVER 검색 API 키를 발급해 Cloud Run Secret 으로 넣은 뒤 별도 배포 단위다.
2026-10-19 운영 배포(당시 기록): 사용자 승인으로 `1020200`의 A3 다크·UI 간소화·v0.4 반경 선택을 배포했다. 무트래픽 검증과 warm 87/87 완료 후 100% 전환했고, 이전 리비전은 복구용으로 보존했다. 배포 검증 범위와 미완료 항목은 `docs/DEPLOYMENT_2026-10-19.md`. 아래 기존 단위의 운영 미배포 표기는 배포 전 기록이다. 모바일 지도 시트 참고 주소 한 줄의 production CSS 차이가 후속으로 남아 있다.
구현·검수 이력: A3 지도 탐색형·블루안(`DESIGN.md` §19, D-023), 8-B1 단일·8-B2 비교 지도 맞춤, 8-DK·8-L·8-C1a~d·8-P 및 추가 UI 간소화, 8-D1~8-D3 반경 선택을 저장소에 반영했고 이번 배포에 포함했다.
2026-10-19 개선 계획(`docs/IMPROVEMENT_PLAN_2026-10.md`) 승인 뒤 묶음 A(테마 전환·구 경계·외곽선, D-025), 묶음 C(데이터 버전 구조, D-006 개정), 묶음 B(업종 글리프·외부 검색 링크, D-026), 묶음 D(첫 방문 안내 코치마크, D-027)를 master에 커밋했다(`docs/TASKS.md` 9장, Codex 검수 지적 수정 뒤 재검수 통과 9-R1·9-R2) — 2026-10-25 운영 반영. 다크 스타일 지명 색 재발행은 사용자 작업으로 남아 있다.
2026-10-24 팀 전달 엔진 v0.5와 지오비전 퍼즐 조사 의견을 반영했다(D-028, `docs/ENGINE_V0_5.md`, `docs/TASKS.md` 10장) — 2026-10-25 v0.5.1로 운영 반영(코드 기본 엔진은 v0.3 그대로, 운영은 리비전 환경변수). 운영 엔진은 v0.5.1로 확정(2026-10-25), 사전 검증·배포/복구 절차 `docs/DEPLOYMENT_PLAN_v0_5_1.md`.
**2026-10-25 운영 전환(사용자 승인)**: `78a60d3`(앱 v0.0.11 = UI 묶음 A~D + 엔진 v0.5.1 + 지도 빈 화면 수정 + 업데이트 내역) 리비전이 트래픽 100%, 복구 대상은 `1020200` v0.4 리비전(`docs/DEPLOYMENT_2026-10-25_v0011_preview.md` 8장). 아래는 전환 전 경과다 — 처음에는 무트래픽 검증만 했다. `965849c` 리비전 검증에서 지도 인증 실패 시 테마 전환 빈 화면 결함을 찾아 `276157e`로 고쳤고(D-030), `276157e` 무트래픽 리비전에서 API·인증 실패 화면을 재검증했다(`docs/DEPLOYMENT_2026-10-25_v051_verify.md` 6·7장). 이후 업데이트 내역(v0.0.11, D-031)을 더한 `78a60d3`을 고정 태그 `preview` 리비전에서 인증 성공 상태까지 확인하고 전환했다. 미검증: 실기기·Safari·Firefox·스크린리더.
후속 작업은 `docs/TASKS.md` 현재 운영 상태와 8·9·10장 참고. 8-D2c의 정식 반복·동시 부하 성능 연구는 미완료이며, 이번 배포 전에는 사용자 승인에 따라 1 CPU·1Gi Linux 컨테이너 및 무트래픽 Cloud Run 실측을 각 1회 진행했다. 각 새 단위는 사용자 지시에 따라 진행한다.

## Source of Truth
- `sources/team_v0.3/`는 팀원이 전달한 원본이며 **절대 수정하지 않는다** (수정·삭제·파일 추가·`__pycache__` 생성 포함).
  - 무결성: `tests/manifests/source_team_v0.3.sha256.json` (하네스 구축 시점 해시). `python scripts/manifest.py verify`
  - 원본 폴더에서 Python을 돌릴 때는 `PYTHONDONTWRITEBYTECODE=1` (check 스크립트가 설정한다).
  - **원본 `run_all.py`를 실행하지 않는다** — `05_분석결과`(golden 원본)를 덮어쓴다.
- 점수 계산의 기준은 엔진 v0.3(`mvp-0.3`). 웹 실행용 사본은 `scoring_engine/v0_3/` (원본과 바이트 동일, 수정 금지).
- 엔진 v0.4(`mvp-0.4`, D-024)는 v0.3 + 분석 반경(300·500·1,000m) 최소 diff 사본 `scoring_engine/v0_4/`. 허용 diff 밖으로 고치지 않는다(`tests/test_engine_v0_4_diff.py`). 엔진은 프로세스당 하나 — `SCORING_ENGINE_VERSION=v0_3(기본)|v0_4|v0_5`.
- 엔진 v0.5(`mvp-0.5`, D-028)는 팀 전달 v0.5(`sources/team_v0.5/`, **수정 금지** — `python scripts/source_v0_5.py verify`) 사본 + 같은 반경 최소 diff `scoring_engine/v0_5/`(`tests/test_engine_v0_5_diff.py`). 인구 면적 배분 경계 `data/geo/SGIS_행정동경계_2025_2Q_인천.geojson`(지도 경계와 별개). 지오비전 퍼즐 수치로 점수·계수를 바꾸지 않고, 퍼즐 원자료·수치를 사이트·API·공개 fixture에 넣지 않는다(`docs/ENGINE_V0_5.md`). 팀 원본 `run_all.py`도 실행하지 않는다(재현은 별도 작업 사본에서).
- 엔진 v0.5.1(`mvp-0.5.1`, D-029) = `v0_5` + 분동 인구비 이중 적용 결함 수정(팀 엔진 유래) `scoring_engine/v0_5_1/`(`tests/test_engine_v0_5_1_diff.py`). v0.5와 golden v0.5(팀 결과)는 결함째 보존한다. `SCORING_ENGINE_VERSION=v0_3(기본)|v0_4|v0_5|v0_5_1`.

## Critical Rules
- 기존 scoring 결과를 임의로 변경하지 않는다.
- scoring logic 변경에는 regression test가 반드시 필요하다. 변경은 엔진 버전 변경으로만 한다 (`docs/DECISIONS.md` D-006).
- UI 요구사항 때문에 scoring logic을 변경하지 않는다. 필요한 변환은 엔진 밖(adapter/service)에서 한다.
- Frontend는 scoring engine을 직접 호출하지 않는다.
- Frontend → Backend → Analysis Context Builder → Scoring Engine 구조를 사용한다.
- secret/API key를 commit하지 않는다 (`.env`는 `.gitignore`. 지도 API 키 포함).
- raw/processed 데이터 컬럼을 임의로 변경하지 않는다 (`data/runtime/`은 원본 `07_가공데이터`와 바이트 동일해야 한다).
- 테스트 실패를 skip/delete하여 해결하지 않는다. golden fixture를 새 출력으로 덮어써서 통과시키지 않는다.
- 작업 전에 관련 코드를 먼저 탐색한다.
- 큰 리팩토링보다 작은 변경을 우선한다.

### 이 저장소에서 특히 주의할 것
- 엔진 모듈은 평면 import(`import config as C`)를 쓴다. 최상위 모듈 이름 `config`, `scoring`, `access`, `radius_demand`, `etl_location`, `etl_rent`, `demo`, `etl_boundary`, `etl_sgis`, `test_weights`, `test_access`, `test_agglomeration`, `test_v05`를 새로 만들지 않는다.
- 엔진은 `scoring_engine` 패키지를 통해서만 import한다: `from scoring_engine.service import AnalysisService`.
- 요청마다 CSV를 다시 읽거나 비교 모집단(`build_reference`, 입지 reference)을 다시 계산하지 않는다. `RuntimeData` 1회 로드 + `ReferenceCache` 재사용 (`docs/ARCHITECTURE.md` 캐시 경계).
- `config.AGE_PROFILE`을 바꿔도 점수는 안 바뀐다 — 타겟 인구는 `패널_통합.csv`에 ETL로 미리 계산돼 있다 (`docs/ENGINE.md`).
- Windows: 파일은 항상 `encoding=` 명시 (CSV `utf-8-sig`, 학교·임대료 원본 `cp949`, JSON `utf-8`).

## Development Loop
Explore → Plan → Implement → Test → Verify → Report

## Definition of Done (검증 규칙, 2026-10-25 개정)
코드 작성만으로 완료로 판단하지 않는다. **작업 중에는 영향받는 검사를 실행하고, 여러 수정이 모인 배포 후보가 확정되면 전체 check를 한 번 실행한다.** 작업 단위의 완료 = 아래 변경별 검증 통과, 배포 후보의 완료 = 최종 소스 기준 전체 check 통과.

```powershell
.\scripts\check.ps1                               # 전체 — 모든 단계 순차 (약 17~35분, 엔진 pytest 4단계가 약 85%)
.\scripts\check.ps1 --jobs 5                      # 전체 — 같은 단계·같은 검사, Python 테스트 5단계 동시 (약 11분, D-034) — 전체 check로 인정
.\scripts\check.ps1 --only frontend,patch-notes   # 고른 단계만 (키 목록: --list) — 전체 check 아님
```
```bash
scripts/check.sh            # bash (옵션 같음)
```

변경별 기본 검증 (여러 종류가 섞이면 합친다):
- **A. 문서·패치노트 문구만**: 형식·데이터 유효성(`python scripts/patch_notes.py check`, 패치노트를 바꿨을 때)·`git diff --check`·diff 확인. 전체 check 불필요. 정책 문서나 실행 설정이 동작에 영향을 주면 그 검사를 더한다.
- **B. UI·스타일**: 관련 프런트 테스트(`npx vitest run <파일>`), 타입 검사·lint(`npm --prefix frontend run typecheck`, `lint`). 빌드·지도·반응형에 영향을 주면 production build(`npm --prefix frontend run build`)와 관련 브라우저 확인.
- **C. API·캐시**: 관련 백엔드·계약·회귀 테스트(`pytest backend/…`, `tests/…`), 영향받는 프런트 계약(API 스키마 테스트).
- **D. 점수 엔진·입력 데이터**: 해당 엔진 단계(`--only core|v0_4|v0_5|v0_5_1` — 단위·golden·어댑터)와 원본·데이터 무결성(`--only integrity,team-tests`). 다른 엔진 버전에도 쓰이는 공통 로더·어댑터 변경이면 관련 버전 단계까지.
- **E. 의존성·Docker·줄바꿈·패키징**: 영향받는 설치·무결성·빌드·패키징 검사(setup, `--only integrity`, build, Docker build, runtime 파일 목록 테스트). "코드가 아닌 파일"이라는 이유만으로 생략하지 않는다.
- **F. 배포 후보 확정**: 최종 소스 기준 전체 check 1회(`--jobs 5` 가능) + 자동 E2E smoke 1회(`--only e2e`, 가짜 NAVER SDK, 약 1.5분, D-035). 실패하면 원인을 확인하고 필요한 수정과 검증을 한다. 실패·간헐 실패·재실행 횟수를 숨기지 않는다. 무트래픽 리비전·운영 전환 뒤에는 `python scripts/smoke_api.py check <대상 주소> <기대값>`(같은 엔진으로 `smoke_api.py expected`로 만든 기대값)으로 API를 대조하고, 실제 NAVER 지도 화면은 등록 주소에서 사람이 확인한다.

중복 실행 방지·기록:
- 검사를 통과한 소스 그대로 커밋·아카이브·이미지 빌드를 했다는 이유로 전체 check를 반복하지 않는다. 이후 변경이 문서뿐이면 기존 코드 검증 결과를 재사용하고, 재사용했다고 적는다. 코드·의존성·빌드 설정이 바뀌면 영향 범위를 다시 판단한다.
- 검증한 커밋 또는 소스 상태(예: "`abc1234` + 미커밋 변경"), 실행 명령, 결과(단계·건수·실패·재실행)를 기록한다. 다른 소스의 검사 결과를 현재 소스의 결과처럼 보고하지 않는다.
- `--fast`(golden 제외)·`--only`(고른 단계만)를 전체 check 통과라고 표현하지 않는다. 보고 시 실패·SKIP 단계를 숨기지 않는다.
- 보호 경로(`sources/`, `scoring_engine/v0_3/`, `data/runtime/`, `tests/golden/`) 변경 0건(`git diff --stat`)은 모든 변경에서 확인한다.

## 패치노트·배포 기록 (D-031)
- **기능 추가·개선·수정 시 패치노트를 함께 갱신하고, 각 커밋과 배포를 관련 변경 항목에 연결한다. 실제 운영 트래픽 전환을 확인한 뒤에만 운영 반영 완료로 기록한다.**
- 기준 파일은 `frontend/src/content/patchNotes.json` 하나 — 화면의 "업데이트 내역"이 그대로 읽는다. 앱 버전(`vX.Y.Z`, 최신 항목 = 이 빌드의 버전)은 점수 엔진 버전과 별개다. 날짜는 한국 시간(KST) `YYYY-MM-DD`, `date`는 구현일(운영 반영일과 다르다).
- 사용자 요약 `changes`(1~3줄, 추가 `added`·개선 `improved`·수정 `fixed`)에는 사용자에게 달라진 점만 쓴다 — 테스트 개수·모듈명 같은 구현 세부 금지. 내부 작업 요약 `work`·커밋·배포 기록은 화면의 "자세히"에만 보인다.
- 커밋 연결: 문서·테스트·내부 작업을 포함한 **모든 커밋** 메시지에 트레일러 `Patch-Note: vX.Y.Z`를 단다(같은 기능의 여러 커밋은 한 버전). 커밋은 자기 해시를 담을 수 없으므로, 해시는 다음에 패치노트를 고칠 때 `python scripts/patch_notes.py sync --write`로 목록에 옮긴다 — 해시를 넣으려고 커밋을 반복하지 않는다.
- 배포 기록 `deployments`는 **추가만** 한다: id·날짜·종류(`production` 운영 전환 / `verification` 무트래픽 검증 / `rollback` 복구 전환)·결과·`app_version`·`source_commit`·엔진·한 줄 설명. 실패·보류·롤백·정정도 기존 기록을 지우거나 고치지 않고 새 기록으로 더한다. 무트래픽 검증은 운영 반영이 아니다.
- 운영 전환 기록은 전환을 확인한 뒤 문서 커밋으로 더한다. 이미 배포된 화면에는 다음 빌드 때 보인다 — 기록만 바꾸려고 이미지를 다시 빌드하지 않는다(화면은 "이 화면을 만든 시점까지의 기록"이라고 밝힌다).
- 공개 번들에 들어가므로 비밀정보·환경변수 값·서비스 URL·클라우드 프로젝트·리비전 이름·비공개 조사 자료를 쓰지 않는다.
- 검사: `python scripts/patch_notes.py check`(전체 check의 `patch-notes` 단계) — 버전·id 중복, 날짜 형식, 필수 필드, 최신순, 종류·결과 값, 커밋이 한 버전에만 속하는지, HEAD 이력의 모든 커밋이 연결됐는지, 기록 삭제·수정 여부.

## 문서
- `docs/ARCHITECTURE.md` 데이터 흐름, 목표 구조, 캐시 경계, 하드코딩 목록
- `docs/ENGINE.md` 엔진 진입점·입출력·변경 금지 영역
- `docs/DATA.md` 런타임 데이터 파일과 컬럼
- `docs/TASKS.md` 다음 작업 (작은 단위)
- `docs/DECISIONS.md` 기술 결정 기록
- `docs/reports/` 주간 보고 (예: `2026-W41.md`)

## gstack
gstack(v1.91.25.0)이 전역 설치되어 있다: `~/.claude/skills/gstack` (Windows: Git Bash + Bun + Node, 번들 브라우저 사용).
- 웹 브라우징은 gstack의 `/browse` skill을 사용한다. `mcp__claude-in-chrome__*` 도구는 쓰지 않는다 (gstack 공식 설치 지침).
- 사용 가능한 skill: /office-hours, /plan-ceo-review, /plan-eng-review, /plan-design-review, /design-consultation, /design-shotgun, /design-html, /review, /deslop-shared-libs, /test-audit, /ship, /land-and-deploy, /canary, /benchmark, /browse, /connect-chrome, /qa, /qa-only, /design-review, /scrape, /setup-browser-cookies, /setup-deploy, /setup-gbrain, /retro, /investigate, /document-release, /document-generate, /codex, /cso, /autoplan, /plan-devex-review, /devex-review, /careful, /freeze, /guard, /unfreeze, /gstack-upgrade, /learn
- **이 프로젝트의 규칙이 gstack skill보다 우선한다.** gstack skill을 쓰더라도 위 Source of Truth / Critical Rules / Definition of Done을 따른다.
  `sources/`, `scoring_engine/v0_3/`, `data/runtime/`, `tests/golden/`은 어떤 skill로도 수정하지 않으며, 완료 판정은 위 Definition of Done(작업 = 변경별 검증, 배포 후보 = 전체 `scripts/check`)을 따른다(v0.4·v0.5 사본은 허용 diff 테스트 범위 안에서만).
- Windows 설치는 파일 복사 방식이다. gstack을 `git pull`한 뒤에는 `cd ~/.claude/skills/gstack && ./setup`을 다시 실행한다 (또는 `/gstack-upgrade`).

## Communication

- 사용자에게 보내는 설명, 질문, 진행상황, 최종 보고는 기본적으로 한국어로 작성한다.
- 코드, 명령어, 파일명, API 필드명, 라이브러리/제품명, 원문 오류 메시지는 필요하면 원문을 유지한다.
- 영어 문서나 도구 출력을 참고했더라도 사용자용 요약과 최종 보고는 한국어로 작성한다.
- 사용자가 명시적으로 다른 언어를 요청한 경우에만 그 언어를 사용한다.
