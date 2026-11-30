/**
 * ⑦ 계약 전 확인 항목 (13-72, D-066): 상가를 계약하기 전에 사용자가 직접 확인할 것과 확인할 곳. 법률·세무 판단을 하지 않는다 —
 * 무엇을 어디서 확인할지만 안내하고, 빠짐없는 목록이 아니라고 밝힌다. 상태·메모는 lib/siteWork(이 브라우저에만).
 * 항목 id 는 저장 키라 바꾸지 않는다(문구는 바꿔도 된다).
 */
export type ContractItem = { id: string; title: string; where: string }

export const CONTRACT_ITEMS: readonly ContractItem[] = [
  { id: 'building-use', title: '해당 호실의 건축물 용도, 위반건축물 표시, 용도변경이 필요한지', where: '건축물대장(정부24) · 관할 군·구 건축 담당' },
  { id: 'permit', title: '이 업종의 허가·등록·신고 요건을 이 자리에서 갖출 수 있는지', where: '관할 군·구 업종 담당 · 학교 주변이면 교육지원청(교육환경보호구역)' },
  { id: 'registry', title: '등기부등본의 소유자가 계약 상대와 같은지(대리인이면 위임 서류), 근저당 등 권리관계', where: '대법원 인터넷등기소 · 계약 직전에 다시 열람' },
  { id: 'lease-protection', title: '보증금 보호 요건 — 점포 인도·사업자등록, 확정일자, 환산보증금 범위, 먼저 잡힌 권리(근저당 등)', where: '점포 소재지 관할 세무서(신청·서류) · 법률 전문가(적용·순위 판단)' },
  { id: 'sublease', title: '계약 상대가 기존 임차인이면 전대(다시 빌려주기)인지, 임대인의 서면 동의가 있는지', where: '임대인 · 기존 임차인 · 원래 임대차계약서' },
  { id: 'money', title: '보증금·월세·관리비에 포함된 것과 인상 조건', where: '계약서 초안 · 임대인' },
  { id: 'premium', title: '권리금 금액과 그 근거, 넘겨받는 시설 목록', where: '전 임차인 · 공인중개사' },
  { id: 'restore', title: '나갈 때 원상복구 범위', where: '계약서 특약' },
  { id: 'utilities', title: '전기 용량·가스·급배수·환기 설비가 업종에 맞는지', where: '건물 관리인 · 설비 업체' },
  { id: 'sign', title: '간판을 달 수 있는 위치와 규정', where: '임대인 · 구청 옥외광고 담당' },
]

export const CONTRACT_NOTICE =
  '빠짐없는 목록이 아닙니다. 세무는 관할 세무서, 권리·법률 판단은 법률 전문가, 인허가는 관할 기관에 확인하세요. 이 기록은 이 브라우저에만 저장됩니다.'

export const contractIds = () => CONTRACT_ITEMS.map((i) => i.id)
