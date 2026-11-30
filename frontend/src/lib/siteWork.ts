/**
 * 후보지 검증 키트 (13-69, D-063, docs/FEATURE_PROPOSAL_2026-11-30.md): 창업자가 후보지마다 직접 넣는 기록을 분석 조건 키(좌표·업종·반경,
 * lib/resultCache.cacheKey — 현장 확인 기록·보관함과 같은 키)마다 **이 브라우저에만** 저장한다(localStorage `siteWork.v1`).
 * 서버로 보내지 않고 공유 링크에 싣지 않는다. 점수·순위에 쓰지 않는다 — 판단 근거로만 보인다.
 *
 * - 결정 노트(①): 내 가설 · 판단을 바꿀 조건 · 확인한 근거 · 다음 행동 · 상태(사용자가 고름, 자동 순위 없음)
 * - 현장 유동 세기(②): 언제 · 몇 분 · 몇 명(센 값 그대로 — 하루치로 늘리지 않는다)
 * - 손익분기(③): 사용자가 받은 월세·운영비·객단가·재료비 비율·영업일 → 하루 필요한 손님 수
 * - 직접 경쟁점(⑥, 13-72): 반경 점포 목록에서 고르거나 이름을 적은 곳마다 가 봤는지 · 가격대 · 몰리는 때 · 메모(점수에 안 씀)
 * - 계약 전 확인(⑦, 13-72): 항목(content/contractChecks)마다 상태 · 메모 · 상태를 바꾼 날
 * 내 영업시간(⑤)은 후보지와 상관없는 내 가게 조건이라 따로 저장한다(`myBusiness.v1`).
 */
export const SITE_WORK_KEY = 'siteWork.v1'
export const MY_BUSINESS_KEY = 'myBusiness.v1'
/** 조건 키를 이보다 많이 들지 않는다 — 마지막 수정이 이른 것부터 지운다 */
export const SITE_WORK_MAX_KEYS = 30
/** 한 후보지에 남기는 유동 기록 수 */
export const FLOW_COUNTS_MAX = 20
/** 한 후보지의 직접 경쟁점 수 */
export const RIVALS_MAX = 10
const TEXT_MAX = 300

export type DecisionStatus = 'reviewing' | 'revisit' | 'hold'
export const DECISION_STATUS_LABEL: Record<DecisionStatus, string> = {
  reviewing: '검토 중',
  revisit: '다시 볼 곳',
  hold: '보류',
}

export type Decision = { hypothesis: string; changeIf: string; evidence: string; next: string; status: DecisionStatus }
export type FlowCount = {
  id: string
  /** 세기 시작 시각(ISO) */
  at: string
  /** 센 시간(분, 1 이상) */
  minutes: number
  /** 센 사람 수 */
  count: number
  /** 평일 · 주말(시작 시각의 요일) */
  day: 'weekday' | 'weekend'
}
/** 금액은 원. 비우면 null */
export type BreakEven = {
  rent: number | null
  otherFixed: number | null
  price: number | null
  costRate: number | null
  days: number | null
}
/** 직접 경쟁점(⑥). storeId 는 반경 점포 목록에서 고른 경우의 상가업소번호(직접 적으면 null) */
export type Rival = {
  id: string
  storeId: string | null
  name: string
  /** 분석 지점에서 직선거리(m, 목록에서 고른 경우) */
  distanceM: number | null
  visited: boolean
  /** "가 봤음"을 표시한 날(YYYY-MM-DD) — 한 번 본 혼잡을 평소 모습으로 읽지 않게 */
  visitedAt: string | null
  price: string
  busy: string
  memo: string
}
export type ContractStatus = 'unknown' | 'ok' | 'issue'
export const CONTRACT_STATUS_LABEL: Record<ContractStatus, string> = { unknown: '미확인', ok: '확인함', issue: '문제 있음' }
/** 계약 전 확인(⑦) 한 항목. at = 상태를 마지막으로 바꾼 날(YYYY-MM-DD, 미확인이면 null) */
export type ContractCheck = { status: ContractStatus; memo: string; at: string | null }
export type SiteWork = {
  decision: Decision
  counts: FlowCount[]
  breakEven: BreakEven
  rivals: Rival[]
  contract: Record<string, ContractCheck>
}

export const EMPTY_DECISION: Decision = { hypothesis: '', changeIf: '', evidence: '', next: '', status: 'reviewing' }
export const EMPTY_BREAK_EVEN: BreakEven = { rent: null, otherFixed: null, price: null, costRate: null, days: null }
export const emptyWork = (): SiteWork => ({ decision: { ...EMPTY_DECISION }, counts: [], breakEven: { ...EMPTY_BREAK_EVEN }, rivals: [], contract: {} })

type Stored = Record<string, { updatedAt: number; work: SiteWork }>

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown) => (typeof v === 'string' ? v : '')
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null)
const text = (v: unknown) => str(v).slice(0, TEXT_MAX)

function readAll(): Stored {
  try {
    const raw = window.localStorage.getItem(SITE_WORK_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return isRecord(parsed) ? (parsed as Stored) : {}
  } catch {
    return {}
  }
}

function writeAll(all: Stored): boolean {
  try {
    window.localStorage.setItem(SITE_WORK_KEY, JSON.stringify(all))
    return true
  } catch {
    return false
  }
}

/** 저장된 값을 화면이 믿을 수 있는 모양으로 고친다(손상·옛 형식은 빈 값으로) */
export function normalizeWork(v: unknown): SiteWork {
  const w = isRecord(v) ? v : {}
  const d = isRecord(w.decision) ? w.decision : {}
  const status = d.status === 'revisit' || d.status === 'hold' ? d.status : 'reviewing'
  const b = isRecord(w.breakEven) ? w.breakEven : {}
  const counts = Array.isArray(w.counts)
    ? w.counts.flatMap((c): FlowCount[] => {
        if (!isRecord(c) || typeof c.id !== 'string' || typeof c.at !== 'string') return []
        const minutes = num(c.minutes)
        const count = num(c.count)
        if (minutes === null || minutes < 1 || count === null) return []
        return [{ id: c.id, at: c.at, minutes: Math.round(minutes), count: Math.round(count), day: c.day === 'weekend' ? 'weekend' : 'weekday' }]
      })
    : []
  const rivals = Array.isArray(w.rivals)
    ? w.rivals.flatMap((r): Rival[] => {
        if (!isRecord(r) || typeof r.id !== 'string' || !str(r.name).trim()) return []
        return [{
          id: r.id,
          storeId: typeof r.storeId === 'string' ? r.storeId : null,
          name: text(r.name),
          distanceM: num(r.distanceM),
          visited: r.visited === true,
          visitedAt: r.visited === true && typeof r.visitedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.visitedAt) ? r.visitedAt : null,
          price: text(r.price),
          busy: text(r.busy),
          memo: text(r.memo),
        }]
      })
    : []
  const contract: Record<string, ContractCheck> = {}
  if (isRecord(w.contract)) {
    for (const [id, c] of Object.entries(w.contract)) {
      if (!isRecord(c)) continue
      const st: ContractStatus = c.status === 'ok' || c.status === 'issue' ? c.status : 'unknown'
      const at = typeof c.at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.at) ? c.at : null
      contract[id] = { status: st, memo: text(c.memo), at: st === 'unknown' ? null : at }
    }
  }
  return {
    decision: { hypothesis: str(d.hypothesis), changeIf: str(d.changeIf), evidence: str(d.evidence), next: str(d.next), status },
    counts: counts.slice(0, FLOW_COUNTS_MAX),
    breakEven: { rent: num(b.rent), otherFixed: num(b.otherFixed), price: num(b.price), costRate: num(b.costRate), days: num(b.days) },
    rivals: rivals.slice(0, RIVALS_MAX),
    contract,
  }
}

/** 조건 키의 기록(없으면 빈 기록) */
export function readSiteWork(conditionKey: string): SiteWork {
  const entry = readAll()[conditionKey]
  return entry ? normalizeWork(entry.work) : emptyWork()
}

const isEmpty = (w: SiteWork) =>
  w.counts.length === 0 &&
  w.rivals.length === 0 &&
  Object.values(w.contract).every((c) => c.status === 'unknown' && c.memo.trim() === '') &&
  Object.values(w.breakEven).every((v) => v === null) &&
  w.decision.status === 'reviewing' &&
  [w.decision.hypothesis, w.decision.changeIf, w.decision.evidence, w.decision.next].every((t) => t.trim() === '')

/** 조건 키의 기록을 저장한다(빈 기록이면 키 삭제). 저장소에 썼으면 true */
export function writeSiteWork(conditionKey: string, work: SiteWork, now: number = Date.now()): boolean {
  const all = readAll()
  if (isEmpty(work)) delete all[conditionKey]
  else all[conditionKey] = { updatedAt: now, work }
  const keys = Object.keys(all).sort((a, b) => (all[a]?.updatedAt ?? 0) - (all[b]?.updatedAt ?? 0))
  while (keys.length > SITE_WORK_MAX_KEYS) delete all[keys.shift()!]
  return writeAll(all)
}

/** 결정 노트에 쓴 것이 있는지(보관함 표에서 빈 칸 처리) */
export const hasDecision = (d: Decision) =>
  d.status !== 'reviewing' || [d.hypothesis, d.changeIf, d.evidence, d.next].some((t) => t.trim() !== '')

// ─── 손익분기 (③) ─────────────────────────────────────────────────────────

export type BreakEvenResult = {
  /** 월 고정비(원) = 월세·관리비 + 그 밖의 고정비 */
  monthlyFixed: number
  /** 손님 한 명당 남는 돈(원) = 객단가 × (1 − 재료비·수수료 비율) */
  perCustomer: number
  /** 한 달에 필요한 손님 수(올림) */
  perMonth: number
  /** 하루에 필요한 손님 수(올림) */
  perDay: number
}

/**
 * 하루 필요한 손님 수 = 월 고정비 ÷ 손님 한 명당 남는 돈 ÷ 월 영업일 (올림). 입력이 모자라거나 남는 돈이 0 이하면 null —
 * 빈칸을 다른 자료(구 평균 임대료 등)로 채우지 않는다(D-063).
 */
export function breakEven(b: BreakEven): BreakEvenResult | null {
  if (b.rent === null || b.price === null || b.costRate === null || b.days === null) return null
  if (b.days < 1 || b.days > 31 || b.costRate >= 100) return null
  const monthlyFixed = b.rent + (b.otherFixed ?? 0)
  const perCustomer = b.price * (1 - b.costRate / 100)
  if (!(monthlyFixed > 0) || !(perCustomer > 0)) return null
  const perMonth = Math.ceil(monthlyFixed / perCustomer)
  return { monthlyFixed, perCustomer, perMonth, perDay: Math.ceil(monthlyFixed / perCustomer / b.days) }
}

// ─── 현장 유동 세기 (②) ───────────────────────────────────────────────────

export const dayOf = (d: Date): FlowCount['day'] => (d.getDay() === 0 || d.getDay() === 6 ? 'weekend' : 'weekday')

const two = (n: number) => String(n).padStart(2, '0')

/** "11.30(평일) 12:05부터 30분 · 142명" — 센 값 그대로, 하루치로 늘리지 않는다 */
export function flowLine(c: FlowCount): string {
  const d = new Date(c.at)
  const when = Number.isNaN(d.getTime())
    ? c.at
    : `${d.getMonth() + 1}.${d.getDate()}(${c.day === 'weekend' ? '주말' : '평일'}) ${two(d.getHours())}:${two(d.getMinutes())}부터`
  return `${when} ${c.minutes}분 · ${c.count.toLocaleString('ko-KR')}명`
}

// ─── 내 영업시간 (⑤) ──────────────────────────────────────────────────────

export type MyBusiness = { open: number; close: number }

export function readMyBusiness(): MyBusiness | null {
  try {
    const raw = window.localStorage.getItem(MY_BUSINESS_KEY)
    if (!raw) return null
    const v: unknown = JSON.parse(raw)
    if (!isRecord(v)) return null
    const open = num(v.open)
    const close = num(v.close)
    if (open === null || close === null || open > 23 || close < 1 || close > 24 || open === close) return null
    return { open: Math.round(open), close: Math.round(close) }
  } catch {
    return null
  }
}

export function writeMyBusiness(b: MyBusiness | null): void {
  try {
    if (b) window.localStorage.setItem(MY_BUSINESS_KEY, JSON.stringify(b))
    else window.localStorage.removeItem(MY_BUSINESS_KEY)
  } catch {
    // 저장소를 쓸 수 없으면 이번 화면에서만
  }
}

/** 영업 시각(시작 포함 · 끝 제외, 0~23). 끝이 시작보다 이르면 자정을 넘긴다(예: 18~2시) */
export function businessHours(b: MyBusiness): number[] {
  const out: number[] = []
  for (let h = b.open; out.length < 24; h = (h + 1) % 24) {
    if (h === b.close % 24) break
    out.push(h)
  }
  return out
}

/** 24시간 값 중 영업 시각의 비중(0~1). 합이 0이면 null */
export function hoursShare(byHour: readonly number[], b: MyBusiness): number | null {
  if (byHour.length !== 24) return null
  const total = byHour.reduce((a, v) => a + v, 0)
  if (!(total > 0)) return null
  return businessHours(b).reduce((a, h) => a + (byHour[h] ?? 0), 0) / total
}

// ─── 직접 경쟁점 (⑥) · 계약 전 확인 (⑦) ────────────────────────────────────

/** 오늘 날짜(로컬) YYYY-MM-DD — 계약 전 확인의 "확인한 날" */
export function todayIso(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 상태를 바꾸면 날짜를 오늘로, 미확인으로 되돌리면 지운다 */
export function setContractStatus(c: ContractCheck | undefined, status: ContractStatus, now: Date = new Date()): ContractCheck {
  return { status, memo: c?.memo ?? '', at: status === 'unknown' ? null : todayIso(now) }
}

/** 계약 전 확인 요약 — 확인함·문제 있음 수(완료율 점수는 만들지 않는다) */
export function contractSummary(contract: Record<string, ContractCheck>, ids: readonly string[]): { ok: number; issue: number; total: number } {
  return {
    ok: ids.filter((id) => contract[id]?.status === 'ok').length,
    issue: ids.filter((id) => contract[id]?.status === 'issue').length,
    total: ids.length,
  }
}

/** 직접 경쟁점 요약 한 줄 재료 */
export function rivalSummary(rivals: readonly Rival[]): { count: number; visited: number } {
  return { count: rivals.length, visited: rivals.filter((r) => r.visited).length }
}
