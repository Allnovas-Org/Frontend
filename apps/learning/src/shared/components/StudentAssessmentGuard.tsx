import {
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { Navigate } from 'react-router-dom'
import { assessmentApi } from '../api/assessment'

export function StudentAssessmentGuard({
  children,
}: {
  children: ReactNode
}) {
  const [status, setStatus] = useState<
    'loading' | 'not_started' | 'skipped' | 'completed' | 'error'
  >('loading')

  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    assessmentApi.get(controller.signal)
      .then((record) => {
        if (!controller.signal.aborted) {
          setStatus(record.status)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('error')
        }
      })

    return () => controller.abort()
  }, [attempt])

  if (status === 'loading') {
    return (
      <p role="status" className="p-6 text-center text-sm text-slate-500">
        Loading your learning profile...
      </p>
    )
  }

  if (status === 'not_started') {
    return <Navigate to="/dashboard/onboarding" replace />
  }

  if (status === 'error') {
    return (
      <div className="p-6 text-center">
        <p role="alert" className="text-sm text-slate-600">
          Unable to load your assessment status.
        </p>
        <button
          type="button"
          className="mt-3 text-sm font-medium text-primary"
          onClick={() => {
            setStatus('loading')
            setAttempt((value) => value + 1)
          }}
        >
          Try again
        </button>
        <button
          type="button"
          className="ml-4 text-sm font-medium text-primary"
          onClick={() => window.location.assign('/signin')}
        >
          Sign in
        </button>
      </div>
    )
  }

  return children
}
