/** PDF file name: the name written on the resume, e.g. "Sita Thapa.pdf". Any script is kept. */
export function resumeFilename(fullName = '') {
  const base = String(fullName || '')
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, '') // dots, commas and symbols that file systems reject
    .replace(/\s+/g, ' ')
    .trim()
  return `${base || 'Resume'}.pdf`
}
