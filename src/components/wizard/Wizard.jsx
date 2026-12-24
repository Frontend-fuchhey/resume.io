import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, FileUp, Lightbulb } from 'lucide-react'
import { Brand } from '../brand'
import { toast } from '../../store/useUIStore'
import { hasResumeData, useResumeStore } from '../../store/useResumeStore'
import { BasicForm, EMAIL_RE } from '../forms/BasicForm'
import { SummaryForm } from '../forms/SummaryForm'
import { ExperienceManager } from '../forms/ExperienceManager'
import { EducationManager } from '../forms/EducationManager'
import { ProjectsManager } from '../forms/ProjectsManager'
import { WebsitesManager } from '../forms/WebsitesManager'
import { SkillsManager } from '../forms/SkillsManager'
import { HobbiesManager } from '../forms/HobbiesManager'
import { TemplatePicker } from '../ui/TemplatePicker'
import { TemplateThumb } from '../templates/TemplateThumb'
import { ImportResumeModal } from '../modals/ImportResumeModal'
import { TEMPLATE_BY_ID } from '../../config/templates'
import { cn } from '../../lib/utils'

const STEPS = [
  { id: 'basic', label: 'Personal', title: ['Let’s start with', 'you'], blurb: 'These go at the top of your resume.', tip: 'A professional email looks like name.surname@… and your full name becomes the PDF file name.', Body: BasicForm },
  { id: 'summary', label: 'Summary', title: ['Your story in', 'short'], blurb: 'Two or three lines on what you do best.', tip: 'Name your field, your years of experience and one result you are proud of.', Body: SummaryForm },
  { id: 'experience', label: 'Experience', title: ['Where have you', 'worked?'], blurb: 'Start with your latest role.', tip: 'Begin each bullet with a verb (Led, Built, Cut) and add a number where you can.', Body: ExperienceManager },
  { id: 'education', label: 'Education', title: ['What did you', 'study?'], blurb: 'Degrees, schools and courses.', tip: 'No degree? A course or certificate counts too.', Body: EducationManager },
  { id: 'projects', label: 'Projects', title: ['Show what you’ve', 'made'], blurb: 'Projects, campaigns or anything you shipped.', tip: 'Say what it was, what you did and what changed because of it.', Body: ProjectsManager },
  { id: 'websites', label: 'Links', title: ['Where can they', 'find you?'], blurb: 'Portfolio, LinkedIn, GitHub and other profiles.', tip: 'Only add pages you would be happy for a recruiter to open.', Body: WebsitesManager },
  { id: 'skills', label: 'Skills', title: ['What are you', 'great at?'], blurb: 'Grouped keywords that recruiters search for.', tip: 'Borrow the exact words from the job advert when they are true for you.', Body: SkillsManager },
  { id: 'hobbies', label: 'Hobbies', title: ['And outside', 'work?'], blurb: 'Optional, but it makes you a person.', tip: 'Two or three is plenty. Skip this step if you prefer.', Body: HobbiesManager },
  { id: 'template', label: 'Template', title: ['Pick your', 'look'], blurb: 'You can switch any time without losing a word.', tip: 'Applying through online job portals? Single-column layouts are the safest.', Body: () => <TemplatePicker width={128} /> },
]

export function Wizard({ onFinish, onExit }) {
  const resume = useResumeStore()
  const [idx, setIdx] = useState(0)
  const [reached, setReached] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const currentRef = useRef(null)

  const { basic } = resume
  const errors = []
  if (!basic.fullName?.trim()) errors.push('Full name is required')
  if (basic.email?.trim() && !EMAIL_RE.test(basic.email.trim())) errors.push('Email address format is invalid')

  const step = STEPS[idx]
  const last = idx === STEPS.length - 1
  const template = TEMPLATE_BY_ID[resume.templateId]

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [idx])

  const goTo = (i) => {
    setIdx(i)
    setReached((r) => Math.max(r, i))
    window.scrollTo(0, 0)
  }

  const next = () => {
    if (errors.length && (idx === 0 || last)) {
      goTo(0)
      setAttempted(true)
      toast(last ? 'Please enter your full name to generate the resume file' : errors[0], 'error')
      return
    }
    if (last) {
      toast('Your resume is ready. Fine-tune it in the editor')
      onFinish()
      return
    }
    goTo(idx + 1)
  }

  return (
    <div className="min-h-screen text-[#1A1A1A]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={onExit} aria-label="Leave and go home" className="rounded-lg">
          <Brand size={32} />
        </button>
        <button type="button" onClick={() => setImportOpen(true)} className="btn-outline !px-4 !py-1.5 !text-xs">
          <FileUp size={13} />
          <span className="sm:hidden">Import CV</span>
          <span className="hidden sm:inline">Import existing CV</span>
        </button>
      </header>

      <main className="mx-auto w-full max-w-6xl px-3 pb-10 sm:px-6">
        <div className="rounded-[22px] border border-[#E8E4DC] bg-white shadow-[0_18px_40px_-22px_rgba(107,58,26,0.25)]">
          <ol aria-label="Steps" className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-[#E8E4DC] px-3 py-3 sm:px-5">
            {STEPS.map((s, i) => {
              const current = i === idx
              const done = i <= reached && !current
              return (
                <li key={s.id} ref={current ? currentRef : null} className="flex flex-1 items-center gap-2 last:flex-none">
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    disabled={i > reached}
                    aria-current={current ? 'step' : undefined}
                    aria-label={`Step ${i + 1}: ${s.label}`}
                    className="flex shrink-0 items-center gap-1.5 rounded-full p-1 text-[11.5px] font-semibold text-[#666055] enabled:hover:text-[#1A1A1A]"
                  >
                    <span
                      className={cn(
                        'grid h-6 w-6 place-items-center rounded-full border-2 text-[11px]',
                        done && 'border-[#FF5E1A] bg-[#FF5E1A] text-white',
                        current && 'border-[#FF5E1A] text-[#1A1A1A] ring-4 ring-[#FF5E1A]/15',
                        !done && !current && 'border-[#DDD7CC]'
                      )}
                    >
                      {done ? <Check size={12} strokeWidth={3} /> : i + 1}
                    </span>
                    <span className={current ? 'text-[#1A1A1A]' : 'hidden xl:inline'}>{s.label}</span>
                  </button>
                  {i < STEPS.length - 1 && <span aria-hidden className="h-0.5 min-w-[10px] flex-1 bg-[#E8E4DC]" />}
                </li>
              )
            })}
          </ol>

          <div className="grid lg:grid-cols-2">
            <form
              noValidate
              className="min-w-0 p-4 sm:p-7"
              onSubmit={(e) => {
                e.preventDefault()
                next()
              }}
              // Enter in a text field must not skip to the next step
              onKeyDown={(e) => e.key === 'Enter' && e.target.tagName === 'INPUT' && e.preventDefault()}
            >
              <p className="text-[11px] font-semibold text-[#666055]">
                Step {idx + 1} of {STEPS.length}
              </p>
              <h1 className="text-2xl font-bold tracking-tight">
                {step.title[0]} <span className="font-display font-normal text-[#FF5E1A]">{step.title[1]}</span>
              </h1>
              <p className="mb-5 text-[13px] text-[#666055]">{step.blurb}</p>

              {attempted && idx === 0 && errors.length > 0 && (
                <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700">
                  {errors.map((e) => (
                    <p key={e}>• {e}</p>
                  ))}
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div key={step.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
                  <step.Body />
                </motion.div>
              </AnimatePresence>

              <p className="mt-4 flex gap-2 rounded-2xl border border-dashed border-[#DDD7CC] bg-[#FBF9F5] px-3.5 py-3 text-[11.5px] leading-relaxed text-[#403D39]">
                <Lightbulb size={14} className="mt-0.5 shrink-0 text-[#FF5E1A]" />
                {step.tip}
              </p>

              <div className="mt-6 flex items-center justify-between gap-3">
                <button type="button" onClick={() => (idx === 0 ? onExit() : goTo(idx - 1))} className="btn-outline !px-4 !py-1.5 !text-xs">
                  <ArrowLeft size={13} />
                  {idx === 0 ? 'Home' : 'Back'}
                </button>
                <button type="submit" className="btn-primary !text-xs">
                  {last ? 'Open the editor' : 'Continue'}
                  <ArrowRight size={13} />
                </button>
              </div>
            </form>

            <aside aria-label="Live preview" className="hidden rounded-br-[22px] border-l border-[#E8E4DC] bg-[#EFEBE4] p-6 lg:block">
              <div className="sticky top-4 flex flex-col items-center gap-3">
                <p className="text-[11px] font-semibold text-[#666055]">
                  {hasResumeData(resume) ? 'Live preview' : 'Sample shown. Yours appears as you type'}
                  {template && ` · ${template.name}`}
                </p>
                <div className="overflow-hidden rounded-md bg-white shadow-sheet">
                  <TemplateThumb
                    id={resume.templateId}
                    accent={resume.formatting?.accentColor}
                    width={390}
                    resume={hasResumeData(resume) ? resume : undefined}
                  />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <ImportResumeModal open={importOpen} onClose={() => setImportOpen(false)} onImportSuccess={onFinish} />
    </div>
  )
}
