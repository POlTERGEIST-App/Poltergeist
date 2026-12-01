import { Link } from 'react-router-dom'

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
      <svg width="80" height="80" viewBox="0 0 80 80" className="stroke-text-dim stroke-1 fill-none">
        <path d="M40 10 Q50 20 50 35 Q50 50 40 60 Q30 50 30 35 Q30 20 40 10" strokeLinecap="round" />
        <circle cx="35" cy="30" r="2" fill="currentColor" />
        <circle cx="45" cy="30" r="2" fill="currentColor" />
        <path d="M40 45 Q35 48 40 50 Q45 48 40 45" fill="currentColor" />
      </svg>
      <h2 className="font-display text-2xl text-text italic">Nothing is haunting yet.</h2>
      <p className="font-mono text-sm text-text-dim">Upload a log or summon a demo.</p>
      <Link
        to="/"
        className="mt-4 rounded-full bg-text px-6 py-2 font-mono text-sm font-medium text-bg transition-opacity hover:opacity-90"
      >
        Get started
      </Link>
    </div>
  )
}
