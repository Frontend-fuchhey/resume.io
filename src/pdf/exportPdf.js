import { useResumeStore } from '../store/useResumeStore'
import { resumeFilename } from '../lib/names'

let previousTitle = null

function cleanupPrint() {
  document.getElementById('print-root')?.remove()
  if (previousTitle !== null) document.title = previousTitle
  previousTitle = null
}

// Print a clone that sits directly in <body>, free of the editor's scale transform and overflow clipping.
function preparePrint() {
  cleanupPrint()
  const canvas = document.getElementById('resume-canvas')
  if (!canvas) return
  const { basic, formatting } = useResumeStore.getState()

  const clone = canvas.cloneNode(true)
  clone.querySelectorAll('[data-html2canvas-ignore="true"]').forEach((el) => el.remove())

  const page = document.createElement('style')
  page.textContent = `@page { size: ${formatting?.canvasDimensions === 'Letter' ? 'letter' : 'A4'}; margin: 0; }`

  const root = document.createElement('div')
  root.id = 'print-root'
  root.append(page, clone)
  document.body.append(root)

  previousTitle = document.title
  document.title = resumeFilename(basic?.fullName).replace(/\.pdf$/, '')
}

// Listening to the events (not only the Download button) makes Ctrl+P produce the same output.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeprint', preparePrint)
  window.addEventListener('afterprint', cleanupPrint)
}

/**
 * Open the browser print dialog for the resume ("Save as PDF" gives vector, selectable text).
 * @returns {Promise<string>} suggested filename
 */
export async function exportToPdf() {
  if (!document.getElementById('resume-canvas')) {
    throw new Error('Resume canvas element (#resume-canvas) not found in DOM')
  }
  document.activeElement?.blur?.()
  await document.fonts?.ready
  window.print()
  return resumeFilename(useResumeStore.getState().basic?.fullName)
}

export const exportResumePdf = exportToPdf
