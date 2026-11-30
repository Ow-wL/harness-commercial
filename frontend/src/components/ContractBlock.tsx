import { useId } from 'react'
import { CONTRACT_ITEMS, CONTRACT_NOTICE, contractIds } from '../content/contractChecks.ts'
import { CONTRACT_STATUS_LABEL, contractSummary, setContractStatus, type ContractCheck, type ContractStatus } from '../lib/siteWork.ts'

const STATUSES = Object.keys(CONTRACT_STATUS_LABEL) as ContractStatus[]
const dateText = (iso: string) => iso.slice(5).replace('-', '.')

/**
 * ⑦ 계약 전 확인 기록 (13-72, D-066): 항목마다 미확인 · 확인함 · 문제 있음 + 메모 + 상태를 바꾼 날. 진행은 "확인 N/전체 · 문제 M"만 —
 * 완료율 점수·계약 권유는 없다. 법률 판단을 하지 않고 확인할 곳만 안내한다.
 */
export function ContractBlock({ value, onChange }: { value: Record<string, ContractCheck>; onChange: (v: Record<string, ContractCheck>) => void }) {
  const id = useId()
  const sum = contractSummary(value, contractIds())
  return (
    <section className="verify__block" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="verify__title">
        계약 전 확인 — 계약금을 내기 전에
      </h3>
      <p className="verify__desc">{CONTRACT_NOTICE}</p>
      <p className="verify__hint" aria-live="polite">
        확인 {sum.ok}/{sum.total}
        {sum.issue > 0 && ` · 문제 있음 ${sum.issue}`}
      </p>
      <ol className="contract__list">
        {CONTRACT_ITEMS.map((item) => {
          const c = value[item.id] ?? { status: 'unknown' as const, memo: '', at: null }
          return (
            <li key={item.id} className={`contract__item contract__item--${c.status}`}>
              <p className="contract__title" id={`${id}-${item.id}`}>
                {item.title}
              </p>
              <p className="contract__where">확인할 곳: {item.where}</p>
              <div className="contract__row">
                <div className="verify__status" role="group" aria-labelledby={`${id}-${item.id}`}>
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="verify__status-btn"
                      aria-pressed={c.status === s}
                      onClick={() => onChange({ ...value, [item.id]: setContractStatus(c, s) })}
                    >
                      {CONTRACT_STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
                {c.at && <span className="contract__date">{dateText(c.at)} 표시</span>}
              </div>
              <label htmlFor={`${id}-${item.id}-memo`} className="visually-hidden">
                {item.title} 메모
              </label>
              <input
                id={`${id}-${item.id}-memo`}
                className="input contract__memo"
                value={c.memo}
                maxLength={300}
                placeholder="메모 (예: 11/30 구청 위생과 통화 — 가능)"
                onChange={(e) => onChange({ ...value, [item.id]: { ...c, memo: e.target.value } })}
              />
            </li>
          )
        })}
      </ol>
    </section>
  )
}
