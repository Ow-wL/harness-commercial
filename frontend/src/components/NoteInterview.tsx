import { useEffect, useId, useRef, useState } from 'react'
import { draftNote } from '../api/client.ts'
import { AI_ERROR_TEXT } from '../content/ai.ts'
import {
  aiNote,
  directNote,
  draftBody,
  EMPTY_ANSWERS,
  hasAiAnswer,
  hasAnyAnswer,
  MAX_ANSWER,
  MAX_FLOW_LINES,
  QUESTIONS,
  type Answers,
} from '../lib/noteInterview.ts'
import { breakEven, type Decision, type SiteWork } from '../lib/siteWork.ts'

type NoteFields = Omit<Decision, 'status'>
type FieldKey = keyof NoteFields
const FIELDS: { key: FieldKey; label: string }[] = [
  { key: 'hypothesis', label: '내 가설' },
  { key: 'changeIf', label: '판단을 바꿀 조건' },
  { key: 'evidence', label: '확인한 근거' },
  { key: 'next', label: '다음 행동' },
]

type Stage =
  | { kind: 'closed' }
  | { kind: 'asking'; step: number }
  | { kind: 'review' }
  | { kind: 'draft'; fields: NoteFields; source: 'ai' | 'direct'; dropped: number }

/**
 * 결정 노트 인터뷰 (13-71, D-065): 고정 질문 6개(건너뛰기 가능) → 답을 그대로 옮기거나 AI 초안을 한 번 받아 → 칸마다 넣을지 고른다.
 * 상태(검토 중 등)는 고르지 않는다. 이미 적힌 칸은 기본으로 바꾸지 않는다. AI 로 보내는 내용을 보내기 전에 보여 준다.
 */
export function NoteInterview({
  work,
  ai,
  onApply,
}: {
  work: SiteWork
  /** 서버가 AI 를 광고할 때만 — 없으면 "그대로 옮기기"만 */
  ai: { bizCode: string; gu: string | null } | null
  onApply: (fields: Partial<NoteFields>) => void
}) {
  const id = useId()
  const [stage, setStage] = useState<Stage>({ kind: 'closed' })
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS)
  const [picked, setPicked] = useState<Record<FieldKey, boolean>>({ hypothesis: false, changeIf: false, evidence: false, next: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => () => abort.current?.abort(), [])
  useEffect(() => {
    if (stage.kind === 'asking') inputRef.current?.focus()
    else if (stage.kind === 'review' || stage.kind === 'draft') headRef.current?.focus()
  }, [stage])

  const openDraft = (fields: NoteFields, source: 'ai' | 'direct', dropped: number) => {
    // 빈 칸·이미 적힌 칸: 초안이 있고 지금 칸이 비어 있으면 기본으로 넣는다
    setPicked({
      hypothesis: !!fields.hypothesis && !work.decision.hypothesis.trim(),
      changeIf: !!fields.changeIf && !work.decision.changeIf.trim(),
      evidence: !!fields.evidence && !work.decision.evidence.trim(),
      next: !!fields.next && !work.decision.next.trim(),
    })
    setStage({ kind: 'draft', fields, source, dropped })
  }

  const requestDraft = async () => {
    if (!ai || busy) return
    setBusy(true)
    setError(null)
    const ac = new AbortController()
    abort.current = ac
    try {
      const r = await draftNote(draftBody(ai.bizCode, ai.gu, answers, work), ac.signal)
      if (ac.signal.aborted) return
      if (r.ok) openDraft(aiNote(r.data, answers, work), 'ai', r.data.dropped)
      else setError(r.failure.kind === 'api' ? (AI_ERROR_TEXT[r.failure.error.code] ?? AI_ERROR_TEXT.ai_upstream!) : AI_ERROR_TEXT.ai_upstream!)
    } catch {
      // 닫혀서 취소됨
    } finally {
      if (!ac.signal.aborted) setBusy(false)
    }
  }

  const close = () => {
    abort.current?.abort()
    setBusy(false)
    setError(null)
    setAnswers(EMPTY_ANSWERS)
    setStage({ kind: 'closed' })
  }

  if (stage.kind === 'closed') {
    return (
      <div className="interview__start">
        <button
          type="button"
          className="button button--secondary"
          onClick={() => {
            setDone(null)
            setStage({ kind: 'asking', step: 0 })
          }}
        >
          질문에 답하며 채우기
        </button>
        <span className="verify__hint">질문 {QUESTIONS.length}개 · 모르는 건 건너뛰어도 돼요{ai ? ' · 끝나면 AI 초안도 받을 수 있어요' : ''}</span>
        {done && (
          <p className="interview__done" role="status">
            {done}
          </p>
        )}
      </div>
    )
  }

  if (stage.kind === 'asking') {
    const q = QUESTIONS[stage.step]!
    const last = stage.step === QUESTIONS.length - 1
    const next = () => setStage(last ? { kind: 'review' } : { kind: 'asking', step: stage.step + 1 })
    return (
      <div className="interview" role="group" aria-label="결정 노트 질문">
        <p className="interview__progress">
          질문 {stage.step + 1} / {QUESTIONS.length}
        </p>
        <label htmlFor={`${id}-a`} className="interview__q">
          {q.text}
        </label>
        <textarea
          ref={inputRef}
          id={`${id}-a`}
          className="input verify__text"
          rows={3}
          maxLength={MAX_ANSWER}
          placeholder={q.placeholder}
          value={answers[q.id]}
          onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
        />
        {q.local && <p className="verify__hint">이 답은 AI 로 보내지 않고 "확인한 근거" 칸에 그대로 들어가요.</p>}
        <div className="interview__actions">
          <button type="button" className="button button--ghost-fill" disabled={stage.step === 0} onClick={() => setStage({ kind: 'asking', step: stage.step - 1 })}>
            이전
          </button>
          <button type="button" className="button button--primary" onClick={next}>
            {answers[q.id].trim() ? (last ? '다 했어요' : '다음') : '건너뛰기'}
          </button>
          <button type="button" className="button button--ghost-fill interview__quit" onClick={close}>
            그만두기
          </button>
        </div>
      </div>
    )
  }

  if (stage.kind === 'review') {
    const be = breakEven(work.breakEven)
    const flows = Math.min(work.counts.length, MAX_FLOW_LINES)
    const canAi = ai !== null && hasAiAnswer(answers)
    return (
      <div className="interview" role="group" aria-labelledby={`${id}-review`}>
        <h4 id={`${id}-review`} ref={headRef} tabIndex={-1} className="interview__head">
          내 답
        </h4>
        <dl className="interview__answers">
          {QUESTIONS.map((q) => (
            <div key={q.id}>
              <dt>{q.text}</dt>
              <dd>{answers[q.id].trim() || '—'}</dd>
            </div>
          ))}
        </dl>
        {canAi && (
          <div className="interview__send">
            <p className="interview__send-title">AI 로 보내는 것</p>
            <ul>
              <li>업종{ai!.gu ? `과 구(${ai!.gu})` : ''}</li>
              <li>위 답 — "직접 확인한 것"은 빼고</li>
              <li>{be ? `손익분기 하루 손님 ${be.perDay.toLocaleString('ko-KR')}명(계산 결과만)` : '손익분기: 계산 안 함'}</li>
              <li>{flows ? `직접 센 기록 ${flows}개(센 시간·인원 그대로)` : '직접 센 기록: 없음'}</li>
            </ul>
            <p className="verify__hint">월세 금액·위치 좌표·점수는 보내지 않아요. 답과 초안은 서버 기록에 남기지 않아요. 하루 5번까지.</p>
          </div>
        )}
        {error && (
          <p className="interview__error" role="alert">
            {error}
          </p>
        )}
        <div className="interview__actions">
          {canAi && (
            <button type="button" className="button button--primary" disabled={busy} onClick={() => void requestDraft()}>
              {busy ? 'AI 초안 만드는 중…' : 'AI 초안 만들기'}
            </button>
          )}
          <button
            type="button"
            className={canAi ? 'button button--secondary' : 'button button--primary'}
            disabled={busy || !hasAnyAnswer(answers)}
            onClick={() => openDraft(directNote(answers, work), 'direct', 0)}
          >
            답을 그대로 옮기기
          </button>
          <button type="button" className="button button--ghost-fill" disabled={busy} onClick={() => setStage({ kind: 'asking', step: 0 })}>
            답 고치기
          </button>
          <button type="button" className="button button--ghost-fill interview__quit" onClick={close}>
            그만두기
          </button>
        </div>
      </div>
    )
  }

  const { fields, source, dropped } = stage
  const any = FIELDS.some((f) => picked[f.key])
  return (
    <div className="interview" role="group" aria-labelledby={`${id}-draft`}>
      <h4 id={`${id}-draft`} ref={headRef} tabIndex={-1} className="interview__head">
        {source === 'ai' ? 'AI 초안' : '내 답으로 만든 노트'}
        <span className="interview__badge">{source === 'ai' ? 'AI 초안 · 틀릴 수 있어요' : 'AI 없음'}</span>
      </h4>
      <p className="verify__hint">
        넣을 칸만 고르세요. 넣은 뒤에도 고칠 수 있어요. "확인한 근거"는 AI 가 아니라 내 답과 직접 센 기록 그대로예요.
        {dropped > 0 && ' 내가 넣지 않은 숫자가 든 줄은 뺐어요.'}
      </p>
      <ul className="interview__draft">
        {FIELDS.map((f) => {
          const text = fields[f.key]
          const current = work.decision[f.key].trim()
          return (
            <li key={f.key} className="interview__draft-item">
              <label className="interview__pick">
                <input
                  type="checkbox"
                  checked={picked[f.key]}
                  disabled={!text}
                  onChange={(e) => setPicked({ ...picked, [f.key]: e.target.checked })}
                />
                <span className="verify__label">{f.label}</span>
                {current && text && <span className="interview__replace">지금 적힌 내용을 바꿔요</span>}
              </label>
              <p className="interview__text">{text || '(내용 없음)'}</p>
            </li>
          )
        })}
      </ul>
      <div className="interview__actions">
        <button
          type="button"
          className="button button--primary"
          disabled={!any}
          onClick={() => {
            const out: Partial<NoteFields> = {}
            for (const f of FIELDS) if (picked[f.key] && fields[f.key]) out[f.key] = fields[f.key]
            onApply(out)
            setDone(`노트에 ${Object.keys(out).length}칸을 넣었어요. 아래에서 고칠 수 있어요.`)
            setAnswers(EMPTY_ANSWERS)
            setStage({ kind: 'closed' })
          }}
        >
          노트에 넣기
        </button>
        <button type="button" className="button button--ghost-fill" onClick={() => setStage({ kind: 'review' })}>
          돌아가기
        </button>
        <button type="button" className="button button--ghost-fill interview__quit" onClick={close}>
          그만두기
        </button>
      </div>
    </div>
  )
}
