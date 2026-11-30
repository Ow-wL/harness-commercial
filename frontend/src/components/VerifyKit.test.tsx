import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { AnalyzeResponseSchema } from '../api/schemas.ts'
import fixture from '../fixtures/bupyeong-pcbang-v05.json'
import { stampDataVersion } from '../lib/dataVersion.ts'
import { siteFrom } from '../lib/savedSites.ts'
import { buildBrief, briefText, BRIEF_NOTICE } from '../lib/siteBrief.ts'
import { emptyWork, readSiteWork, writeSiteWork } from '../lib/siteWork.ts'
import { SavedSites } from './SavedSites.tsx'
import { VerifyKit } from './VerifyKit.tsx'

afterEach(() => {
  window.localStorage.clear()
  vi.useRealTimers()
})

const KEY = '37.4894,126.7246,R10406,500'

describe('내 검증 (13-69, D-063)', () => {
  it('③ 손익분기: 넣은 값으로만 계산하고 식을 함께 보인다. 값은 조건 키에 저장된다', () => {
    render(<VerifyKit conditionKey={KEY} saved={false} />)
    expect(screen.getByText('월세, 평균 결제, 재료비 비율, 영업일을 넣으면 계산합니다.')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('월세 + 관리비'), { target: { value: '250' } })
    fireEvent.change(screen.getByLabelText('그 밖의 월 고정비'), { target: { value: '150' } })
    fireEvent.change(screen.getByLabelText('손님 한 명 평균 결제'), { target: { value: '8,000' } })
    fireEvent.change(screen.getByLabelText('재료비·수수료 비율'), { target: { value: '35' } })
    fireEvent.change(screen.getByLabelText('한 달 영업일'), { target: { value: '26' } })
    expect(screen.getByText(/^하루/).textContent).toBe('하루 30명 (한 달 770명)')
    expect(screen.getByText('월 고정비 4,000,000원 ÷ 손님당 남는 돈 5,200원 ÷ 월 26일')).toBeInTheDocument()
    expect(readSiteWork(KEY).breakEven).toEqual({ rent: 2_500_000, otherFixed: 1_500_000, price: 8000, costRate: 35, days: 26 })
  })

  it('② 유동 세기: 시작 → +1 → 끝내고 저장하면 센 시간·인원 그대로 기록, 지우기', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'setTimeout'] })
    vi.setSystemTime(new Date(2026, 10, 30, 12, 0))
    render(<VerifyKit conditionKey={KEY} saved={false} />)
    fireEvent.click(screen.getByRole('button', { name: '세기 시작' }))
    const plus = screen.getByRole('button', { name: '+1 지나감' })
    for (let i = 0; i < 3; i++) fireEvent.click(plus)
    fireEvent.click(screen.getByRole('button', { name: '−1 되돌리기' }))
    act(() => {
      vi.setSystemTime(new Date(2026, 10, 30, 12, 30))
      vi.advanceTimersByTime(1000)
    })
    fireEvent.click(screen.getByRole('button', { name: '끝내고 저장' }))
    const list = screen.getByRole('list', { name: '센 기록' })
    expect(within(list).getAllByRole('listitem').map((li) => li.firstChild!.textContent)).toEqual(['11.30(평일) 12:00부터 30분 · 2명 지나감'])
    expect(readSiteWork(KEY).counts).toHaveLength(1)
    fireEvent.click(within(list).getByRole('button', { name: /기록 지우기$/ }))
    expect(screen.queryByRole('list', { name: '센 기록' })).not.toBeInTheDocument()
  })

  it('① 결정 노트: 상태는 사용자가 고르고(aria-pressed), 네 칸은 저장된다. 보관 여부에 따라 안내가 다르다', () => {
    const { rerender } = render(<VerifyKit conditionKey={KEY} saved={false} />)
    expect(screen.getByText(/"보관"으로 이 후보를 저장하면/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '다시 볼 곳' }))
    expect(screen.getByRole('button', { name: '다시 볼 곳' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.change(screen.getByLabelText('내 가설'), { target: { value: '점심 테이크아웃' } })
    expect(readSiteWork(KEY).decision).toMatchObject({ status: 'revisit', hypothesis: '점심 테이크아웃' })
    rerender(<VerifyKit conditionKey={KEY} saved />)
    expect(screen.getByText('보관함 › 결정 노트에서 다른 후보와 나란히 볼 수 있어요.')).toBeInTheDocument()
  })

  it('다른 후보(조건 키)로 바뀌면 그 후보의 기록을 보인다', () => {
    const w = emptyWork()
    w.decision.next = '주말에 다시 세기'
    writeSiteWork('other', w)
    const { rerender } = render(<VerifyKit conditionKey={KEY} saved={false} />)
    expect(screen.getByLabelText('다음 행동')).toHaveValue('')
    rerender(<VerifyKit conditionKey="other" saved={false} />)
    expect(screen.getByLabelText('다음 행동')).toHaveValue('주말에 다시 세기')
  })
})

describe('보관함 결정 노트 표 (①)', () => {
  it('보관한 후보가 열, 내 기록이 행 — 점수는 저장 당시 참고로만, 비어 있으면 —', () => {
    const response = stampDataVersion(AnalyzeResponseSchema.parse(fixture), '2026-06')
    const site = siteFrom({ lat: 37.4894, lng: 126.7246, biz_code: 'R10406', radius_m: 500 }, response, new Date('2026-11-30T03:00:00Z'))
    const w = emptyWork()
    w.decision = { hypothesis: '역 앞 저녁', changeIf: '', evidence: '', next: '건물주 통화', status: 'hold' }
    w.breakEven = { rent: 2_000_000, otherFixed: null, price: 10000, costRate: 50, days: 25 }
    writeSiteWork(site.key, w)
    render(<SavedSites sites={[site]} onReanalyze={vi.fn()} onMemo={vi.fn()} onRemove={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: '보관함 1곳' }))
    fireEvent.click(screen.getByRole('button', { name: '결정 노트' }))
    const table = screen.getByRole('table', { name: '보관한 후보 결정 노트' })
    const row = (head: string) => within(table).getByRole('rowheader', { name: head }).closest('tr')!.querySelector('td')!.textContent
    expect(row('상태')).toBe('보류')
    expect(row('내 가설')).toBe('역 앞 저녁')
    expect(row('판단을 바꿀 조건')).toBe('—')
    expect(row('손익분기 하루 손님')).toBe('16명')          // 200만 ÷ 5,000 ÷ 25 = 16
    expect(row('현장 확인')).toBe('0/3 확인함')
    expect(table).not.toHaveTextContent(/순위|추천/)
  })
})

describe('입지 검토 요약 (④)', () => {
  it('참고용 안내가 맨 위, 엔진 값·자료 단위·내 기록·지원사업을 정해진 순서로 — AI 없이', () => {
    const response = stampDataVersion(AnalyzeResponseSchema.parse(fixture), '2026-06')
    const w = emptyWork()
    w.breakEven = { rent: 2_000_000, otherFixed: null, price: 10000, costRate: 50, days: 25 }
    w.counts = [{ id: 'a', at: new Date(2026, 10, 30, 12, 0).toISOString(), minutes: 30, count: 142, day: 'weekday' }]
    w.decision.hypothesis = '역 앞 저녁 손님'
    const byHour = Array.from({ length: 24 }, (_, h) => (h >= 18 && h < 22 ? 30 : 10))
    const brief = buildBrief({
      analysis: response,
      work: w,
      myBusiness: { open: 18, close: 22 },
      inflowByHour: byHour,
      inflowGu: '부평구',
      support: ['청년 창업 특례보증', '소상공인 경영안정자금'],
      now: new Date(2026, 10, 30),
    })
    expect(brief.notice).toBe(BRIEF_NOTICE)
    expect(brief.sections.map((s) => s.heading)).toEqual([
      '기본 정보',
      '분석 결과 (참고 지표)',
      '입지 근거 (공공데이터)',
      '내가 직접 확인한 것',
      '조건에 맞는 지원사업 (마감·자격은 공고 원문에서 다시 확인)',
      '출처',
    ])
    const text = briefText(brief)
    expect(text).toContain('작성일: 2026.11.30')
    expect(text).toContain(`종합 ${response.result.종합.점수}`)
    expect(text).toContain('손익분기: 하루 손님 16명')
    expect(text).toContain('내 영업시간: 18~22시 — 부평구 하루 유입의 ')
    expect(text).toContain('현장 유동: 11.30(평일) 12:00부터 30분 · 142명 지나감(직접 셈)')
    expect(text).toContain('내 가설: 역 앞 저녁 손님')
    expect(text).toContain('• 청년 창업 특례보증')
    expect(text).not.toMatch(/매출 [0-9]|성공 확률 [0-9]|추천합니다/)
  })
})
