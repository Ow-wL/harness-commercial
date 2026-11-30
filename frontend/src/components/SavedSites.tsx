import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { contractIds } from '../content/contractChecks.ts'
import { FIELD_CHECK_COUNT } from '../content/fieldChecks.ts'
import { dataVersionLabel } from '../lib/dataVersion.ts'
import { doneCount, readFieldNotes } from '../lib/fieldNotes.ts'
import { formatRadius, formatScore } from '../lib/format.ts'
import { gradeLabel, gradeOf } from '../lib/grade.ts'
import type { SavedSite } from '../lib/savedSites.ts'
import { breakEven, contractSummary, DECISION_STATUS_LABEL, flowLine, hasDecision, readSiteWork, rivalSummary } from '../lib/siteWork.ts'
import { Icon } from './Icon.tsx'
import './SavedSites.css'

const FOCUSABLE = 'button, [href], textarea, input, [tabindex]:not([tabindex="-1"])'

/**
 * 후보 보관함 (계획 1-2, 12-25): 조건 바 버튼 → 모달. 항목마다 조건 · **저장 당시 결과**(스냅샷, 그때의 데이터 묶음·엔진·저장일) ·
 * 현장 확인 진행 · 메모 · "같은 조건으로 다시 분석"(지금 서버의 새 결과 — 스냅샷을 다시 보여 주지 않는다) · 삭제.
 * 지도 영역 밖(헤더)이라 지도 SDK가 실패해도 열린다. 열고 닫아도 분석·비교 상태는 그대로다(다시 분석을 누르기 전까지).
 */
export function SavedSites({
  sites,
  onReanalyze,
  onMemo,
  onRemove,
}: {
  sites: readonly SavedSite[]
  onReanalyze: (site: SavedSite) => void
  onMemo: (id: string, memo: string) => void
  onRemove: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (wasOpen.current && !open) buttonRef.current?.focus()
    wasOpen.current = open
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="bar__updates bar__saved"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`보관함 ${sites.length}곳`}
        title="후보 보관함"
        onClick={() => setOpen(true)}
      >
        <Icon name="bookmark" size={20} />
        <span className="bar__updates-label" aria-hidden="true">
          보관함
        </span>
        {sites.length > 0 && (
          <span className="bar__saved-count" aria-hidden="true">
            {sites.length}
          </span>
        )}
      </button>
      {open &&
        createPortal(
          <SavedDialog
            sites={sites}
            onClose={() => setOpen(false)}
            onReanalyze={(site) => {
              setOpen(false)
              onReanalyze(site)
            }}
            onMemo={onMemo}
            onRemove={onRemove}
          />,
          document.body,
        )}
    </>
  )
}

function SavedDialog({
  sites,
  onClose,
  onReanalyze,
  onMemo,
  onRemove,
}: {
  sites: readonly SavedSite[]
  onClose: () => void
  onReanalyze: (site: SavedSite) => void
  onMemo: (id: string, memo: string) => void
  onRemove: (id: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  // ① 결정 노트(13-69): 보관한 후보를 열로 두고 내 기록(lib/siteWork)을 나란히 — 목록과 표 중 하나를 본다
  const [view, setView] = useState<'list' | 'table'>('list')
  useEffect(() => {
    ref.current?.focus()
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !ref.current) return
    const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === ref.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="updates-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        className="updates saved"
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-title"
        aria-describedby="saved-lead"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <header className="updates__head">
          <h2 id="saved-title" className="updates__title">
            후보 보관함
          </h2>
          <button type="button" className="updates__close" aria-label="보관함 닫기" onClick={onClose}>
            <Icon name="x" size={20} />
          </button>
        </header>
        <div className="updates__body">
          <p id="saved-lead" className="updates__current">
            이 브라우저에만 최대 3곳을 저장합니다. 저장 당시 결과는 그때 서버의 값이고, 다시 분석하면 지금 데이터 묶음·엔진으로 새로
            계산합니다.
          </p>
          {sites.length > 0 && (
            <div className="saved__views" role="group" aria-label="보관함 보기">
              <button type="button" className="saved__view" aria-pressed={view === 'list'} onClick={() => setView('list')}>
                후보 목록
              </button>
              <button type="button" className="saved__view" aria-pressed={view === 'table'} onClick={() => setView('table')}>
                결정 노트
              </button>
            </div>
          )}
          {sites.length === 0 ? (
            <p className="saved__empty">아직 보관한 후보가 없습니다. 분석 결과 위의 &quot;보관&quot;으로 저장하세요.</p>
          ) : view === 'table' ? (
            <DecisionTable sites={sites} onReanalyze={onReanalyze} />
          ) : (
            <ol className="saved__list">
              {sites.map((site) => (
                <SavedItem key={site.id} site={site} onReanalyze={onReanalyze} onMemo={onMemo} onRemove={onRemove} />
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}

const savedDate = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

function SavedItem({
  site,
  onReanalyze,
  onMemo,
  onRemove,
}: {
  site: SavedSite
  onReanalyze: (site: SavedSite) => void
  onMemo: (id: string, memo: string) => void
  onRemove: (id: string) => void
}) {
  const titleId = `saved-${site.id}-title`
  const memoId = `saved-${site.id}-memo`
  const notes = readFieldNotes(site.key)
  const done = doneCount(notes, Object.keys(notes))
  const { overall, perspectives, stores, gaps, locationName, conclusion, regulated, rank, support } = site.snapshot
  const grade = gradeOf(overall)
  const radius = site.conditions.radius ?? 500
  return (
    <li className="saved__item">
      <article aria-labelledby={titleId}>
        <h3 id={titleId} className="saved__item-title">
          {locationName} · {site.conditions.bizName} · 반경 {formatRadius(radius)}
        </h3>
        <p className="saved__snapshot">
          <span className="saved__snapshot-label">저장 당시 결과</span>
          <span className="saved__score">{overall === null ? '산출 불가' : formatScore(overall)}</span>
          {grade && <span className={`grade grade--${grade}`}>{gradeLabel(overall)}</span>}
          {regulated && <span className="saved__reg">규제 확인 필요</span>}
          <span className="saved__meta">
            {savedDate(site.savedAt)} 저장 · {site.versions.data ? dataVersionLabel(site.versions.data) : '데이터 묶음 모름'} · 엔진{' '}
            {site.versions.engine}
          </span>
        </p>
        <p className="saved__perspectives">
          {perspectives.map((p) => (
            <span key={p.key} className="saved__perspective">
              {p.label} {p.score === null ? '미산출' : formatScore(p.score)}
            </span>
          ))}
          <span className="saved__perspective">같은 업종 {stores.toLocaleString('ko-KR')}곳</span>
        </p>
        {conclusion && <p className="saved__conclusion">{conclusion}</p>}
        {rank && rank.top.length > 0 && (
          <p className="saved__rank">
            점수가 높은 업종 · {rank.top.map((t) => `${t.name} ${t.overall === null ? '산출 불가' : formatScore(t.overall)}`).join(' · ')}
            {rank.current !== null && ` · 이 업종은 ${rank.count}개 중 ${rank.current}번째`}
          </p>
        )}
        {support && support.length > 0 && <p className="saved__rank">저장 당시 조건에 맞는 지원사업 · {support.join(' · ')}</p>}
        {gaps.length > 0 && <p className="saved__gaps">확인 필요 · {gaps.join(' · ')}</p>}
        <p className="saved__progress">
          현장 확인 {done}/{FIELD_CHECK_COUNT} 확인함
          <span className="saved__coords">
            {' '}
            · 좌표 {site.conditions.lat}, {site.conditions.lng}
          </span>
        </p>
        <label className="visually-hidden" htmlFor={memoId}>
          {locationName} 메모
        </label>
        <textarea
          id={memoId}
          className="input saved__memo"
          rows={2}
          placeholder="메모 (이 브라우저에만 저장)"
          value={site.memo}
          onChange={(e) => onMemo(site.id, e.target.value)}
        />
        <div className="saved__actions">
          <button type="button" className="button button--primary" onClick={() => onReanalyze(site)}>
            같은 조건으로 다시 분석
          </button>
          <button type="button" className="button button--ghost-fill" onClick={() => onRemove(site.id)}>
            삭제
          </button>
        </div>
      </article>
    </li>
  )
}

/**
 * ① 결정 노트 표 (13-69, D-063): 보관한 후보가 열, 행은 내 기록. 점수는 맨 위에 "저장 당시 · 참고"로만 두고 자동 순위·완료율 점수는 두지 않는다.
 * 기록은 각 후보의 결과 "내 검증" 구역에서 쓴다(여기는 읽기만).
 */
function DecisionTable({ sites, onReanalyze }: { sites: readonly SavedSite[]; onReanalyze: (site: SavedSite) => void }) {
  const works = sites.map((s) => readSiteWork(s.key))
  const cell = (t: string) => (t.trim() === '' ? <span className="saved__blank">—</span> : t)
  const rows: { head: string; render: (i: number) => ReactNode }[] = [
    {
      head: '종합 (저장 당시 · 참고)',
      render: (i) => {
        const o = sites[i]!.snapshot.overall
        return o === null ? '산출 불가' : formatScore(o)
      },
    },
    { head: '상태', render: (i) => (hasDecision(works[i]!.decision) ? DECISION_STATUS_LABEL[works[i]!.decision.status] : cell('')) },
    { head: '내 가설', render: (i) => cell(works[i]!.decision.hypothesis) },
    { head: '판단을 바꿀 조건', render: (i) => cell(works[i]!.decision.changeIf) },
    { head: '확인한 근거', render: (i) => cell(works[i]!.decision.evidence) },
    { head: '다음 행동', render: (i) => cell(works[i]!.decision.next) },
    {
      head: '손익분기 하루 손님',
      render: (i) => {
        const r = breakEven(works[i]!.breakEven)
        return r ? `${r.perDay.toLocaleString('ko-KR')}명` : cell('')
      },
    },
    {
      head: '현장 유동 (직접 셈)',
      render: (i) => {
        const c = works[i]!.counts
        return c.length === 0 ? cell('') : c.slice(0, 3).map((x) => <span key={x.id} className="saved__flow">{flowLine(x)}</span>)
      },
    },
    {
      head: '직접 경쟁점',
      render: (i) => {
        const s = rivalSummary(works[i]!.rivals)
        return s.count ? `${s.count}곳 · 가 봄 ${s.visited}곳` : cell('')
      },
    },
    {
      head: '계약 전 확인',
      render: (i) => {
        const s = contractSummary(works[i]!.contract, contractIds())
        return s.ok || s.issue ? `확인 ${s.ok}/${s.total}${s.issue ? ` · 문제 ${s.issue}` : ''}` : cell('')
      },
    },
    {
      head: '현장 확인',
      render: (i) => {
        const notes = readFieldNotes(sites[i]!.key)
        return `${doneCount(notes, Object.keys(notes))}/${FIELD_CHECK_COUNT} 확인함`
      },
    },
  ]
  return (
    <div className="saved__table-wrap">
      <p className="saved__table-lead">
        후보마다 결과의 &quot;내 검증&quot;에서 적은 기록입니다. 점수로 순위를 매기지 않습니다 — 같은 요일·시각에 센 유동끼리 견주세요.
      </p>
      <div className="table-scroll">
        <table className="data-table saved__table">
          <caption className="visually-hidden">보관한 후보 결정 노트</caption>
          <thead>
            <tr>
              <th scope="col">항목</th>
              {sites.map((s) => (
                <th key={s.id} scope="col">
                  {s.snapshot.locationName}
                  <span className="saved__table-sub">
                    {s.conditions.bizName} · {formatRadius(s.conditions.radius ?? 500)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.head}>
                <th scope="row">{r.head}</th>
                {sites.map((s, i) => (
                  <td key={s.id}>{r.render(i)}</td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">기록 쓰기</th>
              {sites.map((s) => (
                <td key={s.id}>
                  <button type="button" className="link-button" onClick={() => onReanalyze(s)}>
                    이 후보 열기
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
