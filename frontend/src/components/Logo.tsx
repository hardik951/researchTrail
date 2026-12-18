export default function Logo({ showText = true }: { showText?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy text-sm font-semibold text-white">R</div>
      {showText && <span className="text-[15px] font-semibold tracking-tight text-navy">ResearchTrail</span>}
    </div>
  )
}
