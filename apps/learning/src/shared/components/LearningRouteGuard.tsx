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
  const { session } = useAuthSession()
  const location = useLocation()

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
