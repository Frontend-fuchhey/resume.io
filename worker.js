import { LIMITS, SCHEMA, SYSTEM, sanitise, text, userPrompt } from './src/lib/ai/resume.js'

const MAX_BODY = 64_000
// Workers AI free tier is used unless the owner adds an ANTHROPIC_API_KEY secret.
const WORKERS_MODEL = '@cf/openai/gpt-oss-20b'

const json = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

class ChatError extends Error {
  constructor(status, code, message) {
    super(message)
    Object.assign(this, { status, code })
  }
}
const busy = () => new ChatError(503, 'unavailable', 'The AI is not available right now. Please try again in a minute.')
const quota = () => new ChatError(429, 'quota', 'Today’s free AI drafts are used up. Please try again tomorrow, or start from a blank page.')
const unclear = () => new ChatError(502, 'bad_reply', 'The AI gave an unreadable answer. Please send your message again.')

function parse(content) {
  try {
    return JSON.parse(content)
  } catch {
    throw unclear()
  }
}

async function askClaude(env, prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2026-10-21' },
    body: JSON.stringify({
      model: 'claude-haiku-5-5',
      max_tokens: 8000,
      system: SYSTEM,
      messages: [{ role: 'user', content: prompt }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    }),
    signal: AbortSignal.timeout(60_000),
  })
  if (!res.ok) {
    const detail = await res.text()
    console.error('Claude API', res.status, detail.slice(0, 300))
    throw /credit balance|spend limit/i.test(detail) ? quota() : busy()
  }
  const data = await res.json()
  if (data.stop_reason !== 'end_turn') throw unclear()
  return parse(data.content?.find((b) => b.type === 'text')?.text)
}

async function askWorkersAI(env, prompt) {
  const out = await env.AI.run(WORKERS_MODEL, {
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_schema', json_schema: { name: 'resume', strict: true, schema: SCHEMA } },
    reasoning_effort: 'low',
    temperature: 0.2,
    max_tokens: 5000,
  })
  const choice = out?.choices?.[0]
  if (choice?.finish_reason !== 'stop') throw unclear()
  return parse(choice.message?.content)
}

/** Only what the person typed (and the question they answered) survives. */
function readMessages(value) {
  if (!Array.isArray(value) || !value.length) throw new ChatError(400, 'bad_request', 'Please write something about yourself first.')
  if (value.length > LIMITS.messages) throw new ChatError(400, 'too_long', 'This chat is full. Open the draft in the editor, or start over.')
  return value.map((m) => {
    if (typeof m?.text !== 'string' || !m.text.trim()) throw new ChatError(400, 'bad_request', 'Please write something about yourself first.')
    if (m.text.length > LIMITS.messageChars) throw new ChatError(413, 'too_long', `Please keep each message under ${LIMITS.messageChars} characters.`)
    return { text: m.text.trim(), question: text(m.question, 200) }
  })
}

async function chat(request, env) {
  if (request.method !== 'POST') throw new ChatError(405, 'method', 'Use POST.')
  // Browsers always send Origin on POST; requiring JSON also forces a preflight we never answer.
  const origin = request.headers.get('origin')
  if (!origin || origin.replace(/^https?:\/\//, '') !== request.headers.get('host')) throw new ChatError(403, 'origin', 'This request is not allowed from here.')
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new ChatError(415, 'bad_request', 'Send JSON.')

  const { success } = await env.CHAT_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') || 'local' })
  if (!success) throw new ChatError(429, 'rate_limited', 'Too many messages at once. Please wait a minute and try again.')

  const tooBig = new ChatError(413, 'too_long', 'That is too much text. Please shorten it.')
  if (Number(request.headers.get('content-length')) > MAX_BODY) throw tooBig
  const raw = await request.text()
  if (raw.length > MAX_BODY) throw tooBig
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    throw new ChatError(400, 'bad_request', 'Send JSON.')
  }

  const messages = readMessages(body?.messages)
  const facts = messages.map((m) => m.text)
  const draft = body.draft ? sanitise(body.draft, facts).draft : null
  const prompt = userPrompt(messages, draft)

  let output
  try {
    output = await (env.ANTHROPIC_API_KEY ? askClaude(env, prompt) : askWorkersAI(env, prompt))
  } catch (err) {
    if (err instanceof ChatError) throw err
    console.error('AI call failed', err?.message)
    // Workers AI reports a spent daily allowance as error 4006.
    throw /4006|daily free allocation|neurons/i.test(err?.message) ? quota() : busy()
  }
  const { resume, questions, message, draft: next } = sanitise(output, facts)
  return json(200, { resume, draft: next, questions, message })
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    try {
      if (pathname !== '/api/chat') throw new ChatError(404, 'not_found', 'Not found.')
      return await chat(request, env)
    } catch (err) {
      if (err instanceof ChatError) return json(err.status, { error: { code: err.code, message: err.message } })
      console.error('chat failed', err?.message)
      return json(500, { error: { code: 'unavailable', message: busy().message } })
    }
  },
}
