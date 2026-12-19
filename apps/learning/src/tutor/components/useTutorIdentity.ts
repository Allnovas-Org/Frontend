import { useEffect, useState } from 'react'
import { useAuthSession } from '../../shared/hooks/useAuthSession'
import {
  tutorOnboardingApi,
  type TutorApplicationRecord,
} from '../../shared/api/tutorOnboarding'

export function useTutorIdentity() {
  const { session } = useAuthSession()
  const accountId = session?.profile.id

  const [result, setResult] = useState<{
    accountId: typeof accountId
    record: TutorApplicationRecord
  } | null>(null)

  useEffect(() => {
    if (!accountId) return

    const controller = new AbortController()

    const load = () => {
      tutorOnboardingApi.get(controller.signal)
        .then((record) => {
          if (!controller.signal.aborted) {
            setResult({ accountId, record })
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setResult(null)
          }
        })
    }

    load()

    window.addEventListener(
      'allnova:tutor-profile-updated',
      load,
    )

    return () => {
      controller.abort()

      window.removeEventListener(
        'allnova:tutor-profile-updated',
        load,
      )
    }
  }, [accountId])

  const application =
    result?.accountId === accountId
      ? result?.record
      : undefined

  const tutorName = [
    application?.first_name || session?.profile.first_name,
    application?.last_name || session?.profile.last_name,
  ].filter(Boolean).join(' ').trim() || 'Tutor'

  const initials = tutorName
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('')

  return {
    application,
    tutorName,
    initials,
  }
}
