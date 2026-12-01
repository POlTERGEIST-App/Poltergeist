import { useContext } from 'react'
import { AnalysisContext } from '@/session/AnalysisProvider'

export function useAnalysis() {
  const context = useContext(AnalysisContext)

  if (context === undefined) {
    throw new Error('useAnalysis must be used within AnalysisProvider')
  }

  return context
}
