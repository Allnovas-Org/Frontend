import type { ReactNode } from 'react'
import { LearningRouteGuard } from '../shared/components/LearningRouteGuard'

export function TutorRouteGuard({
  children,
}: {
  children: ReactNode
}) {
  return (
    <LearningRouteGuard role="tutor">
      {children}
    </LearningRouteGuard>
  )
}
