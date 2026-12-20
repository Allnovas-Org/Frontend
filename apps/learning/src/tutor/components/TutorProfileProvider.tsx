import { useEffect, useState, type ReactNode } from 'react'
import { tutorOnboardingApi, type TutorApplicationRecord } from '../../shared/api/tutorOnboarding'
import { useAuthSession } from '../../shared/hooks/useAuthSession'
import { TutorProfileContext } from './tutorProfileContext'

function TutorProfileStore({ children }: { children: ReactNode }) {
  const [application, setApplication] = useState<TutorApplicationRecord>()
  const [photo, setPhoto] = useState<string>()

  useEffect(() => {
    let controller: AbortController | undefined
    let currentUrl: string | undefined
    let currentDocumentId: number | undefined

    function clearPhoto() {
      if (currentUrl) URL.revokeObjectURL(currentUrl)
      currentUrl = undefined
      currentDocumentId = undefined
      setPhoto(undefined)
    }

    async function load() {
      controller?.abort()
      const request = new AbortController()
      controller = request
      const signal = request.signal

      void tutorOnboardingApi.get(signal)
        .then(record => {
          if (!signal.aborted) setApplication(record)
        })
        .catch(() => {})

      try {
        const documents = await tutorOnboardingApi.documents(signal)
        if (signal.aborted) return

        const image = documents.find(item => item.kind === 'profile_photo')

        if (!image) {
          clearPhoto()
          return
        }

        if (currentUrl && currentDocumentId === image.id) return

        const origin = new URL(
          import.meta.env.VITE_API_URL ||
          'https://backend.allnovas.com',
        )

        if (
          origin.protocol !== 'https:' &&
          !['localhost', '127.0.0.1'].includes(origin.hostname)
        ) return

        const endpoint = new URL(
          `/api/v1/learning/tutor/application/documents/${encodeURIComponent(image.id)}/`,
          origin.origin,
        )

        const response = await fetch(endpoint, {
          credentials: 'include',
          cache: 'no-store',
          redirect: 'error',
          signal,
          headers: { Accept: '*/*' },
        })

        if (signal.aborted) return

        if ([401, 403, 404].includes(response.status)) {
          clearPhoto()
          return
        }

        if (!response.ok) return

        const type = (response.headers.get('Content-Type') || '')
          .split(';')[0].trim().toLowerCase()

        if (!['image/jpeg', 'image/png'].includes(type)) return

        const blob = await response.blob()

        if (signal.aborted || !blob.size || blob.size > 5 * 1024 * 1024) return

        const nextUrl = URL.createObjectURL(blob)

        if (currentUrl) URL.revokeObjectURL(currentUrl)

        currentUrl = nextUrl
        currentDocumentId = image.id
        setPhoto(nextUrl)
      } catch {
        // Retain the existing photo during temporary network failures.
      }
    }

    function refresh() {
      currentDocumentId = undefined
      void load()
    }

    void load()

    window.addEventListener('allnova:tutor-profile-updated', refresh)

    return () => {
      controller?.abort()
      window.removeEventListener('allnova:tutor-profile-updated', refresh)
      if (currentUrl) URL.revokeObjectURL(currentUrl)
    }
  }, [])

  return (
    <TutorProfileContext.Provider value={{ application, photo }}>
      {children}
    </TutorProfileContext.Provider>
  )
}

export function TutorProfileProvider({ children }: { children: ReactNode }) {
  const { session } = useAuthSession()

  if (!session || session.profile.role !== 'tutor') {
    return <>{children}</>
  }

  return (
    <TutorProfileStore key={`${session.profile.id}:${session.expiresAt}`}>
      {children}
    </TutorProfileStore>
  )
}
