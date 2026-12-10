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

/* ---------- line helpers ---------- */

const BULLET = /^(?:[•●▪■◦‣⁃∙○►▸»✓✔➤➢❖◆▶\uF0B7\uF0A7]\s*|[·*\-–—]\s+|\d{1,2}[.)]\s+)/
const stripBullet = (line) => line.replace(BULLET, '')
const trimSeparators = (text) => text.replace(/^[\s|•·,;:–—-]+|[\s|•·,;:–—(-]+$/g, '')
// Comma/pipe/bullet separated list; commas inside "(EC2, S3)" do not split.
const splitList = (text) =>
  text
    .split(/(?:[,;|•·●▪]|\t|\s{3,})(?![^()]*\))/)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter(Boolean)

/** Join hard-wrapped lines: a lowercase start, or a previous line ending mid-phrase. */
function mergeWrapped(lines) {
  const out = []
  for (const line of lines) {
    if (!line) continue
    const prev = out[out.length - 1]
    const wrapped =
      prev && !BULLET.test(line) && (/^[\p{Ll}%]/u.test(line) || /(?:[,&\-–]|\b(?:and|or|the|of|to|with|for|in|a|an|by|on))$/.test(prev.text))
    if (wrapped) prev.text += /\p{L}-$/u.test(prev.text) ? line : ` ${line}`
    else out.push({ text: stripBullet(line), bullet: BULLET.test(line) })
  }
  return out
}

const asText = (lines) => mergeWrapped(lines).map((l) => (l.bullet ? `• ${l.text}` : l.text)).join('\n')

/* ---------- contact + header ---------- */

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
// Bare domains need a lowercase TLD so "ASP.NET" or "B.Com" are not links.
const URL_RE = /(?:[Hh]ttps?:\/\/|www\.)[^\s|,;]+|\b(?:[\w-]+\.)+(?:com|dev|io|net|org|me|co|app|in|np|xyz|design|tech|ai)\b(?:\/[^\s|,;]*)?/
const TITLE = /\b(?:engineer|developer|designer|manager|consultant|analyst|specialist|lead|architect|scientist|officer|director|intern|internship|coordinator|administrator|executive|president|ceo|cto|cfo|researcher|student|nurse|teacher|accountant|technician|assistant|associate|writer|editor|marketer|strategist|founder|head|supervisor|representative|advisor|planner|recruiter|therapist|pharmacist|lecturer|professor|trainee|freelancer|programmer|photographer|chef|driver|instructor|tutor|trainer|cashier|clerk|receptionist)s?\b/i
const PLACE = /^\p{Lu}[\p{L} .'-]*,\s*\p{Lu}[\p{L} .'-]*(?:\s+\d[\d-]{3,9})?(?:\s*\(remote\))?$/iu
const ORG = /\b(?:inc|llc|ltd|corp|corporation|co|company|labs?|group|pvt|gmbh|technologies|solutions|studios?|university|college|agency|bank)\b/i
const isLocation = (s) => /^\(?remote\)?$/i.test(s) || (PLACE.test(s) && !ORG.test(s) && !TITLE.test(s))

function isPhone(text) {
  const digits = text.replace(/\D/g, '').length
  return /^\+?[\d\s().\/-]{7,22}$/.test(text) && digits >= 7 && digits <= 15 && !/^(?:19|20)\d\d\s*[-/]\s*(?:19|20)\d\d$/.test(text)
}

/** Move email / links / phone out of one header segment into the resume; returns what is left. */
function takeContact(segment, resume) {
  const { basic } = resume
  // A sentence is not a contact field; cutting "booking.com" out of it would mangle it.
  if (segment.split(/\s+/).length > 12) return segment
  const spare = []
  let text = segment.replace(/(^|\s)(?:e-?mail|phone|mobile|tel|telephone|cell|contact(?: no\.?)?|ph|portfolio|website|web|linkedin|github)\s*:/gi, '$1')

  const email = text.match(EMAIL_RE)?.[0]
  if (email) {
    if (!basic.email) basic.email = email
    else if (basic.email !== email) spare.push(email)
    text = text.replace(email, ' ')
  }

  let url
  while ((url = text.match(URL_RE)?.[0])) {
    text = text.replace(url, ' ')
    const clean = url.replace(/[.)\]]+$/, '')
    if (/linkedin\.com/i.test(clean) && !basic.linkedin) basic.linkedin = clean
    else if (/github\.com/i.test(clean)) resume.websites.push({ id: uid(), label: 'GitHub', url: /^http/i.test(clean) ? clean : `https://${clean}` })
    else if (!basic.portfolio) basic.portfolio = clean
    else resume.websites.push({ id: uid(), label: 'Website', url: clean })
  }

  const phone = text
    .replace(/^[^\p{L}\p{N}+(]+/u, '')
    .replace(/^(?:phone|mobile|tel|cell)\b\.?|\((?:mobile|cell|home|work|whatsapp)\)/gi, '')
    .trim()
  if (!basic.phone && isPhone(phone)) {
    basic.phone = phone
    text = ''
  }

  text = trimSeparators(text.trim())
  if (/^(?:e-?mail|phone|mobile|tel|contact|linkedin|github|portfolio|website|web|links?)$/i.test(text)) text = ''
  if (/[\p{L}\p{N}]/u.test(text)) spare.push(text)
  return spare.join(' ')
}

function parseHeader(lines, resume) {
  const { basic } = resume
  const leftovers = []
  lines.filter(Boolean).forEach((line, lineNo) => {
    let titleHere = false
    const spare = []
    for (const segment of line.split(/\s*[|•·●▪◦♦◆]\s*|\t+|\s{3,}/).filter(Boolean)) {
      const address = /^(?:address|location)\s*:\s*/i
      if (address.test(segment) && !basic.location) {
        basic.location = segment.replace(address, '')
        continue
      }
      let left = takeContact(segment, resume)
      if (!left || /^(?:resume|résumé|curriculum vitae|cv)$/i.test(left)) continue

      if (!basic.fullName && lineNo < 5) {
        // "John Smith - Software Engineer"
        const [name, title] = left.split(/\s+[–—-]\s+/)
        if (name.length < 55 && /^\p{L}/u.test(name) && !/[\d:@]/.test(name) && name.split(/\s+/).length <= 5) {
          basic.fullName = name.replace(/\s+/g, ' ')
          if (!title) continue
          left = title
        }
      }
      const looksLikeTitle = left.length < 70 && left.split(/\s+/).length <= 9 && !/[.!?]$/.test(left) && !/^(?:i|i'm|a|an|the|my)\b/i.test(left) && TITLE.test(left)
      if (looksLikeTitle && (!basic.jobTitle || titleHere)) {
        basic.jobTitle = basic.jobTitle ? `${basic.jobTitle} | ${left}` : left
        titleHere = true
      } else if (!basic.location && (PLACE.test(left) || /^remote$/i.test(left))) {
        basic.location = left
      } else {
        spare.push(left)
      }
    }
    if (spare.length) leftovers.push(spare.join(' | '))
  })
  return leftovers
}

/* ---------- dates ---------- */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?'
const YEAR = '(?:19|20)\\d{2}'
const DATE = `(?:\\b${MONTH}\\s*,?\\s*'?${YEAR}|\\b(?:0?[1-9]|1[0-2])[/.]${YEAR}|\\b${YEAR}-(?:0[1-9]|1[0-2])(?!\\d)|\\b(?:spring|summer|fall|autumn|winter)\\s+${YEAR}|\\b${YEAR}\\b)`
const RANGE = new RegExp(`\\(?(${DATE})\\s*(?:[-–—]+|\\bto\\b|\\buntil\\b)\\s*(${DATE}|present\\b|current\\b|now\\b|ongoing\\b|till\\s+date\\b)\\)?`, 'i')
const SINGLE_DATE = new RegExp(`\\(?(?:(?:expected|class of)\\s*:?\\s*)?${DATE}\\)?`, 'i')

/** "Mar 2021" / "03/2021" → "2021-03", "2021" → "2021"; '' when it cannot be stored as a date. */
function toIso(text) {
  const year = text.match(/(?:19|20)\d{2}/)?.[0]
  if (!year || /spring|summer|fall|autumn|winter/i.test(text)) return ''
  const named = MONTHS.indexOf(text.slice(0, 3).toLowerCase()) + 1
  const month = named || Number(text.match(/^(\d{1,2})[/.]/)?.[1] || text.match(/-(\d\d)$/)?.[1] || 0)
  return month ? `${year}-${String(month).padStart(2, '0')}` : year
}

/* ---------- section mappers ---------- */

/** "Company, City, ST" / "Role, Company" → separate parts. */
function splitCommas(part) {
  const bits = part.split(/,\s*/)
  if (bits.length < 2) return [part]
  if (TITLE.test(bits[0])) return [bits[0], ...splitCommas(bits.slice(1).join(', '))]
  if (bits.length >= 3) return [bits.slice(0, -2).join(', '), bits.slice(-2).join(', ')]
  return [part]
}

const headerParts = (text) =>
  text
    .split(/\s*[|•·]\s*|\s+[–—-]\s+|\s+(?:at|@)\s+|\t+|\s{3,}/)
    .map(trimSeparators)
    .filter(Boolean)
    .flatMap(splitCommas)

/** Each date-range line anchors one position; the role/company lines sit around it. */
function parseExperience(lines) {
  const rows = lines.filter(Boolean)
  const isDateLine = (l) => !BULLET.test(l) && RANGE.test(l) && !/\.$/.test(l) && l.replace(RANGE, '').trim().length <= 90
  const isHeaderLine = (l) => l !== undefined && !BULLET.test(l) && !RANGE.test(l) && l.length <= 80 && !/[.!?;,:]$/.test(l) && /^[\p{Lu}\p{N}("]/u.test(l)

  const entries = []
  let used = -1
  rows.forEach((line, i) => {
    if (!isDateLine(line)) return
    const range = line.match(RANGE)
    const rest = trimSeparators(line.replace(RANGE, '   ').trim())
    let want = Math.max(0, 2 - headerParts(rest).filter((p) => !isLocation(p)).length)
    let start = i
    while (want > 0 && start - 1 > used && isHeaderLine(rows[start - 1])) {
      start--
      want--
    }
    let end = i
    while (want > 0 && isHeaderLine(rows[end + 1]) && rows[end + 1].length <= 60) {
      end++
      want--
    }
    // "Role, Company | dates" with the location on its own line below.
    if (rows[end + 1] && !BULLET.test(rows[end + 1]) && isLocation(rows[end + 1])) end++
    used = end
    entries.push({ start, end, range, header: [...rows.slice(start, i), rest, ...rows.slice(i + 1, end + 1)] })
  })

  return entries.map((entry, n) => {
    const parts = entry.header.flatMap(headerParts)
    const take = (test) => {
      const i = parts.findIndex(test)
      return i < 0 ? '' : parts.splice(i, 1)[0]
    }
    let role = take((p) => TITLE.test(p) && !isLocation(p))
    const location = take(isLocation)
    if (!role) role = take((p) => !ORG.test(p))
    const company = parts.join(' · ')

    const [, from, to] = entry.range
    const current = /present|current|now|ongoing|till/i.test(to)
    const startDate = toIso(from)
    const endDate = current ? '' : toIso(to)

    // Anything before the first position stays with it rather than being dropped.
    const body = [...(n === 0 ? rows.slice(0, entry.start) : []), ...rows.slice(entry.end + 1, entries[n + 1]?.start)]
    const bullets = mergeWrapped(body).map((l) => l.text)

    return {
      ...freshExperience(),
      role,
      company,
      location,
      startDate,
      endDate,
      current,
      dateStr: startDate && (current || endDate) ? '' : trimSeparators(entry.range[0]).replace(/\)$/, ''),
      bullets: bullets.length ? bullets : [''],
    }
  })
}

const DEGREE = /\b(?:bachelor|master|doctorate|doctor of|associate|diploma|degree|ph\.?d|mba|bba|bbs|bca|mca|b\.?sc|m\.?sc|b\.?tech|m\.?tech|llb|llm|mbbs|higher secondary|a[- ]levels?)|\b[bm]\.\s?(?:s|a|e|com|ed|eng)\b\.?|\+2/i
const DEGREE_ABBR = /\b(?:BS|BA|BE|MS|BIT|SLC|SEE)\b/
const SCHOOL = /\b(?:university|college|school|institute|academy|polytechnic|campus|vidyalaya)\b/i
const FOCUS = /\b(?:c?gpa|grade|percentage|honou?rs|distinction|cum laude|dean|minor|major|coursework|thesis|division)|\d%/i
const isDegree = (s) => DEGREE.test(s) || (s.length > 2 && DEGREE_ABBR.test(s))

function parseEducation(lines) {
  const entries = []
  let cur = null
  let blank = false
  let recognised = false
  const add = (key, value) => {
    cur[key] = cur[key] ? `${cur[key]}, ${value}` : value
  }

  for (const raw of lines) {
    if (!raw) {
      blank = true
      continue
    }
    let line = stripBullet(raw).replace(/\b(?:graduation|graduated)(?: year)?\s*:\s*/i, '')
    const date = (line.match(RANGE) || line.match(SINGLE_DATE))?.[0]
    if (date) line = line.replace(date, '   ')
    const parts = line
      .split(/\s*[|•·]\s*|\s+[–—-]\s+|,\s+|\t+|\s{3,}/)
      .map(trimSeparators)
      .filter(Boolean)
    const hasDegree = parts.some(isDegree)
    const hasSchool = parts.some((p) => SCHOOL.test(p) && !isDegree(p))
    recognised ||= Boolean(date) || hasDegree || hasSchool

    if (!cur || (hasDegree && cur.degree) || (hasSchool && cur.school) || (blank && cur.degree && cur.school)) {
      cur = { ...freshEducation(), degExtra: [], extra: [] }
      entries.push(cur)
    }
    blank = false
    if (date) add('gradYear', trimSeparators(date).replace(/^\(|\)$/g, ''))
    for (const part of parts) {
      if (isDegree(part)) add('degree', part)
      else if (FOCUS.test(part)) add('focus', part)
      else if (SCHOOL.test(part) || hasSchool) add('school', part)
      else (hasDegree ? cur.degExtra : cur.extra).push(part)
    }
  }

  // Short unknown lines ("MIT") are still a school; prose is not an entry.
  if (!recognised && lines.some((l) => l.length > 80)) return []
  return entries.map(({ degExtra, extra, ...entry }) => {
    if (!entry.school) entry.school = degExtra.pop() || extra.shift() || ''
    entry.degree = [entry.degree, ...degExtra].filter(Boolean).join(', ')
    entry.focus = [entry.focus, ...extra].filter(Boolean).join(', ')
    return entry
  })
}

const SKILL_CATEGORY = /^(?:(?:programming )?languages|frameworks?(?: (?:&|and) libraries)?|libraries|tools(?: (?:&|and) \w+)?|databases?|platforms?|technologies|(?:soft|technical|other) skills|other|cloud|devops|frontend|backend)$/i

function parseSkills(lines) {
  const groups = []
  let group = null
  const open = (label) => {
    group = { ...freshSkillGroup(), label }
    groups.push(group)
  }
  for (const raw of lines.filter(Boolean)) {
    const line = stripBullet(raw)
    const labelled = line.match(/^([^:,]{2,40}):\s*(.*)$/)
    if (labelled) open(labelled[1].trim())
    else if (SKILL_CATEGORY.test(line)) {
      open(line)
      continue
    }
    const items = splitList(labelled ? labelled[2] : line)
    // The PDF export hides unlabelled groups, so the default group needs a name.
    if (!group && items.length) open('Skills')
    group?.items.push(...items)
  }
  return groups
}

const LEVELS = [
  [/native|bilingual|mother/i, 'Native / Bilingual', 5],
  [/fluent|full professional|c2/i, 'Fluent / Full Professional (C2)', 4],
  [/advanced|professional|proficient|c1/i, 'Advanced / Professional Working (C1)', 3],
  [/intermediate|conversational|limited|b[12]/i, 'Intermediate (B1/B2)', 2],
  [/beginner|basic|elementary|a[12]/i, 'Beginner / Elementary (A1/A2)', 1],
]

function parseLanguages(lines) {
  return lines.flatMap((l) => splitList(stripBullet(l))).map((item) => {
    const [, name, a, b, c] = item.match(/^(.*?)\s*(?:\((.*)\)|[:–—]\s*(.*)|\s-\s*(.*))?$/)
    const known = LEVELS.find(([re]) => re.test(a || b || c || ''))
    const base = freshLanguage()
    return known ? { ...base, name, level: known[1], rating: known[2] } : { ...base, name: item }
  })
}

function parseProjects(lines) {
  const projects = []
  let cur = null
  const open = (title, link = '') => {
    cur = { ...freshProject(), link, lines: [] }
    const [name, ...stack] = title.split(/\s*\|\s*/)
    cur.title = cur.name = name
    cur.techStack = stack.join(', ')
    projects.push(cur)
  }
  for (const raw of lines.filter(Boolean)) {
    const bullet = BULLET.test(raw)
    const line = stripBullet(raw)
    const tech = line.match(/^(?:tech(?:nologies|nology| stack)?|stack|built with|tools)(?: used)?\s*:\s*(.+)$/i)
    const url = line.match(URL_RE)?.[0]?.replace(/[.)\]]+$/, '') || ''
    const bare = trimSeparators((url ? line.replace(url, '') : line).replace(/\(\s*\)/, '').trim())
    const linkOnly = url && /^(?:(?:live|demo|link|url|github|repo|source|website)\b[\s:]*)*$/i.test(bare)

    if (cur && linkOnly && !cur.link) cur.link = url
    else if (cur && tech) cur.techStack = tech[1]
    else if (!bullet && !linkOnly && (!cur || (cur.lines.length && line.length <= 80 && !/[.,;]$/.test(line) && /^[\p{Lu}\p{N}]/u.test(line)))) open(bare, url)
    else {
      if (!cur) open('')
      cur.lines.push(raw)
    }
  }
  return projects.map(({ lines: body, ...project }) => ({ ...project, description: asText(body) }))
}

function parseCertifications(lines) {
  const entries = []
  // Stacked layouts print "Issuer · Year" (or the year alone) under the name.
  for (const { text } of mergeWrapped(lines)) {
    const prev = entries[entries.length - 1]
    if (prev && !/(?:19|20)\d{2}/.test(prev) && /^(?:[^·|]+·\s*)?(?:[A-Z][a-z]{2,8}\.? )?(?:19|20)\d{2}$/.test(text)) entries[entries.length - 1] += ` | ${text}`
    else entries.push(text)
  }
  return entries.map((text) => {
    const year = text.match(/(?:\b[A-Z][a-z]{2,8}\.?\s+)?\b(?:19|20)\d{2}\b/)?.[0] || ''
    const rest = text.replace(year, '').replace(/\(\s*\)/, '')
    const split = (re) => rest.split(re).map(trimSeparators).filter(Boolean)
    // "·" / "|" separate fields, leaving a dash inside the name alone; without them a dash or comma does.
    let fields = split(/\s*[|·]\s*/)
    if (fields.length < 2) fields = split(/,\s+|\s+[–—-]\s+|\s*[|·]\s*/)
    const [name = '', ...issuer] = fields
    return { ...freshCertification(), name, issuer: issuer.join(', '), year }
  })
}

const MAPPERS = {
  experience: ['experience', parseExperience],
  education: ['education', parseEducation],
  skills: ['skillGroups', parseSkills],
  projects: ['projects', parseProjects],
  certifications: ['certifications', parseCertifications],
  languages: ['languages', parseLanguages],
  hobbies: ['hobbies', (lines) => lines.flatMap((l) => splitList(stripBullet(l))).map((name) => ({ ...freshHobby(), name }))],
}

function customSection(title, lines) {
  return { ...freshCustomSection(title), items: [{ ...freshCustomItem(), description: asText(lines) }] }
}

/**
 * Resume text → ResumeState.
 *  1. Split into the header block and sections at known headings.
 *  2. Contact details, name and title come from the header.
 *  3. Known sections fill their editor fields; anything else becomes a Custom Section.
 *  Text that does not fit a field is kept, never discarded.
 */
export function parseResumeText(rawText) {
  const resume = blankResume()
  if (!rawText || typeof rawText !== 'string') return resume
  resume.basic = freshBasic()
  // Only show a references line if the document had one.
  resume.references.text = ''

  const allLines = rawText
    .replace(/\u00a0/g, ' ')
    .replace(/^([ \t]*[•●▪◦‣\uF0B7])[ \t]*\r?\n/gm, '$1 ')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => !/^(?:page\s+\d+(?:\s+of\s+\d+)?|\d{1,2})$/i.test(l))

  const header = []
  const sections = []
  let section = null
  allLines.forEach((line, i) => {
    const heading = matchHeading(line)
    if (heading && isSectionStart(heading, line, section?.key, allLines.slice(i + 1).find(Boolean) || '')) {
      section = { key: heading.key, title: heading.title, lines: heading.rest ? [heading.rest] : [] }
      sections.push(section)
    } else {
      ;(section ? section.lines : header).push(line)
    }
  })

  const leftovers = parseHeader(header, resume)
  const summary = []
  const custom = []

  for (const { key, title, lines } of sections) {
    if (!lines.some(Boolean)) continue
    if (key === 'summary') {
      summary.push(mergeWrapped(lines).reduce((text, l) => (l.bullet ? `${text}\n• ${l.text}` : `${text} ${l.text}`), '').trim())
      continue
    }
    if (key === 'contact') {
      const spare = parseHeader(lines, resume)
      if (spare.length) custom.push(customSection(title, spare))
      continue
    }
    if (key === 'references' && lines.filter(Boolean).every((l) => /available\s+(?:up)?on\s+request/i.test(l))) {
      resume.references.text = lines.filter(Boolean).join(' ')
      resume.references.print = true
      continue
    }
    const [field, map] = MAPPERS[key] || []
    const mapped = map?.(lines) || []
    if (mapped.length) resume[field].push(...mapped)
    else custom.push(customSection(title, lines))
  }

  // Email / LinkedIn outside the header block (footer, sidebar), but never a referee's.
  const own = [header, ...sections.filter((s) => s.key !== 'references').map((s) => s.lines)].flat().join('\n')
  resume.basic.email ||= own.match(EMAIL_RE)?.[0] || ''
  resume.basic.linkedin ||= own.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i)?.[0] || ''

  if (leftovers.length) {
    if (leftovers.some((l) => l.split(/\s+/).length >= 8)) summary.unshift(leftovers.join(' '))
    else custom.unshift(customSection('Additional Information', leftovers))
  }
  resume.basic.summary = summary.join('\n')
  resume.customSections = custom

  return resume
}

/**
 * Universal file parser: detects file type (.pdf or .docx), extracts text,
 * and parses into ResumeState into structured sections.
 */
export async function parseResumeFile(file) {
  if (!file) throw new Error('No file provided')

  const fileName = file.name || ''
  const isPdf = /\.pdf$/i.test(fileName) || file.type === 'application/pdf'
  const isDocx = /\.docx$/i.test(fileName) || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

  if (!isPdf && !isDocx) {
    throw new Error('Unsupported file format. Please upload a .pdf or .docx resume file.')
  }

  let rawText = ''
  if (isPdf) {
    rawText = await extractTextFromPdf(file)
  } else {
    rawText = await extractTextFromDocx(file)
  }

  if (!rawText || rawText.trim().length === 0) {
    throw new Error('Could not extract text from the document. Ensure the file contains selectable text (not scanned images).')
  }

  const structuredResume = parseResumeText(rawText)
  const defaultTitle = fileName.replace(/\.(pdf|docx)$/i, '') || 'Imported CV'

  return {
    rawText,
    resumeData: structuredResume,
    suggestedTitle: defaultTitle,
  }
}
