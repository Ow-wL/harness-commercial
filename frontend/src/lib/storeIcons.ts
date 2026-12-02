/**
 * 업종별 점포 아이콘 (묶음 B, docs/IMPROVEMENT_PLAN_2026-10.md 2-3, DESIGN.md §8.11·§13, D-026).
 *
 * - 29업종(엔진 config.BIZ_GROUP)마다 글리프 하나(13-73 — 전에는 12개로 묶었다, 폴백 `store`). 지도 마커·범례·업종 고르기가 함께 쓴다.
 *   표는 여기 한 곳이고 테스트가 29코드 전부와 겹치지 않음을 대조한다.
 * - 글리프는 Lucide(ISC) 아이콘의 24 grid path를 inline SVG로 둔 것이다 — 라이브러리 의존성은 넣지 않는다(§13 "세트 하나만").
 *   원본: lucide-static v0.544.0 (https://lucide.dev), 라이선스 전문 `frontend/THIRD_PARTY_NOTICES.md`.
 *   stroke 굵기는 지도 마커 크기에 맞춰 CSS(`MapView.css`)가 정한다(§13 "stroke 조정 가능").
 * - 표현 전환(줌·개수, 2-3): 래스터 기준 줌 ≥15 아이콘 24px / 13~14 아이콘 16px / ≤12 점. 같은 줌에서 N ≥ 80이면 점.
 *   클러스터링은 하지 않는다(단순 임계).
 *
 * ISC License — Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2023 as part of Feather (MIT).
 * All other copyright (c) for Lucide are held by Lucide Contributors 2025.
 * Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted,
 * provided that the above copyright notice and this permission notice appear in all copies.
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR
 * CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT,
 * NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 */

/** 글리프 이름 = Lucide 아이콘 이름(`yoga-pose`·`billiard-ball` 은 세트에 맞는 것이 없어 같은 24 grid·둥근 선으로 직접 그렸다) */
export type StoreGlyph =
  | 'coffee'
  | 'croissant'
  | 'sandwich'
  | 'ice-cream-cone'
  | 'cooking-pot'
  | 'utensils'
  | 'soup'
  | 'fish'
  | 'beef'
  | 'drumstick'
  | 'pizza'
  | 'hamburger'
  | 'beer'
  | 'bottle-wine'
  | 'martini'
  | 'shopping-bag'
  | 'shopping-cart'
  | 'pill'
  | 'washing-machine'
  | 'scissors'
  | 'hand'
  | 'droplets'
  | 'graduation-cap'
  | 'lamp-desk'
  | 'yoga-pose'
  | 'monitor'
  | 'mic-vocal'
  | 'billiard-ball'
  | 'joystick'
  | 'store'

/** 표에 없는 업종코드의 글리프 */
export const STORE_GLYPH_FALLBACK: StoreGlyph = 'store'

/** 업종코드(소상공인시장진흥공단 상가정보 소분류, 엔진 config.CODE_NAME의 29개) → 글리프. 업종마다 다른 글리프(13-73, D-067) */
export const STORE_GLYPH_BY_CODE: Readonly<Record<string, StoreGlyph>> = {
  I21201: 'coffee',           // 카페
  I21001: 'croissant',        // 빵/도넛
  I21005: 'sandwich',         // 토스트/샌드위치/샐러드
  I21008: 'ice-cream-cone',   // 아이스크림/빙수
  I20101: 'cooking-pot',      // 백반/한정식
  I21007: 'utensils',         // 김밥/만두/분식
  I20201: 'soup',             // 중국집
  I20301: 'fish',             // 일식 회/초밥
  I20401: 'beef',             // 양식
  I21006: 'drumstick',        // 치킨
  I21003: 'pizza',            // 피자
  I21004: 'hamburger',        // 버거
  I21103: 'beer',             // 생맥주 전문
  I21104: 'bottle-wine',      // 요리 주점
  I21101: 'martini',          // 일반 유흥 주점
  G20405: 'shopping-bag',     // 편의점
  G20404: 'shopping-cart',    // 슈퍼마켓
  G21501: 'pill',             // 약국
  S20901: 'washing-machine',  // 세탁소
  S20701: 'scissors',         // 미용실
  S20703: 'hand',             // 네일숍
  S20702: 'droplets',         // 피부 관리실
  P10501: 'graduation-cap',   // 입시·교과학원
  R10202: 'lamp-desk',        // 독서실/스터디 카페
  P10603: 'yoga-pose',        // 요가/필라테스 학원
  R10406: 'monitor',          // PC방
  R10407: 'mic-vocal',        // 노래방
  R10310: 'billiard-ball',    // 당구장
  R10404: 'joystick',         // 전자 게임장
}

export function storeGlyphFor(bizCode: string | null | undefined): StoreGlyph {
  return (bizCode && STORE_GLYPH_BY_CODE[bizCode]) || STORE_GLYPH_FALLBACK
}

/**
 * Lucide 24 grid 내용(path·circle·rect·line만, 속성은 모두 상수). SVG 바깥 속성(stroke·fill·linecap)은 쓰는 쪽이 붙인다.
 * 문자열 그대로 마커 HTML에 들어가므로 여기 외의 값을 넣지 않는다
 */
export const STORE_GLYPH_SVG: Readonly<Record<StoreGlyph, string>> = {
  coffee:
    '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  croissant:
    '<path d="M10.2 18H4.774a1.5 1.5 0 0 1-1.352-.97 11 11 0 0 1 .132-6.487"/><path d="M18 10.2V4.774a1.5 1.5 0 0 0-.97-1.352 11 11 0 0 0-6.486.132"/><path d="M18 5a4 3 0 0 1 4 3 2 2 0 0 1-2 2 10 10 0 0 0-5.139 1.42"/><path d="M5 18a3 4 0 0 0 3 4 2 2 0 0 0 2-2 10 10 0 0 1 1.42-5.14"/><path d="M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676"/>',
  sandwich:
    '<path d="m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777"/><path d="M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25"/><path d="M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9"/><path d="m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"/><rect width="20" height="4" x="2" y="11" rx="1"/>',
  'ice-cream-cone':
    '<path d="m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11"/><path d="M17 7A5 5 0 0 0 7 7"/><path d="M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"/>',
  'cooking-pot':
    '<path d="M2 12h20"/><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="m4 8 16-4"/><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"/>',
  utensils:
    '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  soup:
    '<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 21h10"/><path d="M19.5 12 22 6"/><path d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"/><path d="M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"/><path d="M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"/>',
  fish:
    '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>',
  beef:
    '<path d="M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3"/><path d="m18.5 6 2.19 4.5a6.48 6.48 0 0 1-2.29 7.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"/><circle cx="12.5" cy="8.5" r="2.5"/>',
  drumstick:
    '<path d="M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"/><path d="m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"/>',
  pizza:
    '<path d="m12 14-1 1"/><path d="m13.75 18.25-1.25 1.42"/><path d="M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12"/><path d="M18.8 9.3a1 1 0 0 0 2.1 7.7"/><path d="M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z"/>',
  hamburger:
    '<path d="M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25"/><path d="M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2"/><path d="M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2q0 0 0 0"/><path d="m6.67 12 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"/>',
  beer:
    '<path d="M17 11h1a3 3 0 0 1 0 6h-1"/><path d="M9 12v6"/><path d="M13 12v6"/><path d="M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z"/><path d="M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"/>',
  'bottle-wine':
    '<path d="M10 3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a6 6 0 0 0 1.2 3.6l.6.8A6 6 0 0 1 17 13v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8a6 6 0 0 1 1.2-3.6l.6-.8A6 6 0 0 0 10 5z"/><path d="M17 13h-4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h4"/>',
  martini:
    '<path d="M8 22h8"/><path d="M12 11v11"/><path d="m19 3-7 8-7-8Z"/>',
  'shopping-bag':
    '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
  'shopping-cart':
    '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  pill:
    '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  'washing-machine':
    '<path d="M3 6h3"/><path d="M17 6h.01"/><rect width="18" height="20" x="3" y="2" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"/>',
  scissors:
    '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  hand:
    '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  droplets:
    '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
  'graduation-cap':
    '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  'lamp-desk':
    '<path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/>',
  'yoga-pose':
    '<circle cx="12" cy="4.5" r="2.5"/><path d="M12 10v5"/><path d="M12 10c-3 0-4.5 2.5-7.5 5"/><path d="M12 10c3 0 4.5 2.5 7.5 5"/><path d="M12 15c-3.5 0-7 1.8-7 3.8C5 20.5 7 21 9 21l6-1.8"/><path d="M12 15c3.5 0 7 1.8 7 3.8 0 1.7-2 2.2-4 2.2"/>',
  monitor:
    '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  'mic-vocal':
    '<path d="m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"/><path d="M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5"/><circle cx="16" cy="7" r="5"/>',
  'billiard-ball':
    '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="9.6" r="2.1"/><circle cx="12" cy="14.4" r="2.6"/>',
  joystick:
    '<path d="M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2Z"/><path d="M6 15v-2"/><path d="M12 15V9"/><circle cx="12" cy="6" r="3"/>',
  store:
    '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
}

/** 점포 마커 표현: 아이콘 24px / 아이콘 16px / 점 10px(기존) */
export type StoreMarkerMode = 'icon' | 'icon-small' | 'dot'

/** 래스터 기준 줌 ≥15 아이콘 24px */
export const STORE_ICON_MIN_RASTER_ZOOM = 15
/** 래스터 기준 줌 13~14 아이콘 16px, 그 아래는 점 */
export const STORE_SMALL_ICON_MIN_RASTER_ZOOM = 13
/** 같은 줌에서 점포가 이 수 이상이면 점 */
export const STORE_DOT_MIN_COUNT = 80

export function storeMarkerMode(rasterZoom: number, count: number): StoreMarkerMode {
  if (count >= STORE_DOT_MIN_COUNT) return 'dot'
  if (rasterZoom >= STORE_ICON_MIN_RASTER_ZOOM) return 'icon'
  if (rasterZoom >= STORE_SMALL_ICON_MIN_RASTER_ZOOM) return 'icon-small'
  return 'dot'
}

/** 마커 바깥 크기(px, border 포함 — box-sizing: border-box). 앵커는 그 가운데 */
export const STORE_MARKER_SIZE: Readonly<Record<StoreMarkerMode, { normal: number; active: number }>> = {
  icon: { normal: 24, active: 24 },
  'icon-small': { normal: 16, active: 16 },
  dot: { normal: 10, active: 14 },
}

/** 글리프 SVG 요소 문자열(마커·범례 공용). 상수만 들어가므로 HTML로 넣어도 안전하다 */
export function storeGlyphSvg(glyph: StoreGlyph): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${STORE_GLYPH_SVG[glyph]}</svg>`
}

/**
 * 점포 마커 HtmlIcon 내용. 점(dot)은 기존 `.map-store-marker` 그대로, 아이콘은 같은 원 안에 글리프(색은 토큰, MapView.css).
 * 선택 점포는 `--active` (바깥 링, 점이면 14px). A·B 핀은 다른 모양(글자 마커)이라 색만으로 구분하지 않는다
 */
export function storeMarkerHtml(mode: StoreMarkerMode, glyph: StoreGlyph, active: boolean): string {
  const classes = ['map-store-marker']
  if (mode !== 'dot') classes.push('map-store-marker--icon')
  if (mode === 'icon-small') classes.push('map-store-marker--icon-small')
  if (active) classes.push('map-store-marker--active')
  const inner = mode === 'dot' ? '' : storeGlyphSvg(glyph)
  return `<div class="${classes.join(' ')}">${inner}</div>`
}
