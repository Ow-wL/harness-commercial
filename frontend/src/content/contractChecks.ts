/**
 * ⑦ 계약 전 확인 항목 (13-72, D-066): 상가를 계약하기 전에 사용자가 직접 확인할 것과 확인할 곳. 법률·세무 판단을 하지 않는다 —
 * 무엇을 어디서 확인할지만 안내하고, 빠짐없는 목록이 아니라고 밝힌다. 상태·메모는 lib/siteWork(이 브라우저에만).
 * 항목 id 는 저장 키라 바꾸지 않는다(문구는 바꿔도 된다).
 */
export type ContractItem = { id: string; title: string; where: string }

export const CONTRACT_ITEMS: readonly ContractItem[] = [
  { id: 'building-use', title: '건축물대장의 용도가 이 업종 영업에 맞는지', where: '정부24 건축물대장 열람 · 구청 건축 담당' },
  { id: 'permit', title: '이 자리에서 영업신고·허가를 받을 수 있는지', where: '구청 해당 업종 담당 부서 · 학교 주변이면 교육지원청' },
  { id: 'registry', title: '등기부등본의 소유자가 계약 상대와 같은지(대리인이면 위임 서류), 근저당 등 권리관계', where: '대법원 인터넷등기소 · 계약 직전에 다시 열람' },
  { id: 'lease-protection', title: '사업자등록·확정일자로 보증금을 지킬 수 있는지(상가건물 임대차보호법 적용 범위)', where: '관할 세무서 · 법제처 생활법령 · 법률 전문가' },
  { id: 'money', title: '보증금·월세·관리비에 포함된 것과 인상 조건', where: '계약서 초안 · 임대인' },
  { id: 'premium', title: '권리금 금액과 그 근거, 넘겨받는 시설 목록', where: '전 임차인 · 공인중개사' },
  { id: 'restore', title: '나갈 때 원상복구 범위', where: '계약서 특약' },
  { id: 'utilities', title: '전기 용량·가스·급배수·환기 설비가 업종에 맞는지', where: '건물 관리인 · 설비 업체' },
  { id: 'sign', title: '간판을 달 수 있는 위치와 규정', where: '임대인 · 구청 옥외광고 담당' },
]

export const CONTRACT_NOTICE =
  '빠짐없는 목록이 아닙니다. 법률·세무 판단이 필요한 내용은 공인중개사·법률 전문가·관할 기관에 확인하세요. 이 기록은 이 브라우저에만 저장됩니다.'

export const contractIds = () => CONTRACT_ITEMS.map((i) => i.id)
