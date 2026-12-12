import { useLayoutEffect, useRef, useState } from 'react'
import { useResumeStore } from '../../store/useResumeStore'

/** Ignore-attribute for wrappers (icons, labels, headings) whose text is all blank, so they never print. */
export function skipPrint(...values) {
  return values.flat(Infinity).some((v) => String(v ?? '').trim()) ? undefined : 'true'
}

/** Same, for store entries: ids and defaulted fields don't count as content. */
export function skipPrintItems(...items) {
  return skipPrint(items.map(({ id, level, rating, current, ...text }) => Object.values(text)))
}

/** The "upon request" line is a default, so it prints only once the user opts in (`print`). */
export function skipPrintReferences({ mode, print, text, items }) {
  if (mode === 'structured') return skipPrintItems(...(items || []))
  return print ? skipPrint(text) : 'true'
}

/**
 * In-Canvas Direct Text Editing Component
 * Supports two-way real-time data binding with central store without cursor jumps or focus loss.
 */
export function EditableText({
  value = '',
  onChange,
  onBlur,
  placeholder = 'Click to edit...',
  className = '',
  style = {},
  multiline = false,
  as: Component = 'span',
}) {
  const ref = useRef(null)
  const [isFocused, setIsFocused] = useState(false)
  // innerText applies CSS text-transform, which would save uppercased fields as ALL-CAPS
  const textProp = multiline ? 'innerText' : 'textContent'

  // Initialize and sync external value changes into DOM only if not actively focused
  useLayoutEffect(() => {
    if (ref.current && !isFocused) {
      const currentText = ref.current[textProp] || ''
      const targetText = value || ''
      if (currentText !== targetText) {
        ref.current[textProp] = targetText
      }
    }
  }, [value, isFocused, textProp])

  const handleInput = (e) => {
    if (onChange) {
      const text = e.currentTarget[textProp]
      onChange(text)
    }
  }

  const handleBlur = (e) => {
    setIsFocused(false)
    const text = e.currentTarget[textProp].trim()
    if (!text && ref.current) {
      ref.current[textProp] = ''
    }
    if (text !== (value || '').trim() && onChange) {
      onChange(text)
    }
    if (onBlur) onBlur(text)
  }

  const handleFocus = () => {
    setIsFocused(true)
  }

  const handleKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault()
      e.currentTarget.blur()
    } else if (e.key === 'Escape') {
      e.currentTarget.blur()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    const clean = multiline ? text : text.replace(/[\r\n]+/g, ' ')
    document.execCommand('insertText', false, clean)
    if (onChange && ref.current) {
      onChange(ref.current[textProp])
    }
  }

  const isEmpty = !value && !isFocused

  return (
    <Component
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      data-placeholder={placeholder}
      data-html2canvas-ignore={skipPrint(value)}
      className={`relative inline-block cursor-text rounded px-1 -mx-1 transition-all select-text min-h-[1.2em] min-w-[2ch]
        hover:outline hover:outline-1 hover:outline-[#FF5E1A]/40 hover:bg-[#FF5E1A]/[0.03]
        focus:outline-none focus:ring-2 focus:ring-[#FF5E1A]/50 focus:bg-[#FF5E1A]/[0.04]
        ${isEmpty ? 'text-[#9E988E] italic' : ''}
        ${className}`}
      style={style}
    />
  )
}

/** One field of a list entry (language, award, reference), saved straight to the store. */
export function ItemText({ list, item, field, ...rest }) {
  const save = (v) => {
    const store = useResumeStore.getState()
    if (list === 'references') store.updateReference(item.id, { [field]: v })
    else store.updateItem(list, item.id, { [field]: v })
  }
  return <EditableText value={item[field]} onChange={save} {...rest} />
}

/** The "available upon request" line. */
export function ReferencesText({ references }) {
  return (
    <EditableText
      value={references.text}
      onChange={(text) => useResumeStore.getState().updateReferencesConfig({ text })}
      placeholder="References available upon request"
    />
  )
}
