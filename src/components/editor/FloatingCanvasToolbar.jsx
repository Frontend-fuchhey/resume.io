import { Redo2, Undo2 } from 'lucide-react'
import { useResumeStore } from '../../store/useResumeStore'

const BTN =
  'flex h-7 w-7 items-center justify-center rounded-full text-[#1A1A1A] hover:bg-[#F5F2EC] disabled:opacity-30 disabled:pointer-events-none transition-colors'

export function FloatingCanvasToolbar({ zoom, onZoomChange, zoomOptions = ['32%', '50%', '75%', '100%', 'Fit'] }) {
  const canUndo = useResumeStore((s) => (s.history || []).length > 0)
  const canRedo = useResumeStore((s) => (s.future || []).length > 0)
  const undo = useResumeStore((s) => s.undo)
  const redo = useResumeStore((s) => s.redo)

  return (
    <div className="flex items-center gap-1 rounded-full border border-[#E8E4DC] bg-white/95 px-2 py-1 shadow-toolbar backdrop-blur-md">
      <button type="button" onClick={undo} disabled={!canUndo} title="Undo" aria-label="Undo" className={BTN}>
        <Undo2 size={14} strokeWidth={2.2} />
      </button>
      <button type="button" onClick={redo} disabled={!canRedo} title="Redo" aria-label="Redo" className={BTN}>
        <Redo2 size={14} strokeWidth={2.2} />
      </button>
      <div className="mx-1 h-3.5 w-px bg-[#E8E4DC]" />
      <select
        value={zoom}
        onChange={(e) => onZoomChange(e.target.value)}
        aria-label="Canvas zoom"
        className="cursor-pointer rounded-full bg-transparent px-1.5 py-0.5 text-xs font-semibold text-[#1A1A1A] hover:bg-[#F5F2EC]"
      >
        {zoomOptions.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  )
}
