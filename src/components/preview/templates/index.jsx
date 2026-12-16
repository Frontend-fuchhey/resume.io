import AtsStudioTemplate from './AtsStudioTemplate'
import BaseTemplate from './BaseTemplate'
import ClassicTemplate from './ClassicTemplate'
import ExecutiveTemplate from './ExecutiveTemplate'
import TechTemplate from './TechTemplate'

/** Layouts for the config-driven templates; ids match config/templates.js. */
const CONFIGS = [
  { id: 'modern', header: 'split', heading: 'bar' },
  { id: 'headline', header: 'band', heading: 'short', photo: 'avatar' },
  { id: 'split', layout: 'right', fill: 'tint', header: 'left', heading: 'rule', photo: 'avatar' },
  { id: 'minimal', header: 'left', heading: 'gutter' },
  { id: 'timeline', header: 'left', heading: 'short', timeline: true },
  { id: 'sidebar', layout: 'left', fill: 'solid', header: 'main', heading: 'rule', photo: 'avatar' },
  { id: 'edge', header: 'left', heading: 'rule', stripe: true },
  { id: 'compact', header: 'split', heading: 'rule', tight: true, scale: 0.93 },
  { id: 'serif', header: 'center', heading: 'flank', serif: true },
  { id: 'portrait', layout: 'left', fill: 'tint', header: 'main', heading: 'block', photo: 'monogram' },
]

const fromConfig = (config) =>
  function ConfiguredTemplate(props) {
    return <BaseTemplate {...props} config={config} />
  }

export const TEMPLATE_COMPONENTS = {
  'ats-studio': AtsStudioTemplate,
  classic: ClassicTemplate,
  tech: TechTemplate,
  exec: ExecutiveTemplate,
  ...Object.fromEntries(CONFIGS.map((c) => [c.id, fromConfig(c)])),
}
