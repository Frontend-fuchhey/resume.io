import { useEffect, useState } from 'react'
import { blankResume, defaultSectionTitles } from '../../lib/factory'
import { deleteResumeRecord, duplicateResumeRecord, getResumeById, getResumeHistory, saveResumeRecord } from '../../lib/resumeHistory'
import { navigate } from '../../lib/router'
import { useResumeStore } from '../../store/useResumeStore'
import { toast } from '../../store/useUIStore'
import { startBlank } from '../landing/actions'
import { Nav, Page } from '../landing/Chrome'
import { TemplateThumb } from '../templates/TemplateThumb'

function open(id) {
  const s = useResumeStore.getState()
  const record = getResumeById(id)
  if (!record) return
  if (s.activeResumeId !== id) s.loadResumeData(record)
  navigate('/editor')
}

function remove(id) {
  const wasActive = useResumeStore.getState().activeResumeId === id
  const { nextActiveId } = deleteResumeRecord(id)
  if (!wasActive) return
  const next = nextActiveId && getResumeById(nextActiveId)
  if (next) useResumeStore.getState().loadResumeData(next)
  else useResumeStore.setState({ ...blankResume(), sectionTitles: defaultSectionTitles(), activeResumeId: null, resumeTitle: 'Untitled Resume', history: [], future: [], activeItem: null })
}

export function ResumesPage() {
  const [list, setList] = useState(getResumeHistory)
  const [renaming, setRenaming] = useState(null) // { id, title }
  const [deleting, setDeleting] = useState(null) // id
  const activeId = useResumeStore((s) => s.activeResumeId)
  const savedAt = useResumeStore((s) => s.lastSavedAt)
  const refresh = () => setList(getResumeHistory())
  useEffect(refresh, [activeId, savedAt])

  const rename = (e) => {
    e.preventDefault()
    const title = renaming.title.trim()
    const record = getResumeById(renaming.id)
    if (title && record && saveResumeRecord({ ...record, title }) && renaming.id === activeId) useResumeStore.getState().setResumeTitle(title)
    setRenaming(null)
    refresh()
  }

  return (
    <Page>
      {(openImport) => (
        <div className="wrap page">
          <Nav onImport={openImport} />
          <div className="sec">
            <div className="page-head">
              <h1 style={{ fontSize: 'clamp(26px,3vw,34px)' }}>My <span className="cur">resumes</span></h1>
              <p className="lead">Saved privately in this browser.</p>
              <button type="button" className="btn" onClick={startBlank}>New resume +</button>
            </div>
            {!list.length && (
              <div className="card empty">
                <p className="lead">No saved resumes yet. Start a new one, or bring your old CV.</p>
                <button type="button" className="btn ghost" style={{ marginTop: 16 }} onClick={openImport}>Import CV</button>
              </div>
            )}
            <ul className="rgrid">
              {list.map((r) => (
                <li className="card rc" key={r.id}>
                  {/* The click target sits beside the thumbnail: templates contain buttons of their own. */}
                  <div className="open">
                    <TemplateThumb id={r.data?.templateId} accent={r.data?.formatting?.accentColor} width={180} resume={r.data} />
                    <button type="button" onClick={() => open(r.id)} aria-label={`Open ${r.title}`} />
                  </div>
                  {renaming?.id === r.id ? (
                    <form onSubmit={rename}>
                      <input autoFocus value={renaming.title} onChange={(e) => setRenaming({ id: r.id, title: e.target.value })} onBlur={rename} onKeyDown={(e) => e.key === 'Escape' && setRenaming(null)} aria-label="Resume name" />
                    </form>
                  ) : (
                    <h2>{r.title}</h2>
                  )}
                  <small>Edited {new Date(r.updatedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</small>
                  <div className="acts">
                    {deleting === r.id ? (
                      <>
                        Delete for good?
                        <button type="button" className="danger" onClick={() => { remove(r.id); setDeleting(null); refresh(); toast(`Deleted "${r.title}"`) }}>Delete</button>
                        <button type="button" autoFocus onClick={() => setDeleting(null)}>Keep</button>
                      </>
                    ) : (
                      <>
                        <button type="button" onClick={() => open(r.id)}>Open</button>
                        <button type="button" onClick={() => setRenaming({ id: r.id, title: r.title })}>Rename</button>
                        <button type="button" onClick={() => { duplicateResumeRecord(r.id); refresh() }}>Duplicate</button>
                        <button type="button" className="danger" onClick={() => setDeleting(r.id)}>Delete</button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Page>
  )
}
