import { Heart, Plus, Trash2 } from 'lucide-react'
import { useResumeStore } from '../../store/useResumeStore'
import { TextInput } from '../ui/fields'

export function HobbiesManager() {
  const hobbies = useResumeStore((s) => s.hobbies || [])
  const add = useResumeStore((s) => () => s.addItem('hobbies'))
  const update = useResumeStore((s) => (id, patch) => s.updateItem('hobbies', id, patch))
  const remove = useResumeStore((s) => (id) => s.removeItem('hobbies', id))

  return (
    <div className="space-y-3">
      {hobbies.length === 0 ? (
        <button
          type="button"
          onClick={add}
          className="btn-outline w-full !py-2 !text-xs"
        >
          <Plus size={16} />
          Add Hobby or Personal Interest
        </button>
      ) : (
        <>
          <div className="space-y-2">
            {hobbies.map((h) => (
              <div
                key={h.id}
                className="flex items-center gap-2 rounded-lg border border-[#E8E4DC] bg-white p-2 shadow-card"
              >
                <Heart size={14} className="shrink-0 text-[#FF5E1A]" />
                <TextInput
                  value={h.name || ''}
                  onChange={(e) => update(h.id, { name: e.target.value })}
                  compact
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => remove(h.id)}
                  title="Remove hobby"
                  className="rounded p-1 text-[#8C857B] hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={13} />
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
