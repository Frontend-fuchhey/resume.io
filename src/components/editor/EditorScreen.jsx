import { useState } from 'react'
import {
  ArrowLeft,
  Check,
  Download,
  Edit3,
  FilePlus2,
  FileText,
  FileUp,
  FolderOpen,
  LayoutTemplate,
  Loader2,
  Palette,
  PenTool,
} from 'lucide-react'
import { Brand } from '../brand'
import { ResumeEditor } from './ResumeEditor'
import { TemplateGallery } from './TemplateGallery'
import { TemplateBar } from './TemplateBar'
import { PreviewPane } from '../preview/PreviewPane'
import { RightToolbarPane } from './RightToolbarPane'
import { EditorMenu } from './EditorMenu'
import { AtsScoreBadge } from './ats'
import { useResumeStore } from '../../store/useResumeStore'
import { toast } from '../../store/useUIStore'
import { exportResumePdf } from '../../pdf/exportPdf'
import { AboutCreatorModal } from '../AboutCreatorModal'
import { ImportResumeModal } from '../modals/ImportResumeModal'
import { SavedResumesModal } from '../modals/SavedResumesModal'
import { cn } from '../../lib/utils'

const BAR_BTN =
  'inline-flex h-8 items-center gap-1.5 rounded-full border border-[#DDD7CC] bg-white px-3 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#1A1A1A]'

export function EditorScreen({ onHome }) {
  const resume = useResumeStore()
  const { resumeTitle, setResumeTitle, isSaving } = resume

  const [leftTab, setLeftTab] = useState('create') // 'create' | 'templates'
  const [busy, setBusy] = useState(false)
  const [mobilePane, setMobilePane] = useState('canvas') // 'left' | 'canvas' | 'right'
  const [barOpen, setBarOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [titleDraft, setTitleDraft] = useState(null) // null = not renaming

  const title = resumeTitle || resume.basic.fullName?.trim() || 'Untitled Resume'

  const saveTitle = () => {
    if (titleDraft?.trim()) setResumeTitle(titleDraft.trim())
    setTitleDraft(null)
  }

  const createNew = () => {
    useResumeStore.getState().newResume('ats-studio')
    toast('Created new blank resume canvas')
  }

  const handleDownload = async () => {
    if (busy) return
    setBusy(true)
    try {
      if (mobilePane !== 'canvas') setMobilePane('canvas')
      // Micro-delay ensuring DOM repaint and state transitions finish
      await new Promise((resolve) => setTimeout(resolve, 150))
      const filename = await exportResumePdf(resume)
      toast(`Choose “Save as PDF” in the print dialog: ${filename}`)
    } catch (err) {
      console.error(err)
      toast('PDF export failed — please try again', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#FBF9F5] text-[#1A1A1A]">
      <header className="relative z-30 flex h-14 shrink-0 items-center gap-2 border-b border-[#E8E4DC] bg-white px-2.5 sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={onHome}
          aria-label="Back to home"
          title="Back to home"
          className="flex items-center gap-2 rounded-full p-1 text-[#666055] hover:text-[#1A1A1A]"
        >
          <ArrowLeft size={16} />
          <span className="hidden lg:block">
            <Brand size={28} />
          </span>
          <span className="lg:hidden">
            <Brand size={28} withText={false} />
          </span>
        </button>

        <div className="min-w-0 flex-1 border-l border-[#E8E4DC] pl-2.5 sm:pl-3">
          {titleDraft !== null ? (
            <input
              autoFocus
              aria-label="Resume title"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveTitle()
                if (e.key === 'Escape') setTitleDraft(null)
              }}
              className="w-full max-w-xs rounded-md border border-[#FF5E1A] px-1.5 py-0.5 text-xs font-semibold outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setTitleDraft(title)}
              title="Rename resume"
              className="flex max-w-full items-center gap-1.5 text-left"
            >
              <span className="truncate text-[13px] font-semibold">{title}</span>
              <Edit3 size={11} className="shrink-0 text-[#8C857B]" />
            </button>
          )}
          <p role="status" className="flex items-center gap-1 text-[10.5px] text-[#666055]">
            {isSaving ? <Loader2 size={10} className="animate-spin" /> : <Check size={10} strokeWidth={3} className="text-emerald-600" />}
            {isSaving ? 'Saving…' : 'Saved'}
          </p>
        </div>

        <AtsScoreBadge />

        <button type="button" onClick={() => setBarOpen((o) => !o)} aria-pressed={barOpen} aria-label="Switch design" title="Switch design" className={cn(BAR_BTN, 'px-2 sm:px-3', barOpen && 'border-[#1A1A1A] bg-[#F5F2EC]')}>
          <LayoutTemplate size={14} />
          <span className="hidden xl:inline">Switch design</span>
        </button>
        {/* Between lg and xl the design panel is not docked */}
        <button
          type="button"
          onClick={() => setMobilePane((p) => (p === 'right' ? 'canvas' : 'right'))}
          aria-pressed={mobilePane === 'right'}
          className={cn(BAR_BTN, 'hidden lg:inline-flex xl:hidden', mobilePane === 'right' && 'border-[#1A1A1A] bg-[#F5F2EC]')}
        >
          <Palette size={14} />
          Design
        </button>
        <button type="button" onClick={() => setHistoryOpen(true)} title="My resumes" aria-label="My resumes" className={cn(BAR_BTN, 'hidden md:inline-flex')}>
          <FolderOpen size={14} />
          <span className="hidden xl:inline">My resumes</span>
        </button>
        <button type="button" onClick={() => setImportOpen(true)} title="Import CV (.pdf, .docx)" aria-label="Import CV" className={cn(BAR_BTN, 'hidden md:inline-flex')}>
          <FileUp size={14} />
          <span className="hidden xl:inline">Import</span>
        </button>
        <button type="button" onClick={createNew} title="New resume" aria-label="New resume" className={cn(BAR_BTN, 'hidden md:inline-flex')}>
          <FilePlus2 size={14} />
          <span className="hidden xl:inline">New</span>
        </button>
        <EditorMenu
          onHistory={() => setHistoryOpen(true)}
          onImport={() => setImportOpen(true)}
          onNew={createNew}
          onAbout={() => setAboutOpen(true)}
        />
        <button type="button" onClick={handleDownload} disabled={busy} aria-label="Download PDF" className="btn-primary !h-8 !px-3 !py-0 !text-xs sm:!px-4">
          <Download size={13} />
          <span className="hidden sm:inline">{busy ? 'Building…' : 'Download'}</span>
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside
          className={cn(
            'w-full flex-col border-r border-[#E8E4DC] bg-white lg:flex lg:w-[400px] lg:shrink-0',
            mobilePane === 'left' ? 'flex' : 'hidden'
          )}
        >
          <div className="shrink-0 px-3.5 py-2.5">
            <div className="grid grid-cols-2 gap-1 rounded-full border border-[#E8E4DC] bg-[#F5F2EC] p-1 text-xs font-semibold">
              {[
                { id: 'create', label: 'Content', icon: PenTool },
                { id: 'templates', label: 'Templates', icon: LayoutTemplate },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={leftTab === id}
                  onClick={() => setLeftTab(id)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-full py-1.5 transition-all',
                    leftTab === id ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#666055] hover:text-[#1A1A1A]'
                  )}
                >
                  <Icon size={13} className={leftTab === id ? 'text-[#FF5E1A]' : ''} />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="relative min-h-0 flex-1 overflow-y-auto px-3.5">
            {leftTab === 'create' ? <ResumeEditor /> : <TemplateGallery />}
          </div>
        </aside>

        <main className={cn('relative h-full min-w-0 flex-1 flex-col overflow-hidden lg:flex', mobilePane === 'canvas' ? 'flex' : 'hidden')}>
          {barOpen && <TemplateBar />}
          <div className="min-h-0 flex-1">
            <PreviewPane />
          </div>
        </main>

        <aside
          className={cn(
            'h-full w-full flex-col lg:w-[300px] lg:shrink-0 xl:flex',
            mobilePane === 'right' ? 'flex' : 'hidden'
          )}
        >
          <RightToolbarPane />
        </aside>
      </div>

      <nav aria-label="Editor panes" className="flex shrink-0 items-center justify-around border-t border-[#E8E4DC] bg-white py-1.5 lg:hidden">
        {[
          { id: 'left', label: 'Edit', icon: PenTool },
          { id: 'canvas', label: 'Preview', icon: FileText },
          { id: 'right', label: 'Design', icon: Palette },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mobilePane === id}
            onClick={() => setMobilePane(id)}
            className={cn(
              'flex flex-col items-center rounded-full px-5 py-1 text-[10px] font-semibold',
              mobilePane === id ? 'bg-[#F5F2EC] text-[#1A1A1A]' : 'text-[#666055]'
            )}
          >
            <Icon size={16} className={mobilePane === id ? 'text-[#FF5E1A]' : ''} />
            {label}
          </button>
        ))}
      </nav>

      <AboutCreatorModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <ImportResumeModal open={importOpen} onClose={() => setImportOpen(false)} />
      <SavedResumesModal open={historyOpen} onClose={() => setHistoryOpen(false)} onOpenImport={() => setImportOpen(true)} />
    </div>
  )
}
