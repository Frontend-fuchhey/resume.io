import { memo } from 'react'
import { DEFAULT_TEMPLATE, TEMPLATE_BY_ID } from '../../config/templates'
import { SHOWCASE_RESUME } from '../../lib/showcase'
import { TEMPLATE_COMPONENTS } from '../preview/templates'

const W = 794 // A4 @ 96dpi
const H = 1123

/** The real template, scaled down and inert: no focus, no editing, so no store writes. */
export const TemplateThumb = memo(function TemplateThumb({ id, accent, width = 240, resume = SHOWCASE_RESUME }) {
  const key = TEMPLATE_COMPONENTS[id] ? id : DEFAULT_TEMPLATE
  const Template = TEMPLATE_COMPONENTS[key]
  const color = accent || TEMPLATE_BY_ID[key].accent
  const scale = width / W

  return (
    // Editor-only chrome and empty placeholders are hidden, as they are in print.
    <div
      aria-hidden="true"
      inert=""
      className="pointer-events-none relative select-none overflow-hidden bg-white text-left normal-case [&_[data-html2canvas-ignore=true]]:!hidden [&_[data-placeholder]:empty]:!hidden [&_a[href='#']]:!hidden"
      style={{ width, height: H * scale }}
    >
      <div
        className="absolute left-0 top-0 flex origin-top-left flex-col"
        style={{ width: W, height: H, transform: `scale(${scale})` }}
      >
        <Template resume={{ ...resume, formatting: { ...resume.formatting, accentColor: color } }} theme={{ accentColor: color }} />
      </div>
    </div>
  )
})

export default TemplateThumb
