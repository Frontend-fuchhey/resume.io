import { useState } from 'react'
import { CATEGORIES, TEMPLATES } from '../../config/templates'
import { TemplateThumb } from '../templates/TemplateThumb'
import { applyTemplate } from './actions'

const TABS = [{ id: 'all', label: 'All templates' }, ...CATEGORIES.filter((c) => c.id !== 'all')]
const COLORS = [['Blue', '#244CEC'], ['Navy', '#1F3A5F'], ['Black', '#1A1A1A'], ['Teal', '#0F766E'], ['Burgundy', '#8B2942'], ['Orange', '#FF5E1A']]

export function TemplateSection({ initial = 'all', heading: Heading = 'h2' }) {
  const [cat, setCat] = useState(TABS.some((c) => c.id === initial) ? initial : 'all')
  const [picked, setPicked] = useState({}) // template id -> colour the user chose
  const [peek, setPeek] = useState(null)
  const list = TEMPLATES.filter((t) => cat === 'all' || t.categories.includes(cat))

  return (
    <div className="sec" id="templates">
      <Heading style={{ fontSize: 'clamp(26px,3vw,34px)', textAlign: 'center' }}>
        Resume <span className="cur">templates</span>
      </Heading>
      <div className="tabs" role="group" aria-label="Template categories">
        {TABS.map((c) => (
          <button key={c.id} type="button" className={cat === c.id ? 'on' : ''} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <div className="tgrid">
        {list.map((t) => {
          const accent = picked[t.id] || t.accent
          const colors = COLORS.some(([, h]) => h === t.accent) ? COLORS : [['Default', t.accent], ...COLORS]
          return (
            <article className="tc" key={t.id}>
              <div className="frame">
                {t.badge && <span className="badge">{t.badge}</span>}
                <TemplateThumb id={t.id} accent={accent} width={230} />
                <div className="over">
                  <button type="button" className="btn" onClick={() => applyTemplate(t.id, picked[t.id])}>Use this template</button>
                  <button type="button" className="btn ghost" onClick={() => setPeek(t)}>Preview</button>
                </div>
              </div>
              <h3>{t.name}</h3>
              <small>{t.description}</small>
              <div className="sw">
                {colors.map(([name, hex]) => (
                  <button
                    key={hex}
                    type="button"
                    style={{ '--c': hex }}
                    className={hex === accent ? 'on' : ''}
                    aria-label={`${name} colour for ${t.name}`}
                    aria-pressed={hex === accent}
                    onClick={() => setPicked((p) => ({ ...p, [t.id]: hex }))}
                  />
                ))}
              </div>
            </article>
          )
        })}
      </div>
      {peek && (
        <dialog
          ref={(el) => el && !el.open && el.showModal()}
          aria-label={`${peek.name} preview`}
          onClose={() => setPeek(null)}
          onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        >
          <TemplateThumb id={peek.id} accent={picked[peek.id] || peek.accent} width={Math.min(432, window.innerWidth - 90)} />
          <div className="acts">
            <button type="button" className="btn" onClick={() => applyTemplate(peek.id, picked[peek.id])}>Use this template</button>
            <button type="button" className="btn ghost" onClick={(e) => e.currentTarget.closest('dialog').close()}>Close</button>
          </div>
        </dialog>
      )}
    </div>
  )
}
