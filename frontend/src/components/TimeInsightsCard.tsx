import { useId, useState } from 'react'
import type { AnalyzeResponse, InsightsResponse } from '../api/schemas.ts'
import { businessHours, hoursShare, readMyBusiness, writeMyBusiness, type MyBusiness } from '../lib/siteWork.ts'
import { readTime } from '../lib/timeInsights.ts'
import { TIME_BANDS } from '../content/timeInsights.ts'
import { DataNote } from './DataNote.tsx'
import { StationRidershipBlock } from './StationRidershipBlock.tsx'
import './TimeInsightsCard.css'

const fmt = (v: number) => Math.round(v).toLocaleString('ko-KR')
const pct = (v: number) => `${(v * 100).toFixed(1)}%`

/**
 * 시간대·인구 카드 (R1 13-15): 구 단위 24시간 유입 미니 차트(피크 구간 강조) + 읽기 문장(lib/timeInsights) + 반경 인구 숫자 3개(엔진 고객성 raw).
 * 점수는 바꾸지 않는다. 자료 단위(구)·기준월을 밝힌다. 자료(/insights)가 없거나 받지 못했으면(이전 서버 404·오류) 카드를 그리지 않는다.
 * "겹친다/엇갈린다"는 엔진 시장성 raw 의 시간대 적합도로만 말한다(lib/timeInsights, Codex R1-1).
 */
export function TimeInsightsCard({ analysis, insights }: { analysis: AnalyzeResponse; insights: InsightsResponse | null }) {
  const { result } = analysis
  // ⑤ 내 영업시간(13-69, D-063): 이 브라우저에 저장한 내 가게 조건 — 그 시간 막대를 표시하고 구 하루 유입 중 비중을 적는다(점수와 무관)
  const [mine, setMineState] = useState<MyBusiness | null>(() => readMyBusiness())
  const setMine = (b: MyBusiness | null) => {
    setMineState(b)
    writeMyBusiness(b)
  }
  const market = result.지표[0]
  const marketRaw = market.raw as Readonly<Record<string, unknown>>
  const fit = typeof marketRaw.시간대_적합도 === 'number' && Number.isFinite(marketRaw.시간대_적합도) ? marketRaw.시간대_적합도 : null
  const reading = insights && insights.biz_code === result.meta.업종코드 ? readTime(insights, result.meta.업종, { fit, flags: market.flags }) : null
  if (!reading || !insights?.inflow) return null
  const inflow = insights.inflow
  const max = Math.max(...inflow.by_hour)
  const customer = result.지표[1].raw as Readonly<Record<string, unknown>>
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const target = num(customer.타겟연령_거주인구)
  const targetShare = num(customer.타겟연령_비중)
  const workers = num(customer.종사자수)
  const solo = num(customer['1인세대_비중'])
  const popBasis = typeof customer.인구_기준 === 'string' ? customer.인구_기준 : '행정동 전체'
  const peakHours = new Set(reading.inflowPeak.band.hours)
  const myHours = new Set(mine ? businessHours(mine) : [])
  const myShare = mine ? hoursShare(inflow.by_hour, mine) : null
  const shares = TIME_BANDS.map((b) => ({ b, v: b.hours.reduce((a, h) => a + (inflow.by_hour[h] ?? 0), 0) }))
  const total = shares.reduce((a, s) => a + s.v, 0)

  return (
    <section className="time-card" aria-labelledby="time-card-title">
      <div className="time-card__head">
        <h2 id="time-card-title" className="result__section-title">시간대와 사람</h2>
        <span className="time-card__meta">
          {inflow.gu_name} 하루 유입 {fmt(inflow.daily)}명 · 구 단위{inflow.as_of ? ` · ${inflow.as_of} 기준` : ''}
        </span>
      </div>
      <div className="time-card__body">
        <figure className="time-chart" aria-label={`${inflow.gu_name} 시간대별 유입`}>
          <svg className="time-chart__svg" viewBox="0 0 240 78" role="img" aria-hidden="true">
            <title>시간대별 유입</title>
            {inflow.by_hour.map((v, h) => {
              const height = max > 0 ? (v / max) * 56 : 0
              return (
                <rect
                  key={h}
                  className={`time-chart__bar${peakHours.has(h) ? ' time-chart__bar--peak' : ''}${myHours.has(h) ? ' time-chart__bar--mine' : ''}`}
                  x={h * 10 + 1}
                  y={60 - height}
                  width={8}
                  height={height}
                  rx={1.5}
                />
              )
            })}
            {[0, 6, 12, 18].map((h) => (
              <text key={h} className="time-chart__tick" x={h * 10 + 1} y={75}>
                {h}시
              </text>
            ))}
            {/* 내 영업시간: 막대 아래 가는 띠 */}
            {[...myHours].map((h) => (
              <rect key={`m${h}`} className="time-chart__mine" x={h * 10} y={62} width={10} height={3} />
            ))}
          </svg>
          <figcaption className="time-chart__bands">
            {shares.map(({ b, v }) => (
              <span key={b.key} className={`time-chart__band${b.key === reading.inflowPeak.band.key ? ' time-chart__band--peak' : ''}`}>
                {b.label} {total > 0 ? Math.round((v / total) * 100) : 0}%
              </span>
            ))}
          </figcaption>
        </figure>
        <div className="time-card__text">
          {/* v0.4.1: 읽기 문장은 괄호 설명을 뗀 짧은 문장, 설명은 아래 "자료 안내" */}
          {reading.plain.map((line) => (
            <p key={line} className="time-card__line">
              {line}
            </p>
          ))}
          <MyHours value={mine} share={myShare} gu={inflow.gu_name} onChange={setMine} />
          <dl className="time-card__pop">
            {target !== null && (
              <div>
                <dt>주요 손님층 연령 거주</dt>
                <dd>
                  {fmt(target)}명{targetShare !== null && <span className="time-card__pop-sub"> · {pct(targetShare)}</span>}
                </dd>
              </div>
            )}
            {workers !== null && (
              <div>
                <dt>주변 직장인</dt>
                <dd>{fmt(workers)}명</dd>
              </div>
            )}
            {solo !== null && (
              <div>
                <dt>1인 세대 비중</dt>
                <dd>{pct(solo)}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
      <DataNote>
        {reading.detail && <p>{reading.detail}</p>}
        <p className="time-card__note">
          인구는 {popBasis} 기준(엔진 고객성 자료), 유입은 구 단위 생활이동 자료입니다. 점수에는 이미 반영된 값이며 여기서 점수를 더하지 않습니다.
          {insights.hours_profile_note && ` ${insights.hours_profile_note}`}
        </p>
      </DataNote>
      {insights.station && <StationRidershipBlock station={insights.station} />}
    </section>
  )
}

const HOURS = Array.from({ length: 24 }, (_, h) => h)

/** ⑤ 내 영업시간 — 고르면 그 시간 막대를 표시하고 구 하루 유입 중 비중을 적는다. 저장은 이 브라우저에만(lib/siteWork) */
function MyHours({
  value,
  share,
  gu,
  onChange,
}: {
  value: MyBusiness | null
  share: number | null
  gu: string
  onChange: (b: MyBusiness | null) => void
}) {
  const id = useId()
  const [open, setOpen] = useState(value?.open ?? 11)
  const [close, setClose] = useState(value?.close ?? 21)
  return (
    <div className="my-hours" role="group" aria-labelledby={`${id}-title`}>
      <p id={`${id}-title`} className="my-hours__title">
        내 영업시간
      </p>
      <div className="my-hours__row">
        <label className="visually-hidden" htmlFor={`${id}-open`}>
          여는 시각
        </label>
        <select id={`${id}-open`} className="select my-hours__select" value={open} onChange={(e) => setOpen(Number(e.target.value))}>
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {h}시
            </option>
          ))}
        </select>
        <span aria-hidden="true">~</span>
        <label className="visually-hidden" htmlFor={`${id}-close`}>
          닫는 시각
        </label>
        <select id={`${id}-close`} className="select my-hours__select" value={close} onChange={(e) => setClose(Number(e.target.value))}>
          {HOURS.map((h) => (
            <option key={h + 1} value={h + 1}>
              {h + 1}시
            </option>
          ))}
        </select>
        <button type="button" className="button button--secondary" disabled={open === close % 24} onClick={() => onChange({ open, close })}>
          적용
        </button>
        {value && (
          <button type="button" className="link-button" onClick={() => onChange(null)}>
            지우기
          </button>
        )}
      </div>
      <p className="my-hours__line" aria-live="polite">
        {value
          ? share !== null
            ? `${value.open}~${value.close}시에 ${gu} 하루 유입의 ${Math.round(share * 100)}%가 있어요 (구 단위 자료 · 점수와 무관)`
            : `${value.open}~${value.close}시로 표시했어요`
          : '여는 시각과 닫는 시각을 고르면, 그 시간에 사람이 얼마나 몰리는지 그래프에 표시합니다.'}
      </p>
    </div>
  )
}
