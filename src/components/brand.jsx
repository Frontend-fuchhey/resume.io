export function Brand({ size = 36, withText = true, textClass = '' }) {
  return (
    <span className="inline-flex select-none items-center gap-2">
      <img src="/logo.svg" width={size} height={size} alt={withText ? '' : 'ResumeWave'} className="shrink-0" />
      {withText && (
        <span className={`text-[19px] font-bold tracking-tight text-charcoal ${textClass}`}>
          Resume <span className="font-display font-normal text-studioOrange">Wave</span>
        </span>
      )}
    </span>
  )
}

export function Ambient() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#FBF9F5]">
      <div className="studio-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_85%)]" />
    </div>
  )
}
