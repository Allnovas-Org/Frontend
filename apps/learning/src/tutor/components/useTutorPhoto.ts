import { useEffect, useState } from 'react'
import { tutorOnboardingApi } from '../../shared/api/tutorOnboarding'
import { useAuthSession } from '../../shared/hooks/useAuthSession'

export function useTutorPhoto() {
  const { session } = useAuthSession()
  const accountId = session?.profile.id
  const [revision, setRevision] = useState(0)
  const [photo, setPhoto] = useState<{
    accountId: typeof accountId
    url: string
  } | null>(null)

  useEffect(() => {
    const refresh = () => setRevision(value => value + 1)

    window.addEventListener(
      'allnova:tutor-profile-updated',
      refresh,
    )

    return () => window.removeEventListener(
      'allnova:tutor-profile-updated',
      refresh,
    )
  }, [])

  useEffect(() => {
    if (!accountId) return

    const controller = new AbortController()
    let objectUrl: string | undefined

    async function load() {
      try {
        const documents = await tutorOnboardingApi.documents(
          controller.signal,
        )

        const image = documents.find(
          item => item.kind === 'profile_photo',
        )

        if (!image || controller.signal.aborted) return

        const origin = new URL(
          import.meta.env.VITE_API_URL ||
          'https://backend.allnovas.com',
        )

        if (
          origin.protocol !== 'https:' &&
          !['localhost', '127.0.0.1'].includes(origin.hostname)
        ) return

        const url = new URL(
          `/api/v1/learning/tutor/application/documents/${encodeURIComponent(image.id)}/`,
          origin.origin,
        )

        const response = await fetch(url, {
          credentials: 'include',
          cache: 'no-store',
          redirect: 'error',
          signal: controller.signal,
          headers: { Accept: '*/*' },
        })

        if (!response.ok) return

        const type = (
          response.headers.get('Content-Type') || ''
        ).split(';')[0].trim().toLowerCase()

        if (!['image/jpeg', 'image/png'].includes(type)) return

        const blob = await response.blob()

        if (
          controller.signal.aborted ||
          !blob.size ||
          blob.size > 5 * 1024 * 1024
        ) return

        objectUrl = URL.createObjectURL(blob)

        setPhoto({
          accountId,
          url: objectUrl,
        })
      } catch {
        if (!controller.signal.aborted) {
          setPhoto(null)
        }
      }
    }

    void load()

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [accountId, revision])

  return photo?.accountId === accountId
    ? photo?.url
    : undefined
}
