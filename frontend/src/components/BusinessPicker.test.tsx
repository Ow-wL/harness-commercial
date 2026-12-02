import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { BusinessCatalog } from '../api/schemas.ts'
import { BUSINESS_CATEGORIES } from '../content/businessCategories.ts'
import { pickSections, searchBusinesses } from '../lib/businessSearch.ts'
import { STORE_GLYPH_BY_CODE } from '../lib/storeIcons.ts'
import { BusinessPicker } from './BusinessPicker.tsx'

const item = (code: string, name: string) => ({ code, name, group: 'C_목적방문형' as const })
const CATALOG = {
  total: 8,
  groups: [
    {
      code: 'C_목적방문형',
      name: '목적방문형',
      businesses: [
        item('I21201', '카페'),
        item('I20201', '중국집'),
        item('I21103', '생맥주 전문'),
        item('I21104', '요리 주점'),
        item('G20404', '슈퍼마켓'),
        item('R10202', '독서실/스터디 카페'),
        item('R10407', '노래방'),
        item('X99999', '새 업종'),
      ],
    },
  ],
} as unknown as BusinessCatalog
const sections = pickSections(CATALOG)
const find = (q: string) => searchBusinesses(sections, q)?.map((h) => h.name)

const show = (bizCode: string | null = null) => {
  const onChange = vi.fn()
  render(<BusinessPicker catalog={CATALOG} bizCode={bizCode} disabled={false} head={<h2>업종 고르기</h2>} onChange={onChange} />)
  return onChange
}

describe('업종 분야·검색 (13-73, D-067)', () => {
  it('분야 표는 엔진 29업종을 한 번씩만 담는다', () => {
    const codes = BUSINESS_CATEGORIES.flatMap((c) => c.items.map((i) => i.code))
    expect([...codes].sort()).toEqual(Object.keys(STORE_GLYPH_BY_CODE).sort())
  })

  it('서버 목록에 있는 업종만 빠짐없이 — 표에 없는 코드는 "그 밖", 빈 분야는 없다', () => {
    expect(sections.map((s) => s.name)).toEqual(['카페·디저트', '식당', '술집', '생활 가게', '배움·운동', '놀이', '그 밖'])
    expect(sections.flatMap((s) => s.items)).toHaveLength(8)
  })

  it('이름·다른 이름·분야·초성으로 찾고, 이름이 맞은 것이 먼저다', () => {
    expect(find('카페')).toEqual(['카페', '독서실/스터디 카페'])
    expect(find('커피')).toEqual(['카페'])
    expect(find('호프')).toEqual(['생맥주 전문'])
    expect(find('술집')).toEqual(['생맥주 전문', '요리 주점'])
    expect(find('스터디카페')).toEqual(['독서실/스터디 카페'])
    expect(find('ㄴㄹㅂ')).toEqual(['노래방'])
    expect(find('  ')).toBeUndefined()
  })

  it('분석하지 않는 업종을 비슷한 업종으로 잇지 않는다', () => {
    for (const q of ['꽃집', '헬스장', '빨래방', '병원']) expect(find(q)).toEqual([])
  })
})

describe('업종 고르기 화면 (시안 C + 검색창)', () => {
  it('분야를 누르면 그 분야가 강조되고, 업종을 누르면 코드를 넘긴다. 엔진 그룹 이름은 보이지 않는다', () => {
    const onChange = show()
    const tabs = screen.getByRole('navigation', { name: '업종 분야' })
    expect(within(tabs).getByRole('button', { name: '카페·디저트' })).toHaveAttribute('aria-current', 'true')
    fireEvent.click(within(tabs).getByRole('button', { name: '놀이' }))
    expect(within(tabs).getByRole('button', { name: '놀이' })).toHaveAttribute('aria-current', 'true')
    expect(within(tabs).getByRole('button', { name: '카페·디저트' })).not.toHaveAttribute('aria-current')
    expect(screen.queryByText(/목적방문형/)).not.toBeInTheDocument()
    fireEvent.click(within(screen.getByRole('region', { name: '놀이' })).getByRole('button', { name: '노래방' }))
    expect(onChange).toHaveBeenCalledWith('R10407')
  })

  it('검색하면 찾은 업종만, 지우면 전체 목록. 없으면 분석하는 업종 수를 알린다', () => {
    const onChange = show()
    const box = screen.getByRole('textbox', { name: '업종 검색' })
    fireEvent.change(box, { target: { value: '마트' } })
    expect(screen.queryByRole('navigation', { name: '업종 분야' })).not.toBeInTheDocument()
    const hit = within(screen.getByRole('list', { name: '찾은 업종' })).getByRole('button', { name: '슈퍼마켓' })
    expect(hit).toHaveAccessibleDescription('마트 · 생활 가게')
    fireEvent.change(box, { target: { value: '꽃집' } })
    expect(screen.getByText(/"꽃집"에 맞는 업종이 없습니다. 지금은 8개 업종만/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '검색어 지우기' }))
    expect(box).toHaveValue('')
    expect(box).toHaveFocus()
    expect(screen.getByRole('navigation', { name: '업종 분야' })).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('이미 고른 업종이 있으면 그 업종이 눌린 상태로 포커스되고 그 분야가 강조된다', () => {
    show('I20201')
    const chosen = screen.getByRole('button', { name: '중국집' })
    expect(chosen).toHaveAttribute('aria-pressed', 'true')
    expect(chosen).toHaveFocus()
    expect(screen.getByRole('button', { name: '식당' })).toHaveAttribute('aria-current', 'true')
  })
})
