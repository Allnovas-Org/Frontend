import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import {
  useStudentProfile,
} from '../context/studentProfileContext'

export function StudentProfileGuard({
  children,
  setupPage = false,
}: {
  children: ReactNode
  setupPage?: boolean
}) {
  const {
    profile,
    loading,
    error,
    refresh,
  } = useStudentProfile()

  if (loading) {
    return (
      <p
        role="status"
        className="p-6 text-center text-sm text-slate-500"
      >
        Loading your learning profile...
      </p>
    )
  }

  if (error || !profile) {
    return (
      <div className="p-6 text-center">
        <p role="alert" className="text-sm text-slate-600">
          {error || 'Unable to load your Student profile.'}
        </p>

        <button
          type="button"
          className="mt-3 text-sm font-medium text-primary"
          onClick={refresh}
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

  if (setupPage && profile.setup_completed) {
    return <Navigate to="/dashboard" replace />
  }

  if (!setupPage && !profile.setup_completed) {
    return <Navigate to="/dashboard/profile-setup" replace />
  }

  return children
}
