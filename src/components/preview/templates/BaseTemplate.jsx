import { Globe, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import { TEMPLATE_BY_ID } from '../../../config/templates'
import { useResumeStore } from '../../../store/useResumeStore'
import { defaultSectionOrder } from '../../../lib/factory'
import { AddBulletButton, Bullet } from '../Bullet'
import { EditableDate } from '../EditableDate'
import { EditableLink, contactLinks } from '../EditableLink'
import { EditableText, skipPrint, skipPrintItems, skipPrintReferences, ItemText, ReferencesText } from '../EditableText'

const FONT_MAP = {
  Poppins: "'Poppins', sans-serif",
  Inter: "'Inter', sans-serif",
  Roboto: "'Roboto', sans-serif",
  Lato: "'Lato', sans-serif",
  Garamond: "'EB Garamond', Garamond, Georgia, serif",
  Courgette: "'Courgette', cursive",
}

const PAD = { compact: 30, standard: 44, spacious: 60 }

const SIDE_KEYS = ['skills', 'education', 'languages', 'certifications', 'hobbies']

const SMALL = 'text-[length:calc(var(--fs)*.88)]'
const MUTED = { color: 'var(--muted)' }
const ACCENT = { color: 'var(--accent)' }

const mix = (color, percent, base) => `color-mix(in srgb, ${color} ${percent}%, ${base})`
const asUrl = (v) => (typeof v === 'string' ? v : v.url)

/**
 * One layout engine for every config-driven template.
 *
 * config: layout 'single' | 'left' | 'right' (which side the narrow column is on)
 *         fill 'tint' | 'solid' (narrow column background)
 *         header 'left' | 'center' | 'split' | 'band' | 'main' (top of the wide column)
 *         heading 'rule' | 'bar' | 'short' | 'block' | 'gutter' | 'flank'
 *         timeline, stripe, photo, serif, scale (type), tight (spacing)
 */
export default function BaseTemplate({ resume, theme, config }) {
  const {
    basic = {},
    experience = [],
    education = [],
    skillGroups = [],
    projects = [],
    certifications = [],
    languages = [],
    awards = [],
    references = { mode: 'upon_request', text: '', items: [] },
    customSections = [],
    websites = [],
    hobbies = [],
    visibility = {},
    formatting = {},
    sectionTitles = {},
  } = resume
  const sectionOrder = resume.sectionOrder || defaultSectionOrder()

  const setBasic = useResumeStore((s) => s.setBasic)
  const updateItem = useResumeStore((s) => s.updateItem)
  const updateSkill = useResumeStore((s) => s.updateSkill)
  const renameSkillGroup = useResumeStore((s) => s.renameSkillGroup)
  const setSectionTitle = useResumeStore((s) => s.setSectionTitle)
  const updateCustomSection = useResumeStore((s) => s.updateCustomSection)
  const updateCustomItem = useResumeStore((s) => s.updateCustomItem)

  const { layout = 'single', fill, header = 'left', heading = 'rule', timeline, stripe, photo, serif, scale = 1, tight } = config

  const accent = theme?.accentColor || formatting.accentColor || TEMPLATE_BY_ID[config.id]?.accent
  const textColor = formatting.textColor || '#1A1A1A'
  const fontName = formatting.fontFamily || 'Poppins'
  const fontFamily = FONT_MAP[fontName] || FONT_MAP.Poppins
  // Serif designs keep their serif headings until the user picks a font other than the default.
  const displayFont = serif && fontName === 'Poppins' ? FONT_MAP.Garamond : fontFamily
  const fs = `${(formatting.fontSize || 10.5) * scale}pt`
  const pad = Math.round((PAD[formatting.marginDensity] || PAD.standard) * (tight ? 0.72 : 1))
  const columns = layout !== 'single'
  const gap = tight ? 'space-y-3' : 'space-y-5'
  const entryGap = tight ? 'space-y-2' : 'space-y-3.5'

  // A function, not a component: one declared here would remount (and drop focus) on every keystroke.
  const text = (value, onChange, placeholder, rest) => (
    <EditableText value={value} onChange={onChange} placeholder={placeholder} {...rest} />
  )
  const item = (list, entry, field, placeholder, rest) =>
    text(entry[field], (v) => updateItem(list, entry.id, { [field]: v }), placeholder, rest)

  const title = (label, onChange, fallback) => {
    const h2 = (className, style) => (
      <h2 className={`font-bold ${className}`} style={{ fontFamily: displayFont, ...style }}>
        {text(label || fallback, onChange, fallback)}
      </h2>
    )
    const size = 'text-[length:calc(var(--fs)*1.05)]'
    const caps = `${size} uppercase tracking-[0.1em]`
    if (heading === 'bar')
      return (
        <div className="mb-2 border-l-4 pl-2" style={{ borderColor: 'var(--accent)' }}>
          {h2('text-[length:calc(var(--fs)*1.15)]', ACCENT)}
        </div>
      )
    if (heading === 'short')
      return (
        <div className="mb-2">
          {h2(caps)}
          <div className="mt-1 h-[3px] w-8" style={{ backgroundColor: 'var(--accent)' }} />
        </div>
      )
    if (heading === 'block')
      return (
        <div className="mb-2 rounded px-2 py-0.5" style={{ backgroundColor: mix('var(--accent)', 12, 'transparent') }}>
          {h2(caps, ACCENT)}
        </div>
      )
    if (heading === 'flank')
      return (
        <div className="mb-2 flex items-center gap-3 text-center">
          <span className="h-px flex-1" style={{ backgroundColor: 'var(--line)' }} />
          {h2('text-[length:calc(var(--fs)*1.2)] tracking-[0.06em]', ACCENT)}
          <span className="h-px flex-1" style={{ backgroundColor: 'var(--line)' }} />
        </div>
      )
    if (heading === 'gutter') return <div>{h2(`${SMALL} uppercase tracking-[0.12em]`, ACCENT)}</div>
    return (
      <div className="mb-2 border-b pb-0.5" style={{ borderColor: 'var(--line)' }}>
        {h2(caps, ACCENT)}
      </div>
    )
  }

  /** `inSide` sections never use the gutter grid: the column is too narrow. */
  const section = (key, ignore, head, body, inSide) => (
    <section
      key={key}
      data-html2canvas-ignore={ignore}
      className={`resume-block ${heading === 'gutter' && !inSide ? 'grid grid-cols-[120px_minmax(0,1fr)] gap-4 border-t pt-3' : ''}`}
      style={{ borderColor: 'var(--line)' }}
    >
      {head}
      <div className="min-w-0">{body}</div>
    </section>
  )
  const standard = (key, fallback, ignore, body, inSide) =>
    section(key, ignore, title(sectionTitles[key], (v) => setSectionTitle(key, v), fallback), body, inSide)

  const entry = (key, ignore, children) => (
    <div
      key={key}
      data-html2canvas-ignore={ignore}
      className={`resume-block break-inside-avoid ${timeline ? 'border-l-2 pl-4' : ''}`}
      style={timeline ? { borderColor: 'var(--line)' } : undefined}
    >
      {timeline && (
        <span
          aria-hidden="true"
          className="-mb-3.5 -ml-[22px] mt-1 block h-2.5 w-2.5 rounded-full border-2 bg-white"
          style={{ borderColor: 'var(--accent)' }}
        />
      )}
      {children}
    </div>
  )

  const row = (left, right) => (
    <div className="flex items-baseline justify-between gap-3">
      <div className="min-w-0 flex-1">{left}</div>
      <div className={`shrink-0 font-medium ${SMALL}`} style={MUTED}>{right}</div>
    </div>
  )

  const hasRefs =
    references.mode === 'structured' ? (references.items || []).length > 0 : Boolean(references.text?.trim())

  const SECTIONS = {
    summary: [
      basic.summary !== undefined,
      (inSide) =>
        standard('summary', 'Profile', skipPrint(basic.summary),
          text(basic.summary, (v) => setBasic({ summary: v }), 'Write a brief professional summary...', { multiline: true, className: 'w-full' }),
          inSide),
    ],
    experience: [
      experience.length > 0,
      (inSide) =>
        standard('experience', 'Experience', skipPrintItems(...experience), (
          <div className={entryGap}>
            {experience.map((e) =>
              entry(e.id, skipPrintItems(e), (
                <>
                  {row(
                    <p className="font-bold text-[length:calc(var(--fs)*1.05)]">
                      {item('experience', e, 'role', 'Role Title')}
                    </p>,
                    <EditableDate item={e} onPatch={(patch) => updateItem('experience', e.id, patch)} />,
                  )}
                  <div data-html2canvas-ignore={skipPrint(e.company, e.location)}>
                    <span className="font-semibold" style={ACCENT}>{item('experience', e, 'company', 'Company')}</span>
                    {e.company && e.location && <span style={MUTED}> · </span>}
                    <span style={MUTED}>{item('experience', e, 'location', 'Location')}</span>
                  </div>
                  <div className="mt-1 space-y-[3px]">
                    {(e.bullets || []).map((b, i) => (
                      <Bullet key={i} expId={e.id} index={i} text={b} markerStyle={ACCENT} />
                    ))}
                    <AddBulletButton expId={e.id} />
                  </div>
                </>
              )),
            )}
          </div>
        ), inSide),
    ],
    education: [
      education.length > 0,
      (inSide) =>
        standard('education', 'Education', skipPrintItems(...education), (
          <div className={entryGap}>
            {education.map((e) => {
              const degree = <p className="font-bold">{item('education', e, 'degree', 'Degree')}</p>
              const year = item('education', e, 'gradYear', 'Year')
              return entry(e.id, skipPrintItems(e), (
                <>
                  {inSide ? degree : row(degree, year)}
                  <div style={ACCENT}>{item('education', e, 'school', 'School')}</div>
                  {inSide && <div className={SMALL} style={MUTED}>{year}</div>}
                  <div className={`italic ${SMALL}`} style={MUTED}>{item('education', e, 'focus', 'Focus / Honors')}</div>
                </>
              ))
            })}
          </div>
        ), inSide),
    ],
    projects: [
      projects.length > 0,
      (inSide) =>
        standard('projects', 'Projects', skipPrintItems(...projects), (
          <div className={entryGap}>
            {projects.map((p) =>
              entry(p.id, skipPrintItems(p), (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <p className="font-bold text-[length:calc(var(--fs)*1.05)]">
                      {text(p.title || p.name, (v) => updateItem('projects', p.id, { title: v, name: v }), 'Project Title')}
                    </p>
                    <EditableLink
                      url={p.link}
                      accentColor="var(--accent)"
                      onChange={(v) => updateItem('projects', p.id, { link: asUrl(v) })}
                      onDelete={() => updateItem('projects', p.id, { link: '' })}
                      placeholder="Add link..."
                      className={`break-all ${SMALL}`}
                    />
                  </div>
                  {p.techStack && (
                    <div className={`font-medium ${SMALL}`} style={ACCENT}>{item('projects', p, 'techStack', 'Tech Stack')}</div>
                  )}
                  {p.description && (
                    <div className="whitespace-pre-line">
                      {item('projects', p, 'description', 'Project details...', { multiline: true, className: 'w-full' })}
                    </div>
                  )}
                </>
              )),
            )}
          </div>
        ), inSide),
    ],
    certifications: [
      certifications.length > 0,
      (inSide) =>
        standard('certifications', 'Certifications', skipPrintItems(...certifications), (
          <div className="space-y-1.5">
            {certifications.map((c) => (
              <div key={c.id} data-html2canvas-ignore={skipPrintItems(c)} className="resume-block">
                <span className="font-semibold">{item('certifications', c, 'name', 'Certification')}</span>
                {c.name && c.issuer && <span style={MUTED}> · </span>}
                <span style={MUTED}>{item('certifications', c, 'issuer', 'Issuer')}</span>
                {c.year && (c.name || c.issuer) && <span style={MUTED}> · </span>}
                <span style={MUTED}>{item('certifications', c, 'year', 'Year')}</span>
              </div>
            ))}
          </div>
        ), inSide),
    ],
    skills: [
      skillGroups.length > 0,
      (inSide) =>
        standard('skills', 'Skills', skipPrint(skillGroups.map((g) => g.items)), (
          <div className="space-y-1.5">
            {skillGroups.map((g) => (
              <div key={g.id} data-html2canvas-ignore={skipPrint(g.items)} className="resume-block">
                <span className={`font-bold ${inSide ? 'block' : ''}`}>
                  {text(g.label, (v) => renameSkillGroup(g.id, v), 'Category')}
                </span>
                {!inSide && g.label && <span style={MUTED}>: </span>}
                {g.items.map((skill, i) => (
                  <span key={i} data-html2canvas-ignore={skipPrint(skill)} className="mr-1 inline-block">
                    {text(skill, (v) => updateSkill(g.id, i, v), 'Skill')}
                    {g.items.slice(i + 1).some((s) => s.trim()) ? ',' : ''}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ), inSide),
    ],
    languages: [
      languages.length > 0,
      (inSide) =>
        standard('languages', 'Languages', skipPrintItems(...languages), (
          <div className={inSide ? 'space-y-1.5' : 'grid grid-cols-3 gap-x-5 gap-y-1.5'}>
            {languages.map((l) => (
              <div key={l.id} data-html2canvas-ignore={skipPrint(l.name)} className="resume-block">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words font-semibold">{item('languages', l, 'name', 'Language')}</span>
                  <span className="flex shrink-0 gap-1">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <span
                        key={dot}
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: (l.rating || 4) >= dot ? 'var(--accent)' : 'var(--line)' }}
                      />
                    ))}
                  </span>
                </div>
                {l.level && <div className={`break-words ${SMALL}`} style={MUTED}><ItemText list="languages" item={l} field="level" placeholder="Level" /></div>}
              </div>
            ))}
          </div>
        ), inSide),
    ],
    awards: [
      awards.length > 0,
      (inSide) =>
        standard('awards', 'Awards', skipPrintItems(...awards), (
          <div className="space-y-2">
            {awards.map((a) =>
              entry(a.id, skipPrintItems(a), (
                <>
                  {row(<span className="font-bold">{item('awards', a, 'title', 'Award')}</span>, a.date && item('awards', a, 'date', 'Year'))}
                  {a.issuer && <div style={ACCENT}>{item('awards', a, 'issuer', 'Issuer')}</div>}
                  {a.description && <p className="whitespace-pre-line"><ItemText list="awards" item={a} field="description" placeholder="Details" multiline className="w-full" /></p>}
                </>
              )),
            )}
          </div>
        ), inSide),
    ],
    hobbies: [
      hobbies.length > 0,
      (inSide) =>
        standard('hobbies', 'Interests', skipPrintItems(...hobbies), (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {hobbies.map((h) => (
              <span key={h.id} data-html2canvas-ignore={skipPrint(h.name)}>
                {item('hobbies', h, 'name', 'Hobby')}
              </span>
            ))}
          </div>
        ), inSide),
    ],
    references: [
      hasRefs,
      (inSide) =>
        standard('references', 'References', skipPrintReferences(references),
          references.mode === 'structured' ? (
            <div className={inSide ? 'space-y-2' : 'grid grid-cols-2 gap-3'}>
              {(references.items || []).map((r) => (
                <div key={r.id} data-html2canvas-ignore={skipPrintItems(r)} className="resume-block break-words">
                  <p className="font-bold"><ItemText list="references" item={r} field="name" placeholder="Name" /></p>
                  <p style={MUTED}><ItemText list="references" item={r} field="role" placeholder="Role" />{r.role && r.company && ' · '}<ItemText list="references" item={r} field="company" placeholder="Company" /></p>
                  {r.email && <p className={SMALL}><ItemText list="references" item={r} field="email" placeholder="Email" /></p>}
                  {r.phone && <p className={SMALL}><ItemText list="references" item={r} field="phone" placeholder="Phone" /></p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="italic" style={MUTED}><ReferencesText references={references} /></p>
          ),
          inSide),
    ],
    customSections: [
      customSections.length > 0,
      (inSide) => (
        <div key="customSections" className={gap}>
          {customSections.map((cs) => {
            const patch = (id, field) => (v) => updateCustomItem(cs.id, id, { [field]: v })
            return section(
              cs.id,
              skipPrintItems(...(cs.items || [])),
              title(cs.title, (v) => updateCustomSection(cs.id, { title: v }), 'Section'),
              <div className={entryGap}>
                {(cs.items || []).map((i) =>
                  entry(i.id, skipPrintItems(i), (
                    <>
                      {(i.title || i.date) &&
                        row(<span className="font-bold">{text(i.title, patch(i.id, 'title'), 'Title')}</span>, text(i.date, patch(i.id, 'date'), 'Date'))}
                      {i.subtitle && <div style={ACCENT}>{text(i.subtitle, patch(i.id, 'subtitle'), 'Organisation')}</div>}
                      <div className="whitespace-pre-line">
                        {text(i.description, patch(i.id, 'description'), 'Description', { multiline: true, className: 'w-full' })}
                      </div>
                    </>
                  )),
                )}
              </div>,
              inSide,
            )
          })}
        </div>
      ),
    ],
  }

  const shown = sectionOrder.filter((k) => SECTIONS[k]?.[0] && (k === 'summary' || visibility[k] !== false))
  const sideKeys = columns ? shown.filter((k) => SIDE_KEYS.includes(k)) : []
  const mainKeys = shown.filter((k) => !sideKeys.includes(k))

  const { links, linkedin, portfolio } = contactLinks(basic, websites, visibility.websites !== false)

  const contacts = (className) => {
    const line = (key, Icon, value, child) => (
      <span key={key} data-html2canvas-ignore={skipPrint(value)} className="inline-flex min-w-0 items-center gap-1.5 break-all">
        <Icon size={11} className="shrink-0" style={ACCENT} />
        {child}
      </span>
    )
    const link = (url, onChange, placeholder) => (
      <EditableLink url={url} accentColor="currentColor" onChange={(v) => onChange(asUrl(v))} placeholder={placeholder} />
    )
    const field = (key, Icon, placeholder) =>
      line(key, Icon, basic[key], text(basic[key], (v) => setBasic({ [key]: v }), placeholder))
    return (
      <div className={`${SMALL} ${className}`}>
        {field('email', Mail, 'email@example.com')}
        {field('phone', Phone, 'Phone')}
        {field('location', MapPin, 'City, Country')}
        {links.map((w) =>
          line(w.id, Globe, w.url, link(w.url, (url) => updateItem('websites', w.id, { url }), w.label || 'Link')),
        )}
        {linkedin && line('linkedin', Linkedin, linkedin, link(linkedin, (v) => setBasic({ linkedin: v }), 'LinkedIn'))}
        {portfolio && line('portfolio', Globe, portfolio, link(portfolio, (v) => setBasic({ portfolio: v }), 'Portfolio'))}
      </div>
    )
  }

  const initials = (basic.fullName || '').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  // 'monogram' designs fall back to initials; 'avatar' designs only ever show an uploaded photo.
  const showPhoto = photo && !basic.hidePhotoForAts && (basic.avatar || (photo === 'monogram' && initials))
  const portrait = showPhoto && (
    <div
      className="mx-auto flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 text-xl font-bold"
      style={{ borderColor: 'var(--accent)', ...ACCENT }}
    >
      {basic.avatar ? <img src={basic.avatar} alt={basic.fullName || 'Photo'} className="h-full w-full object-cover" /> : initials}
    </div>
  )

  const name = (className) => (
    <div className={className}>
      <h1 className="font-bold leading-tight text-[length:calc(var(--fs)*2.4)]" style={{ fontFamily: displayFont }}>
        {text(basic.fullName, (v) => setBasic({ fullName: v }), 'Your Name')}
      </h1>
      <p className="font-medium text-[length:calc(var(--fs)*1.15)]" style={ACCENT}>
        {text(basic.jobTitle, (v) => setBasic({ jobTitle: v }), 'Job Title')}
      </p>
    </div>
  )

  const stacked = 'flex flex-col items-start gap-1.5'
  const inline = 'flex flex-wrap items-center gap-x-4 gap-y-1'

  const headers = {
    left: () => (
      <header className="resume-block flex items-center gap-4">
        {portrait}
        <div className="min-w-0 flex-1">
          {name('')}
          {contacts(`mt-2 ${inline}`)}
        </div>
      </header>
    ),
    center: () => (
      <header className="resume-block flex flex-col items-center text-center">
        {portrait}
        {name('')}
        {contacts(`mt-2 justify-center ${inline}`)}
      </header>
    ),
    split: () => (
      <header className="resume-block flex items-end justify-between gap-5 border-b-2 pb-3" style={{ borderColor: 'var(--accent)' }}>
        {portrait}
        {name('min-w-0 flex-1')}
        {contacts('flex max-w-[45%] flex-col items-end gap-1')}
      </header>
    ),
    band: () => (
      <header
        className="resume-block flex items-center gap-5"
        style={{
          margin: `-${pad}px -${pad}px ${tight ? 14 : 22}px`,
          padding: `${pad}px`,
          backgroundColor: mix(accent, 88, 'black'),
          color: '#fff',
          '--accent': '#fff',
        }}
      >
        {portrait}
        <div className="min-w-0 flex-1">
          {name('')}
          {contacts(`mt-2 ${inline}`)}
        </div>
      </header>
    ),
  }

  const solid = fill === 'solid'
  const sideColor = solid ? mix(accent, 82, 'black') : mix(accent, 7, 'white')
  const sideWidth = '34%'
  const sideVars = solid
    ? { color: '#fff', '--accent': '#fff', '--muted': 'rgba(255,255,255,.78)', '--line': 'rgba(255,255,255,.3)' }
    : {}

  // `fixed` is contained by the zoom transform on screen, and repeats on every page in print.
  const pageFill = (side, width, color) => (
    <div aria-hidden="true" className="fixed inset-y-0 -z-10" style={{ [side]: 0, width, backgroundColor: color }} />
  )

  return (
    <div
      className="relative isolate min-h-full w-full"
      style={{
        '--fs': fs,
        '--accent': accent,
        '--muted': '#5F6368',
        '--line': mix(accent, 25, '#e5e7eb'),
        fontFamily,
        fontSize: fs,
        fontWeight: formatting.fontWeight || '400',
        lineHeight: (formatting.lineHeight || 140) / 100,
        letterSpacing: `${(formatting.letterSpacing || 0) / 100}em`,
        textAlign: formatting.textAlign || 'left',
        color: textColor,
        padding: columns ? `${pad}px 0` : `${pad}px`,
        boxSizing: 'border-box',
      }}
    >
      {stripe && pageFill('left', 10, accent)}
      {columns && fill && pageFill(layout, sideWidth, sideColor)}

      {columns ? (
        <>
          {header !== 'main' && (
            // A header beside a right-hand panel stops before it.
            <div style={{ padding: `0 ${pad}px`, marginBottom: 20, width: layout === 'right' && fill ? '66%' : undefined }}>
              {headers[header]()}
            </div>
          )}
          <div className={`flex items-start ${layout === 'right' ? 'flex-row-reverse' : ''}`}>
            <aside className={`shrink-0 ${gap}`} style={{ width: sideWidth, padding: `0 ${Math.round(pad * 0.6)}px`, ...sideVars }}>
              {header === 'main' && (
                <>
                  {portrait}
                  {contacts(stacked)}
                </>
              )}
              {sideKeys.map((k) => SECTIONS[k][1](true))}
            </aside>
            <div className={`min-w-0 flex-1 ${gap}`} style={{ padding: `0 ${Math.round(pad * 0.75)}px` }}>
              {header === 'main' && name('resume-block')}
              {mainKeys.map((k) => SECTIONS[k][1](false))}
            </div>
          </div>
        </>
      ) : (
        <>
          {headers[header]()}
          <div className={`${gap} ${header === 'band' ? '' : tight ? 'mt-3' : 'mt-5'}`}>
            {mainKeys.map((k) => SECTIONS[k][1](false))}
          </div>
        </>
      )}
    </div>
  )
}
