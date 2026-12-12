import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

/** Native modal dialog: focus trap, Escape and focus return come from the platform. */
export function Modal({ title, subtitle, icon: Icon, actions, footer, onClose, className, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn(
        'm-auto w-[calc(100%-1.5rem)] max-h-[90dvh] animate-fade-up overflow-hidden rounded-[22px] border border-[#E8E4DC] bg-white p-0 text-[#1A1A1A] shadow-2xl backdrop:bg-black/45 backdrop:backdrop-blur-sm open:flex open:flex-col',
        className
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8E4DC] bg-[#FBF9F5] px-4 py-3.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E8E4DC] bg-white text-[#FF5E1A] sm:flex">
              <Icon size={18} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold">{title}</h2>
            {subtitle && <p className="text-xs text-[#666055]">{subtitle}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#666055] hover:bg-[#F5F2EC] hover:text-[#1A1A1A]"
          >
            <X size={17} />
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
      {footer && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E8E4DC] bg-[#FBF9F5] px-4 py-3 text-xs text-[#666055] sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  )
}
