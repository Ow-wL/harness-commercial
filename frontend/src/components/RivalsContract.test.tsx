import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AnalyzeResponseSchema } from '../api/schemas.ts'
import { CONTRACT_ITEMS } from '../content/contractChecks.ts'
import fixture from '../fixtures/bupyeong-pcbang-v05.json'
import { evidenceRows, myEvidenceRows } from '../lib/compareEvidence.ts'
import { stampDataVersion } from '../lib/dataVersion.ts'
import { buildBrief, briefText } from '../lib/siteBrief.ts'
import { emptyWork, normalizeWork, readSiteWork, RIVALS_MAX, setContractStatus, writeSiteWork } from '../lib/siteWork.ts'
import { VerifyKit } from './VerifyKit.tsx'

const KEY = '37.4894,126.7246,R10406,500'
const STORES = [
  { id: 's1', name: '가까운PC방', road_address: '인천 부평구 1', jibun_address: null, lat: 37.49, lng: 126.72, distance_m: 40 },
  { id: 's2', name: '두번째PC방', road_address: '인천 부평구 2', jibun_address: null, lat: 37.49, lng: 126.72, distance_m: 120 },
]

afterEach(() => window.localStorage.clear())

describe('⑥ 직접 경쟁점 (13-72)', () => {
  it('주변 점포에서 고르거나 직접 적어 넣고, 가 봤음·가격대를 저장한다. 고른 점포는 목록에서 빠진다', () => {
    render(<VerifyKit conditionKey={KEY} saved={false} stores={STORES} />)
    const pick = screen.getByLabelText('주변 점포에서 고르기')
    fireEvent.change(pick, { target: { value: 's1' } })
    fireEvent.click(within(pick.closest('.rivals__add-row') as HTMLElement).getByRole('button', { name: '넣기' }))
    expect(within(screen.getByLabelText('주변 점포에서 고르기')).queryByRole('option', { name: /가까운PC방/ })).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('직접 적기'), { target: { value: '길 건너 만화카페' } })
    fireEvent.submit(screen.getByLabelText('직접 적기').closest('form')!)
    const list = screen.getByRole('list', { name: '직접 경쟁점' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    fireEvent.click(within(list).getAllByRole('checkbox', { name: /가 봤음/ })[0]!)
    fireEvent.change(within(list).getAllByLabelText('가격대')[0]!, { target: { value: '시간당 1,500원' } })
    const saved = readSiteWork(KEY).rivals
    expect(saved.map((r) => [r.name, r.storeId, r.distanceM, r.visited, r.price])).toEqual([
      ['가까운PC방', 's1', 40, true, '시간당 1,500원'],
      ['길 건너 만화카페', null, null, false, ''],
    ])
    expect(saved[0]!.visitedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)                 // 가 본 날을 함께 남긴다
    expect(screen.getByText(/점주·직원·손님의 이름, 개인 연락처/)).toBeInTheDocument()
    expect(screen.getByText('직접 경쟁점 2곳 · 가 봄 1곳')).toBeInTheDocument()
    fireEvent.click(within(list).getByRole('button', { name: '길 건너 만화카페 지우기' }))
    expect(readSiteWork(KEY).rivals).toHaveLength(1)
  })

  it(`점포 목록이 없으면 직접 적기만, ${RIVALS_MAX}곳이 차면 더 넣지 않는다`, () => {
    const w = emptyWork()
    w.rivals = Array.from({ length: RIVALS_MAX }, (_, i) => ({ id: `r${i}`, storeId: null, name: `가게${i}`, distanceM: null, visited: false, visitedAt: null, price: '', busy: '', memo: '' }))
    writeSiteWork(KEY, w)
    render(<VerifyKit conditionKey={KEY} saved={false} />)
    expect(screen.queryByLabelText('주변 점포에서 고르기')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('직접 적기')).not.toBeInTheDocument()
    expect(screen.getByText(/10곳까지 넣을 수 있어요/)).toBeInTheDocument()
  })
})

describe('⑦ 계약 전 확인 (13-72)', () => {
  it('항목마다 상태를 고르면 날짜가 붙고, 요약은 "확인 N/전체 · 문제 M" 뿐 — 완료율·권유 없음', () => {
    render(<VerifyKit conditionKey={KEY} saved={false} />)
    const first = CONTRACT_ITEMS[0]!
    const group = screen.getByRole('group', { name: first.title })
    fireEvent.click(within(group).getByRole('button', { name: '확인함' }))
    fireEvent.click(within(screen.getByRole('group', { name: CONTRACT_ITEMS[2]!.title })).getByRole('button', { name: '문제 있음' }))
    expect(within(group).getByRole('button', { name: '확인함' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(`확인 1/${CONTRACT_ITEMS.length} · 문제 있음 1`)).toBeInTheDocument()
    const saved = readSiteWork(KEY).contract
    expect(saved[first.id]!.status).toBe('ok')
    expect(saved[first.id]!.at).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    const section = screen.getByRole('heading', { name: /계약 전 확인/ }).closest('section')!
    expect(section).toHaveTextContent(/빠짐없는 목록이 아닙니다/)
    expect(section.textContent).not.toMatch(/%|계약하세요|안전합니다/)
  })

  it('미확인으로 되돌리면 날짜를 지우고, 손상된 저장값은 버린다', () => {
    expect(setContractStatus({ status: 'ok', memo: 'm', at: '2026-11-30' }, 'unknown')).toEqual({ status: 'unknown', memo: 'm', at: null })
    const w = normalizeWork({ contract: { a: { status: 'weird', memo: 1, at: 'x' }, b: 'bad' }, rivals: [{ id: 'x', name: '' }] })
    expect(w.contract).toEqual({ a: { status: 'unknown', memo: '', at: null } })
    expect(w.rivals).toEqual([])
  })
})

describe('⑧ 비교 근거표 · 요약 연결 (13-72)', () => {
  const A = stampDataVersion(AnalyzeResponseSchema.parse(fixture), '2026-06')

  it('같은 위치끼리면 구·동 자료 관점은 "같은 자료", 위치마다 다른 관점은 단위를 적고 작은 차이를 표시한다 — 판정 문구 없음', () => {
    const rows = evidenceRows(A, A)
    const by = Object.fromEntries(rows.map((r) => [r.key, r]))
    expect(by.market!.notes[0]).toMatch(/두 위치에 같은 구 집계값을 적용/)
    expect(by.competition!.notes).toEqual(['반경 500m 안 점포를 위치마다 따로 셈', '표시 점수 차이 3점 이하 — 작은 차이'])
    expect(by.location!.raw.label).toBe('가장 가까운 역')
    expect(JSON.stringify(rows)).not.toMatch(/낫|우세|추천/)
  })

  it('"내가 확인한 것" A/B: 기록 없으면 —, 있으면 요약 한 줄', () => {
    const a = emptyWork()
    a.rivals = [{ id: 'r', storeId: 's1', name: '가까운PC방', distanceM: 40, visited: true, visitedAt: null, price: '', busy: '', memo: '' }]
    a.contract = { permit: { status: 'issue', memo: '', at: '2026-11-30' } }
    const rows = Object.fromEntries(myEvidenceRows(a, emptyWork()).map((r) => [r.label, [r.a, r.b]]))
    expect(rows['직접 경쟁점']).toEqual(['1곳 · 가 봄 1곳', '—'])
    expect(rows['계약 전 확인']).toEqual([`확인 0/${CONTRACT_ITEMS.length} · 문제 1`, '—'])
  })

  it('입지 검토 요약에 직접 경쟁점·계약 전 확인 줄', () => {
    const w = emptyWork()
    w.rivals = [{ id: 'r', storeId: 's1', name: '가까운PC방', distanceM: 40, visited: true, visitedAt: '2026-11-30', price: '시간당 1,500원', busy: '', memo: '' }]
    w.contract = { permit: { status: 'ok', memo: '구청 통화', at: '2026-11-30' } }
    const text = briefText(buildBrief({ analysis: A, work: w, myBusiness: null, inflowByHour: null, inflowGu: null, support: [], now: new Date(2026, 10, 30) }))
    expect(text).toContain('직접 경쟁점: 가까운PC방 — 직선 40m · 가 봄(11.30) · 가격대 시간당 1,500원')
    expect(text).toContain(`계약 전 확인: ${CONTRACT_ITEMS[1]!.title} — 확인함 (11.30) · 구청 통화`)
  })
})
