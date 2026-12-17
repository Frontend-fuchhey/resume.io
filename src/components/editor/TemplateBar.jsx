import { TemplatePicker } from '../ui/TemplatePicker'

/** Quick template switcher above the canvas. */
export function TemplateBar() {
  return (
    <div className="shrink-0 border-b border-[#E8E4DC] bg-white px-3 py-2">
      <TemplatePicker row width={72} />
    </div>
  )
}
