import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthSession } from '../hooks/useAuthSession'
import type { RegistrationRole } from '../context/sessionRoleContext'

export function LearningRouteGuard({
  children,
  role,
}: {
  children: ReactNode
  role: RegistrationRole
}) {
  const {
    session,
    restoring,
    restorationError,
    restoreSession,
  } = useAuthSession()
  const location = useLocation()

  if (restoring) {
    return (
      <p role="status" className="p-6 text-center text-sm text-slate-500">
        Restoring your session...
      </p>
    )
  }

  if (restorationError) {
    return (
      <div className="p-6 text-center">
        <p role="alert" className="text-sm text-slate-600">
          {restorationError}
        </p>
        <button
          type="button"
          className="mt-3 text-sm font-medium text-primary"
          onClick={() => void restoreSession()}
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

  if (!session) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  if (session.profile.role !== role) {
    return (
      <Navigate
        to={
          session.profile.role === 'tutor'
            ? '/tutor/dashboard'
            : '/dashboard'
        }
        replace
      />
    )
  }

  return children
}
