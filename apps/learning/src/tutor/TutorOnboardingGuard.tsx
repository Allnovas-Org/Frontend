import { AllnovaLoader } from '../shared/components/AllnovaLoader'
import {
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { Navigate } from 'react-router-dom'

import {
  tutorOnboardingApi,
  type TutorApplicationRecord,
} from '../shared/api/tutorOnboarding'

import { useAuthSession } from '../shared/hooks/useAuthSession'

export function TutorOnboardingGuard({
  children,
}: {
  children: ReactNode
}) {
  const { session } = useAuthSession()

  const [application, setApplication] =
    useState<TutorApplicationRecord | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      setApplication(null)

      try {
        const record = await tutorOnboardingApi.get(
          controller.signal,
        )

        if (!controller.signal.aborted) {
          setApplication(record)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load your tutor application.',
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => controller.abort()
  }, [session?.profile.id, attempt])

  if (loading) {
    return <AllnovaLoader />
  }

  if (error || !application) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <section className="max-w-md text-center">
          <p role="status">
            {'We could not prepare your account. Please try again.'}
          </p>

          {!loading && (
            <button
              type="button"
              className="mt-4 rounded-md bg-primary px-5 py-2 text-white"
              onClick={() => setAttempt((value) => value + 1)}
            >
              Try again
            </button>
          )}
        </section>
      </main>
    )
  }

  if (
    (application.status === 'draft' &&
      application.onboarding_completed !== true) ||
    application.status === 'corrections_required'
  ) {
    return <Navigate to="/tutor/onboarding" replace />
  }

  return <>{children}</>
}
