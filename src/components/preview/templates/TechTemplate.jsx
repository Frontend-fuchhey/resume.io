import { Globe, Heart, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import { TEMPLATE_BY_ID } from '../../../config/templates'
import { AddBulletButton, Bullet } from '../Bullet'
import { useResumeStore } from '../../../store/useResumeStore'
import { EditableText, skipPrint, skipPrintItems, skipPrintReferences, ItemText, ReferencesText } from '../EditableText'
import { EditableLink, contactLinks } from '../EditableLink'
import { defaultSectionOrder } from '../../../lib/factory'
import { EditableDate } from '../EditableDate'

const FONT_MAP = {
  Poppins: "'Poppins', sans-serif",
  Inter: "'Inter', sans-serif",
  Roboto: "'Roboto', sans-serif",
  Lato: "'Lato', sans-serif",
  Garamond: "'EB Garamond', Garamond, Georgia, serif",
  Courgette: "'Courgette', cursive",
}

const PADDING_MAP = {
  compact: '24px 28px',
  standard: '36px 38px',
  spacious: '48px 52px',
}

const DISPLAY = "'Space Grotesk', 'Inter', sans-serif"
const MONO = "'JetBrains Mono', ui-monospace, monospace"

function RailHead({ children, accent, sectionKey, sectionTitles, onTitleChange }) {
  return (
    <div className="mb-2 mt-4 first:mt-0 resume-block">
      <div className="flex items-center gap-1.5">
        <span className="inline-block h-3 w-[3px] rounded-full" style={{ backgroundColor: accent }} />
        <h2 className="text-[length:calc(var(--fs)*.95)] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
          {sectionKey && onTitleChange ? (
            <EditableText
              value={sectionTitles?.[sectionKey] || children}
              onChange={(val) => onTitleChange(sectionKey, val)}
              placeholder={children}
            />
          ) : (
            children
          )}
        </h2>
      </div>
      <div style={{ backgroundColor: accent }} className="h-0.5 w-full my-1 opacity-40" />
    </div>
  )
}

function MainHead({ children, accent, sectionKey, sectionTitles, onTitleChange }) {
  return (
    <div className="mb-2 mt-4 resume-block">
      <div className="flex items-center gap-2">
        <h2 className="whitespace-nowrap text-[length:calc(var(--fs)*1)] font-bold uppercase tracking-[0.08em]" style={{ color: accent, fontFamily: DISPLAY }}>
          {sectionKey && onTitleChange ? (
            <EditableText
              value={sectionTitles?.[sectionKey] || children}
              onChange={(val) => onTitleChange(sectionKey, val)}
              placeholder={children}
            />
          ) : (
            children
          )}
        </h2>
        <div className="h-0.5 flex-1" style={{ backgroundColor: accent, opacity: 0.35 }} />
      </div>
    </div>
  )
}

export default function TechTemplate({ resume, theme }) {
  const {
    basic = {},
    experience = [],
    education = [],
    skillGroups = [],
    projects = [],
    certifications = [],
    languages = [],
    awards = [],
    references = { mode: 'upon_request', text: 'References available upon request', items: [] },
    customSections = [],
    websites = [],
    hobbies = [],
    visibility = {},
    formatting = {},
  } = resume

  const accent = theme?.accentColor || formatting?.accentColor || TEMPLATE_BY_ID.tech?.accent || '#244CEC'
  const sectionTitles = resume.sectionTitles || {}

  const setBasic = useResumeStore((s) => s.setBasic)
  const updateItem = useResumeStore((s) => s.updateItem)
  const updateSkill = useResumeStore((s) => s.updateSkill)
  const renameSkillGroup = useResumeStore((s) => s.renameSkillGroup)
  const setSectionTitle = useResumeStore((s) => s.setSectionTitle)
  const updateCustomSection = useResumeStore((s) => s.updateCustomSection)
  const updateCustomItem = useResumeStore((s) => s.updateCustomItem)

  const fontFamily = FONT_MAP[formatting.fontFamily] || "'Inter', system-ui, sans-serif"
  const baseFontSize = formatting.fontSize || 10.5
  const lineHeight = (formatting.lineHeight || 140) / 100
  const letterSpacing = `${(formatting.letterSpacing || 0) / 100}em`
  const canvasPadding = PADDING_MAP[formatting.marginDensity || 'standard'] || '36px 38px'

  const { links, linkedin, portfolio } = contactLinks(basic, websites, visibility.websites !== false)
  const shown = (key, list) => visibility[key] !== false && list.length > 0

  const renderSummary = () => (
    <div key="summary" data-html2canvas-ignore={skipPrint(basic.summary)} className="resume-block rounded-md border-l-2 py-0.5 pl-2.5" style={{ borderColor: accent }}>
      <EditableText
        multiline
        value={basic.summary}
        onChange={(val) => setBasic({ summary: val })}
        placeholder="Write professional summary..."
        className="w-full"
      />
    </div>
  )

  const renderExperience = () => (
    <section key="experience" data-html2canvas-ignore={skipPrintItems(...experience)} className="resume-block">
      <MainHead accent={accent} sectionKey="experience" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Experience</MainHead>
      <div className="space-y-3">
        {experience.map((exp) => (
          <div key={exp.id} data-html2canvas-ignore={skipPrintItems(exp)} className="group/exp break-inside-avoid resume-block">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[length:calc(var(--fs)*1.05)] font-bold">
                <EditableText
                  value={exp.role}
                  onChange={(val) => updateItem('experience', exp.id, { role: val })}
                  placeholder="Role"
                />
              </p>
              <span className="shrink-0 whitespace-nowrap text-[length:calc(var(--fs)*.87)] font-medium text-slate-500" style={{ fontFamily: MONO }}>
                <EditableDate
                  item={exp}
                  onPatch={(patch) => updateItem('experience', exp.id, patch)}
                />
              </span>
            </div>
            <p className="text-[length:calc(var(--fs)*.95)] font-semibold" style={{ color: accent }}>
              <EditableText
                value={exp.company}
                onChange={(val) => updateItem('experience', exp.id, { company: val })}
                placeholder="Company"
              />
              {exp.company && exp.location && <span className="font-normal text-slate-500"> — </span>}
              <EditableText
                value={exp.location}
                onChange={(val) => updateItem('experience', exp.id, { location: val })}
                placeholder="Location"
                className="font-normal text-slate-500"
              />
            </p>
            <div className="mt-1 space-y-[2.5px]">
              {(exp.bullets || []).map((b, i) => (
                <Bullet key={i} expId={exp.id} index={i} text={b} marker="▸" className="gap-1.5" markerClass="text-[length:calc(var(--fs)*.7)]" markerStyle={{ color: accent }} />
              ))}
              <AddBulletButton expId={exp.id} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderProjects = () => (
    <section key="projects" data-html2canvas-ignore={skipPrintItems(...projects)} className="resume-block">
      <MainHead accent={accent} sectionKey="projects" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Projects</MainHead>
      <div className="space-y-2.5">
        {projects.map((p) => (
          <div key={p.id} data-html2canvas-ignore={skipPrintItems(p)} className="break-inside-avoid resume-block">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <p className="text-[length:calc(var(--fs)*1.05)] font-bold">
                <EditableText
                  value={p.title || p.name}
                  onChange={(val) => updateItem('projects', p.id, { title: val, name: val })}
                  placeholder="Project Title"
                />
              </p>
              <EditableLink
                url={p.link}
                accentColor={accent}
                onChange={(newUrl) => updateItem('projects', p.id, { link: typeof newUrl === 'string' ? newUrl : newUrl.url })}
                onDelete={() => updateItem('projects', p.id, { link: '' })}
                placeholder="Add link..."
                className="text-[length:calc(var(--fs)*.87)] font-medium"
              />
            </div>
            {p.techStack && (
              <div className="text-[length:calc(var(--fs)*.9)] font-semibold" style={{ color: accent }}>
                <EditableText
                  value={p.techStack}
                  onChange={(val) => updateItem('projects', p.id, { techStack: val })}
                  placeholder="Tech Stack"
                />
              </div>
            )}
            {p.description && (
              <div className="whitespace-pre-line">
                <EditableText
                  multiline
                  value={p.description}
                  onChange={(val) => updateItem('projects', p.id, { description: val })}
                  placeholder="Project description..."
                  className="w-full"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )

  const renderAwards = () => (
    <section key="awards" data-html2canvas-ignore={skipPrintItems(...awards)} className="resume-block">
      <MainHead accent={accent} sectionKey="awards" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Awards & Honors</MainHead>
      <div className="space-y-2.5">
        {awards.map((a) => (
          <div key={a.id} data-html2canvas-ignore={skipPrintItems(a)} className="break-inside-avoid resume-block">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[length:calc(var(--fs)*1.05)] font-bold">
                <EditableText
                  value={a.title}
                  onChange={(val) => updateItem('awards', a.id, { title: val })}
                  placeholder="Award Title"
                />
              </p>
              {a.date && (
                <span className="text-[length:calc(var(--fs)*.87)] text-slate-500">
                  <EditableText
                    value={a.date}
                    onChange={(val) => updateItem('awards', a.id, { date: val })}
                    placeholder="Year"
                  />
                </span>
              )}
            </div>
            {a.issuer && (
              <p className="text-[length:calc(var(--fs)*.9)] font-semibold" style={{ color: accent }}>
                <EditableText
                  value={a.issuer}
                  onChange={(val) => updateItem('awards', a.id, { issuer: val })}
                  placeholder="Issuer"
                />
              </p>
            )}
            {a.description && (
              <p className="text-slate-600 whitespace-pre-line"><ItemText list="awards" item={a} field="description" placeholder="Details" multiline className="w-full" /></p>
            )}
          </div>
        ))}
      </div>
    </section>
  )

  const renderSkills = () => (
    <section key="skills" data-html2canvas-ignore={skipPrint(skillGroups.map((g) => g.items))} className="resume-block">
      <RailHead accent={accent} sectionKey="skills" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Skills</RailHead>
      <div className="space-y-2">
        {skillGroups.map((g) => (
          <div key={g.id} data-html2canvas-ignore={skipPrint(g.items)} className="resume-block">
            <p className="text-[length:calc(var(--fs)*.87)] font-bold uppercase tracking-[0.08em] text-slate-500">
              <EditableText
                value={g.label}
                onChange={(val) => renameSkillGroup(g.id, val)}
                placeholder="Category"
              />
            </p>
            <div className="mt-0.5 text-[length:calc(var(--fs)*.9)] text-slate-700">
              {g.items.map((item, idx) => (
                <span key={idx} data-html2canvas-ignore={skipPrint(item)} className="inline-block mr-1">
                  <EditableText
                    value={item}
                    onChange={(val) => updateSkill(g.id, idx, val)}
                    placeholder="Skill"
                  />
                  {g.items.slice(idx + 1).some((s) => s.trim()) ? ', ' : ''}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderLanguages = () => (
    <section key="languages" data-html2canvas-ignore={skipPrintItems(...languages)} className="resume-block">
      <RailHead accent={accent} sectionKey="languages" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Languages</RailHead>
      <div className="space-y-1.5 text-[length:calc(var(--fs)*.9)]">
        {languages.map((l) => (
          <div key={l.id} data-html2canvas-ignore={skipPrint(l.name)} className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-800">
                <EditableText
                  value={l.name}
                  onChange={(val) => updateItem('languages', l.id, { name: val })}
                  placeholder="Language"
                />
              </p>
              {l.level && <p className="text-[length:calc(var(--fs)*.87)] text-slate-500"><ItemText list="languages" item={l} field="level" placeholder="Level" /></p>}
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: (l.rating || 4) >= dot ? accent : '#e2e8f0',
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderEducation = () => (
    <section key="education" data-html2canvas-ignore={skipPrintItems(...education)} className="resume-block">
      <RailHead accent={accent} sectionKey="education" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Education</RailHead>
      <div className="space-y-2">
        {education.map((e) => (
          <div key={e.id} data-html2canvas-ignore={skipPrintItems(e)} className="resume-block">
            <p className="text-[length:calc(var(--fs)*.95)] font-bold">
              <EditableText
                value={e.degree}
                onChange={(val) => updateItem('education', e.id, { degree: val })}
                placeholder="Degree"
              />
            </p>
            <p className="text-[length:calc(var(--fs)*.9)] text-slate-600">
              <EditableText
                value={e.school}
                onChange={(val) => updateItem('education', e.id, { school: val })}
                placeholder="School"
              />
            </p>
            <p className="text-[length:calc(var(--fs)*.87)]" style={{ color: accent, fontFamily: MONO }}>
              <EditableText
                value={e.gradYear}
                onChange={(val) => updateItem('education', e.id, { gradYear: val })}
                placeholder="Grad Year"
              />
            </p>
            {e.focus && (
              <p className="text-[length:calc(var(--fs)*.87)] text-slate-500">
                <EditableText
                  value={e.focus}
                  onChange={(val) => updateItem('education', e.id, { focus: val })}
                  placeholder="Focus"
                />
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )

  const renderCertifications = () => (
    <section key="certifications" data-html2canvas-ignore={skipPrintItems(...certifications)} className="resume-block">
      <RailHead accent={accent} sectionKey="certifications" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Certifications</RailHead>
      <div className="space-y-1.5">
        {certifications.map((c) => (
          <div key={c.id} data-html2canvas-ignore={skipPrintItems(c)} className="resume-block">
            <p className="text-[length:calc(var(--fs)*.9)] font-semibold">
              <EditableText
                value={c.name}
                onChange={(val) => updateItem('certifications', c.id, { name: val })}
                placeholder="Certification"
              />
            </p>
            <p className="text-[length:calc(var(--fs)*.87)] text-slate-500">
              <EditableText
                value={c.issuer}
                onChange={(val) => updateItem('certifications', c.id, { issuer: val })}
                placeholder="Issuer"
              />
              {c.issuer && c.year && <span> · </span>}
              <EditableText
                value={c.year}
                onChange={(val) => updateItem('certifications', c.id, { year: val })}
                placeholder="Year"
              />
            </p>
          </div>
        ))}
      </div>
    </section>
  )

  const renderHobbies = () => (
    <section key="hobbies" data-html2canvas-ignore={skipPrintItems(...hobbies)} className="resume-block">
      <RailHead accent={accent} sectionKey="hobbies" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Hobbies</RailHead>
      <div className="flex flex-wrap gap-1 text-[length:calc(var(--fs)*.87)]">
        {hobbies.map((h) => (
          <span key={h.id} data-html2canvas-ignore={skipPrint(h.name)} className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
            <Heart size={8} style={{ color: accent }} />
            <EditableText
              value={h.name}
              onChange={(val) => updateItem('hobbies', h.id, { name: val })}
              placeholder="Hobby"
            />
          </span>
        ))}
      </div>
    </section>
  )

  const renderReferences = () => (
    <section key="references" data-html2canvas-ignore={skipPrintReferences(references)} className="resume-block">
      <MainHead accent={accent} sectionKey="references" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>References</MainHead>
      {references.mode === 'upon_request' ? (
        <p className="italic text-slate-600">
          <ReferencesText references={references} />
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[length:calc(var(--fs)*.9)]">
          {(references.items || []).map((r) => (
            <div key={r.id} data-html2canvas-ignore={skipPrintItems(r)} className="rounded border border-slate-200/80 p-2 space-y-0.5">
              <p className="font-bold text-slate-900"><ItemText list="references" item={r} field="name" placeholder="Name" /></p>
              <p className="text-slate-600"><ItemText list="references" item={r} field="role" placeholder="Role" />{r.role && r.company && ' · '}<ItemText list="references" item={r} field="company" placeholder="Company" /></p>
              {r.email && <p className="text-slate-500"><ItemText list="references" item={r} field="email" placeholder="Email" /></p>}
              {r.phone && <p className="text-slate-500"><ItemText list="references" item={r} field="phone" placeholder="Phone" /></p>}
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const renderCustomSections = () => (
    <div key="customSections" className="space-y-4">
      {customSections.map((cs) => (
        <section key={cs.id} data-html2canvas-ignore={skipPrintItems(...(cs.items || []))} className="resume-block">
          <MainHead accent={accent} sectionKey={`custom_${cs.id}`} sectionTitles={{ [`custom_${cs.id}`]: cs.title }} onTitleChange={(_, v) => updateCustomSection(cs.id, { title: v })}>{cs.title}</MainHead>
          <div className="space-y-2.5">
            {(cs.items || []).map((item) => (
              <div key={item.id} data-html2canvas-ignore={skipPrintItems(item)} className="break-inside-avoid resume-block">
                {(item.title || item.date) && (
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[length:calc(var(--fs)*1.05)] font-bold">
                      <EditableText
                        value={item.title}
                        onChange={(val) => updateCustomItem(cs.id, item.id, { title: val })}
                        placeholder="Title"
                      />
                    </p>
                    <span className="text-[length:calc(var(--fs)*.87)] text-slate-500">
                      <EditableText
                        value={item.date}
                        onChange={(val) => updateCustomItem(cs.id, item.id, { date: val })}
                        placeholder="Date"
                      />
                    </span>
                  </div>
                )}
                {item.subtitle && (
                  <p className="text-[length:calc(var(--fs)*.9)] font-semibold" style={{ color: accent }}>
                    <EditableText
                      value={item.subtitle}
                      onChange={(val) => updateCustomItem(cs.id, item.id, { subtitle: val })}
                      placeholder="Subtitle"
                    />
                  </p>
                )}
                <p className="text-slate-600 whitespace-pre-line">
                  <EditableText
                    multiline
                    value={item.description}
                    onChange={(val) => updateCustomItem(cs.id, item.id, { description: val })}
                    placeholder="Description"
                    className="w-full"
                  />
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )

  const SECTION_MAP = {
    summary: { hasContent: basic.summary || basic.summary === '', render: renderSummary, side: 'main' },
    experience: { hasContent: shown('experience', experience), render: renderExperience, side: 'main' },
    projects: { hasContent: shown('projects', projects), render: renderProjects, side: 'main' },
    awards: { hasContent: shown('awards', awards), render: renderAwards, side: 'main' },
    references: { hasContent: visibility.references !== false && (
      (references.mode === 'upon_request' && references.text?.trim()) ||
      (references.mode === 'structured' && (references.items || []).length > 0)
    ), render: renderReferences, side: 'main' },
    customSections: { hasContent: shown('customSections', customSections), render: renderCustomSections, side: 'main' },
    skills: { hasContent: shown('skills', skillGroups), render: renderSkills, side: 'side' },
    languages: { hasContent: shown('languages', languages), render: renderLanguages, side: 'side' },
    education: { hasContent: shown('education', education), render: renderEducation, side: 'side' },
    certifications: { hasContent: shown('certifications', certifications), render: renderCertifications, side: 'side' },
    hobbies: { hasContent: shown('hobbies', hobbies), render: renderHobbies, side: 'side' },
  }

  const saved = resume.sectionOrder || []
  const order = [...saved, ...defaultSectionOrder().filter((k) => !saved.includes(k))]
  const column = (side) => order.filter((k) => SECTION_MAP[k]?.side === side && SECTION_MAP[k].hasContent)
  const main = column('main')
  // A leading summary spans both columns
  const lead = main[0] === 'summary' ? main.shift() : null

  return (
    <div
      className="flex flex-col min-h-full h-auto w-full bg-white"
      style={{
        padding: canvasPadding,
        color: formatting.textColor || '#111827',
        fontFamily,
        fontSize: `${baseFontSize}pt`,
        '--fs': `${baseFontSize}pt`,
        fontWeight: formatting.fontWeight || '400',
        lineHeight,
        letterSpacing,
        textAlign: formatting.textAlign || 'left',
        boxSizing: 'border-box',
      }}
    >
      {/* Masthead */}
      <header className="flex items-end justify-between gap-4 pb-3 resume-block">
        <div>
          <h1 className="text-[length:calc(var(--fs)*1.9)] font-bold tracking-tight" style={{ fontFamily: DISPLAY }}>
            <EditableText
              value={basic.fullName}
              onChange={(val) => setBasic({ fullName: val })}
              placeholder="Your Name"
            />
          </h1>
          <p className="text-[length:calc(var(--fs)*1.1)] font-semibold" style={{ color: accent }}>
            <EditableText
              value={basic.jobTitle}
              onChange={(val) => setBasic({ jobTitle: val })}
              placeholder="Job Title"
            />
          </p>
        </div>
        <div className="max-w-[260px] space-y-0.5 break-all text-right text-[length:calc(var(--fs)*.87)] text-slate-600">
          {(basic.email || basic.email === '') && (
            <p data-html2canvas-ignore={skipPrint(basic.email)} className="flex items-center justify-end gap-1">
              <Mail size={9} className="shrink-0" style={{ color: accent }} />
              <EditableText
                value={basic.email}
                onChange={(val) => setBasic({ email: val })}
                placeholder="email@example.com"
              />
            </p>
          )}
          {(basic.phone || basic.phone === '') && (
            <p data-html2canvas-ignore={skipPrint(basic.phone)} className="flex items-center justify-end gap-1">
              <Phone size={9} className="shrink-0" style={{ color: accent }} />
              <EditableText
                value={basic.phone}
                onChange={(val) => setBasic({ phone: val })}
                placeholder="+1 (555) 000-0000"
              />
            </p>
          )}
          {(basic.location || basic.location === '') && (
            <p data-html2canvas-ignore={skipPrint(basic.location)} className="flex items-center justify-end gap-1">
              <MapPin size={9} className="shrink-0" style={{ color: accent }} />
              <EditableText
                value={basic.location}
                onChange={(val) => setBasic({ location: val })}
                placeholder="City, State"
              />
            </p>
          )}
          {websites.map((w) => (
            <p key={w.id} className="flex items-center justify-end gap-1">
              <Globe size={9} className="shrink-0" style={{ color: accent }} />
              <EditableLink
                url={w.url}
                label={w.label}
                accentColor={accent}
                onChange={(newUrl) => updateItem('websites', w.id, { url: typeof newUrl === 'string' ? newUrl : newUrl.url })}
                placeholder={w.label || "Link"}
              />
            </p>
          ))}
          {basic.linkedin && !websites.some((w) => (w.url || '').toLowerCase().includes('linkedin')) && (
            <p className="flex items-center justify-end gap-1">
              <Linkedin size={9} className="shrink-0" style={{ color: accent }} />
              <EditableLink
                url={basic.linkedin}
                accentColor={accent}
                onChange={(val) => setBasic({ linkedin: typeof val === 'string' ? val : val.url })}
                placeholder="LinkedIn"
              />
            </p>
          )}
          {basic.portfolio && !websites.some((w) => (w.url || '').toLowerCase().includes('portfolio')) && (
            <p className="flex items-center justify-end gap-1">
              <Globe size={9} className="shrink-0" style={{ color: accent }} />
              <EditableLink
                url={basic.portfolio}
                accentColor={accent}
                onChange={(val) => setBasic({ portfolio: typeof val === 'string' ? val : val.url })}
                placeholder="Portfolio"
              />
            </p>
          )}
        </div>
      </header>
      <div style={{ backgroundColor: accent }} className="h-0.5 w-full mt-1 mb-2" />

      {(basic.summary || basic.summary === '') && (
        <div className="resume-block mt-3 rounded-md border-l-2 py-0.5 pl-2.5 text-justify text-[9.6px] leading-relaxed" style={{ borderColor: accent }}>
          <EditableText
            multiline
            value={basic.summary}
            onChange={(val) => setBasic({ summary: val })}
            placeholder="Write professional summary..."
            className="w-full"
          />
        </div>
      )}

      <div className="mt-4 flex gap-6">
        {/* Main column */}
        <div className="min-w-0 flex-1 space-y-4">
          {visibility.experience !== false && experience.length > 0 && (
            <section className="resume-block">
              <MainHead accent={accent} sectionKey="experience" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Experience</MainHead>
              <div className="space-y-3">
                {experience.map((exp) => (
                  <div key={exp.id} className="group/exp break-inside-avoid resume-block">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[10.6px] font-bold">
                        <EditableText
                          value={exp.role}
                          onChange={(val) => updateItem('experience', exp.id, { role: val })}
                          placeholder="Role"
                        />
                      </p>
                      <span className="shrink-0 whitespace-nowrap text-[8.2px] font-medium text-slate-500" style={{ fontFamily: MONO }}>
                        <EditableDate
                          item={exp}
                          onPatch={(patch) => updateItem('experience', exp.id, patch)}
                        />
                      </span>
                    </div>
                    <p className="text-[9.4px] font-semibold" style={{ color: accent }}>
                      <EditableText
                        value={exp.company}
                        onChange={(val) => updateItem('experience', exp.id, { company: val })}
                        placeholder="Company"
                      />
                      <span className="font-normal text-slate-500"> — </span>
                      <EditableText
                        value={exp.location}
                        onChange={(val) => updateItem('experience', exp.id, { location: val })}
                        placeholder="Location"
                        className="font-normal text-slate-500"
                      />
                    </p>
                    <div className="mt-1 space-y-[2.5px]">
                      {(exp.bullets || []).map((b, i) => (
                        <Bullet key={i} expId={exp.id} index={i} text={b} marker="▸" className="gap-1.5" markerClass="text-[7px]" markerStyle={{ color: accent }} />
                      ))}
                      <AddBulletButton expId={exp.id} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibility.projects !== false && projects.length > 0 && (
            <section className="resume-block">
              <MainHead accent={accent} sectionKey="projects" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Projects</MainHead>
              <div className="space-y-2.5">
                {projects.map((p) => (
                  <div key={p.id} className="break-inside-avoid resume-block">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[10px] font-bold">
                        <EditableText
                          value={p.title || p.name}
                          onChange={(val) => updateItem('projects', p.id, { title: val, name: val })}
                          placeholder="Project Title"
                        />
                      </p>
                      <EditableLink
                        url={p.link}
                        accentColor={accent}
                        onChange={(newUrl) => updateItem('projects', p.id, { link: typeof newUrl === 'string' ? newUrl : newUrl.url })}
                        onDelete={() => updateItem('projects', p.id, { link: '' })}
                        placeholder="Add link..."
                        className="font-mono text-[8.4px] font-medium"
                      />
                    </div>
                    {p.techStack && (
                      <div className="text-[8.6px] font-semibold" style={{ color: accent }}>
                        <EditableText
                          value={p.techStack}
                          onChange={(val) => updateItem('projects', p.id, { techStack: val })}
                          placeholder="Tech Stack"
                        />
                      </div>
                    )}
                    {p.description && (
                      <div className="text-justify text-[9.4px] whitespace-pre-line leading-relaxed">
                        <EditableText
                          multiline
                          value={p.description}
                          onChange={(val) => updateItem('projects', p.id, { description: val })}
                          placeholder="Project description..."
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
          {visibility.awards !== false && awards.length > 0 && (
            <section className="resume-block">
              <MainHead accent={accent} sectionKey="awards" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Awards & Honors</MainHead>
              <div className="space-y-2.5">
                {awards.map((a) => (
                  <div key={a.id} className="break-inside-avoid resume-block">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[10px] font-bold">
                        <EditableText
                          value={a.title}
                          onChange={(val) => updateItem('awards', a.id, { title: val })}
                          placeholder="Award Title"
                        />
                      </p>
                      {a.date && (
                        <span className="font-mono text-[8.2px] text-slate-500">
                          <EditableText
                            value={a.date}
                            onChange={(val) => updateItem('awards', a.id, { date: val })}
                            placeholder="Year"
                          />
                        </span>
                      )}
                    </div>
                    {a.issuer && (
                      <p className="text-[8.6px] font-semibold" style={{ color: accent }}>
                        <EditableText
                          value={a.issuer}
                          onChange={(val) => updateItem('awards', a.id, { issuer: val })}
                          placeholder="Issuer"
                        />
                      </p>
                    )}
                    {a.description && (
                      <p className="text-[9.2px] text-slate-600 leading-relaxed whitespace-pre-line">{a.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibility.customSections !== false && customSections.length > 0 && (
            <div className="space-y-4">
              {customSections.map((cs) => (
                <section key={cs.id} className="resume-block">
                  <MainHead accent={accent} sectionKey={`custom_${cs.id}`} sectionTitles={{ [`custom_${cs.id}`]: cs.title }} onTitleChange={(_, v) => updateCustomSection(cs.id, { title: v })}>{cs.title}</MainHead>
                  <div className="space-y-2.5">
                    {(cs.items || []).map((item) => (
                      <div key={item.id} className="break-inside-avoid resume-block">
                        {(item.title || item.date) && (
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-[10px] font-bold">
                              <EditableText
                                value={item.title}
                                onChange={(val) => updateCustomItem(cs.id, item.id, { title: val })}
                                placeholder="Title"
                              />
                            </p>
                            <span className="font-mono text-[8.2px] text-slate-500">
                              <EditableText
                                value={item.date}
                                onChange={(val) => updateCustomItem(cs.id, item.id, { date: val })}
                                placeholder="Date"
                              />
                            </span>
                          </div>
                        )}
                        {item.subtitle && (
                          <p className="text-[8.6px] font-semibold" style={{ color: accent }}>
                            <EditableText
                              value={item.subtitle}
                              onChange={(val) => updateCustomItem(cs.id, item.id, { subtitle: val })}
                              placeholder="Subtitle"
                            />
                          </p>
                        )}
                        <p className="text-[9.2px] text-slate-600 leading-relaxed whitespace-pre-line">
                          <EditableText
                            multiline
                            value={item.description}
                            onChange={(val) => updateCustomItem(cs.id, item.id, { description: val })}
                            placeholder="Description"
                            className="w-full"
                          />
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {visibility.references !== false && (
            (references.mode === 'upon_request' && references.text?.trim()) ||
            (references.mode === 'structured' && (references.items || []).length > 0)
          ) && (
            <section className="resume-block">
              <MainHead accent={accent} sectionKey="references" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>References</MainHead>
              {references.mode === 'upon_request' ? (
                <p className="italic text-[9px] text-slate-600">
                  {references.text || 'References available upon request'}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[8.6px]">
                  {(references.items || []).map((r) => (
                    <div key={r.id} className="rounded border border-slate-200/80 p-2 space-y-0.5">
                      <p className="font-bold text-slate-900">{r.name}</p>
                      <p className="text-slate-600">{r.role}{r.company ? ` · ${r.company}` : ''}</p>
                      {r.email && <p className="text-slate-500">{r.email}</p>}
                      {r.phone && <p className="text-slate-500">{r.phone}</p>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Side rail */}
        <aside className="w-[185px] shrink-0 border-l border-slate-200 pl-4 space-y-4" style={{ borderColor: `${accent}35` }}>
          {visibility.skills !== false && skillGroups.length > 0 && (
            <section className="resume-block">
              <RailHead accent={accent} sectionKey="skills" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Skills</RailHead>
              <div className="space-y-2">
                {skillGroups.map((g) => (
                  <div key={g.id} className="resume-block">
                    <p className="text-[8.2px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      <EditableText
                        value={g.label}
                        onChange={(val) => renameSkillGroup(g.id, val)}
                        placeholder="Category"
                      />
                    </p>
                    <div className="mt-0.5 text-[8.6px] leading-relaxed text-slate-700">
                      {g.items.map((item, idx) => (
                        <span key={idx} className="inline-block mr-1">
                          <EditableText
                            value={item}
                            onChange={(val) => updateSkill(g.id, idx, val)}
                            placeholder="Skill"
                          />
                          {idx < g.items.length - 1 ? ', ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibility.languages !== false && languages.length > 0 && (
            <section className="resume-block">
              <RailHead accent={accent} sectionKey="languages" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Languages</RailHead>
              <div className="space-y-1.5 text-[8.6px]">
                {languages.map((l) => (
                  <div key={l.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">
                        <EditableText
                          value={l.name}
                          onChange={(val) => updateItem('languages', l.id, { name: val })}
                          placeholder="Language"
                        />
                      </p>
                      {l.level && <p className="text-[7.6px] text-slate-500">{l.level}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: (l.rating || 4) >= dot ? accent : '#e2e8f0',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibility.education !== false && education.length > 0 && (
            <section className="resume-block">
              <RailHead accent={accent} sectionKey="education" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Education</RailHead>
              <div className="space-y-2">
                {education.map((e) => (
                  <div key={e.id} className="resume-block">
                    <p className="text-[9px] font-bold leading-tight">
                      <EditableText
                        value={e.degree}
                        onChange={(val) => updateItem('education', e.id, { degree: val })}
                        placeholder="Degree"
                      />
                    </p>
                    <p className="text-[8.8px] text-slate-600">
                      <EditableText
                        value={e.school}
                        onChange={(val) => updateItem('education', e.id, { school: val })}
                        placeholder="School"
                      />
                    </p>
                    <p className="text-[8.2px]" style={{ color: accent, fontFamily: MONO }}>
                      <EditableText
                        value={e.gradYear}
                        onChange={(val) => updateItem('education', e.id, { gradYear: val })}
                        placeholder="Grad Year"
                      />
                    </p>
                    {e.focus && (
                      <p className="text-[8.4px] text-slate-500">
                        <EditableText
                          value={e.focus}
                          onChange={(val) => updateItem('education', e.id, { focus: val })}
                          placeholder="Focus"
                        />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibility.certifications !== false && certifications.length > 0 && (
            <section className="resume-block">
              <RailHead accent={accent} sectionKey="certifications" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Certifications</RailHead>
              <div className="space-y-1.5">
                {certifications.map((c) => (
                  <div key={c.id} className="resume-block">
                    <p className="text-[8.8px] font-semibold leading-tight">
                      <EditableText
                        value={c.name}
                        onChange={(val) => updateItem('certifications', c.id, { name: val })}
                        placeholder="Certification"
                      />
                    </p>
                    <p className="text-[8.2px] text-slate-500">
                      <EditableText
                        value={c.issuer}
                        onChange={(val) => updateItem('certifications', c.id, { issuer: val })}
                        placeholder="Issuer"
                      />
                      {c.year && <span> · </span>}
                      <EditableText
                        value={c.year}
                        onChange={(val) => updateItem('certifications', c.id, { year: val })}
                        placeholder="Year"
                      />
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibility.hobbies !== false && hobbies.length > 0 && (
            <section className="resume-block">
              <RailHead accent={accent} sectionKey="hobbies" sectionTitles={sectionTitles} onTitleChange={setSectionTitle}>Hobbies</RailHead>
              <div className="flex flex-wrap gap-1 text-[8.2px]">
                {hobbies.map((h) => (
                  <span key={h.id} className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                    <Heart size={8} style={{ color: accent }} />
                    <EditableText
                      value={h.name}
                      onChange={(val) => updateItem('hobbies', h.id, { name: val })}
                      placeholder="Hobby"
                    />
                  </span>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}


