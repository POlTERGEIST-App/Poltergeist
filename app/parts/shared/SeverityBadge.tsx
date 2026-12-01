import { Severity } from '@/contract'

interface SeverityBadgeProps {
  severity: Severity
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const fillClass =
    severity === 'high'
      ? 'fill-accent'
      : severity === 'medium'
        ? 'fill-none stroke-accent'
        : 'fill-none stroke-accent'

  const opacity =
    severity === 'high' ? 'opacity-100' : severity === 'medium' ? 'opacity-50' : 'opacity-100'

  return (
    <div className="flex items-center gap-2">
      <svg width="12" height="12" viewBox="0 0 12 12" className={`${fillClass} ${opacity} stroke-1`}>
        <circle cx="6" cy="6" r="5" />
      </svg>
      <span className="font-mono text-xs font-medium uppercase tracking-widest text-text-dim">
        {severity === 'high' ? 'HIGH' : severity === 'medium' ? 'MED' : 'LOW'}
      </span>
    </div>
  )
}
