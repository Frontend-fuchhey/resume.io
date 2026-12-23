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
        <nav aria-label="Main" className="order-last flex w-full gap-5 text-[13px] font-medium sm:order-none sm:ml-auto sm:mr-3 sm:w-auto">
          {LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              aria-current={path === to ? 'page' : undefined}
              className={cn('border-b-2 py-1 transition-colors hover:text-[#1A1A1A]', path === to ? 'border-[#FF5E1A] text-[#1A1A1A]' : 'border-transparent text-[#666055]')}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setImportOpen(true)} aria-label="Import CV" className="btn-outline !px-3 !py-1.5 !text-xs">
            <FileUp size={13} />
            <span className="hidden sm:inline">Import CV</span>
          </button>
          <Link to="/new" className="btn-primary !px-4 !py-1.5 !text-xs">
            Create resume
          </Link>
        </div>
      </header>

      <ImportResumeModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportSuccess={() => (onOpenEditor ? onOpenEditor() : navigate('/editor'))}
      />
    </>
  )
}

export default Navbar
