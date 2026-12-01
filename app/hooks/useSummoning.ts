import { useEffect, useState } from 'react'
import { useAnalysis } from './useAnalysis'
import { useNavigate } from 'react-router-dom'

export function useSummoning() {
  const { status, error } = useAnalysis()
  const navigate = useNavigate()
  const [shouldShow, setShouldShow] = useState(false)
  const [shouldExpand, setShouldExpand] = useState(false)

  useEffect(() => {
    if (status === 'loading') {
      setShouldShow(true)
      setShouldExpand(false)
    }
  }, [status])

  useEffect(() => {
    if (status !== 'loading' && shouldShow) {
      if (error) {
        // Error: dismiss immediately
        setShouldShow(false)
      } else if (status === 'ready') {
        // Success: expand and navigate after animation
        setShouldExpand(true)
        const timer = setTimeout(() => {
          navigate('/dashboard')
          setShouldShow(false)
        }, 500)
        return () => clearTimeout(timer)
      }
    }
  }, [status, shouldShow, error, navigate])

  return { shouldShow, shouldExpand }
}
