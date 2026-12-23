import { useState } from 'react'
import { FileUp } from 'lucide-react'
import { Brand } from './brand'
import { ImportResumeModal } from './modals/ImportResumeModal'
import { navigate, usePath } from '../lib/router'
import { cn } from '../lib/utils'

/** Real hrefs (open in new tab works); plain clicks stay client-side. */
function Link({ to, onClick, ...props }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate(to)
      }}
      {...props}
    />
  )
}

const LINKS = [
  { to: '/templates', label: 'Templates' },
  { to: '/resumes', label: 'My resumes' },
]

export function Navbar({ onOpenEditor }) {
  const [importOpen, setImportOpen] = useState(false)
  const path = usePath()

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-4">
        <Link to="/" aria-label="ResumeWave home" className="rounded-lg">
          <Brand size={32} />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DC] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#1A1A1A] shadow-xs hover:border-[#FF5E1A] hover:text-[#FF5E1A] hover:bg-[#FFF3EB] transition-all"
          >
            <FolderOpen size={14} className="text-[#FF5E1A]" />
            <span>My Resumes</span>
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DC] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#1A1A1A] shadow-xs hover:border-[#FF5E1A] hover:text-[#FF5E1A] hover:bg-[#FFF3EB] transition-all"
          >
            <FileUp size={14} className="text-[#FF5E1A]" />
            <span>Import CV</span>
          </button>
        </div>
      </header>

      <ImportResumeModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportSuccess={() => {
          if (onOpenEditor) onOpenEditor();
        }}
      />
      <SavedResumesModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelectResume={() => {
          if (onOpenEditor) onOpenEditor();
        }}
        onOpenImport={() => setImportOpen(true)}
      />
    </>
  );
}

export default Navbar;
