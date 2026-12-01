import { useEffect, useRef } from 'react'
import { LOG_SCHEMA_DOC } from '@/contract'
import { X } from 'lucide-react'

interface SchemaDrawerProps {
  open: boolean
  onClose: () => void
}

export function SchemaDrawer({ open, onClose }: SchemaDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        triggerRef.current?.focus()
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        onClose()
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)

    drawerRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50" aria-hidden="true" />
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        className="fixed bottom-0 right-0 top-0 z-50 w-full max-w-md overflow-y-auto bg-bg p-6 shadow-lg focus:outline-none"
        tabIndex={-1}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl text-text">Log Format</h2>
          <button
            ref={triggerRef}
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1 transition-colors hover:bg-glass focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X size={20} className="text-text" />
          </button>
        </div>
        <div className="space-y-6 font-mono text-sm text-text-dim">
          <div>
            <h3 className="mb-2 font-semibold text-text">CSV Format</h3>
            <p className="mb-2">Expected columns: timestamp, src_ip, dst_ip, dst_port, protocol, status, bytes</p>
            <div className="rounded bg-glass p-3">
              <code className="whitespace-pre-wrap break-words text-xs">
                timestamp,src_ip,dst_ip,dst_port,protocol,status,bytes
                <br />
                2026-11-26T02:14:00Z,10.0.0.5,192.168.1.1,22,tcp,failed,0
              </code>
            </div>
          </div>
          <div>
            <h3 className="mb-2 font-semibold text-text">JSON Format</h3>
            <p className="mb-2">Array of objects with the same fields:</p>
            <div className="rounded bg-glass p-3">
              <code className="whitespace-pre-wrap break-words text-xs">
                {`[{"timestamp": "2026-11-26T02:14:00Z", "src_ip": "10.0.0.5", ...}]`}
              </code>
            </div>
          </div>
          <div>
            <h3 className="mb-2 font-semibold text-text">Constraints</h3>
            <ul className="list-inside space-y-1">
              <li>• File size: max 10 MB</li>
              <li>• Formats: .csv, .json only</li>
              <li>• Status: ok, failed, or blocked</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
