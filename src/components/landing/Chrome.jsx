import { useState } from 'react'
import { navigate } from '../../lib/router'
import { ImportResumeModal } from '../modals/ImportResumeModal'
import { AboutCreatorModal } from '../AboutCreatorModal'
import { reveal } from './actions'
import './landing.css'

const REPO = 'https://github.com/Frontend-fuchhey/resume.io'

export function Link({ to, onClick, ...props }) {
  return (
    <a
      href={to}
      {...props}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        navigate(to)
        setTimeout(() => reveal(to.split('#')[1]), 50)
      }}
    />
  )
}

export function Nav({ onImport }) {
  const current = (path) => (window.location.pathname === path ? 'page' : undefined)
  return (
    <nav className="nav" aria-label="Main">
      <b className="logo">
        <Link to="/">
          <img src="/logo.svg" alt="" />
          Resume<i>Wave</i>
        </Link>
      </b>
      <Link className="nl" to="/templates" aria-current={current('/templates')}>Templates</Link>
      <Link className="nl" to="/resumes" aria-current={current('/resumes')}>My resumes</Link>
      <button type="button" className="nl" onClick={onImport}>Import CV</button>
      <a className="star" href={REPO} target="_blank" rel="noopener noreferrer" aria-label="Star on GitHub" title="Star on GitHub">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
        <b aria-hidden="true">★</b>
      </a>
      <button type="button" className="cta" onClick={() => navigate('/new')}>
        Build my resume <i aria-hidden="true">→</i>
      </button>
    </nav>
  )
}

function Footer({ onAbout }) {
  return (
    <footer className="site">
      <div className="wrap">
        <div>
          <b className="logo"><img src="/logo.svg" alt="" />ResumeWave</b>
          <p>The free resume builder that lets your work do the talking.</p>
        </div>
        <nav aria-label="Resume templates">
          <h4>Templates</h4>
          {[['ats', 'ATS'], ['simple', 'Simple'], ['professional', 'Professional']].map(([id, label]) => (
            <Link key={id} to={`/templates?cat=${id}`}>{label} resume templates</Link>
          ))}
        </nav>
        <nav aria-label="Guides">
          <h4>Guides</h4>
          <Link to="/#how">How to write a resume</Link>
          <Link to="/#cv-vs-resume">CV vs resume</Link>
        </nav>
        <nav aria-label="Project">
          <h4>Project</h4>
          <a href={REPO} target="_blank" rel="noopener noreferrer">GitHub</a>
          <Link to="/#privacy">Privacy</Link>
          <button type="button" onClick={onAbout}>About the creator</button>
        </nav>
      </div>
    </footer>
  )
}

/** Shell of every public page. Modals sit outside `.lp` so its CSS can't restyle them. */
export function Page({ children }) {
  const [importOpen, setImportOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  return (
    <>
      <div className="lp b">
        <main>{children(() => setImportOpen(true))}</main>
        <Footer onAbout={() => setAboutOpen(true)} />
      </div>
      <ImportResumeModal open={importOpen} onClose={() => setImportOpen(false)} onImportSuccess={() => navigate('/editor')} />
      <AboutCreatorModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  )
}
