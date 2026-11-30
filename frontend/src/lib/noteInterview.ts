/**
 * 결정 노트 인터뷰 (13-71, D-065): 고정 질문 6개의 답 → 노트 네 칸. AI 없이 그대로 옮기기와, AI 초안(서버 /note-draft 한 번)을 받아 칸별로 고르기.
 * "확인한 근거"는 AI 가 만들지 않는다 — 사용자의 "직접 확인한 것" 답과 직접 센 기록을 앱이 그대로 옮긴다.
 */
import type { NoteDraftBody } from '../api/client.ts'
import type { NoteDraftResponse } from '../api/schemas.ts'
import { breakEven, flowLine, type Decision, type SiteWork } from './siteWork.ts'

export type QuestionId = 'customer' | 'why' | 'worry' | 'checked' | 'stop' | 'next'
export type Answers = Record<QuestionId, string>
export const EMPTY_ANSWERS: Answers = { customer: '', why: '', worry: '', checked: '', stop: '', next: '' }

/** 고정 질문 — 서버 backend/app/note_draft.py QUESTION_TEXT 와 같은 뜻(checked 는 서버로 보내지 않는다) */
export const QUESTIONS: { id: QuestionId; text: string; placeholder: string; local?: true }[] = [
  { id: 'customer', text: '주 손님은 누구이고, 언제 올 것 같나요?', placeholder: '예: 평일 점심 근처 직장인, 저녁엔 동네 주민' },
  { id: 'why', text: '왜 이 자리인가요?', placeholder: '예: 역 출구 앞이라 지나가는 사람이 많아 보여서' },
  { id: 'worry', text: '가장 걱정되는 점은?', placeholder: '예: 같은 업종 가게가 많고 월세가 비싸다' },
  { id: 'checked', text: '지금까지 직접 확인한 것은?', placeholder: '예: 건물주와 통화, 관리비 15만 원', local: true },
  { id: 'stop', text: '어떤 결과가 나오면 접거나 미룰 건가요?', placeholder: '예: 점심에 사람이 생각보다 적으면' },
  { id: 'next', text: '다음에 하려는 일은?', placeholder: '예: 주말에도 가 보기' },
]

export const MAX_ANSWER = 300
/** AI 에 보내는 센 기록 줄 수(최근 것부터) */
export const MAX_FLOW_LINES = 5

const flowEvidence = (work: SiteWork) => work.counts.map((c) => `${flowLine(c)} 지나감(직접 셈)`)

/** 확인한 근거 = "직접 확인한 것" 답 + 직접 센 기록. AI 를 거치지 않는다 */
export function evidenceOf(answers: Answers, work: SiteWork): string {
  return [answers.checked.trim(), ...flowEvidence(work)].filter(Boolean).join('\n')
}

/** AI 없이 답을 그대로 옮긴 노트 네 칸 */
export function directNote(answers: Answers, work: SiteWork): Omit<Decision, 'status'> {
  const a = Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, v.trim()])) as Answers
  return {
    hypothesis: [a.customer, a.why && `이유: ${a.why}`].filter(Boolean).join('\n'),
    changeIf: a.stop,
    evidence: evidenceOf(answers, work),
    next: [a.next, a.worry && `확인할 것: ${a.worry}`].filter(Boolean).join('\n'),
  }
}

/** /note-draft 요청 — 업종·구·답(checked 제외)·앱이 계산한 손익분기 하루 손님 수·센 기록 줄. 월세 원값·좌표·점수는 넣지 않는다 */
export function draftBody(bizCode: string, gu: string | null, answers: Answers, work: SiteWork): NoteDraftBody {
  const be = breakEven(work.breakEven)
  return {
    biz_code: bizCode,
    gu,
    answers: { customer: answers.customer.trim(), why: answers.why.trim(), worry: answers.worry.trim(), stop: answers.stop.trim(), next: answers.next.trim() },
    break_even_per_day: be ? be.perDay : null,
    flow_lines: work.counts.slice(-MAX_FLOW_LINES).map(flowLine),
  }
}

/** AI 초안 → 노트 네 칸(근거는 앱이 채운다) */
export function aiNote(draft: NoteDraftResponse, answers: Answers, work: SiteWork): Omit<Decision, 'status'> {
  return { hypothesis: draft.hypothesis.trim(), changeIf: draft.change_if.trim(), evidence: evidenceOf(answers, work), next: draft.next.trim() }
}

export const hasAnyAnswer = (a: Answers) => Object.values(a).some((v) => v.trim() !== '')
export const hasAiAnswer = (a: Answers) => QUESTIONS.some((q) => !q.local && a[q.id].trim() !== '')
