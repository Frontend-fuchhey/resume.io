import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, RotateCcw, SendHorizontal, X } from 'lucide-react'
import { TEMPLATE_BY_ID } from '../../config/templates'
import { blankResume } from '../../lib/factory'
import { navigate } from '../../lib/router'
import { useResumeStore } from '../../store/useResumeStore'
import { Brand } from '../brand'
import { TemplateThumb } from '../templates/TemplateThumb'
import { PROMPT_KEY } from './AiPrompt'

const CHAT_KEY = 'ai_chat'
const TEMPLATE = 'classic'
const MAX_TURNS = 8
const EMPTY = { turns: [], resume: null, draft: null, questions: [] }

// Kept for this tab only, so Back from the editor or a reload does not lose the chat.
function savedChat() {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(CHAT_KEY)) }
  } catch {
    return EMPTY
  }
}

export default function AiChatPage() {
  const [chat, setChat] = useState(savedChat)
  const [input, setInput] = useState('')
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  const [width, setWidth] = useState(0)
  const box = useRef(null)
  const paper = useRef(null)
  const end = useRef(null)
  const busy = useRef(false)
  const full = chat.turns.length >= MAX_TURNS

  const send = async (text, about, base) => {
    if (busy.current || !text) return
    busy.current = true
    setPending(text)
    setError('')
    setInput('')
    setQuestion('')
    const turn = { text, question: about }
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: [...base.turns, turn].map(({ text, question }) => ({ text, question })), draft: base.draft }),
        signal: AbortSignal.timeout(70_000),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.resume) throw new Error(data?.error?.message || 'Something went wrong. Please try again.')
      setChat({ turns: [...base.turns, { ...turn, reply: data.message }], resume: data.resume, draft: data.draft, questions: data.questions })
    } catch (err) {
      // Give the text back so nothing has to be typed twice.
      setInput(text)
      setQuestion(about)
      setError(err.name === 'TimeoutError' ? 'The AI took too long. Please try again.' : err.name === 'TypeError' ? 'Could not reach the server. Check your connection and try again.' : err.message)
    } finally {
      busy.current = false
      setPending('')
    }
  }

  useEffect(() => {
    const first = sessionStorage.getItem(PROMPT_KEY)
    if (!first) return
    sessionStorage.removeItem(PROMPT_KEY)
    setChat(EMPTY)
    send(first, '', EMPTY)
    // Only for the text carried over from the landing page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    sessionStorage.setItem(CHAT_KEY, JSON.stringify(chat))
  }, [chat])

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [chat, pending, error])

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.min(600, Math.floor(entry.contentRect.width))))
    watch.observe(paper.current)
    return () => watch.disconnect()
  }, [])

  const preview = useMemo(() => {
    if (!chat.resume) return null
    const blank = blankResume()
    return { ...blank, ...chat.resume, templateId: TEMPLATE, formatting: { ...blank.formatting, accentColor: TEMPLATE_BY_ID[TEMPLATE].accent } }
  }, [chat.resume])

  const openInEditor = () => {
    // importResume always makes a new saved resume; existing ones are untouched.
    useResumeStore.getState().importResume(preview)
    navigate('/editor')
  }

  const submit = (e) => {
    e.preventDefault()
    if (!full) send(input.trim(), question, chat)
  }

  const answer = (q) => {
    setQuestion(q)
    box.current.focus()
  }

  const startOver = () => {
    setChat(EMPTY)
    setInput('')
    setQuestion('')
    setError('')
    box.current?.focus() // no box while the chat is full
  }


  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-10 font-poppins text-charcoal sm:px-6">
      <header className="flex h-[72px] items-center justify-between gap-3">
        <button type="button" onClick={() => navigate("/")} aria-label="ResumeWave home" className="rounded-lg">
          <Brand size={32} />
        </button>
        <button type="button" onClick={startOver} disabled={Boolean(pending)} className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-white px-4 py-2 text-xs font-semibold hover:border-charcoal disabled:opacity-40">
          <RotateCcw size={14} aria-hidden="true" /> Start over
        </button>
      </header>
      <main ref={paper} />
    </div>
  )
}
