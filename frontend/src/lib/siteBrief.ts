/**
 * 입지 검토 요약 (④, 13-69, D-063): 지원사업 신청·창업 상담에 가져갈 한 장. **AI 가 쓰지 않는다** — 분석 결과(엔진 값 그대로)·
 * 자료 단위·확인 필요와 사용자가 직접 남긴 기록(lib/siteWork)을 정해진 순서로 묶을 뿐이다. 맨 위에 "참고용 — 공식 서류 아님"을 둔다.
 * 점수를 매출·성공 가능성으로 바꾸지 않고, 사용자 기록을 점수와 섞지 않는다.
 */
import type { AnalyzeResponse } from '../api/schemas.ts'
import { CONTRACT_ITEMS } from '../content/contractChecks.ts'
import { conclusion } from './conclusion.ts'
import { dataVersionLabel, dataVersionOf } from './dataVersion.ts'
import { formatDistance, formatRadius, formatScore, locationName, nearestStation } from './format.ts'
import { gapLines } from './gaps.ts'
import { gradeLabel } from './grade.ts'
import {
  breakEven,
  businessHours,
  CONTRACT_STATUS_LABEL,
  DECISION_STATUS_LABEL,
  flowLine,
  hasDecision,
  type MyBusiness,
  type SiteWork,
} from './siteWork.ts'

export type BriefSection = { heading: string; lines: string[] }
export type Brief = { title: string; notice: string; sections: BriefSection[] }

export const BRIEF_NOTICE =
  '참고용 요약입니다 — 공식 서류가 아닙니다. 점수는 인천 동네와 견준 상대 지표이며 매출이나 성공 가능성을 예측하지 않습니다.'

const won = (v: number) => `${Math.round(v).toLocaleString('ko-KR')}원`
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

export function buildBrief(input: {
  analysis: AnalyzeResponse
  work: SiteWork
  myBusiness: MyBusiness | null
  /** 구 단위 24시간 유입(/insights) — 있으면 내 영업시간 비중을 적는다 */
  inflowByHour?: readonly number[] | null
  inflowGu?: string | null
  /** 조건에 맞는 지원사업 공고 제목(앞에서부터) */
  support?: readonly string[]
  now?: Date
}): Brief {
  const { analysis, work, myBusiness, inflowByHour, inflowGu, support = [], now = new Date() } = input
  const { result, context } = analysis
  const place = locationName(context)
  const biz = result.meta.업종
  const version = dataVersionOf(analysis)
  const overall = result.종합.점수
  const station = nearestStation(result.지표)
  const customer = result.지표[1].raw as Readonly<Record<string, unknown>>
  const target = num(customer.타겟연령_거주인구)
  const workers = num(customer.종사자수)
  const radius = formatRadius(result.meta.분석반경_m)

  const basics: BriefSection = {
    heading: '기본 정보',
    lines: [
      `위치: ${place} (좌표 ${context.lat}, ${context.lng})`,
      `업종: ${biz} · 분석 반경 ${radius}`,
      `자료: ${version ? dataVersionLabel(version) : '데이터 묶음 모름'} · 점수 엔진 ${result.meta.엔진버전}`,
      `작성일: ${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`,
    ],
  }

  const scores: BriefSection = {
    heading: '분석 결과 (참고 지표)',
    lines: [
      `종합 ${overall === null ? '산출 불가' : `${formatScore(overall)}점 / 100`}${overall === null ? '' : ` (${gradeLabel(overall)})`}`,
      result.지표.map((i) => `${i.label} ${i.score === null ? '미산출' : formatScore(i.score)}`).join(' · '),
      conclusion(analysis).text,
      '50은 인천 보통 동네 수준이며 순위가 아닙니다.',
    ],
  }

  const facts: string[] = []
  if (station) facts.push(`가장 가까운 역: ${station.name}, 직선거리 ${formatDistance(station.distanceM)}`)
  facts.push(`반경 ${radius} 안 같은 업종 점포: ${result.지표[2].raw.동종점포수.toLocaleString('ko-KR')}곳`)
  if (target !== null) facts.push(`반경 안 주요 손님층 연령 거주 인구(추정): ${Math.round(target).toLocaleString('ko-KR')}명`)
  if (workers !== null) facts.push(`주변 직장인(종사자, 추정): ${Math.round(workers).toLocaleString('ko-KR')}명`)
  const gaps = gapLines(analysis)
  if (gaps.length) facts.push(`자료로 알 수 없어 확인이 필요한 것: ${gaps.join(' · ')}`)
  const evidence: BriefSection = { heading: '입지 근거 (공공데이터)', lines: facts }

  const mine: string[] = []
  const be = breakEven(work.breakEven)
  if (be && work.breakEven.rent !== null && work.breakEven.price !== null && work.breakEven.costRate !== null && work.breakEven.days !== null) {
    mine.push(
      `손익분기: 하루 손님 ${be.perDay.toLocaleString('ko-KR')}명 (월 고정비 ${won(be.monthlyFixed)} ÷ 손님당 남는 돈 ${won(be.perCustomer)} ÷ 월 ${work.breakEven.days}일 영업)`,
    )
  }
  if (myBusiness) {
    const hours = businessHours(myBusiness)
    const share =
      inflowByHour && inflowByHour.length === 24
        ? hours.reduce((a, h) => a + (inflowByHour[h] ?? 0), 0) / Math.max(1, inflowByHour.reduce((a, v) => a + v, 0))
        : null
    mine.push(
      `내 영업시간: ${myBusiness.open}~${myBusiness.close}시${share !== null ? ` — ${inflowGu ?? '구'} 하루 유입의 ${Math.round(share * 100)}%가 이 시간(구 단위 자료)` : ''}`,
    )
  }
  for (const c of work.counts.slice(0, 5)) mine.push(`현장 유동: ${flowLine(c)} 지나감(직접 셈)`)
  for (const r of work.rivals) {
    const facts = [r.distanceM !== null ? `직선 ${r.distanceM.toLocaleString('ko-KR')}m` : null, r.visited ? `가 봄${r.visitedAt ? `(${r.visitedAt.slice(5).replace('-', '.')})` : ''}` : '아직 안 가 봄', r.price.trim() && `가격대 ${r.price.trim()}`, r.busy.trim() && `몰리는 때 ${r.busy.trim()}`, r.memo.trim()]
    mine.push(`직접 경쟁점: ${r.name} — ${facts.filter(Boolean).join(' · ')}`)
  }
  for (const item of CONTRACT_ITEMS) {
    const c = work.contract[item.id]
    if (!c || (c.status === 'unknown' && !c.memo.trim())) continue
    const when = c.at ? ` (${c.at.slice(5).replace('-', '.')})` : ''
    mine.push(`계약 전 확인: ${item.title} — ${CONTRACT_STATUS_LABEL[c.status]}${when}${c.memo.trim() ? ` · ${c.memo.trim()}` : ''}`)
  }
  const d = work.decision
  if (hasDecision(d)) {
    mine.push(`상태: ${DECISION_STATUS_LABEL[d.status]}`)
    if (d.hypothesis.trim()) mine.push(`내 가설: ${d.hypothesis.trim()}`)
    if (d.changeIf.trim()) mine.push(`판단을 바꿀 조건: ${d.changeIf.trim()}`)
    if (d.evidence.trim()) mine.push(`확인한 근거: ${d.evidence.trim()}`)
    if (d.next.trim()) mine.push(`다음 행동: ${d.next.trim()}`)
  }
  if (mine.length === 0) mine.push('아직 남긴 기록이 없습니다. "내 검증"에서 손익분기·현장 유동·직접 경쟁점·계약 전 확인·결정 노트를 적으면 여기에 함께 담깁니다.')
  const own: BriefSection = { heading: '내가 직접 확인한 것', lines: mine }

  const sections = [basics, scores, evidence, own]
  if (support.length) {
    sections.push({
      heading: '조건에 맞는 지원사업 (마감·자격은 공고 원문에서 다시 확인)',
      lines: support.slice(0, 3).map((t) => `• ${t}`),
    })
  }
  sections.push({
    heading: '출처',
    lines: [
      '소상공인시장진흥공단 상가(상권)정보, 행정동 인구·종사자, KT 생활이동(구 단위 유입), 도시철도 역·학교 위치, 인허가 기반 생존 자료 등 공공데이터.',
      '자세한 출처와 기준일은 분석 결과의 "상세 근거 › 데이터 출처"에 있습니다.',
    ],
  })

  return { title: `입지 검토 요약 — ${place} · ${biz}`, notice: BRIEF_NOTICE, sections }
}

/** 복사용 글 — 화면과 같은 순서 */
export function briefText(b: Brief): string {
  return [b.title, b.notice, ...b.sections.flatMap((s) => ['', `[${s.heading}]`, ...s.lines])].join('\n')
}
