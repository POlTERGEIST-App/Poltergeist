import { ApiError } from '@/contract'

interface ErrorCardProps {
  error: ApiError
  onRetry?: () => void
  onViewSchema?: () => void
}

export function ErrorCard({ error, onRetry, onViewSchema }: ErrorCardProps) {
  return (
    <div className="hairline rounded-lg bg-bg p-4">
      <div className="flex gap-3">
        <div className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent" />
        <div className="flex-1">
          <p className="font-mono text-sm text-text">{error.message}</p>
          {error.detail && <p className="mt-1 font-mono text-xs text-text-dim">{error.detail}</p>}
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="rounded-full border border-hairline bg-transparent px-4 py-2 font-mono text-sm font-medium text-text transition-colors hover:bg-glass"
          >
            Try again
          </button>
        )}
        {onViewSchema && (
          <button
            onClick={onViewSchema}
            className="rounded-full border border-hairline bg-transparent px-4 py-2 font-mono text-sm font-medium text-text transition-colors hover:bg-glass"
          >
            View expected format
          </button>
        )}
      </div>
    </div>
  )
}
