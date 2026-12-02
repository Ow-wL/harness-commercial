import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import type { BusinessCatalog } from '../api/schemas.ts'
import { pickSections, searchBusinesses, type PickItem } from '../lib/businessSearch.ts'
import { storeGlyphFor } from '../lib/storeIcons.ts'
import { Icon } from './Icon.tsx'
import { StoreGlyphIcon } from './StoreGlyphIcon.tsx'
import './BusinessPicker.css'

/** 분야를 눌러 움직이는 동안 생기는 스크롤 이벤트로 강조가 바뀌지 않게 하는 시간(ms) */
const JUMP_HOLD_MS = 300
const holdEnd = () => Date.now() + JUMP_HOLD_MS

/**
 * 업종 고르기 (13-73, D-067, DESIGN.md §35 — 시안 C + 검색창): 위에 검색창, 왼쪽에 분야, 오른쪽에 전체 목록. 분야를 누르면 목록이 그 자리로
 * 움직이고, 목록을 내리면 지금 보는 분야가 강조된다. 검색어가 있으면 두 칸 대신 찾은 업종만. 스크롤은 패널 하나(안쪽 스크롤 없음) — 머리·검색·분야는 붙어 있다.
 */
export function BusinessPicker({
  catalog,
  bizCode,
  disabled,
  head,
  onChange,
}: {
  catalog: BusinessCatalog
  bizCode: string | null
  disabled: boolean
  /** 뒤로 버튼과 제목 — 검색창과 함께 위에 붙는다 */
  head: ReactNode
  onChange: (code: string) => void
}) {
  const id = useId()
  const sections = useMemo(() => pickSections(catalog), [catalog])
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(() => sections.find((s) => s.items.some((i) => i.code === bizCode))?.id ?? sections[0]?.id)
  const rootRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const holdUntil = useRef(0)
  const hits = searchBusinesses(sections, query)
  const total = sections.reduce((n, s) => n + s.items.length, 0)

  // 열 때: 고른 업종이 있으면 그 자리를 보이고, 마우스 기기에서는 검색창에 포커스(터치 기기는 자판이 목록을 가리므로 목록 쪽에)
  useEffect(() => {
    const root = rootRef.current
    const chosen = root?.querySelector<HTMLElement>('[aria-pressed="true"]')
    chosen?.closest('section')?.scrollIntoView?.({ block: 'start' })
    holdUntil.current = holdEnd()
    if (chosen) chosen.focus({ preventScroll: true })
    else if (window.matchMedia?.('(pointer: coarse)').matches) root?.querySelector<HTMLElement>('.biz-picker__tab')?.focus({ preventScroll: true })
    else searchRef.current?.focus({ preventScroll: true })
  }, [])

  // 목록을 내리면 붙어 있는 머리 바로 아래의 분야를 강조한다. 끝까지 내리면 마지막 분야
  const searching = hits !== null
  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.workspace__panel')
    if (!root || !scroller || searching) return
    const onScroll = () => {
      if (Date.now() < holdUntil.current) return
      const els = [...root.querySelectorAll<HTMLElement>('[data-category]')]
      const line = (topRef.current?.getBoundingClientRect().bottom ?? 0) + 24
      const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
      const now = atEnd ? els.at(-1) : els.filter((el) => el.getBoundingClientRect().top <= line).at(-1)
      if (now?.dataset.category) setActive(now.dataset.category)
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => scroller.removeEventListener('scroll', onScroll)
  }, [searching])

  const jump = (category: string) => {
    holdUntil.current = holdEnd()
    setActive(category)
    rootRef.current?.querySelector(`[data-category="${category}"]`)?.scrollIntoView?.({ block: 'start' })
  }

  const row = (item: PickItem, why?: string) => (
    <li key={item.code}>
      <button
        type="button"
        className="biz-picker__item"
        aria-pressed={item.code === bizCode}
        aria-label={item.name}
        aria-describedby={why ? `${id}-${item.code}` : undefined}
        disabled={disabled}
        onClick={() => onChange(item.code)}
      >
        <StoreGlyphIcon glyph={storeGlyphFor(item.code)} size={24} />
        <span className="biz-picker__text">
          <span className="biz-picker__name">{item.name}</span>
          {why && (
            <span id={`${id}-${item.code}`} className="biz-picker__why">
              {why}
            </span>
          )}
        </span>
        {item.code === bizCode && <Icon name="check" size={20} />}
      </button>
    </li>
  )

  return (
    <div ref={rootRef} className="biz-picker">
      <div ref={topRef} className="biz-picker__top">
        {head}
        <div className="biz-picker__search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            ref={searchRef}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="업종 검색"
            placeholder="업종 검색 (예: 커피, 호프)"
            value={query}
            disabled={disabled}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="biz-picker__clear"
              aria-label="검색어 지우기"
              onClick={() => {
                setQuery('')
                searchRef.current?.focus()
              }}
            >
              <Icon name="x" size={20} />
            </button>
          )}
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {hits ? `찾은 업종 ${hits.length}개` : ''}
      </p>
      {hits ? (
        hits.length > 0 ? (
          <ul className="biz-picker__list biz-picker__hits" aria-label="찾은 업종">
            {hits.map((h) => row(h, h.why))}
          </ul>
        ) : (
          <p className="biz-picker__none">
            "{query.trim()}"에 맞는 업종이 없습니다. 지금은 {total}개 업종만 분석할 수 있어요.
          </p>
        )
      ) : (
        <div className="biz-picker__columns">
          <nav className="biz-picker__tabs" aria-label="업종 분야">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                className="biz-picker__tab"
                aria-current={s.id === active ? 'true' : undefined}
                onClick={() => jump(s.id)}
              >
                {s.name}
              </button>
            ))}
          </nav>
          <div className="biz-picker__sections">
            {sections.map((s) => (
              <section key={s.id} className="biz-picker__section" data-category={s.id} data-active={s.id === active || undefined} aria-label={s.name}>
                <h3 className="biz-picker__category">{s.name}</h3>
                <ul className="biz-picker__list">{s.items.map((i) => row(i))}</ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
