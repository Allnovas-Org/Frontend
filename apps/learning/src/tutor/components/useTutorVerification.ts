import { useEffect, useState } from 'react'
import { tutorOnboardingApi } from '../../shared/api/tutorOnboarding'
import { useAuthSession } from '../../shared/hooks/useAuthSession'

export function useTutorVerification() {
  const { session } = useAuthSession()
  const accountId = session?.profile.id

  const [result, setResult] = useState<{
    accountId: typeof accountId
    verified: boolean
  } | null>(null)

  useEffect(() => {
    if (!accountId) return

    const controller = new AbortController()

    tutorOnboardingApi.get(controller.signal)
      .then((record) => {
        if (controller.signal.aborted) return

        const verified =
          record.status === 'approved' &&
          record.onboarding_completed &&
          record.identity_verified &&
          (
            record.verification_method === 'identity' ||
            (
              record.verification_method === 'professional' &&
              record.professional_verified
            )
          )

        setResult({ accountId, verified })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ accountId, verified: false })
        }
      })

    return () => controller.abort()
  }, [accountId])

  return Boolean(
    accountId &&
    result?.accountId === accountId &&
    result.verified
  )
}
