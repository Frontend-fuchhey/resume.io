import { Mail, Phone, MapPin, Linkedin, Globe, Heart } from 'lucide-react'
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
  compact: '28px 34px',
  standard: '44px 50px',
  spacious: '56px 64px',
}

function Head({ title, accent, sectionKey, sectionTitles, onTitleChange, fontFamily }) {
  return (
    <div className="mb-2 mt-4 resume-block">
      <h2
        className="text-[length:calc(var(--fs)*1.05)] font-bold uppercase tracking-[0.08em]"
        style={{ color: accent, fontFamily }}
      >
        {sectionKey && onTitleChange ? (
          <EditableText
            value={sectionTitles?.[sectionKey] || title}
            onChange={(val) => onTitleChange(sectionKey, val)}
            placeholder={title}
          />
        ) : (
          title
        )}
      </h2>
      <div style={{ backgroundColor: accent }} className="h-0.5 w-full my-1 opacity-70" />
    </div>
  )
}

export default function ClassicTemplate({ resume, theme }) {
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

  const accentColor = theme?.accentColor || formatting?.accentColor || TEMPLATE_BY_ID.classic?.accent || '#1A1A1A'
  const sectionTitles = resume.sectionTitles || {}
  const sectionOrder = resume.sectionOrder || defaultSectionOrder()

  const setBasic = useResumeStore((s) => s.setBasic)
  const updateItem = useResumeStore((s) => s.updateItem)
  const updateSkill = useResumeStore((s) => s.updateSkill)
  const renameSkillGroup = useResumeStore((s) => s.renameSkillGroup)
  const setSectionTitle = useResumeStore((s) => s.setSectionTitle)
  const updateCustomSection = useResumeStore((s) => s.updateCustomSection)
  const updateCustomItem = useResumeStore((s) => s.updateCustomItem)

  const fontFamily = FONT_MAP[formatting.fontFamily] || "'Inter', system-ui, sans-serif"
  const baseFontSize = formatting.fontSize || 10.5
  const lineHeight = (formatting.lineHeight || 145) / 100
  const letterSpacing = `${(formatting.letterSpacing || 0) / 100}em`
  const textAlign = formatting.textAlign || 'left'
  const textColor = formatting.textColor || '#111827'
  const canvasPadding = PADDING_MAP[formatting.marginDensity || 'standard'] || '44px 50px'

  const { links, linkedin, portfolio } = contactLinks(basic, websites, visibility.websites !== false)
  const hasSummary = basic.summary && basic.summary.trim()
  const hasExperience = visibility.experience !== false && experience.length > 0
  const hasEducation = visibility.education !== false && education.length > 0
  const hasProjects = visibility.projects !== false && projects.length > 0
  const hasCertifications = visibility.certifications !== false && certifications.length > 0
  const hasLanguages = visibility.languages !== false && languages.length > 0
  const hasAwards = visibility.awards !== false && awards.length > 0
  const hasReferences = visibility.references !== false && (
    (references.mode === 'upon_request' && references.text?.trim()) ||
    (references.mode === 'structured' && (references.items || []).length > 0)
  )
  const hasCustomSections = visibility.customSections !== false && customSections.length > 0
  const hasSkills = visibility.skills !== false && skillGroups.length > 0
  const hasHobbies = visibility.hobbies !== false && hobbies.length > 0

  const renderSummary = () => (
    <section key="summary" data-html2canvas-ignore={skipPrint(basic.summary)} className="resume-block">
      <Head title="Summary" sectionKey="summary" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div style={{ color: textColor }}>
        <EditableText
          multiline
          value={basic.summary}
          onChange={(val) => setBasic({ summary: val })}
          placeholder="Write a brief professional summary..."
          className="w-full"
        />
      </div>
    </section>
  )

  const renderExperience = () => (
    <section key="experience" data-html2canvas-ignore={skipPrintItems(...experience)} className="resume-block">
      <Head title="Work Experience" sectionKey="experience" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="space-y-3.5">
        {experience.map((exp) => (
          <div key={exp.id} data-html2canvas-ignore={skipPrintItems(exp)} className="resume-block break-inside-avoid">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[length:calc(var(--fs)*1.05)] font-bold">
                <EditableText
                  value={exp.role}
                  onChange={(val) => updateItem('experience', exp.id, { role: val })}
                  placeholder="Role Title"
                />
                {exp.role && exp.company && <span className="font-normal text-slate-400">, </span>}
                <EditableText
                  value={exp.company}
                  onChange={(val) => updateItem('experience', exp.id, { company: val })}
                  placeholder="Company"
                  className="italic font-semibold"
                />
              </p>
              <span className="shrink-0 whitespace-nowrap text-[length:calc(var(--fs)*.87)] font-medium text-slate-500">
                <EditableDate
                  item={exp}
                  onPatch={(patch) => updateItem('experience', exp.id, patch)}
                />
              </span>
            </div>
            <div className="text-[length:calc(var(--fs)*.87)] italic text-slate-500">
              <EditableText
                value={exp.location}
                onChange={(val) => updateItem('experience', exp.id, { location: val })}
                placeholder="Location"
              />
            </div>
            <div className="mt-1 space-y-[3px]">
              {(exp.bullets || []).map((b, i) => (
                <Bullet key={i} expId={exp.id} index={i} text={b} markerStyle={{ color: accentColor }} />
              ))}
              <AddBulletButton expId={exp.id} className="opacity-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderSkills = () => (
    <section key="skills" data-html2canvas-ignore={skipPrint(skillGroups.map((g) => g.items))} className="resume-block">
      <Head title="Skills & Tools" sectionKey="skills" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="space-y-1.5">
        {skillGroups.map((g) => (
          <p key={g.id} data-html2canvas-ignore={skipPrint(g.items)} className="resume-block">
            <span className="font-bold uppercase tracking-wide text-[length:calc(var(--fs)*.9)]">
              <EditableText
                value={g.label}
                onChange={(val) => renameSkillGroup(g.id, val)}
                placeholder="Category"
              />
            </span>
            {g.label && <span className="text-slate-500">: </span>}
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
          </p>
        ))}
      </div>
    </section>
  )

  const renderProjects = () => (
    <section key="projects" data-html2canvas-ignore={skipPrintItems(...projects)} className="resume-block">
      <Head title="Projects" sectionKey="projects" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="space-y-3">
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
                accentColor={accentColor}
                onChange={(newUrl) => updateItem('projects', p.id, { link: typeof newUrl === 'string' ? newUrl : newUrl.url })}
                onDelete={() => updateItem('projects', p.id, { link: '' })}
                placeholder="Add link..."
                className="text-[length:calc(var(--fs)*.87)] font-medium"
              />
            </div>
            {p.techStack && (
              <div className="text-[length:calc(var(--fs)*.9)] font-semibold tracking-wide" style={{ color: accentColor }}>
                <EditableText
                  value={p.techStack}
                  onChange={(val) => updateItem('projects', p.id, { techStack: val })}
                  placeholder="Tech Stack"
                />
              </div>
            )}
            {p.description && (
              <div className="mt-0.5 whitespace-pre-line">
                <EditableText
                  multiline
                  value={p.description}
                  onChange={(val) => updateItem('projects', p.id, { description: val })}
                  placeholder="Project details..."
                  className="w-full"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )

  const renderEducation = () => (
    <section key="education" data-html2canvas-ignore={skipPrintItems(...education)} className="resume-block">
      <Head title="Education" sectionKey="education" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="space-y-2">
        {education.map((e) => (
          <div key={e.id} data-html2canvas-ignore={skipPrintItems(e)} className="break-inside-avoid resume-block">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[length:calc(var(--fs)*1.05)] font-bold">
                <EditableText
                  value={e.degree}
                  onChange={(val) => updateItem('education', e.id, { degree: val })}
                  placeholder="Degree"
                />
                {e.degree && e.school && <span className="font-normal"> — </span>}
                <EditableText
                  value={e.school}
                  onChange={(val) => updateItem('education', e.id, { school: val })}
                  placeholder="School"
                  className="font-medium italic"
                />
              </p>
              <span className="shrink-0 text-[length:calc(var(--fs)*.87)] text-slate-500">
                <EditableText
                  value={e.gradYear}
                  onChange={(val) => updateItem('education', e.id, { gradYear: val })}
                  placeholder="Year"
                />
              </span>
            </div>
            {e.focus && (
              <div className="text-[length:calc(var(--fs)*.87)] italic text-slate-500">
                <EditableText
                  value={e.focus}
                  onChange={(val) => updateItem('education', e.id, { focus: val })}
                  placeholder="Focus / Academic Honors"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )

  const renderCertifications = () => (
    <section key="certifications" data-html2canvas-ignore={skipPrintItems(...certifications)} className="resume-block">
      <Head title="Certifications" sectionKey="certifications" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="space-y-1">
        {certifications.map((c) => (
          <p key={c.id} data-html2canvas-ignore={skipPrintItems(c)} className="resume-block">
            <span className="font-semibold">
              <EditableText
                value={c.name}
                onChange={(val) => updateItem('certifications', c.id, { name: val })}
                placeholder="Certification Name"
              />
            </span>
            {c.name && c.issuer && <span className="text-slate-500"> · </span>}
            <EditableText
              value={c.issuer}
              onChange={(val) => updateItem('certifications', c.id, { issuer: val })}
              placeholder="Issuer"
              className="text-slate-500"
            />
            {c.year && (c.name || c.issuer) && <span className="text-slate-400"> · </span>}
            <EditableText
              value={c.year}
              onChange={(val) => updateItem('certifications', c.id, { year: val })}
              placeholder="Year"
              className="text-slate-400"
            />
          </p>
        ))}
      </div>
    </section>
  )

  const renderHobbies = () => (
    <section key="hobbies" data-html2canvas-ignore={skipPrintItems(...hobbies)} className="resume-block">
      <Head title="Hobbies & Interests" sectionKey="hobbies" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="flex flex-wrap gap-2 text-[length:calc(var(--fs)*.87)]">
        {hobbies.map((h) => (
          <span key={h.id} data-html2canvas-ignore={skipPrint(h.name)} className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-slate-700">
            <Heart size={9} style={{ color: accentColor }} />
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

  const renderLanguages = () => (
    <section key="languages" data-html2canvas-ignore={skipPrintItems(...languages)} className="resume-block">
      <Head title="Languages" sectionKey="languages" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[length:calc(var(--fs)*.9)]">
        {languages.map((l) => (
          <div key={l.id} data-html2canvas-ignore={skipPrint(l.name)} className="flex items-center justify-between gap-2 rounded border border-slate-200/80 px-2.5 py-1">
            <div className="min-w-0">
              <p className="font-bold text-slate-800 break-words">
                <EditableText
                  value={l.name}
                  onChange={(val) => updateItem('languages', l.id, { name: val })}
                  placeholder="Language"
                />
              </p>
              {l.level && <p className="text-[length:calc(var(--fs)*.87)] text-slate-500 break-words"><ItemText list="languages" item={l} field="level" placeholder="Level" /></p>}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {[1, 2, 3, 4, 5].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: (l.rating || 4) >= dot ? accentColor : '#E2E8F0',
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderAwards = () => (
    <section key="awards" data-html2canvas-ignore={skipPrintItems(...awards)} className="resume-block">
      <Head title="Awards & Honors" sectionKey="awards" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      <div className="space-y-2.5">
        {awards.map((a) => (
          <div key={a.id} data-html2canvas-ignore={skipPrintItems(a)} className="resume-block">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-bold text-slate-900">
                <EditableText
                  value={a.title}
                  onChange={(val) => updateItem('awards', a.id, { title: val })}
                  placeholder="Award Title"
                />
              </span>
              {a.date && (
                <span className="text-[length:calc(var(--fs)*.87)] font-semibold text-slate-500">
                  <EditableText
                    value={a.date}
                    onChange={(val) => updateItem('awards', a.id, { date: val })}
                    placeholder="Year"
                  />
                </span>
              )}
            </div>
            {a.issuer && (
              <p className="text-[length:calc(var(--fs)*.9)] font-semibold" style={{ color: accentColor }}>
                <EditableText
                  value={a.issuer}
                  onChange={(val) => updateItem('awards', a.id, { issuer: val })}
                  placeholder="Issuer"
                />
              </p>
            )}
            {a.description && (
              <p className="mt-0.5 text-slate-600 whitespace-pre-line"><ItemText list="awards" item={a} field="description" placeholder="Details" multiline className="w-full" /></p>
            )}
          </div>
        ))}
      </div>
    </section>
  )

  const renderReferences = () => (
    <section key="references" data-html2canvas-ignore={skipPrintReferences(references)} className="resume-block">
      <Head title="References" sectionKey="references" sectionTitles={sectionTitles} onTitleChange={setSectionTitle} accent={accentColor} fontFamily={fontFamily} />
      {references.mode === 'upon_request' ? (
        <p className="italic text-slate-600 text-center py-1">
          <ReferencesText references={references} />
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[length:calc(var(--fs)*.9)]">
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
          <Head
            title={cs.title}
            sectionKey={`custom_${cs.id}`}
            sectionTitles={{ [`custom_${cs.id}`]: cs.title }}
            onTitleChange={(_, v) => updateCustomSection(cs.id, { title: v })}
            accent={accentColor}
            fontFamily={fontFamily}
          />
          <div className="space-y-2.5">
            {(cs.items || []).map((item) => (
              <div key={item.id} data-html2canvas-ignore={skipPrintItems(item)} className="resume-block">
                {(item.title || item.date) && (
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      <EditableText
                        value={item.title}
                        onChange={(val) => updateCustomItem(cs.id, item.id, { title: val })}
                        placeholder="Title"
                      />
                    </span>
                    <span className="text-[length:calc(var(--fs)*.87)] font-semibold text-slate-500">
                      <EditableText
                        value={item.date}
                        onChange={(val) => updateCustomItem(cs.id, item.id, { date: val })}
                        placeholder="Date"
                      />
                    </span>
                  </div>
                )}
                {item.subtitle && (
                  <p className="text-[length:calc(var(--fs)*.9)] font-semibold" style={{ color: accentColor }}>
                    <EditableText
                      value={item.subtitle}
                      onChange={(val) => updateCustomItem(cs.id, item.id, { subtitle: val })}
                      placeholder="Subtitle / Organization"
                    />
                  </p>
                )}
                <p className="mt-0.5 text-slate-600 whitespace-pre-line">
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
    summary: { hasContent: hasSummary || basic.summary === '', render: renderSummary },
    experience: { hasContent: hasExperience, render: renderExperience },
    education: { hasContent: hasEducation, render: renderEducation },
    projects: { hasContent: hasProjects, render: renderProjects },
    certifications: { hasContent: hasCertifications, render: renderCertifications },
    skills: { hasContent: hasSkills, render: renderSkills },
    languages: { hasContent: hasLanguages, render: renderLanguages },
    awards: { hasContent: hasAwards, render: renderAwards },
    hobbies: { hasContent: hasHobbies, render: renderHobbies },
    references: { hasContent: hasReferences, render: renderReferences },
    customSections: { hasContent: hasCustomSections, render: renderCustomSections },
  }

  const sectionsToRender = sectionOrder
    .filter((k) => SECTION_MAP[k]?.hasContent)
    .map((k) => SECTION_MAP[k].render())

  return (
    <div
      className="flex flex-col min-h-full h-auto w-full bg-white"
      style={{
        padding: canvasPadding,
        color: textColor,
        fontFamily,
        fontSize: `${baseFontSize}pt`,
        '--fs': `${baseFontSize}pt`,
        fontWeight: formatting.fontWeight || '400',
        lineHeight,
        letterSpacing,
        textAlign,
        boxSizing: 'border-box',
      }}
    >
      {/* Masthead */}
      <header className="text-center resume-block">
        <h1 className="text-[length:calc(var(--fs)*1.8)] font-bold uppercase tracking-[0.08em]" style={{ fontFamily }}>
          <EditableText
            value={basic.fullName}
            onChange={(val) => setBasic({ fullName: val })}
            placeholder="Your Name"
          />
        </h1>
        <p className="mt-0.5 text-[length:calc(var(--fs)*1.1)] font-medium tracking-[0.04em]" style={{ color: accentColor }}>
          <EditableText
            value={basic.jobTitle}
            onChange={(val) => setBasic({ jobTitle: val })}
            placeholder="Job Title"
          />
        </p>

        {/* Contact coordinates */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[length:calc(var(--fs)*.9)]">
          {(basic.email || basic.email === '') && (
            <span data-html2canvas-ignore={skipPrint(basic.email)} className="inline-flex items-center gap-1 text-slate-600">
              <Mail size={10} strokeWidth={2} style={{ color: accentColor }} />
              <EditableText
                value={basic.email}
                onChange={(val) => setBasic({ email: val })}
                placeholder="email@example.com"
              />
            </span>
          )}
          {(basic.phone || basic.phone === '') && (
            <span data-html2canvas-ignore={skipPrint(basic.phone)} className="inline-flex items-center gap-1 text-slate-600">
              <Phone size={10} strokeWidth={2} style={{ color: accentColor }} />
              <EditableText
                value={basic.phone}
                onChange={(val) => setBasic({ phone: val })}
                placeholder="+1 (555) 000-0000"
              />
            </span>
          )}
          {(basic.location || basic.location === '') && (
            <span data-html2canvas-ignore={skipPrint(basic.location)} className="inline-flex items-center gap-1 text-slate-600">
              <MapPin size={10} strokeWidth={2} style={{ color: accentColor }} />
              <EditableText
                value={basic.location}
                onChange={(val) => setBasic({ location: val })}
                placeholder="City, State"
              />
            </span>
          )}
          {links.map((w) => (
            <span key={w.id} data-html2canvas-ignore={skipPrint(w.url)} className="inline-flex items-center gap-1 text-slate-600">
              <Globe size={10} strokeWidth={2} style={{ color: accentColor }} />
              <EditableLink
                url={w.url}
                label={w.label}
                accentColor={accentColor}
                onChange={(newUrl) => updateItem('websites', w.id, { url: typeof newUrl === 'string' ? newUrl : newUrl.url })}
                placeholder={w.label || "Link"}
              />
            </span>
          ))}
          {linkedin && (
            <span className="inline-flex items-center gap-1 text-slate-600">
              <Linkedin size={10} strokeWidth={2} style={{ color: accentColor }} />
              <EditableLink
                url={basic.linkedin}
                accentColor={accentColor}
                onChange={(val) => setBasic({ linkedin: typeof val === 'string' ? val : val.url })}
                placeholder="linkedin.com/in/..."
              />
            </span>
          )}
          {portfolio && (
            <span className="inline-flex items-center gap-1 text-slate-600">
              <Globe size={10} strokeWidth={2} style={{ color: accentColor }} />
              <EditableLink
                url={basic.portfolio}
                accentColor={accentColor}
                onChange={(val) => setBasic({ portfolio: typeof val === 'string' ? val : val.url })}
                placeholder="portfolio.com"
              />
            </span>
          )}
        </div>
        <div style={{ backgroundColor: accentColor }} className="mx-auto mt-3 h-0.5 w-full opacity-25" />
      </header>

      {/* Dynamic Ordered Sections */}
      <div className="space-y-4">
        {sectionsToRender}
      </div>
    </div>
  )
}

