import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs'
import mammoth from 'mammoth'
import {
  freshBasic,
  freshExperience,
  freshEducation,
  freshSkillGroup,
  freshHobby,
  freshProject,
  freshCertification,
  freshLanguage,
  freshCustomSection,
  freshCustomItem,
  blankResume,
} from '../factory.js'
import { uid } from '../utils.js'

// Initialize pdf.js worker URL
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  try {
    const workerUrl = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).href
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl
  } catch (err) {
    console.warn('Failed to set pdfjs worker from bundle, falling back to cdn', err)
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/legacy/build/pdf.worker.min.mjs`
  }
}

/**
 * Extract raw text from a PDF File or ArrayBuffer, preserving reading order.
 * Columns are read one after the other (main column first), wrapped bullets are re-joined.
 */
export async function extractTextFromPdf(fileOrBuffer) {
  let arrayBuffer
  if (fileOrBuffer instanceof ArrayBuffer) {
    arrayBuffer = fileOrBuffer
  } else if (fileOrBuffer?.arrayBuffer) {
    arrayBuffer = await fileOrBuffer.arrayBuffer()
  } else {
    throw new Error('Unsupported PDF input')
  }

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    useSystemFonts: true,
  })
  const pdfDoc = await loadingTask.promise
  const pages = []

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum)
    const textContent = await page.getTextContent()
    pages.push({ items: textContent.items, width: page.getViewport({ scale: 1 }).width })
  }

  return pdfPagesToText(pages)
}

/** Positioned pdf.js items → text. Separate from pdf.js so it can be tested with plain objects. */
export function pdfPagesToText(pages) {
  const main = []
  const side = []
  let mainIsLeft = null
  let lastGutter = null

  for (const { items, width } of pages) {
    const segments = toSegments(items)
    let gutter = findGutter(segments, width)
    // A later page can have too little in one column to detect it again.
    if (gutter === null && lastGutter !== null && segments.filter((s) => s.x0 < lastGutter && s.x1 > lastGutter).length <= segments.length * 0.1) gutter = lastGutter
    lastGutter = gutter ?? lastGutter
    if (gutter === null) {
      main.push(...joinWrapped(joinRows(segments), main))
      continue
    }
    const left = segments.filter((s) => s.x1 <= gutter)
    const right = segments.filter((s) => s.x0 >= gutter)
    if (mainIsLeft === null) {
      // The column holding the biggest text (the name) is read first.
      const tallest = (col) => Math.max(...col.map((s) => s.h))
      mainIsLeft = tallest(left) === tallest(right) ? charCount(left) >= charCount(right) : tallest(left) > tallest(right)
    }
    const aside = mainIsLeft ? right : left
    main.push(...joinWrapped(segments.filter((s) => !aside.includes(s)), main, gutter))
    side.push(...joinWrapped(aside, side, gutter))
  }

  // A side column that opens without a heading is almost always the contact block.
  if (side.length && !matchHeading(side[0])) side.unshift('Contact')
  return [...main, ...side].join('\n')
}

const charCount = (segments) => segments.reduce((n, s) => n + s.text.length, 0)

/** Group items by baseline, then join by horizontal gap ("T" + "ech" stays "Tech"). Wide gaps start a new segment. */
function toSegments(items) {
  const words = items
    .filter((i) => i.str?.trim() && i.transform)
    .map((i) => ({ str: i.str, font: i.fontName, x: i.transform[4], y: i.transform[5], w: i.width || 0, h: Math.abs(i.transform[3]) || i.height || 10 }))
    .sort((a, b) => b.y - a.y || a.x - b.x)

  const rows = []
  for (const word of words) {
    const row = rows[rows.length - 1]
    if (row && Math.abs(row[row.length - 1].y - word.y) < Math.max(2, word.h * 0.4)) row.push(word)
    else rows.push([word])
  }

  return rows.flatMap((row) => {
    const segments = []
    for (const word of row.sort((a, b) => a.x - b.x)) {
      const seg = segments[segments.length - 1]
      const gap = seg ? word.x - seg.x1 : 0
      if (!seg || gap > word.h * 1.2) {
        segments.push({ text: word.str.trim(), x0: word.x, x1: word.x + word.w, y: row[0].y, base: word.y, h: word.h, font0: word.font, font1: word.font })
      } else {
        const space = /\s$/.test(seg.text) || /^\s/.test(word.str) || gap > word.h * 0.15
        seg.text = `${seg.text.trimEnd()}${space ? ' ' : ''}${word.str.trim()}`
        seg.x1 = word.x + word.w
        seg.font1 = word.font
        seg.h = Math.max(seg.h, word.h)
      }
    }
    return segments
  })
}

/** An x position where many lines start and almost none cross = a two-column page. */
function findGutter(segments, width) {
  const total = charCount(segments)
  let best = null
  for (const x of new Set(segments.map((s) => Math.round(s.x0)))) {
    const g = x - 2
    if (g < width * 0.2 || g > width * 0.75) continue
    const right = segments.filter((s) => s.x0 >= g)
    const left = segments.filter((s) => s.x1 <= g)
    const crossing = segments.length - right.length - left.length
    const aligned = right.filter((s) => s.x0 - g < 5).length
    if (left.length < 5 || aligned < 4 || right.length < 5 || crossing > segments.length * 0.15) continue
    if (charCount(left) < total * 0.15 || charCount(right) < total * 0.2) continue
    // Right-aligned dates in a one-column layout are not a second column.
    if (right.filter((s) => s.text.length < 30 && SINGLE_DATE.test(s.text)).length > right.length * 0.4) continue
    if (!best || crossing < best.crossing) best = { g, crossing }
  }
  return best ? best.g : null
}

function joinRows(segments) {
  const rows = []
  for (const seg of segments) {
    const row = rows[rows.length - 1]
    if (row && row.y === seg.y) Object.assign(row, { text: `${row.text}   ${seg.text}`, x1: seg.x1, font1: seg.font1 })
    else rows.push({ ...seg })
  }
  return rows
}

/** Lines indented under a bullet belong to it; so does a line whose first word had no room on the line above. */
function joinWrapped(lines, earlier, gutter = null) {
  const crosses = (l) => gutter !== null && l.x0 < gutter && l.x1 > gutter
  const pageEdge = Math.max(...lines.map((l) => l.x1))
  const columnEdge = Math.max(...lines.filter((l) => !crosses(l)).map((l) => l.x1))
  const out = []
  let bulletX = null
  let last = null
  // Hobbies are one chip per line, which looks exactly like wrapping; the heading may be a page back.
  let chips = earlier.map(matchHeading).findLast(Boolean)?.key === 'hobbies'
  for (const line of lines) {
    // `y` is shared with the other column's row; `base` is this line's own baseline.
    const near = last && last.base > line.base && last.base - line.base < line.h * 2.4
    const indented = bulletX !== null && line.x0 > bulletX + 3 && !matchHeading(line.text)
    // Same left edge, font and size; rows made of several columns never wrap.
    const paragraph =
      near && (!chips || Boolean(matchHeading(last.text))) && Math.abs(last.x0 - line.x0) < 2 && line.font0 && last.font1 === line.font0 && Math.abs(last.h - line.h) < 0.5 &&
      !/\s{3}/.test(last.text + line.text) &&
      last.x1 + ((line.x1 - line.x0) / line.text.length) * (line.text.split(' ')[0].length + 1) > (crosses(last) ? pageEdge : columnEdge) - line.h * 0.5
    // A wrapped line may open with a dash ("AWS Developer / — Associate"); that is not a bullet there.
    const dashWrap = paragraph && bulletX === null && /^[–—]\s/.test(line.text)
    if (near && (dashWrap || (!BULLET.test(line.text) && (indented || paragraph)))) {
      out[out.length - 1] += `${/[\p{L}\p{N}]-$/u.test(last.text) ? '' : ' '}${line.text}`
    } else {
      bulletX = BULLET.test(line.text) ? line.x0 : null
      out.push(line.text)
    }
    last = line
    const heading = matchHeading(line.text)
    if (heading) chips = heading.key === 'hobbies'
  }
  return out
}

/**
 * Extract raw text from a DOCX File or ArrayBuffer.
 */
export async function extractTextFromDocx(fileOrBuffer) {
  let arrayBuffer
  if (fileOrBuffer instanceof ArrayBuffer) {
    arrayBuffer = fileOrBuffer
  } else if (fileOrBuffer?.arrayBuffer) {
    arrayBuffer = await fileOrBuffer.arrayBuffer()
  } else {
    throw new Error('Unsupported DOCX input')
  }

  // HTML rather than raw text: raw text drops the list markers.
  const result = await mammoth.convertToHtml({ arrayBuffer })
  return docxHtmlToText(result.value || '')
}

export function docxHtmlToText(html) {
  return html
    .replace(/<li[^>]*>/g, '\n• ')
    .replace(/<\/t[dh]>/g, '\t')
    .replace(/<br\s*\/?>|<\/(?:p|h\d|li|tr|ul|ol|table)>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/[ \t]*\n\s*/g, '\n')
    .trim()
}

/* ---------- headings ---------- */

const HEADINGS = Object.entries({
  summary: '(?:professional |executive |career |profile )?summary|(?:professional )?profile|about(?: me)?|(?:career )?objective|personal statement',
  experience: '(?:work |professional |relevant |internship )?experience|(?:employment|work|career) history|(?:professional|work) background|employment|internships?',
  education: 'education|academic (?:background|credentials|history|qualifications)|educational background|qualifications',
  skills: '(?:technical |key |core |soft )?skills|(?:core )?competencies|technologies|tools|(?:areas of )?expertise|skill set|abilities',
  projects: '(?:personal |key |portfolio |academic |notable |selected )?projects|portfolio',
  certifications: '(?:professional )?certifications?|certificates|licenses?|credentials|training|courses',
  hobbies: 'hobbies|(?:personal )?interests|(?:extracurricular )?activities',
  languages: '(?:spoken )?languages|(?:language|linguistic) skills',
  awards: 'awards|honou?rs|achievements|recognition|accolades|scholarships|accomplishments',
  references: '(?:professional )?references|referees',
  contact: 'links|websites|(?:online|web) presence|social links|contact(?: details?| information| info)?',
  other: 'publications|published works|research|papers|articles|journals|volunteer(?:ing| experience| work)?|community (?:service|involvement)|(?:professional )?memberships?|affiliations?|patents?|inventions?|speaking(?: engagements?)?|presentations?|conferences?|military(?: service)?|armed forces?|(?:additional|other) information|miscellaneous',
}).map(([key, pattern]) => [key, new RegExp(`^(?:${pattern})$`, 'i')])

const headingKey = (phrase) => HEADINGS.find(([, re]) => re.test(phrase))?.[0]

/** Known heading phrases only; capitals alone never make a heading (names, "AWS", "GOOGLE LLC"). */
function matchHeading(line) {
  let title = line
  let rest = ''
  const inline = line.match(/^([^:]{3,40}):\s*(\S.*)$/)
  if (inline) {
    title = inline[1]
    rest = inline[2]
  }
  // "• Research" is a list item; "— Projects —" is a decorated heading.
  if (/^[•●▪‣◦·*-]\s/.test(title) && !/[•●▪‣◦·*-]$/.test(title)) return null
  title = title.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})]+$/gu, '')
  if (!title || title.length > 50) return null

  let key = headingKey(title)
  if (!key) {
    // "Experience & Achievements", "Education and Certifications"
    const parts = title.split(/\s*(?:&|\/|\band\b)\s*/i)
    if (parts.length > 1 && parts.every((p) => headingKey(p) || /^(?:platforms|frameworks|libraries)$/i.test(p))) {
      key = headingKey(parts[0])
    }
  }
  return key ? { key, title, rest } : null
}

const SPOKEN = /\b(?:english|nepali|hindi|spanish|french|german|chinese|mandarin|cantonese|japanese|korean|arabic|portuguese|russian|italian|dutch|bengali|urdu|tamil|telugu|marathi|punjabi|gujarati|maithili|newari|turkish|vietnamese|thai|swahili|polish|swedish|greek|hebrew|persian|indonesian|malay|native|fluent|bilingual|mother tongue)\b/i

/** A heading word is not always a heading: "Technologies: React" under a job, "Languages: Go" under skills. */
function isSectionStart(heading, line, current, nextLine) {
  const { key, rest } = heading
  if (key === 'skills' && current === 'skills') return false // "Soft Skills" there is a category
  if (key === 'languages' && (rest || current === 'skills') && !SPOKEN.test(rest || nextLine)) return false
  if (current === 'experience' && /^(?:achievements|accomplishments|technologies|tools)\s*:$/i.test(line)) return false
  if (!rest) return true
  if (URL_RE.test(rest)) return false
  if (key === 'skills') return /skills|competencies/i.test(heading.title)
  return ['summary', 'languages', 'hobbies', 'certifications', 'awards', 'references'].includes(key)
}


export function parseResumeText() { return blankResume() }
export async function parseResumeFile(file) { return parseResumeText(await extractTextFromPdf(file)) }
