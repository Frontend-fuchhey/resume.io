import { useEffect, useRef } from 'react'
import AiPrompt from '../ai/AiPrompt'
import { startBlank } from './actions'
import { Nav } from './Chrome'
import { Paper } from './Paper'

function BeforeAfter() {
  const box = useRef(null)
  const range = useRef(null)
  const intro = useRef(0)
  const set = () => box.current.style.setProperty('--x', `${range.current.value}%`)
  const stop = () => clearInterval(intro.current)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t = 0
    intro.current = setInterval(() => {
      range.current.value = 45 + Math.sin((t += 0.12)) * 30
      set()
      if (t > 6.28) stop()
    }, 40)
    return stop
  }, [])

  return (
    <div className="ba" ref={box}>
      <Paper />
      <div className="old" aria-hidden="true">
        <span className="tag">Before</span>
        <header><h6>Shrawan Karki</h6><p>Morang, Nepal &nbsp;|&nbsp; shrawankarki.com.np</p></header>
        <h5>Objective <em>too vague</em></h5>
        <p>To obtain a challenging position in a reputed organisation where I can utilise my skills and knowledge for the growth of the organisation as well as myself.</p>
        <h5>Work experience <em>no detail</em></h5>
        <p className="job"><b>Frontend Developer</b><span>2026 – till date</span></p>
        <p>Rato Topi. Responsible for frontend work, doing design and coding and other duties as assigned.</p>
        <p className="job"><b>Freelancer</b><span>2025 – 2026</span></p>
        <p>Was responsible for making websites for various clients as per their requirement.</p>
        <h5>Education</h5>
        <p className="job"><b>BSc Computing, IIC</b><span>running</span></p>
        <p className="job"><b>+2 Science, Arniko College</b><span>passed</span></p>
        <h5>Skills <em>unsorted list</em></h5>
        <p>React, internet, Figma, MS Office, HTML, teamwork, CSS, hard working, Git, punctual, Node, quick learner</p>
        <h5>Declaration <em>not needed</em></h5>
        <p>I hereby declare that the above information is true to the best of my knowledge.</p>
      </div>
      <span className="tag after" aria-hidden="true">After</span>
      <div className="cut" />
      <input ref={range} type="range" min="0" max="100" defaultValue="45" aria-label="Compare the old CV with the new resume" onInput={set} onPointerDown={stop} onKeyDown={stop} />
    </div>
  )
}

const Scrawl = ({ top, children }) => (
  <div className="scrawl" style={{ left: 398, top }}>
    {children}
    <svg viewBox="0 0 62 34" aria-hidden="true"><path d="M58 4C50 26 30 30 6 20M15 17l-9 3 6 8" /></svg>
  </div>
)

export function Hero({ onImport }) {
  return (
    <div className="top">
      <svg className="sea" viewBox="0 0 700 800" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBF7F1" /><stop offset="1" stopColor="#F3ECE2" /></linearGradient>
        </defs>
        <path className="back" fill="#E9DFD2" d="M60 0C130 100 -10 300 60 400S130 700 60 800S-10 1100 60 1200S130 1500 60 1600H700V0Z" />
        <path fill="url(#og)" d="M110 0C40 100 180 300 110 400S40 700 110 800S180 1100 110 1200S40 1500 110 1600H700V0Z" />
        <path fill="none" stroke="#EAD8C9" strokeWidth="2" vectorEffect="non-scaling-stroke" d="M110 0C40 100 180 300 110 400S40 700 110 800S180 1100 110 1200S40 1500 110 1600" />
      </svg>
      <Nav onImport={onImport} />
      <div className="copy">
        <h1>
          <span className="kw">
            Free resume builder
            <svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path d="M3 7C40 2 80 2 110 5S170 9 197 3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </span>
          Your experience deserves a{' '}
          <span className="cur mark">
            beautiful page.
            <svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M8 28C80 16 190 14 292 22" fill="none" stroke="#FFD9C4" strokeWidth="20" strokeLinecap="round" /></svg>
          </span>
        </h1>
        <p className="lead">Make an ATS-friendly resume online. We handle the type, spacing and order.</p>
        <AiPrompt />
        <div className="ways">
          <button type="button" className="way" onClick={startBlank}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" /><path d="M12 10v7M8.5 13.5h7" /></svg>
            <span><strong>Start from a blank page</strong></span>
            <i aria-hidden="true">→</i>
          </button>
          <button type="button" className="way" onClick={onImport}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>
            <span><strong>Bring your old CV</strong></span>
            <i aria-hidden="true">→</i>
          </button>
        </div>
      </div>
      <div className="show">
        <BeforeAfter />
        <p className="drag">← drag to see the difference →</p>
        <Scrawl top={6}>designs it, then builds it</Scrawl>
        <Scrawl top={214}>real projects, named</Scrawl>
        <Scrawl top={400}>skills a scanner can actually read</Scrawl>
      </div>
    </div>
  )
}
