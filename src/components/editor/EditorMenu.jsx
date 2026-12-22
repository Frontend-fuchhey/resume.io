import { useRef, useState } from 'react'
import { Download, FilePlus2, FileUp, FolderOpen, MoreHorizontal, Share2, Upload, UserCircle2 } from 'lucide-react'
import { snapshotState, useResumeStore } from '../../store/useResumeStore'
import { toast } from '../../store/useUIStore'

function share() {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(window.location.href)
    toast('Share link copied to clipboard!')
  } else {
    toast('Ready to share: link generated')
  }
}

function backupJson() {
  const state = useResumeStore.getState()
  const payload = { ...snapshotState(state), exportedAt: new Date().toISOString(), version: '1.0' }
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${(state.basic?.fullName || 'resume').toLowerCase().replace(/\s+/g, '-')}-backup.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  toast('Resume JSON backup downloaded!')
}

function importJson(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result)
      if (!data.basic && !data.experience && !data.education) throw new Error('Invalid resume JSON format')
      useResumeStore.getState().importResume(data)
      toast('Resume imported from JSON successfully!')
    } catch (err) {
      console.error(err)
      toast('Failed to parse JSON file. Please verify format.', 'error')
    }
  }
  reader.readAsText(file)
  e.target.value = ''
}

/** Overflow menu of the editor top bar. Items already shown in the bar on wide screens hide here. */
export function EditorMenu({ onHistory, onImport, onNew, onAbout }) {
  const [open, setOpen] = useState(false)
  const fileRef = useRef(null)
  const toggleRef = useRef(null)

  const items = [
    { label: 'My resumes', icon: FolderOpen, run: onHistory, cls: 'md:hidden' },
    { label: 'Import CV', icon: FileUp, run: onImport, cls: 'md:hidden' },
    { label: 'New resume', icon: FilePlus2, run: onNew, cls: 'md:hidden' },
    { label: 'Share link', icon: Share2, run: share },
    { label: 'Backup JSON', icon: Download, run: backupJson },
    { label: 'Import JSON', icon: Upload, run: () => fileRef.current?.click() },
    { label: 'About creator', icon: UserCircle2, run: onAbout },
  ]

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        toggleRef.current.focus()
      }}
    >
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="More actions"
        title="More actions"
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD7CC] bg-white text-[#1A1A1A] hover:border-[#1A1A1A]"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-44 animate-fade-up rounded-2xl border border-[#E8E4DC] bg-white p-1.5 shadow-toolbar">
            {items.map(({ label, icon: Icon, run, cls }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setOpen(false)
                  run()
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium hover:bg-[#F5F2EC] ${cls || ''}`}
              >
                <Icon size={14} className="text-[#666055]" />
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      <input type="file" ref={fileRef} onChange={importJson} accept=".json,application/json" className="hidden" />
    </div>
  )
}
