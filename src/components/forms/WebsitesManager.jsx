import { Globe, Plus, Trash2 } from 'lucide-react'
import { useResumeStore } from '../../store/useResumeStore'
import { Field, TextInput } from '../ui/fields'
import { cleanUrl } from '../../lib/format'

export function WebsitesManager() {
  const websites = useResumeStore((s) => s.websites || [])
  const add = useResumeStore((s) => () => s.addItem('websites'))
  const update = useResumeStore((s) => (id, patch) => s.updateItem('websites', id, patch))
  const remove = useResumeStore((s) => (id) => s.removeItem('websites', id))

  return (
    <div className="space-y-3">
      {websites.length === 0 ? (
        <button
          type="button"
          onClick={add}
          className="btn-outline w-full !py-2 !text-xs"
        >
          <Plus size={16} />
          Add Website or Social Link
        </button>
      ) : (
        <>
          <div className="space-y-2.5">
            {websites.map((w, i) => (
              <div
                key={w.id}
                className="flex items-center gap-2 rounded-lg border border-[#E8E4DC] bg-white p-2.5 shadow-card"
              >
                <Globe size={14} className="shrink-0 text-[#FF5E1A]" />
                <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                  <Field label={i === 0 ? 'Platform / Label' : ''}>
                    <TextInput
                      value={w.label || ''}
                      onChange={(e) => update(w.id, { label: e.target.value })}
                      compact
                    />
                  </Field>
                  <Field label={i === 0 ? 'URL' : ''}>
                    <TextInput
                      value={w.url || ''}
                      onChange={(e) => update(w.id, { url: e.target.value })}
                      compact
                    />
                    {w.url && (
                      <p className="mt-0.5 truncate text-[10px] text-[#666055]">
                        Display: <span className="font-mono text-[#FF5E1A]">{cleanUrl(w.url)}</span>
                      </p>
                    )}
                  </Field>
                </div>
                <button
                  type="button"
                  onClick={() => remove(w.id)}
                  title="Remove link"
                  className="rounded p-1 text-[#8C857B] hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={add}
            className="btn-outline w-full !py-2 !text-xs"
          >
            <Plus size={14} /> Add One More
          </button>
        </>
      )}
    </div>
  )
}
