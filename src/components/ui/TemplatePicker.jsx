import { useState } from 'react'
import { Check } from 'lucide-react'
import { CATEGORIES, TEMPLATES } from '../../config/templates'
import { useResumeStore } from '../../store/useResumeStore'
import { cn } from '../../lib/utils'
import { TemplateThumb } from '../templates/TemplateThumb'

const CHIPS = [
  { id: 'all', label: 'All' },
  ...CATEGORIES.map((c) => (typeof c === 'string' ? { id: c, label: c } : { id: c.id, label: c.label || c.name || c.id }))
    .filter((c) => c.id.toLowerCase() !== 'all'),
]

/** Category-filtered template chooser: a grid, or one scrolling row. */
export function TemplatePicker({ width = 128, row = false, onSelect }) {
  const resume = useResumeStore()
  const [category, setCategory] = useState('all')
  // A near-empty resume makes blank thumbnails: show the sample until there is something to see.
  const preview = resume.basic.summary?.trim() && resume.experience?.some((e) => e.role || e.company) ? resume : undefined
  const list = TEMPLATES.filter((t) => category === 'all' || t.categories?.includes(category))

  return (
    <div>
      <div role="group" aria-label="Filter templates by category" className={cn('flex gap-1.5 p-1', row ? 'no-scrollbar overflow-x-auto' : 'flex-wrap')}>
        {CHIPS.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              'shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold capitalize transition-colors',
              category === c.id
                ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white'
                : 'border-[#DDD7CC] bg-white text-[#403D39] hover:border-[#1A1A1A]'
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div
        className={row ? 'flex gap-3 overflow-x-auto p-1 pt-2' : 'mt-2 grid gap-2.5 p-1'}
        style={row ? undefined : { gridTemplateColumns: `repeat(auto-fill, minmax(${width + 14}px, 1fr))` }}
      >
        {list.map((t) => {
          const active = t.id === resume.templateId
          return (
            // The click target is a sibling of the thumbnail: templates contain buttons of their own.
            <div
              key={t.id}
              className={cn(
                'relative flex shrink-0 flex-col items-center rounded-2xl border bg-[#F2EFEA] px-1.5 pb-2 pt-1.5 text-center transition-all hover:-translate-y-0.5',
                active ? 'border-[#1A1A1A] ring-1 ring-[#1A1A1A]' : 'border-[#E8E4DC] hover:border-[#1A1A1A]'
              )}
            >
              <div className="overflow-hidden rounded-lg bg-white shadow-card">
                <TemplateThumb id={t.id} accent={active ? resume.formatting?.accentColor : t.accent} width={width} resume={preview} />
              </div>
              <span className="mt-1.5 truncate text-[11.5px] font-semibold text-[#1A1A1A]" style={{ maxWidth: width }}>
                {t.name}
              </span>
              {!row && <span className="truncate text-[10.5px] text-[#666055]" style={{ maxWidth: width }}>{t.kind}</span>}
              {active && (
                <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF5E1A] text-white">
                  <Check size={11} strokeWidth={3} />
                </span>
              )}
              <button
                type="button"
                aria-pressed={active}
                aria-label={`${t.name}, ${t.kind}`}
                title={t.description}
                onClick={() => {
                  resume.setTemplate(t.id)
                  onSelect?.(t)
                }}
                className="absolute inset-0 rounded-2xl"
              />
            </div>
          )
        })}
        {!list.length && <p className="p-2 text-xs text-[#666055]">No templates in this category yet.</p>}
      </div>
    </div>
  )
}
