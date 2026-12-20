import { useContext } from 'react'
import { useAuthSession } from '../../shared/hooks/useAuthSession'
import { TutorProfileContext } from './tutorProfileContext'

export function useTutorIdentity() {
  const { session } = useAuthSession()
  const { application } = useContext(TutorProfileContext)

  const tutorName = [
    application?.first_name || session?.profile.first_name,
    application?.last_name || session?.profile.last_name,
  ].filter(Boolean).join(' ').trim() || 'Tutor'

  const initials = tutorName
    .split(/\s+/)
    .slice(0, 2)
    .map(name => name.charAt(0).toUpperCase())
    .join('')

  return { application, tutorName, initials }
}
