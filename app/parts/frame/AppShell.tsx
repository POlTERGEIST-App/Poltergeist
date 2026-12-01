import { ReactNode } from 'react'
import { TopBar } from './TopBar'
import { GrainOverlay } from './GrainOverlay'

interface AppShellProps {
  children: ReactNode
  isPaper?: boolean
}

export function AppShell({ children, isPaper = false }: AppShellProps) {
  return (
    <div className={isPaper ? 'paper-theme' : ''}>
      <GrainOverlay />
      <TopBar />
      <main className="relative z-0 min-h-[calc(100vh-80px)]">
        {children}
      </main>
    </div>
  )
}
