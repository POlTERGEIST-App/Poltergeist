import { lazy, Suspense } from 'react'

const HeroPoster = lazy(() =>
  import('./HeroPoster').then((m) => ({ default: m.HeroPoster }))
)

/**
 * HeroVisual: Future swap point for hero visual changes.
 * Currently lazy-loads HeroPoster for performance isolation.
 * Fallback shows dark background while loading.
 */
export function HeroVisual() {
  return (
    <Suspense
      fallback={<div className="h-full w-full bg-gradient-to-b from-bg to-bg/80" />}
    >
      <HeroPoster />
    </Suspense>
  )
}
