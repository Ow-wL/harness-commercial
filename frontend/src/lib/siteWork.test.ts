import {
  breakEven,
  businessHours,
  EMPTY_BREAK_EVEN,
  emptyWork,
  flowLine,
  hoursShare,
  MY_BUSINESS_KEY,
  readMyBusiness,
  readSiteWork,
  SITE_WORK_KEY,
  SITE_WORK_MAX_KEYS,
  writeMyBusiness,
  writeSiteWork,
} from './siteWork.ts'

afterEach(() => window.localStorage.clear())

describe('손익분기 (③, 13-69)', () => {
  it('하루 필요 손님 = 월 고정비 ÷ 손님당 남는 돈 ÷ 영업일 (올림)', () => {
    // 월세 250만 + 기타 150만 = 400만, 객단가 8,000원 × (1 − 35%) = 5,200원 → 월 770명(769.2 올림), 하루 26일 → 29.6 → 30명
    const r = breakEven({ rent: 2_500_000, otherFixed: 1_500_000, price: 8000, costRate: 35, days: 26 })!
    expect(r.monthlyFixed).toBe(4_000_000)
    expect(r.perCustomer).toBe(5200)
    expect(r.perMonth).toBe(770)
    expect(r.perDay).toBe(30)
  })

  it('입력이 모자라거나 남는 돈이 0 이하면 계산하지 않는다 — 빈칸을 다른 자료로 채우지 않는다', () => {
    expect(breakEven(EMPTY_BREAK_EVEN)).toBeNull()
    expect(breakEven({ rent: 1_000_000, otherFixed: null, price: null, costRate: 30, days: 26 })).toBeNull()
    expect(breakEven({ rent: 1_000_000, otherFixed: null, price: 5000, costRate: 100, days: 26 })).toBeNull()
    expect(breakEven({ rent: 1_000_000, otherFixed: null, price: 5000, costRate: 30, days: 0 })).toBeNull()
    // 그 밖의 고정비는 비워도 된다(0으로 본다)
    expect(breakEven({ rent: 1_000_000, otherFixed: null, price: 5000, costRate: 0, days: 25 })!.perDay).toBe(8)
  })
})

describe('기록 저장 (13-69)', () => {
  it('조건 키마다 저장·읽기, 빈 기록이면 키를 지운다, 손상된 값은 빈 기록', () => {
    const w = emptyWork()
    w.decision.hypothesis = '점심 테이크아웃'
    expect(writeSiteWork('k1', w, 1)).toBe(true)
    expect(readSiteWork('k1').decision.hypothesis).toBe('점심 테이크아웃')
    expect(readSiteWork('k2')).toEqual(emptyWork())
    writeSiteWork('k1', emptyWork(), 2)
    expect(JSON.parse(window.localStorage.getItem(SITE_WORK_KEY)!)).toEqual({})
    window.localStorage.setItem(SITE_WORK_KEY, JSON.stringify({ k3: { updatedAt: 1, work: { counts: [{ id: 'x', at: 't', minutes: 0, count: 5 }], decision: 'bad' } } }))
    expect(readSiteWork('k3')).toEqual(emptyWork())                    // 0분 기록·잘못된 노트는 버린다
  })

  it(`조건 키는 ${SITE_WORK_MAX_KEYS}개까지 — 오래된 것부터 지운다`, () => {
    for (let i = 0; i <= SITE_WORK_MAX_KEYS; i++) {
      const w = emptyWork()
      w.decision.next = `n${i}`
      writeSiteWork(`k${i}`, w, i)
    }
    expect(readSiteWork('k0')).toEqual(emptyWork())
    expect(readSiteWork(`k${SITE_WORK_MAX_KEYS}`).decision.next).toBe(`n${SITE_WORK_MAX_KEYS}`)
  })
})

describe('현장 유동 (②)', () => {
  it('센 시간·인원 그대로 적는다 — 하루치로 늘리지 않는다', () => {
    const at = new Date(2026, 10, 30, 12, 5).toISOString()
    expect(flowLine({ id: 'a', at, minutes: 30, count: 1420, day: 'weekday' })).toBe('11.30(평일) 12:05부터 30분 · 1,420명')
  })
})

describe('내 영업시간 (⑤)', () => {
  it('영업 시각(끝 제외)과 자정 넘김', () => {
    expect(businessHours({ open: 11, close: 14 })).toEqual([11, 12, 13])
    expect(businessHours({ open: 22, close: 2 })).toEqual([22, 23, 0, 1])
  })

  it('24시간 값 중 영업 시각의 비중', () => {
    const byHour = Array.from({ length: 24 }, (_, h) => (h >= 12 && h < 14 ? 10 : 0))
    expect(hoursShare(byHour, { open: 12, close: 13 })).toBe(0.5)
    expect(hoursShare(new Array(24).fill(0), { open: 12, close: 13 })).toBeNull()
  })

  it('저장·지우기, 잘못된 값은 버린다', () => {
    writeMyBusiness({ open: 11, close: 21 })
    expect(readMyBusiness()).toEqual({ open: 11, close: 21 })
    writeMyBusiness(null)
    expect(readMyBusiness()).toBeNull()
    window.localStorage.setItem(MY_BUSINESS_KEY, JSON.stringify({ open: 30, close: 2 }))
    expect(readMyBusiness()).toBeNull()
  })
})
