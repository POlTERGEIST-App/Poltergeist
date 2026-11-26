import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

export function TopBar() {
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="sticky top-0 z-40 border-b hairline bg-bg">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
        {/* Wordmark */}
        <div className="flex-shrink-0">
          <span className="font-display text-xl tracking-wide">
            POLTERGEIST<span className="text-accent">°</span>
          </span>
        </div>

        {/* Center nav */}
        <nav className="flex-1 flex items-center justify-center gap-8">
          <Link
            to="/dashboard"
            className={`text-sm transition-colors ${
              isActive('/dashboard')
                ? 'text-text border-b border-accent'
                : 'text-text-dim hover:text-text'
            }`}
          >
            Workspace
          </Link>
          <Link
            to="/investigate"
            className={`text-sm transition-colors ${
              isActive('/investigate')
                ? 'text-text border-b border-accent'
                : 'text-text-dim hover:text-text'
            }`}
          >
            Investigation
          </Link>
          <Link
            to="/report"
            className={`text-sm transition-colors ${
              isActive('/report')
                ? 'text-text border-b border-accent'
                : 'text-text-dim hover:text-text'
            }`}
          >
            Report
          </Link>
        </nav>

        {/* Summon demo button */}
        <button className="flex-shrink-0 px-6 py-2 rounded-full bg-text text-bg font-sans text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity">
          Summon demo
          <ArrowUpRight size={14} />
        </button>
      </div>
    </header>
  )
}
