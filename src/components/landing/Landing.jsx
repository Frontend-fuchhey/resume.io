import { Fragment, useEffect, useState } from 'react'
import { TEMPLATE_BY_ID } from '../../config/templates'
import { navigate } from '../../lib/router'
import { hasResumeData, useResumeStore } from '../../store/useResumeStore'
import { TemplateThumb } from '../templates/TemplateThumb'
import { reveal } from './actions'
import { Page } from './Chrome'
import { Hero } from './Hero'
import { Paper } from './Paper'
import { TemplateSection } from './TemplateSection'

// nine sheets per half: enough that the loop never shows a gap
const STRIP = ['ats-studio', 'classic', 'sidebar', 'headline', 'minimal', 'timeline', 'portrait', 'serif', 'edge'].map((id) => TEMPLATE_BY_ID[id])
const FAN = [['classic', '#1A1A1A'], ['headline', '#1F3A5F'], ['sidebar', '#0F766E']]
const STEPS = ['Template', 'Personal', 'Experience', 'Education', 'Skills', 'Finish']
const FIELDS = [['name', 'Full name', 'full'], ['role', 'Job title', 'full'], ['website', 'Website'], ['location', 'Location']]
// keep in step with the FAQPage JSON-LD in index.html
const FAQ = [
  ['free', 'Is this resume builder free?', 'Yes. You can write, style and download your resume without paying or creating an account.'],
  ['ats', 'Are the resume templates ATS friendly?', 'The single-column templates are built for applicant tracking systems: real text, standard headings and a simple reading order.'],
  ['make', 'How do I make a resume?', 'Add your details, work experience, education and skills, choose a template, then download the PDF. You can also upload an old CV and edit it.'],
  ['privacy', 'Where is my data stored?', 'Your resumes are saved in your own browser. If you use AI drafting, the text you type there is sent to an AI service so it can write your draft.'],
  ['cv-vs-resume', 'What is the difference between a CV and a resume?', 'A resume is a short, targeted summary, usually one or two pages. A CV is a longer record of your whole career, common in academic work.'],
]

function EditorPreview() {
  const [data, setData] = useState({ name: 'Shrawan Karki', role: 'Frontend Developer', website: 'shrawankarki.com.np', location: 'Morang, Nepal' })
  return (
    <div className="sec">
      <div className="label">
        <h2>The <span className="cur">editor</span></h2>
        <p>One clear step at a time, with your page beside you.</p>
      </div>
      <div className="card win">
        <div className="stepper" aria-hidden="true">
          {STEPS.map((s, i) => (
            <Fragment key={s}>
              {i > 0 && <i />}
              <span className={i === 0 ? 'done' : i === 1 ? 'now' : ''}><b>{i === 0 ? '✓' : i + 1}</b>{s}</span>
            </Fragment>
          ))}
        </div>
        <div className="ed">
          <div className="form">
            <h3>Let's start with <span className="cur">you</span></h3>
            <p className="lead" style={{ fontSize: 12.5, marginBottom: 18 }}>These go at the top of your resume. Type to try it.</p>
            <div className="g2">
              {FIELDS.map(([key, label, cls]) => (
                <label key={key} className={cls}>
                  {label}
                  <input value={data[key]} onChange={(e) => setData({ ...data, [key]: e.target.value })} />
                </label>
              ))}
            </div>
            <div className="tip" style={{ marginTop: 16 }}>💡 A professional email looks like name.surname@…</div>
            <div className="foot">
              <button type="button" className="btn ghost" onClick={() => reveal('templates')}>← Back</button>
              <button type="button" className="btn" onClick={() => navigate('/new')}>Next: Experience →</button>
            </div>
          </div>
          <div className="canvas"><Paper bold {...data} /></div>
        </div>
      </div>
    </div>
  )
}

function Hello() {
  const [name, setName] = useState('')
  return (
    <div className="hi">
      <form
        className="hello"
        onSubmit={(e) => {
          e.preventDefault()
          const s = useResumeStore.getState()
          if (name.trim() && !hasResumeData(s)) s.setBasic({ fullName: name.trim() })
          navigate('/new')
        }}
      >
        <p>
          Hi, my name is <input value={name} onChange={(e) => setName(e.target.value)} placeholder="your name" aria-label="Your name" autoComplete="name" />
          <br />and I'm ready for what's next.
        </p>
        <button className="btn big">Start my resume →</button>
      </form>
    </div>
  )
}

export function Landing() {
  useEffect(() => reveal(window.location.hash.slice(1)), [])
  return (
    <Page>
      {(openImport) => (
        <>
          <Hero onImport={openImport} />
          <div className="strip" aria-hidden="true">
            <div>
              {[...STRIP, ...STRIP].map((t, i) => (
                <div className="sheet" key={i}><TemplateThumb id={t.id} accent={t.accent} width={147} /></div>
              ))}
            </div>
          </div>
          <div className="wrap">
            <div className="sec" id="how">
              <h2>How to make a resume, <span className="cur">from blank to sent</span></h2>
              <div className="route">
                <svg viewBox="0 0 900 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 45C110-25 190-25 300 45S490 115 600 45S790-25 900 45" fill="none" stroke="#FFB28C" strokeWidth="3" strokeDasharray="3 10" strokeLinecap="round" /></svg>
                <div>
                  <div className="art"><div className="note-card">I led a team of six and lifted sign-ups by 38%<i /></div></div>
                  <h3><span className="num">1</span>Say what you did</h3>
                  <p>Answer plain questions, or upload the CV you already have.</p>
                </div>
                <div>
                  <div className="art" aria-hidden="true">
                    <div className="fan">
                      {FAN.map(([id, accent]) => (
                        <div className="sheet" key={id}><TemplateThumb id={id} accent={accent} width={109} /></div>
                      ))}
                    </div>
                  </div>
                  <h3><span className="num">2</span>Try on a look</h3>
                  <p>Swap templates and colours. Your words stay put.</p>
                </div>
                <div>
                  <div className="art" aria-hidden="true"><div className="file"><u /><u style={{ width: '70%' }} /><u /><b>PDF ↓</b></div></div>
                  <h3><span className="num">3</span>Send it</h3>
                  <p>A crisp PDF that people and hiring software can both read.</p>
                </div>
              </div>
            </div>
            <TemplateSection />
            <EditorPreview />
            <div className="sec faq">
              <h2>Questions, <span className="cur">answered</span></h2>
              <div>
                {FAQ.map(([id, q, a], i) => (
                  <details key={id} id={id} open={i === 0}><summary>{q}</summary><p>{a}</p></details>
                ))}
              </div>
            </div>
            <Hello />
          </div>
        </>
      )}
    </Page>
  )
}
