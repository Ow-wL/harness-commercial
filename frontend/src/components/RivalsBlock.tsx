import { useId, useState } from 'react'
import type { NearbyStoresResponse } from '../api/schemas.ts'
import { formatDistance, storeName } from '../lib/format.ts'
import { RIVALS_MAX, rivalSummary, todayIso, type Rival } from '../lib/siteWork.ts'

type Store = NearbyStoresResponse['stores'][number]
/** 고르기 목록에 보이는 가까운 점포 수 */
const PICK_LIMIT = 30

const newId = () => `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/**
 * ⑥ 직접 경쟁점 (13-72, D-066): 반경 안 같은 업종 점포 목록에서 고르거나(가까운 순) 목록 밖 비슷한 가게를 직접 적어, 곳마다 가 봤는지 ·
 * 가격대 · 손님 몰리는 때 · 메모. 이 브라우저에만 저장되고 점수·경쟁성 계산에는 쓰지 않는다.
 */
export function RivalsBlock({ rivals, stores, onChange }: { rivals: Rival[]; stores: readonly Store[] | null; onChange: (r: Rival[]) => void }) {
  const id = useId()
  const [pick, setPick] = useState('')
  const [typed, setTyped] = useState('')
  const full = rivals.length >= RIVALS_MAX
  const chosen = new Set(rivals.map((r) => r.storeId).filter(Boolean))
  const options = (stores ?? []).filter((s) => !chosen.has(s.id)).slice(0, PICK_LIMIT)
  const sum = rivalSummary(rivals)

  const add = (r: Omit<Rival, 'id' | 'visited' | 'visitedAt' | 'price' | 'busy' | 'memo'>) =>
    onChange([...rivals, { ...r, id: newId(), visited: false, visitedAt: null, price: '', busy: '', memo: '' }])
  const update = (rid: string, patch: Partial<Rival>) => onChange(rivals.map((r) => (r.id === rid ? { ...r, ...patch } : r)))

  return (
    <section className="verify__block" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="verify__title">
        직접 경쟁점 — 누구와 겨룰지
      </h3>
      <p className="verify__desc">
        가까운 같은 업종 점포에서 고르거나, 목록에 없는 비슷한 가게는 이름을 적으세요. 가 본 뒤 가격대·손님이 몰리는 때를 적어 두면 내
        가게의 가격·메뉴를 정할 때 씁니다. 이 기록은 점수에 쓰지 않아요.
      </p>
      <p className="verify__hint">이 브라우저에 저장됩니다. 점주·직원·손님의 이름, 개인 연락처, 확인하지 않은 소문은 적지 마세요.</p>
      {!full && (
        <div className="rivals__add">
          {stores && stores.length > 0 && (
            <div className="rivals__add-row">
              <label htmlFor={`${id}-pick`} className="verify__label">
                주변 점포에서 고르기
              </label>
              <div className="verify__input-row">
                <select id={`${id}-pick`} className="input rivals__select" value={pick} onChange={(e) => setPick(e.target.value)}>
                  <option value="">가까운 순으로 고르기</option>
                  {options.map((s) => (
                    <option key={s.id} value={s.id}>
                      {storeName(s)} · 직선 {formatDistance(s.distance_m)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="button button--secondary"
                  disabled={!pick}
                  onClick={() => {
                    const s = (stores ?? []).find((x) => x.id === pick)
                    if (!s) return
                    add({ storeId: s.id, name: storeName(s), distanceM: s.distance_m })
                    setPick('')
                  }}
                >
                  넣기
                </button>
              </div>
            </div>
          )}
          <div className="rivals__add-row">
            <label htmlFor={`${id}-typed`} className="verify__label">
              직접 적기
            </label>
            <form
              className="verify__input-row"
              onSubmit={(e) => {
                e.preventDefault()
                const name = typed.trim()
                if (!name) return
                add({ storeId: null, name: name.slice(0, 60), distanceM: null })
                setTyped('')
              }}
            >
              <input
                id={`${id}-typed`}
                className="input rivals__typed"
                value={typed}
                maxLength={60}
                placeholder="예: 길 건너 프랜차이즈 카페"
                onChange={(e) => setTyped(e.target.value)}
              />
              <button type="submit" className="button button--secondary" disabled={!typed.trim()}>
                넣기
              </button>
            </form>
          </div>
        </div>
      )}
      {full && <p className="verify__hint">{RIVALS_MAX}곳까지 넣을 수 있어요. 지운 뒤 다시 넣으세요.</p>}
      {rivals.length > 0 && (
        <>
          <p className="verify__hint">
            직접 경쟁점 {sum.count}곳 · 가 봄 {sum.visited}곳
          </p>
          <ul className="rivals__list" aria-label="직접 경쟁점">
            {rivals.map((r) => (
              <li key={r.id} className="rivals__item">
                <div className="rivals__head">
                  <span className="rivals__name">
                    {r.name}
                    {r.distanceM !== null && <span className="rivals__dist"> · 직선 {formatDistance(r.distanceM)}</span>}
                    {r.storeId === null && <span className="rivals__dist"> · 직접 적음</span>}
                  </span>
                  <label className="rivals__visited">
                    <input
                      type="checkbox"
                      checked={r.visited}
                      onChange={(e) => update(r.id, { visited: e.target.checked, visitedAt: e.target.checked ? todayIso() : null })}
                    />
                    가 봤음{r.visitedAt && ` (${r.visitedAt.slice(5).replace('-', '.')})`}
                  </label>
                  <button type="button" className="button button--ghost-fill verify__remove" aria-label={`${r.name} 지우기`} onClick={() => onChange(rivals.filter((x) => x.id !== r.id))}>
                    지우기
                  </button>
                </div>
                <div className="rivals__fields">
                  {(
                    [
                      ['price', '가격대', '예: 아메리카노 3,000원대'],
                      ['busy', '손님이 몰리는 때', '예: 11/30(월) 12~13시 줄 섬'],
                      ['memo', '메모', '예: 좌석 20석, 배달 많음'],
                    ] as const
                  ).map(([key, label, ph]) => (
                    <div key={key} className="verify__field">
                      <label htmlFor={`${id}-${r.id}-${key}`} className="rivals__label">
                        {label}
                      </label>
                      <input
                        id={`${id}-${r.id}-${key}`}
                        className="input"
                        value={r[key]}
                        maxLength={300}
                        placeholder={ph}
                        onChange={(e) => update(r.id, { [key]: e.target.value })}
                      />
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
