/**
 * ⑧ 비교 근거표 (13-72, D-066): 두 위치 점수 차이를 "얼마나 믿고 읽을지" 관점마다 사실만 적는다 — 어느 위치가 낫다는 판정은 하지 않는다.
 * 엔진 값을 다시 계산하지 않고, 같은 구·동(compare.sharedPerspectives)·미산출·구 단위 자료(gaps 와 같은 규칙)·표시용 차이 크기·
 * 비교 대상 수(구 11개 등)·대표 원시값 한 쌍만 모은다. "내가 확인한 것"은 두 위치의 이 브라우저 기록(siteWork)을 나란히 둔다.
 */
import { PERSPECTIVE_KEYS, type AnalyzeResponse } from '../api/schemas.ts'
import { contractIds } from '../content/contractChecks.ts'
import { COMPARE_EMPHASIS_DIFF, displayScoreDiff, perspectiveUnit, RAW_ROWS, rawCell, rawCellText, sharedPerspectives, type ScoreDiff } from './compare.ts'
import { isRadiusPopulation } from './evidence.ts'
import type { Indicator } from './format.ts'
import { breakEven, contractSummary, DECISION_STATUS_LABEL, flowLine, hasDecision, rivalSummary, type SiteWork } from './siteWork.ts'

type PerspectiveKey = (typeof PERSPECTIVE_KEYS)[number]

/** 관점마다 대표 원시값 한 줄(compare.RAW_ROWS 의 라벨) */
const MAIN_RAW: Record<PerspectiveKey, string> = {
  market: '일평균 유입인구',
  customer: '타겟 연령 거주인구',
  competition: '반경 안 같은 업종 점포 수',
  location: '가장 가까운 역',
  stability: '3년 생존율',
}

/** gaps.ts 와 같은 규칙: 산출됐고 자료가 구 단위인가 */
const guLevel = (ind: Indicator) =>
  ind.score !== null && (ind.fallback === 'gugu' || ind.fallback === 'gugu_sobun' || ind.flags.includes('해상도_시군구'))

export type EvidenceRow = {
  key: PerspectiveKey
  label: string
  unit: string
  a: number | null
  b: number | null
  diff: ScoreDiff | null
  raw: { label: string; a: string; b: string }
  /** 이 차이를 읽을 때 알아 둘 사실(순서: 미산출 → 같은 자료 → 자료 단위 → 차이 크기) */
  notes: string[]
}

export function evidenceRows(a: AnalyzeResponse, b: AnalyzeResponse): EvidenceRow[] {
  const shared = sharedPerspectives(a, b)
  const radiusM = a.result.meta.분석반경_m
  const radiusB = b.result.meta.분석반경_m
  const km = (m: number) => `${m.toLocaleString('ko-KR')}m`
  return PERSPECTIVE_KEYS.map((key) => {
    const ia = a.result.지표.find((i) => i.key === key)!
    const ib = b.result.지표.find((i) => i.key === key)!
    const diff = displayScoreDiff(ia.score, ib.score)
    const row = RAW_ROWS.find((r) => r.perspective === key && r.label === MAIN_RAW[key])!
    const notes: string[] = []
    if (ia.score === null || ib.score === null) {
      const which = ia.score === null && ib.score === null ? 'A·B 모두' : ia.score === null ? 'A' : 'B'
      notes.push(`${which} 점수를 내지 않아 차이를 계산하지 않음`)
    }
    const same = shared.find((s) => s.key === key)
    if (same) {
      notes.push(`두 위치에 같은 ${same.unit === '구' ? '구' : '행정동'} 집계값을 적용 — 위치 차이를 보여 주지 않음`)
    } else if (ia.score !== null || ib.score !== null) {
      if (key === 'market') notes.push(guLevel(ia) || guLevel(ib) ? '구 단위 자료 · 인천 11개 군·구끼리 견준 값 — 작은 값 차이도 점수 차이가 크게 날 수 있음' : '구 단위 자료')
      if (key === 'stability') notes.push('해당 군·구 × 업종의 과거 집계(업종별 6~11개 군·구끼리 견줌) — 이 자리의 생존 가능성이 아님')
      if (key === 'customer') notes.push(isRadiusPopulation(ia) || isRadiusPopulation(ib) ? '반경 안 인구는 동 면적 비율로 나눈 추정' : '행정동 자료')
      if (key === 'competition')
        notes.push(radiusM === radiusB ? `반경 ${km(radiusM)} 안 점포를 위치마다 따로 셈` : `A 반경 ${km(radiusM)} · B 반경 ${km(radiusB)} 안 점포를 따로 셈 — 반경이 달라 그대로 견주기 어려움`)
      if (key === 'location') notes.push('좌표에서 잰 직선거리 — 위치마다 따로 잼')
    }
    if (diff && !same && Math.abs(diff.value) <= COMPARE_EMPHASIS_DIFF) notes.push(`표시 점수 차이 ${COMPARE_EMPHASIS_DIFF}점 이하 — 작은 차이`)
    return {
      key,
      label: ia.label,
      unit: perspectiveUnit(key, radiusM),
      a: ia.score,
      b: ib.score,
      diff,
      raw: { label: row.label, a: rawCellText(rawCell(a.result, row)), b: rawCellText(rawCell(b.result, row)) },
      notes,
    }
  })
}

export type MyEvidenceRow = { label: string; a: string; b: string }

/** "내가 확인한 것" A/B — 이 브라우저 기록 그대로. 비어 있으면 "—" */
export function myEvidenceRows(a: SiteWork, b: SiteWork): MyEvidenceRow[] {
  const ids = contractIds()
  const cell = {
    status: (w: SiteWork) => (hasDecision(w.decision) ? DECISION_STATUS_LABEL[w.decision.status] : '—'),
    be: (w: SiteWork) => {
      const r = breakEven(w.breakEven)
      return r ? `하루 ${r.perDay.toLocaleString('ko-KR')}명` : '—'
    },
    flow: (w: SiteWork) => {
      const last = w.counts.at(-1)
      return last ? `${flowLine(last)}${w.counts.length > 1 ? ` 외 ${w.counts.length - 1}건` : ''}` : '—'
    },
    rivals: (w: SiteWork) => {
      const s = rivalSummary(w.rivals)
      return s.count ? `${s.count}곳 · 가 봄 ${s.visited}곳` : '—'
    },
    contract: (w: SiteWork) => {
      const s = contractSummary(w.contract, ids)
      return s.ok || s.issue ? `확인 ${s.ok}/${s.total}${s.issue ? ` · 문제 ${s.issue}` : ''}` : '—'
    },
  }
  return [
    { label: '결정 노트 상태', a: cell.status(a), b: cell.status(b) },
    { label: '손익분기 손님', a: cell.be(a), b: cell.be(b) },
    { label: '현장 유동 (직접 셈, 최근)', a: cell.flow(a), b: cell.flow(b) },
    { label: '직접 경쟁점', a: cell.rivals(a), b: cell.rivals(b) },
    { label: '계약 전 확인', a: cell.contract(a), b: cell.contract(b) },
  ]
}
