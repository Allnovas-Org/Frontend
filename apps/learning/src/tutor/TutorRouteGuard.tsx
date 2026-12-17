import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useSessionRole } from '../shared/hooks/useSessionRole'

export function TutorRouteGuard({ children }: { children: ReactNode }) {
  const { registrationRole } = useSessionRole()
  const location = useLocation()

  if (registrationRole !== 'tutor') {
    return <Navigate to="/signup" replace state={{ from: location.pathname }} />
  }

  return children
}
