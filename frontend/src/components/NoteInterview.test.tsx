import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest'
import { directNote, draftBody, EMPTY_ANSWERS, evidenceOf, QUESTIONS } from '../lib/noteInterview.ts'
import { emptyWork, readSiteWork, writeSiteWork, type SiteWork } from '../lib/siteWork.ts'
import { VerifyKit } from './VerifyKit.tsx'

const KEY = '37.4894,126.7246,R10406,500'
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const bodies = (m: Mock) => m.mock.calls.map((c: unknown[]) => JSON.parse((c[1] as RequestInit).body as string))

function workWithRecords(): SiteWork {
  const w = emptyWork()
  w.breakEven = { rent: 2_500_000, otherFixed: 1_500_000, price: 8000, costRate: 35, days: 26 }   // 하루 30명
  w.counts = [{ id: 'a', at: new Date(2026, 10, 30, 12, 0).toISOString(), minutes: 30, count: 142, day: 'weekday' }]
  return w
}

/** 질문에 차례로 답한다(빈 문자열은 건너뛰기) */
function answerAll(values: string[]) {
  fireEvent.click(screen.getByRole('button', { name: '질문에 답하며 채우기' }))
  values.forEach((v, i) => {
    const box = screen.getByRole('textbox', { name: QUESTIONS[i]!.text })
    if (v) fireEvent.change(box, { target: { value: v } })
    const last = i === QUESTIONS.length - 1
    fireEvent.click(screen.getByRole('button', { name: v ? (last ? '다 했어요' : '다음') : '건너뛰기' }))
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('결정 노트 인터뷰 — 변환 (13-71)', () => {
  it('그대로 옮기기: 손님+이유 → 가설, 걱정 → 다음 행동의 확인할 것, 근거 = 직접 확인한 것 + 센 기록', () => {
    const a = { ...EMPTY_ANSWERS, customer: '평일 점심 직장인', why: '역 앞', worry: '월세', checked: '건물주 통화', stop: '점심 손님이 적으면', next: '주말에 가 보기' }
    expect(directNote(a, workWithRecords())).toEqual({
      hypothesis: '평일 점심 직장인\n이유: 역 앞',
      changeIf: '점심 손님이 적으면',
      evidence: '건물주 통화\n11.30(평일) 12:00부터 30분 · 142명 지나감(직접 셈)',
      next: '주말에 가 보기\n확인할 것: 월세',
    })
    expect(evidenceOf(EMPTY_ANSWERS, emptyWork())).toBe('')
  })

  it('AI 요청: 직접 확인한 것·월세 원값·좌표는 넣지 않는다 — 손익분기는 계산된 하루 손님 수만', () => {
    const a = { ...EMPTY_ANSWERS, customer: '직장인', checked: '관리비 15만 원' }
    const body = draftBody('R10406', '부평구', a, workWithRecords())
    expect(body).toEqual({
      biz_code: 'R10406',
      gu: '부평구',
      answers: { customer: '직장인', why: '', worry: '', stop: '', next: '' },
      break_even_per_day: 30,
      flow_lines: ['11.30(평일) 12:00부터 30분 · 142명'],
    })
    expect(JSON.stringify(body)).not.toMatch(/관리비|2500000|37\.48/)
  })
})

describe('결정 노트 인터뷰 — 화면 (13-71)', () => {
  it('AI 없이: 질문에 답하고 "그대로 옮기기" → 빈 칸에만 기본 체크, 넣으면 노트에 저장', () => {
    const w = workWithRecords()
    w.decision.next = '이미 적은 다음 행동'
    writeSiteWork(KEY, w)
    render(<VerifyKit conditionKey={KEY} saved={false} />)
    answerAll(['평일 점심 직장인', '', '', '건물주 통화', '점심 손님이 적으면', '주말에 가 보기'])
    expect(screen.queryByRole('button', { name: 'AI 초안 만들기' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '답을 그대로 옮기기' }))
    const draft = screen.getByRole('group', { name: /내 답으로 만든 노트/ })
    expect(within(draft).getByRole('checkbox', { name: /내 가설/ })).toBeChecked()
    expect(within(draft).getByRole('checkbox', { name: /다음 행동/ })).not.toBeChecked()       // 이미 적힌 칸은 기본으로 바꾸지 않는다
    expect(draft).toHaveTextContent('지금 적힌 내용을 바꿔요')
    fireEvent.click(screen.getByRole('button', { name: '노트에 넣기' }))
    const saved = readSiteWork(KEY).decision
    expect(saved).toMatchObject({ hypothesis: '평일 점심 직장인', changeIf: '점심 손님이 적으면', next: '이미 적은 다음 행동', status: 'reviewing' })
    expect(saved.evidence).toContain('건물주 통화')
    expect(screen.getByRole('status')).toHaveTextContent('노트에 3칸을 넣었어요')
    expect(screen.getByLabelText('내 가설')).toHaveValue('평일 점심 직장인')
  })

  it('AI 초안: 보내는 것을 먼저 보여 주고, 한 번 요청 — 근거 칸은 AI 가 아니라 내 답, 상태는 그대로', async () => {
    const fetchMock = vi.fn(async () =>
      json(200, { model: 'claude-sonnet-5-5', hypothesis: '평일 점심 직장인이 주 손님일 것', change_if: '- 점심 30분 유동이 142명보다 적으면 보류', next: '- 주말 저녁에 30분 더 세기', dropped: 1 }),
    )
    vi.stubGlobal('fetch', fetchMock)
    writeSiteWork(KEY, workWithRecords())
    render(<VerifyKit conditionKey={KEY} saved={false} ai={{ bizCode: 'R10406', gu: '부평구' }} />)
    answerAll(['평일 점심 직장인', '역 앞', '월세', '건물주 통화', '', ''])
    const review = screen.getByRole('group', { name: '내 답' })
    expect(review).toHaveTextContent('AI 로 보내는 것')
    expect(review).toHaveTextContent('손익분기 하루 손님 30명')
    expect(review).toHaveTextContent('월세 금액·위치 좌표·점수는 보내지 않아요')
    fireEvent.click(screen.getByRole('button', { name: 'AI 초안 만들기' }))
    const draft = await screen.findByRole('group', { name: /AI 초안/ })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const sent = bodies(fetchMock)[0]
    expect(sent.answers).toEqual({ customer: '평일 점심 직장인', why: '역 앞', worry: '월세', stop: '', next: '' })
    expect(JSON.stringify(sent)).not.toContain('건물주 통화')
    expect(draft).toHaveTextContent('틀릴 수 있어요')
    expect(draft).toHaveTextContent('내가 넣지 않은 숫자가 든 줄은 뺐어요')
    fireEvent.click(screen.getByRole('button', { name: '노트에 넣기' }))
    const saved = readSiteWork(KEY).decision
    expect(saved.hypothesis).toBe('평일 점심 직장인이 주 손님일 것')
    expect(saved.evidence).toBe('건물주 통화\n11.30(평일) 12:00부터 30분 · 142명 지나감(직접 셈)')
    expect(saved.status).toBe('reviewing')
  })

  it('AI 실패·하루 횟수 초과는 안내하고, 그대로 옮기기는 여전히 된다. "직접 확인한 것"만 답하면 AI 버튼 없음', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(429, { error: { code: 'ai_limited', message: 'x' } })))
    render(<VerifyKit conditionKey={KEY} saved={false} ai={{ bizCode: 'R10406', gu: null }} />)
    answerAll(['직장인', '', '', '', '', ''])
    fireEvent.click(screen.getByRole('button', { name: 'AI 초안 만들기' }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('AI 횟수를 다 썼어요'))
    expect(screen.getByRole('button', { name: '답을 그대로 옮기기' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: '그만두기' }))
    answerAll(['', '', '', '통화함', '', ''])
    expect(screen.queryByRole('button', { name: 'AI 초안 만들기' })).not.toBeInTheDocument()
  })
})
