import { CSSProperties } from 'react'

interface AnnotationProps {
  text: string
  x?: number | string
  y?: number | string
  position?: 'absolute' | 'relative'
}

export function Annotation({ text, x = 0, y = 0, position = 'absolute' }: AnnotationProps) {
  const style: CSSProperties = {
    position,
    left: x,
    top: y,
  }

  return (
    <div style={style} className="flex items-center gap-2">
      <div className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
      <div className="h-px flex-1 bg-hairline" />
      <span className="whitespace-nowrap font-mono text-xs font-medium uppercase tracking-widest text-text-dim">
        {text}
      </span>
    </div>
  )
}
