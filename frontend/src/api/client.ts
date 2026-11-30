/**
 * Backend API 호출 (TASKS 4-4). frontend는 이 경로만 부른다: GET /businesses, POST /analyze,
 * POST /nearby-stores(4차, 분석 성공 뒤 같은 좌표·업종으로 반경 안 동종 점포), GET /health(8-D3 반경 광고, 9-C4 데이터 메타).
 * 성공 응답 헤더 X-Data-Version(9-C4)은 파싱한 응답 객체에 붙여 둔다(lib/dataVersion.ts).
 * 개발 서버에서는 vite proxy가 같은 경로를 FastAPI로 넘긴다(vite.config.ts).
 *
 * 모든 응답은 schemas.ts의 Zod schema로 검증한다. 검증 실패는 조용히 넘기지 않고
 * `schema` 실패로 돌려주고 console.error에 issue를 남긴다.
 * 오류 분기는 error.code로만 한다(D-014). message는 표시용이다.
 */
import type { z } from 'zod'
import type { AskResponse, NoteDraftResponse, InsightsResponse, RankResponse, StationsResponse, SummaryResponse, SupportMatchResponse } from './schemas.ts'
import {
  AnalyzeResponseSchema,
  BusinessCatalogSchema,
  ErrorResponseSchema,
  AskResponseSchema,
  NoteDraftResponseSchema,
  HealthSchema,
  InsightsResponseSchema,
  SummaryResponseSchema,
  NearbyStoresResponseSchema,
  PlacesResponseSchema,
  type AnalyzeResponse,
  type BusinessCatalog,
  type ErrorResponse,
  type Health,
  type NearbyStoresResponse,
  type PlacesResponse,
  RankResponseSchema,
  StationsResponseSchema,
  SupportMatchResponseSchema,
} from './schemas.ts'
import { DATA_VERSION_HEADER, stampDataVersion } from '../lib/dataVersion.ts'

export type ApiFailure =
  | { kind: 'api'; status: number; error: ErrorResponse['error'] }      // backend 오류 계약 응답 (422·500)
  | { kind: 'network' }                                                // 응답 없음
  | { kind: 'schema'; endpoint: string; status: number }               // 응답이 계약과 다름

export type ApiResult<T> = { ok: true; data: T } | { ok: false; failure: ApiFailure }

/**
 * POST /analyze 요청 body (backend AnalyzeRequest 중 이 화면이 쓰는 필드).
 * radius_m(8-D3): 서버가 반경을 2개 이상 광고할 때만 넣는다. 없으면 서버 기본 500m (구버전·새 v0.3 서버에는 보내지 않는다).
 */
export type AnalyzeRequest = { lat: number; lng: number; biz_code: string; radius_m?: number }

/** 요청이 기대하는 분석 반경 (radius_m 이 없으면 서버 기본 500m) */
export const DEFAULT_RADIUS_M = 500
export const requestRadius = (req: AnalyzeRequest): number => req.radius_m ?? DEFAULT_RADIUS_M

function schemaFailure(endpoint: string, status: number, issues: unknown): ApiResult<never> {
  console.error(`[api] ${endpoint} 응답이 schema와 다릅니다 (status ${status})`, issues)
  return { ok: false, failure: { kind: 'schema', endpoint, status } }
}

async function request<T>(endpoint: string, schema: z.ZodType<T>, init: RequestInit): Promise<ApiResult<T>> {
  let res: Response
  try {
    res = await fetch(endpoint, init)
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e   // 호출한 쪽이 취소한 요청
    return { ok: false, failure: { kind: 'network' } }
  }

  let body: unknown
  try {
    body = await res.json()
  } catch (e) {
    // 본문을 읽는 중 호출한 쪽이 취소했다 — 스키마 오류가 아니다(콘솔에 남기지 않고 그대로 던진다, 13-33 화면 확인에서 발견)
    if (init.signal?.aborted || (e instanceof DOMException && e.name === 'AbortError')) throw e
    // JSON이 아닌 5xx = backend가 아니라 중간(dev proxy 등)이 낸 응답. backend 500은 항상 JSON 오류 계약이다
    if (res.status >= 500) return { ok: false, failure: { kind: 'network' } }
    return schemaFailure(endpoint, res.status, 'JSON이 아닌 응답')
  }

  if (res.ok) {
    const parsed = schema.safeParse(body)
    return parsed.success
      ? { ok: true, data: stampDataVersion(parsed.data, res.headers.get(DATA_VERSION_HEADER)) }
      : schemaFailure(endpoint, res.status, parsed.error.issues)
  }
  const err = ErrorResponseSchema.safeParse(body)
  if (err.success) return { ok: false, failure: { kind: 'api', status: res.status, error: err.data.error } }
  return schemaFailure(endpoint, res.status, err.error.issues)
}

/** GET /health — 반경 광고(engine, 8-D3)와 데이터 메타(data, 9-C4)를 쓴다. */
export function fetchHealth(signal?: AbortSignal): Promise<ApiResult<Health>> {
  return request('/health', HealthSchema, { signal })
}

export function fetchBusinesses(signal?: AbortSignal): Promise<ApiResult<BusinessCatalog>> {
  return request('/businesses', BusinessCatalogSchema, { signal })
}

export function analyze(body: AnalyzeRequest, signal?: AbortSignal): Promise<ApiResult<AnalyzeResponse>> {
  return request('/analyze', AnalyzeResponseSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
}

/** POST /places {q} — 장소 이름 검색 프록시(12-14, D-036). 서버가 /health places.enabled 로 광고할 때만 부른다. 본문이라 요청 로그에 검색어가 남지 않는다 */
export function searchPlaces(query: string, signal?: AbortSignal): Promise<ApiResult<PlacesResponse>> {
  return request('/places', PlacesResponseSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: query }),
    signal,
  })
}

/** POST /rank {lat,lng,radius_m} — 이 지점의 29개 업종 종합점수 순위(R1 13-16). 업종은 보내지 않는다(기본 가중치) */
export function fetchRank(body: { lat: number; lng: number; radius_m?: number }, signal?: AbortSignal): Promise<ApiResult<RankResponse>> {
  return request('/rank', RankResponseSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
}

/** POST /insights {lat,lng,biz_code} — 시간대·인구 카드 자료(R1 13-15). 이전 서버에는 없다(404 → 카드 없음) */
export function fetchInsights(body: { lat: number; lng: number; biz_code: string }, signal?: AbortSignal): Promise<ApiResult<InsightsResponse>> {
  return request('/insights', InsightsResponseSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
}

/** POST /summary — AI 요약(R2 13-23). 서버가 /health ai.enabled 로 광고할 때만 부른다 */
export function fetchSummary(body: { lat: number; lng: number; biz_code: string; radius_m?: number }, signal?: AbortSignal): Promise<ApiResult<SummaryResponse>> {
  return request('/summary', SummaryResponseSchema, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })
}

export type AskTurn = { role: 'user' | 'assistant'; content: string }
export type AskProfileBody = { stage: string | null; youth: boolean | null; preferred: string[] | null }
/** POST /ask — 분석 자료 안에서만 답하는 자유 질문(R2 13-24). 최근 6턴만 보낸다(서버도 자른다) */
export function askQuestion(
  body: { lat: number; lng: number; biz_code: string; radius_m?: number; question: string; history: AskTurn[]; profile: AskProfileBody | null },
  signal?: AbortSignal,
): Promise<ApiResult<AskResponse>> {
  return request('/ask', AskResponseSchema, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })
}

export type NoteDraftBody = {
  biz_code: string
  gu: string | null
  answers: { customer: string; why: string; worry: string; stop: string; next: string }
  break_even_per_day: number | null
  flow_lines: string[]
}
/** POST /note-draft — 결정 노트 AI 초안(13-71, D-065). 좌표·점수·월세 원값·"직접 확인한 것"은 보내지 않는다. 서버가 /health ai.enabled 일 때만 */
export function draftNote(body: NoteDraftBody, signal?: AbortSignal): Promise<ApiResult<NoteDraftResponse>> {
  return request('/note-draft', NoteDraftResponseSchema, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })
}

export type SupportMatchBody = { biz_code: string; gu?: string; profile: AskProfileBody | null; limit?: number }
/** POST /support/match — 조건에 맞는 지원사업 공고(R3 13-32). 서버가 /health support.enabled 로 광고할 때만 부른다 */
export function fetchSupportMatch(body: SupportMatchBody, signal?: AbortSignal): Promise<ApiResult<SupportMatchResponse>> {
  return request('/support/match', SupportMatchResponseSchema, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })
}

/** GET /stations — 엔진이 읽은 인천권 역 211개(13-17 자동완성). 외부 API 없음 */
export function fetchStations(signal?: AbortSignal): Promise<ApiResult<StationsResponse>> {
  return request('/stations', StationsResponseSchema, { signal })
}

/** POST /nearby-stores — body는 분석 요청과 같은 좌표·업종 (backend NearbyStoresRequest). */
export function fetchNearbyStores(body: AnalyzeRequest, signal?: AbortSignal): Promise<ApiResult<NearbyStoresResponse>> {
  return request('/nearby-stores', NearbyStoresResponseSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
}
