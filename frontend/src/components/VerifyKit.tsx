import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  breakEven,
  dayOf,
  DECISION_STATUS_LABEL,
  emptyWork,
  FLOW_COUNTS_MAX,
  flowLine,
  readSiteWork,
  writeSiteWork,
  type BreakEven,
  type Decision,
  type DecisionStatus,
  type FlowCount,
  type SiteWork,
} from '../lib/siteWork.ts'
import type { NearbyStoresResponse } from '../api/schemas.ts'
import { ContractBlock } from './ContractBlock.tsx'
import { NoteInterview } from './NoteInterview.tsx'
import { RivalsBlock } from './RivalsBlock.tsx'
import './VerifyKit.css'

/** 조건 키의 기록을 읽고 바꾸면 바로 저장한다. 키가 바뀌면(다른 후보) 그 기록으로 */
function useSiteWork(conditionKey: string | null): [SiteWork, (next: SiteWork) => void] {
  const [state, setState] = useState<{ key: string | null; work: SiteWork }>(() => ({
    key: conditionKey,
    work: conditionKey ? readSiteWork(conditionKey) : emptyWork(),
  }))
  if (state.key !== conditionKey) {
    setState({ key: conditionKey, work: conditionKey ? readSiteWork(conditionKey) : emptyWork() })
  }
  const update = (next: SiteWork) => {
    setState({ key: conditionKey, work: next })
    if (conditionKey) writeSiteWork(conditionKey, next)
  }
  return [state.work, update]
}

const won = (v: number) => `${Math.round(v).toLocaleString('ko-KR')}원`

/**
 * 내 검증 (13-69, D-063 — docs/FEATURE_PROPOSAL_2026-11-30.md ①②③): 결과 구역 탭 "내 검증". 손익분기 손님 수 · 현장 유동 세기 ·
 * 이 후보의 결정 노트. 기록은 조건 키마다 이 브라우저에만 저장되고 점수에는 쓰지 않는다. 보관한 후보는 보관함의 "결정 노트"에서 나란히 본다.
 */
export function VerifyKit({
  conditionKey,
  saved,
  onBrief,
  ai = null,
  stores = null,
}: {
  conditionKey: string
  /** 이 조건이 보관함에 있는지 — 없으면 "보관하면 나란히 볼 수 있어요" 안내 */
  saved: boolean
  /** ④ 입지 검토 요약 열기 */
  onBrief?: () => void
  /** 13-71 결정 노트 AI 초안 — 서버가 AI 를 광고할 때만(업종 코드·구 이름). 없으면 인터뷰는 "그대로 옮기기"만 */
  ai?: { bizCode: string; gu: string | null } | null
  /** ⑥ 직접 경쟁점 고르기 목록 — 반경 안 같은 업종 점포(가까운 순). 아직 없으면 직접 적기만 */
  stores?: NearbyStoresResponse['stores'] | null
}) {
  const [work, setWork] = useSiteWork(conditionKey)
  return (
    <section className="verify" aria-labelledby="verify-title">
      <div className="verify__head">
        <h2 id="verify-title" className="result__section-title">
          내 검증
        </h2>
        <p className="verify__lead">
          점수가 모르는 것을 직접 따져 보고 기록합니다. 이 브라우저에만 저장되고 서버로 보내지 않으며, 점수에는 쓰지 않습니다.
        </p>
      </div>
      <BreakEvenBlock value={work.breakEven} counts={work.counts} onChange={(breakEven) => setWork({ ...work, breakEven })} />
      <FlowCounter counts={work.counts} onChange={(counts) => setWork({ ...work, counts })} />
      <RivalsBlock rivals={work.rivals} stores={stores} onChange={(rivals) => setWork({ ...work, rivals })} />
      <ContractBlock value={work.contract} onChange={(contract) => setWork({ ...work, contract })} />
      <DecisionBlock value={work.decision} onChange={(decision) => setWork({ ...work, decision })}>
        <NoteInterview work={work} ai={ai} onApply={(fields) => setWork({ ...work, decision: { ...work.decision, ...fields } })} />
      </DecisionBlock>
      <p className="verify__foot">
        {saved
          ? '보관함 › 결정 노트에서 다른 후보와 나란히 볼 수 있어요.'
          : '결과 위의 "보관"으로 이 후보를 저장하면, 보관함 › 결정 노트에서 다른 후보와 나란히 볼 수 있어요.'}
      </p>
      {onBrief && (
        <div className="verify__brief">
          <button type="button" className="button button--secondary" onClick={onBrief}>
            입지 검토 요약 만들기
          </button>
          <span className="verify__brief-note">지원사업 신청·창업 상담에 가져갈 한 장 (참고용)</span>
        </div>
      )}
    </section>
  )
}

/** 숫자 칸: 쉼표를 지우고 읽는다. 비우면 null */
function NumberField({
  id,
  label,
  unit,
  value,
  scale = 1,
  onChange,
  hint,
}: {
  id: string
  label: string
  unit: string
  value: number | null
  /** 화면 단위 → 저장 단위(만원 → 원 = 10000) */
  scale?: number
  onChange: (v: number | null) => void
  hint?: string
}) {
  const shown = value === null ? '' : String(Math.round((value / scale) * 100) / 100)
  const [text, setText] = useState(shown)
  const [seen, setSeen] = useState(value)
  if (seen !== value) {
    setSeen(value)
    if (parse(text) !== value) setText(shown)
  }
  function parse(t: string): number | null {
    const v = Number(t.replace(/[,\s]/g, ''))
    return t.trim() === '' || !Number.isFinite(v) || v < 0 ? null : v * scale
  }
  return (
    <div className="verify__field">
      <label htmlFor={id} className="verify__label">
        {label}
      </label>
      <div className="verify__input-row">
        <input
          id={id}
          className="input verify__input"
          inputMode="decimal"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            onChange(parse(e.target.value))
          }}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        <span className="verify__unit">{unit}</span>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="verify__hint">
          {hint}
        </p>
      )}
    </div>
  )
}

/** ③ 손익분기 손님 수 — 사용자가 받은 조건만으로 계산한다(빈칸을 구 평균 임대료 등으로 채우지 않는다) */
function BreakEvenBlock({ value, counts, onChange }: { value: BreakEven; counts: readonly FlowCount[]; onChange: (v: BreakEven) => void }) {
  const id = useId()
  const result = breakEven(value)
  const set = (k: keyof BreakEven) => (v: number | null) => onChange({ ...value, [k]: v })
  const latest = counts[0]
  return (
    <section className="verify__block" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="verify__title">
        손익분기 — 하루 몇 명이 사야 버틸까
      </h3>
      <p className="verify__desc">실제로 받은 임대 조건과 내 운영비를 넣으세요. 매출을 예측하지 않고, 넣은 값으로만 계산합니다.</p>
      <div className="verify__grid">
        <NumberField id={`${id}-rent`} label="월세 + 관리비" unit="만원" scale={10000} value={value.rent} onChange={set('rent')} />
        <NumberField id={`${id}-other`} label="그 밖의 월 고정비" unit="만원" scale={10000} value={value.otherFixed} onChange={set('otherFixed')} hint="인건비·공과금·대출 이자 등" />
        <NumberField id={`${id}-price`} label="손님 한 명 평균 결제" unit="원" value={value.price} onChange={set('price')} />
        <NumberField id={`${id}-cost`} label="재료비·수수료 비율" unit="%" value={value.costRate} onChange={set('costRate')} hint="결제액 중 재료·배달·카드 수수료로 나가는 몫" />
        <NumberField id={`${id}-days`} label="한 달 영업일" unit="일" value={value.days} onChange={set('days')} />
      </div>
      <div className="verify__result" aria-live="polite">
        {result ? (
          <>
            <p className="verify__big">
              하루 <b>{result.perDay.toLocaleString('ko-KR')}명</b>
              <span className="verify__big-sub"> (한 달 {result.perMonth.toLocaleString('ko-KR')}명)</span>
            </p>
            <p className="verify__formula">
              월 고정비 {won(result.monthlyFixed)} ÷ 손님당 남는 돈 {won(result.perCustomer)} ÷ 월 {value.days}일
            </p>
            {latest && <p className="verify__compare">참고 — 현장에서 센 유동: {flowLine(latest)} 지나감(지나간 사람이 모두 손님은 아닙니다)</p>}
            <p className="verify__hint">보증금·권리금 같은 초기 비용은 여기에 넣지 않습니다. 세금·감가상각은 빠져 있어 실제보다 적게 나올 수 있어요.</p>
          </>
        ) : (
          <p className="verify__hint">월세, 평균 결제, 재료비 비율, 영업일을 넣으면 계산합니다.</p>
        )}
      </div>
    </section>
  )
}

const elapsedText = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** ② 현장 유동 세기 — 센 시간·인원 그대로 남긴다(하루치로 늘리지 않는다). 사진·얼굴 기록 없음 */
function FlowCounter({ counts, onChange }: { counts: readonly FlowCount[]; onChange: (c: FlowCount[]) => void }) {
  const id = useId()
  const [run, setRun] = useState<{ start: number; count: number } | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const plusRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!run) return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [run])
  const start = () => {
    const t = Date.now()
    setNow(t)
    setRun({ start: t, count: 0 })
    window.setTimeout(() => plusRef.current?.focus(), 0)
  }
  const finish = () => {
    if (!run) return
    const begin = new Date(run.start)
    const minutes = Math.max(1, Math.round((Date.now() - run.start) / 60000))
    const rec: FlowCount = {
      id: `${run.start.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      at: begin.toISOString(),
      minutes,
      count: run.count,
      day: dayOf(begin),
    }
    onChange([rec, ...counts].slice(0, FLOW_COUNTS_MAX))
    setRun(null)
  }
  return (
    <section className="verify__block" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="verify__title">
        현장 유동 세기 — 가게 앞을 지나간 사람
      </h3>
      <p className="verify__desc">
        후보지 앞에서 한 명 지날 때마다 누르세요. 다른 후보도 <b>같은 요일·같은 시각·같은 길이</b>로 세야 비교가 됩니다.
      </p>
      {run ? (
        <div className="verify__counter">
          <p className="verify__count" aria-live="polite">
            <b>{run.count.toLocaleString('ko-KR')}</b>명 · {elapsedText(now - run.start)}
          </p>
          <button ref={plusRef} type="button" className="verify__plus" onClick={() => setRun((r) => (r ? { ...r, count: r.count + 1 } : r))}>
            +1 지나감
          </button>
          <div className="verify__counter-actions">
            <button type="button" className="button button--ghost-fill" disabled={run.count === 0} onClick={() => setRun((r) => (r ? { ...r, count: Math.max(0, r.count - 1) } : r))}>
              −1 되돌리기
            </button>
            <button type="button" className="button button--primary" onClick={finish}>
              끝내고 저장
            </button>
            <button type="button" className="button button--ghost-fill" onClick={() => setRun(null)}>
              취소
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="button button--primary verify__start" onClick={start}>
          세기 시작
        </button>
      )}
      {counts.length > 0 && (
        <ul className="verify__records" aria-label="센 기록">
          {counts.map((c) => (
            <li key={c.id} className="verify__record">
              <span>{flowLine(c)} 지나감</span>
              <button
                type="button"
                className="link-button verify__remove"
                aria-label={`${flowLine(c)} 기록 지우기`}
                onClick={() => onChange(counts.filter((x) => x.id !== c.id))}
              >
                지우기
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="verify__hint">센 값은 그 시간의 관찰일 뿐 하루 유동이나 손님 수가 아닙니다. 날씨·행사에 따라 크게 달라집니다.</p>
    </section>
  )
}

const DECISION_FIELDS: { key: Exclude<keyof Decision, 'status'>; label: string; placeholder: string }[] = [
  { key: 'hypothesis', label: '내 가설', placeholder: '예: 평일 점심 직장인 테이크아웃이 주 손님일 것' },
  { key: 'changeIf', label: '판단을 바꿀 조건', placeholder: '예: 점심 30분 유동이 100명보다 적으면 보류' },
  { key: 'evidence', label: '확인한 근거', placeholder: '예: 11/30 평일 12시 30분 동안 142명, 건물주와 통화' },
  { key: 'next', label: '다음 행동', placeholder: '예: 주말 저녁에 한 번 더 세기, 관리비 다시 묻기' },
]

/** ① 이 후보의 결정 노트 — 상태는 사용자가 고른다(자동 순위 없음) */
function DecisionBlock({ value, onChange, children }: { value: Decision; onChange: (d: Decision) => void; children?: ReactNode }) {
  const id = useId()
  return (
    <section className="verify__block" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="verify__title">
        결정 노트 — 왜 이 자리인지, 무엇이 바뀌면 접을지
      </h3>
      <div className="verify__status" role="group" aria-label="이 후보의 상태">
        {(Object.keys(DECISION_STATUS_LABEL) as DecisionStatus[]).map((s) => (
          <button key={s} type="button" className="verify__status-btn" aria-pressed={value.status === s} onClick={() => onChange({ ...value, status: s })}>
            {DECISION_STATUS_LABEL[s]}
          </button>
        ))}
      </div>
      {children}
      {DECISION_FIELDS.map((f) => (
        <div key={f.key} className="verify__field">
          <label htmlFor={`${id}-${f.key}`} className="verify__label">
            {f.label}
          </label>
          <textarea
            id={`${id}-${f.key}`}
            className="input verify__text"
            rows={2}
            placeholder={f.placeholder}
            value={value[f.key]}
            onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
          />
        </div>
      ))}
    </section>
  )
}
