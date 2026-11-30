import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { briefText, type Brief } from '../lib/siteBrief.ts'
import { Icon } from './Icon.tsx'
import './SiteBriefDialog.css'

const FOCUSABLE = 'button, [href], textarea, input, [tabindex]:not([tabindex="-1"])'

/**
 * 입지 검토 요약 창 (④, 13-69, D-063): lib/siteBrief 가 묶은 한 장을 보여 주고 글로 복사·인쇄한다. AI 가 쓰지 않는다.
 * 인쇄는 이 창만 찍는다(`html.print-brief` — SiteBriefDialog.css 의 @media print).
 */
export function SiteBriefDialog({ brief, onClose }: { brief: Brief; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<string | null>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  useEffect(() => {
    const done = () => document.documentElement.classList.remove('print-brief')
    window.addEventListener('afterprint', done)
    return () => {
      window.removeEventListener('afterprint', done)
      done()
    }
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !ref.current) return
    const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard 없음')
      await navigator.clipboard.writeText(briefText(brief))
      setStatus('요약을 글로 복사했습니다. 신청서·메일에 붙여 넣고 고쳐 쓰세요.')
    } catch {
      setStatus('자동 복사가 되지 않았습니다. 내용을 직접 선택해 복사하세요.')
    }
  }
  const print = () => {
    document.documentElement.classList.add('print-brief')
    window.print()
  }

  return createPortal(
    <div className="updates-backdrop brief-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        className="updates brief"
        role="dialog"
        aria-modal="true"
        aria-labelledby="brief-title"
        aria-describedby="brief-notice"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <header className="updates__head">
          <h2 id="brief-title" className="updates__title">
            {brief.title}
          </h2>
          <button type="button" className="updates__close" aria-label="요약 닫기" onClick={onClose}>
            <Icon name="x" size={20} />
          </button>
        </header>
        <div className="updates__body">
          <p id="brief-notice" className="brief__notice">
            {brief.notice}
          </p>
          {brief.sections.map((s) => (
            <section key={s.heading} className="brief__section">
              <h3 className="brief__heading">{s.heading}</h3>
              <ul className="brief__lines">
                {s.lines.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </section>
          ))}
          <div className="brief__actions">
            <button type="button" className="button button--primary" onClick={copy}>
              글로 복사
            </button>
            <button type="button" className="button button--secondary" onClick={print}>
              인쇄 · PDF로 저장
            </button>
          </div>
          {status && (
            <p className="brief__status" role="status">
              {status}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
