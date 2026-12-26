import { navigate } from '../../lib/router'
import { hasResumeData, syncResumeToStorage, useResumeStore } from '../../store/useResumeStore'

/** Blank page without losing anything: a filled resume is saved and stays in My resumes. */
export function startBlank() {
  const s = useResumeStore.getState()
  if (hasResumeData(s)) {
    if (!syncResumeToStorage(s)) return // storage full (already toasted): keep the current one
    s.newResume(s.templateId)
  }
  navigate('/new')
}

/** Restyles the current resume; content is untouched. `accent` only when the user picked a colour. */
export function applyTemplate(id, accent) {
  const s = useResumeStore.getState()
  s.setTemplate(id)
  if (accent) s.setFormatting({ accentColor: accent })
  navigate(hasResumeData(s) ? '/editor' : '/new')
}

/** Scroll to a section, opening it if it is an FAQ item. */
export function reveal(id) {
  const el = id && document.getElementById(id)
  if (!el) return
  if (el.tagName === 'DETAILS') el.open = true
  el.scrollIntoView()
}
