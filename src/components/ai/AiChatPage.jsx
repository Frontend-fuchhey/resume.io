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
        <button type="button" onClick={() => navigate('/')} aria-label="ResumeWave home" className="rounded-lg">
          <Brand size={32} />
        </button>
        <button type="button" onClick={startOver} disabled={Boolean(pending)} className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-white px-4 py-2 text-xs font-semibold hover:border-charcoal disabled:opacity-40">
          <RotateCcw size={14} aria-hidden="true" /> Start over
        </button>
      </header>

      <main className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section aria-label="Chat" className="flex min-w-0 flex-col rounded-[22px] border border-sand-border bg-white shadow-card lg:sticky lg:top-4 lg:h-[calc(100vh-6rem)]">
          <h1 className="border-b border-sand-border px-5 py-4 text-base font-bold">
            Tell me about <span className="font-display font-normal text-studioOrange">yourself</span>
          </h1>

          <div role="log" aria-live="polite" className="max-h-[50vh] min-h-[180px] flex-1 space-y-3 overflow-y-auto px-5 py-4 text-sm leading-relaxed lg:max-h-none">
            {!chat.turns.length && !pending && (
              <p className="text-earth">Write in your own words, even in simple or mixed English: your name, work, studies, skills and how to contact you.</p>
            )}
            {chat.turns.map((t, i) => (
              <div key={i} className="space-y-3">
                <Mine>{t.text}</Mine>
                <p className="mr-8 w-fit rounded-2xl rounded-bl-md bg-sand px-4 py-2.5">{t.reply}</p>
              </div>
            ))}
            {pending && (
              <>
                <Mine>{pending}</Mine>
                <p className="w-fit animate-pulse rounded-2xl rounded-bl-md bg-sand px-4 py-2.5 text-earth motion-reduce:animate-none">Writing your draft…</p>
              </>
            )}
            <div ref={end} />
          </div>

          <div className="space-y-3 border-t border-sand-border p-4">
            {error && (
              <p role="alert" className="rounded-xl border border-studioOrange/40 bg-studioOrange-subtle px-3 py-2 text-xs leading-relaxed">
                {error}
              </p>
            )}
            {chat.questions.length > 0 && !pending && !full && (
              <ul aria-label="Questions to make your resume better" className="flex flex-wrap gap-2">
                {chat.questions.map((q) => (
                  <li key={q}>
                    <button type="button" onClick={() => answer(q)} aria-pressed={question === q} className="rounded-full border border-sand-border bg-sand px-3 py-1.5 text-left text-xs hover:border-charcoal aria-pressed:border-charcoal aria-pressed:bg-white">
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {question && (
              <p className="flex items-start gap-2 text-xs text-earth">
                <span className="flex-1">Answering: {question}</span>
                <button type="button" onClick={() => setQuestion('')} aria-label="Stop answering this question" className="rounded">
                  <X size={14} aria-hidden="true" />
                </button>
              </p>
            )}
            {full ? (
              <p className="text-xs text-earth">This chat is full. Open the draft in the editor to keep changing it, or start over.</p>
            ) : (
              <form onSubmit={submit} className="flex items-end gap-2 rounded-2xl border border-sand-border p-2 focus-within:border-charcoal">
                <label htmlFor="ai-chat" className="sr-only">
                  Your message
                </label>
                <textarea
                  id="ai-chat"
                  ref={box}
                  rows={2}
                  maxLength={4000}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && submit(e)}
                  placeholder={chat.turns.length ? 'Add or correct something…' : 'I work at… I studied… I can…'}
                  className="min-w-0 flex-1 resize-none bg-transparent px-2 py-1 text-base outline-none sm:text-sm"
                />
                <button type="submit" disabled={!input.trim() || Boolean(pending)} aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[1.5px] border-charcoal disabled:opacity-30">
                  <SendHorizontal size={17} aria-hidden="true" />
                </button>
              </form>
            )}
            <p className="text-[11px] leading-relaxed text-earth">What you type is sent to an AI service to write your draft. AI can make mistakes, so check every line before you use it.</p>
          </div>
        </section>

        <section aria-label="Resume preview" className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold">Your draft</h2>
            <button type="button" onClick={openInEditor} disabled={!preview || Boolean(pending)} className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-charcoal px-4 py-2 text-xs font-semibold transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-30 motion-reduce:transform-none">
              Open in editor <ArrowRight size={14} aria-hidden="true" className="text-studioOrange" />
            </button>
          </div>
          <div ref={paper}>
            {preview && width > 0 ? (
              <div className="mx-auto w-fit overflow-hidden rounded-lg shadow-sheet">
                <TemplateThumb id={TEMPLATE} width={width} resume={preview} />
              </div>
            ) : (
              <p className="grid min-h-[240px] place-items-center rounded-2xl border border-dashed border-sand-deep bg-white/70 px-6 text-center text-sm text-earth">
                Your resume appears here after your first message.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

function Mine({ children }) {
  return <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-charcoal px-4 py-2.5 text-white">{children}</p>
}
