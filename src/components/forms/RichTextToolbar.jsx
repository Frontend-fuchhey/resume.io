import { List } from 'lucide-react'

/**
 * Bullet-list toolbar for a bound textarea. Templates render plain text,
 * so there are no bold/italic/link buttons: their markup would print literally.
 */
export function RichTextToolbar({ textareaRef, onApply, className = '' }) {
  const addBullets = () => {
    const el = textareaRef?.current
    if (!el) return

    const start = el.selectionStart ?? 0
    const end = el.selectionEnd ?? 0
    const text = el.value || ''
    const selected = text.substring(start, end)

    const replacement = selected
      ? selected
          .split('\n')
          .map((line) => (line.startsWith('• ') ? line : `• ${line}`))
          .join('\n')
      : '\n• '

    onApply(text.substring(0, start) + replacement + text.substring(end))

    setTimeout(() => {
      el.focus()
      el.setSelectionRange(start + replacement.length, start + replacement.length)
    }, 10)
  }

  return (
    <div className={`flex items-center gap-1 rounded-md border border-[#E8E4DC] bg-[#FBF9F5] p-1 text-[#666055] ${className}`}>
      <button
        type="button"
        onClick={addBullets}
        title="Bullet List"
        className="flex h-6 w-6 items-center justify-center rounded hover:bg-white hover:text-[#1A1A1A] transition-colors"
      >
        <List size={13} strokeWidth={2.2} />
      </button>
    </div>
  )
}
