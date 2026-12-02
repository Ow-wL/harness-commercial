/**
 * 업종 고르기 화면의 분야(13-73, D-067): 엔진의 네 업종그룹(고객밀착형 …)은 가중치용 이름이라 찾기 어려워, 평소 말로 나눈 여덟 분야로 **보여 주기만** 한다.
 * 점수·가중치·API 는 바꾸지 않는다. 업종 이름은 GET /businesses 응답을 쓰고 여기에는 코드·순서·검색용 다른 이름만 둔다.
 * 다른 이름은 같은 업종을 부르는 말만 넣는다 — 분석하지 않는 업종(꽃집, 헬스장, 빨래방 등)을 비슷한 업종으로 잇지 않는다.
 */
export type BusinessCategory = { id: string; name: string; items: readonly { code: string; aliases: readonly string[] }[] }

export const BUSINESS_CATEGORIES: readonly BusinessCategory[] = [
  {
    id: 'cafe',
    name: '카페·디저트',
    items: [
      { code: 'I21201', aliases: ['커피', '커피숍', '커피전문점'] },
      { code: 'I21001', aliases: ['빵집', '베이커리', '제과점', '도너츠'] },
      { code: 'I21008', aliases: ['디저트', '빙수집', '아이스크림 가게'] },
      { code: 'I21005', aliases: ['샌드위치 가게', '샐러드 가게'] },
    ],
  },
  {
    id: 'restaurant',
    name: '식당',
    items: [
      { code: 'I20101', aliases: ['한식', '밥집', '한식당'] },
      { code: 'I21007', aliases: ['분식집', '떡볶이', '김밥집'] },
      { code: 'I20201', aliases: ['중식', '중국 음식', '짜장면', '짬뽕'] },
      { code: 'I20301', aliases: ['횟집', '초밥집', '스시', '일식집'] },
      { code: 'I20401', aliases: ['파스타', '스테이크', '레스토랑', '경양식'] },
    ],
  },
  {
    id: 'fastfood',
    name: '치킨·피자·버거',
    items: [
      { code: 'I21006', aliases: ['치킨집', '통닭'] },
      { code: 'I21003', aliases: ['피자집'] },
      { code: 'I21004', aliases: ['햄버거', '수제버거'] },
    ],
  },
  {
    id: 'pub',
    name: '술집',
    items: [
      { code: 'I21103', aliases: ['호프', '호프집', '맥주집'] },
      { code: 'I21104', aliases: ['이자카야', '포차'] },
      { code: 'I21101', aliases: ['유흥주점'] },
    ],
  },
  {
    id: 'daily',
    name: '생활 가게',
    items: [
      { code: 'G20405', aliases: [] },
      { code: 'G20404', aliases: ['슈퍼', '마트'] },
      { code: 'G21501', aliases: [] },
      { code: 'S20901', aliases: ['세탁', '드라이클리닝'] },
    ],
  },
  {
    id: 'beauty',
    name: '미용',
    items: [
      { code: 'S20701', aliases: ['헤어샵', '미장원'] },
      { code: 'S20703', aliases: ['네일아트', '네일샵'] },
      { code: 'S20702', aliases: ['에스테틱', '피부샵', '피부관리'] },
    ],
  },
  {
    id: 'learning',
    name: '배움·운동',
    items: [
      { code: 'P10501', aliases: ['보습학원', '공부방', '입시학원'] },
      { code: 'R10202', aliases: ['스카'] },
      { code: 'P10603', aliases: ['요가원', '필라테스'] },
    ],
  },
  {
    id: 'play',
    name: '놀이',
    items: [
      { code: 'R10406', aliases: ['피시방', '피씨방'] },
      { code: 'R10407', aliases: ['코노', '코인노래방', '노래연습장'] },
      { code: 'R10310', aliases: ['포켓볼'] },
      { code: 'R10404', aliases: ['오락실', '게임장'] },
    ],
  },
]

/** 표에 없는 업종(서버 목록이 늘었을 때)이 사라지지 않게 모으는 분야 */
export const OTHER_CATEGORY = { id: 'other', name: '그 밖' } as const
