import { ArrowRight } from 'lucide-react'
import { toast } from '../../store/useUIStore'
import { navigate } from '../../lib/router'
import { TemplatePicker } from '../ui/TemplatePicker'

export function TemplateGallery() {
  return (
    <div className="space-y-3 pb-6">
      <p className="text-xs text-[#666055]">Switch any time. Your words stay, only the design changes.</p>
      <TemplatePicker width={150} onSelect={(t) => toast(`Switched layout to ${t.name}`)} />
      <button type="button" onClick={() => navigate('/templates')} className="btn-outline w-full !py-1.5 !text-xs">
        Browse the template gallery <ArrowRight size={13} />
      </button>
    </div>
  )
}
