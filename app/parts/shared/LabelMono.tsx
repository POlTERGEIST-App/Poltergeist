interface LabelMonoProps {
  number: number
  text: string
}

export function LabelMono({ number, text }: LabelMonoProps) {
  const paddedNumber = String(number).padStart(3, '0')
  return (
    <span className="font-mono text-xs font-medium uppercase tracking-widest text-text-dim">
      {paddedNumber} / {text}*
    </span>
  )
}
