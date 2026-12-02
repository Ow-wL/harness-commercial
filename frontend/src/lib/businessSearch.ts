/**
 * 업종 고르기(13-73, D-067): 서버 업종 목록(GET /businesses)을 화면용 여덟 분야로 나누고, 이름 · 다른 이름 · 분야 이름 · 초성으로 찾는다.
 * 서버 목록에 있는 업종만, 빠짐없이 보인다 — 분야 표에 없는 코드는 "그 밖"으로.
 */
import type { BusinessCatalog } from '../api/schemas.ts'
import { BUSINESS_CATEGORIES, OTHER_CATEGORY } from '../content/businessCategories.ts'

export type PickItem = { code: string; name: string; aliases: readonly string[]; category: string }
export type PickSection = { id: string; name: string; items: PickItem[] }

export function pickSections(catalog: BusinessCatalog): PickSection[] {
  const all = catalog.groups.flatMap((g) => g.businesses)
  const names = new Map(all.map((b) => [b.code, b.name]))
  const sections: PickSection[] = BUSINESS_CATEGORIES.map((c) => ({
    id: c.id,
    name: c.name,
    items: c.items.flatMap((i) => {
      const name = names.get(i.code)
      return name === undefined ? [] : [{ code: i.code, name, aliases: i.aliases, category: c.name }]
    }),
  }))
  const known = new Set(BUSINESS_CATEGORIES.flatMap((c) => c.items.map((i) => i.code)))
  sections.push({
    ...OTHER_CATEGORY,
    items: all.filter((b) => !known.has(b.code)).map((b) => ({ code: b.code, name: b.name, aliases: [], category: OTHER_CATEGORY.name })),
  })
  return sections.filter((s) => s.items.length > 0)
}

const CHOSEONG = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const flat = (s: string) => s.normalize('NFC').toLowerCase().replace(/[\s/·]/g, '')
const choseong = (s: string) =>
  [...s]
    .map((c) => {
      const i = c.charCodeAt(0) - 0xac00
      return i >= 0 && i < 11172 ? CHOSEONG[Math.floor(i / 588)] : c
    })
    .join('')

/** 찾은 업종과 그 까닭 — 이름으로 찾았으면 분야, 다른 이름으로 찾았으면 그 이름을 함께 */
export type SearchHit = PickItem & { why: string }

/** 빈 검색어는 null(전체 목록을 보인다). 이름이 맞은 것이 먼저, 그다음 다른 이름·분야 */
export function searchBusinesses(sections: readonly PickSection[], query: string): SearchHit[] | null {
  const q = flat(query)
  if (!q) return null
  const initials = [...q].every((c) => CHOSEONG.includes(c))
  const byName: SearchHit[] = []
  const byOther: SearchHit[] = []
  for (const item of sections.flatMap((s) => s.items)) {
    const name = flat(item.name)
    if ((initials ? choseong(name) : name).includes(q)) {
      byName.push({ ...item, why: item.category })
      continue
    }
    if (initials) continue
    const alias = item.aliases.find((a) => flat(a).includes(q))
    if (alias) byOther.push({ ...item, why: `${alias} · ${item.category}` })
    else if (flat(item.category).includes(q)) byOther.push({ ...item, why: item.category })
  }
  return [...byName, ...byOther]
}
