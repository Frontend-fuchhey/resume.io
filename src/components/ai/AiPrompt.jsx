import { useEffect, useRef, useState } from 'react'
import { navigate } from '../../lib/router'

export const PROMPT_KEY = 'ai_prompt'

const SAMPLES = ["I'm a product designer with 6 years in fintech…", 'I just graduated in computer science…', "I've taught for 5 years and want to move into product…"]
const CHIPS = [
  ['Fresh graduate', 'I just graduated in computer science and want my first developer job.'],
  ['Career change', 'I spent 5 years in teaching and want to move into product management.'],
]

/** Types example prompts into the placeholder until the box is used. */
function useTypingPlaceholder(box) {
  useEffect(() => {
    const el = box.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    let n = 0
    let dir = 1
    let timer
    const tick = () => {
      let wait = 90
      if (document.activeElement !== el && !el.value) {
        n += dir
        el.placeholder = `${SAMPLES[i].slice(0, n)}|`
        wait = dir > 0 ? 55 : 20
        if (n >= SAMPLES[i].length) {
          dir = -1
          wait = 1800
        } else if (n <= 0) {
          dir = 1
          i = (i + 1) % SAMPLES.length
          wait = 400
        }
      } else el.placeholder = 'Tell me about your work…'
      timer = setTimeout(tick, wait)
    }
    tick()
    return () => clearTimeout(timer)
  }, [box])
}

/** The hero box. Its look comes from landing.css (.ai, .airow, .draft). */
export default function AiPrompt() {
  const [value, setValue] = useState('')
  const box = useRef(null)
  useTypingPlaceholder(box)

  const submit = (e) => {
    e.preventDefault()
    if (!value.trim()) return box.current.focus()
    sessionStorage.setItem(PROMPT_KEY, value.trim())
    navigate('/ai')
  }

  return (
    <form className="ai" onSubmit={submit}>
      <label htmlFor="ai-prompt">
        <span aria-hidden="true">✦</span> Tell AI about yourself, get a first draft
      </label>
      <textarea
        id="ai-prompt"
        ref={box}
        rows={2}
        maxLength={4000}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && submit(e)}
        placeholder={SAMPLES[0]}
      />
      <div className="airow">
        {CHIPS.map(([label, say]) => (
          <button
            key={label}
            type="button"
            data-say=""
            onClick={() => {
              setValue(say)
              box.current.focus()
            }}
          >
            {label}
          </button>
        ))}
        <button type="submit" className="btn draft">
          Draft it
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 21L14 10" strokeWidth="3.5" />
            <path className="s1" d="M17 0l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
            <path className="s2" d="M6 1l1.3 3.2L10.5 5.5 7.3 6.8 6 10 4.7 6.8 1.5 5.5l3.2-1.3z" />
            <path className="s3" d="M20 14l1.2 2.8L24 18l-2.8 1.2L20 22l-1.2-2.8L16 18l2.8-1.2z" />
          </svg>
        </button>
      </div>
    </form>
  )
}
