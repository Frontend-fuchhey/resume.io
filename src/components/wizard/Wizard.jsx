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

  const finish = () => {
    if (errors.length) {
      setIdx(0)
      setAttempted(true)
      toast('Please enter your full name to generate the resume file', 'error')
      return
    }
    toast('Profile setup complete — welcome to the 3-pane Live Studio ✨')
    onFinish()
  }

  const handleImportSuccess = () => {
    onFinish()
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF9F5] text-[#1A1A1A]">
      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-5">
        <button onClick={onExit} className="text-sm font-semibold transition-opacity hover:opacity-80" aria-label="Leave wizard">
          <img
            src={resumeIoLogo}
            alt="resume.io"
            className="h-8 w-auto object-contain"
          />
        </button>

        <button
          type="button"
          onClick={() => setImportOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A1A1A] hover:border-[#FF5E1A] hover:text-[#FF5E1A] hover:bg-[#FFF3EB] transition-all shadow-xs"
        >
          <FileUp size={14} className="text-[#FF5E1A]" />
          <span>Import Existing CV (.pdf, .docx)</span>
        </button>
      </header>

      {/* Progress pills */}
      <div className="mx-auto flex w-full max-w-4xl items-center gap-1.5 px-5">
        {STEPS.map((s, i) => {
          const done = i < idx
          const active = i === idx
          const Icon = s.icon
          return (
            <div key={s.id} className="flex flex-1 flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => (i < idx ? setIdx(i) : undefined)}
                disabled={i > idx}
                className={cn(
                  'relative flex h-8 w-8 items-center justify-center rounded-full border transition-all',
                  done && 'border-[#D1EED5] bg-[#EBF7EE] text-[#1E7E34]',
                  active && 'border-[#FF5E1A] bg-[#FF5E1A] text-white shadow-[0_2px_8px_rgba(255,94,26,0.35)]',
                  !done && !active && 'border-[#E8E4DC] bg-white text-[#B0A99F]'
                )}
                title={s.label}
              >
                <Icon size={14} strokeWidth={2.2} />
              </button>
              <span className="hidden text-[10px] font-semibold sm:block" style={{ color: active ? '#FF5E1A' : done ? '#1E7E34' : '#8C857B' }}>
                {s.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Form card */}
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6">
        <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5 shadow-card sm:p-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-orange-50 rounded-xl text-[#FF5E1A]">
                <StepIcon size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{step.label}</h2>
                <p className="text-xs text-gray-500">
                  {step.blurb}
                </p>
              </div>
            </div>

            {/* Relocated Step Badge */}
            <span className="text-xs font-semibold px-3 py-1 bg-gray-100 text-gray-600 rounded-full border border-gray-200">
              Step {currentStep} of {totalSteps}
            </span>
          </div>

          {/* Quick Import existing CV Banner on Step 1 */}
          {idx === 0 && (
            <div className="mb-4 flex items-center justify-between rounded-xl border border-[#E8E4DC] bg-[#FFF8F5] p-3 text-xs text-[#1A1A1A]">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#FF5E1A] shrink-0" />
                <span>Already have a CV? Skip manual typing by importing your .pdf or .docx file.</span>
              </div>
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="shrink-0 font-bold text-[#FF5E1A] hover:underline ml-2"
              >
                Import CV →
              </button>
            </div>
          )}

          {attempted && idx === 0 && errors.length > 0 && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700">
              {errors.map((e) => (
                <p key={e}>• {e}</p>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <StepBody stepId={step.id} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer nav */}
        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => (idx === 0 ? onExit() : setIdx((i) => i - 1))}
            className={cn(idx === 0 && 'border-transparent bg-transparent text-[#666055]')}
          >
            ← {idx === 0 ? 'Back to Home' : 'Back'}
          </Button>
          <Button
            onClick={next}
            size="lg"
            className="min-w-[190px] !bg-[#FF5E1A] hover:!bg-[#E04D0E] !text-white"
          >
            {idx === STEPS.length - 1 ? 'Open Live Studio →' : idx === STEPS.length - 2 ? 'Almost done →' : 'Continue →'}
          </Button>
        </div>
      </div>

      {/* Import Modal */}
      <ImportResumeModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportSuccess={handleImportSuccess}
      />
    </div>
  )
}

function StepBody({ stepId }) {
  if (stepId === 'basic') return <BasicForm />
  if (stepId === 'summary') return <SummaryForm />
  if (stepId === 'experience') return <ExperienceManager />
  if (stepId === 'education') return <EducationManager />
  if (stepId === 'projects') return <ProjectsManager />
  if (stepId === 'websites') return <WebsitesManager />
  if (stepId === 'skills') return <SkillsManager />
  if (stepId === 'hobbies') return <HobbiesManager />
  return <TemplateGrid />
}
