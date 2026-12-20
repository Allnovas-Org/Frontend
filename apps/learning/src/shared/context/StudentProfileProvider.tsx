import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import {
  studentProfileApi,
  type StudentProfileRecord,
} from '../api/studentProfile'

import { useAuthSession } from '../hooks/useAuthSession'
import { StudentProfileContext } from './studentProfileContext'

function StudentProfileStore({
  children,
}: {
  children: ReactNode
}) {
  const [profile, setProfile] =
    useState<StudentProfileRecord>()

  const [photo, setPhoto] = useState<string>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [photoRevision, setPhotoRevision] = useState(0)

  const generation = useRef(0)
  const photoUrl = useRef<string | undefined>(undefined)

  const refresh = useCallback(() => {
    generation.current += 1
    setLoading(true)
    setError('')
    setAttempt(value => value + 1)
    setPhotoRevision(value => value + 1)
  }, [])

  const acceptProfile = useCallback((
    record: StudentProfileRecord,
    photoChanged = false,
  ) => {
    generation.current += 1
    setProfile(record)
    setLoading(false)
    setError('')

    if (photoChanged) {
      setPhotoRevision(value => value + 1)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const requestGeneration = ++generation.current

    studentProfileApi.get(controller.signal)
      .then(record => {
        if (
          !controller.signal.aborted &&
          generation.current === requestGeneration
        ) {
          setProfile(record)
          setError('')
        }
      })
      .catch((cause: unknown) => {
        if (
          !controller.signal.aborted &&
          generation.current === requestGeneration
        ) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Unable to load your Student profile.',
          )
        }
      })
      .finally(() => {
        if (
          !controller.signal.aborted &&
          generation.current === requestGeneration
        ) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [attempt])

  const hasPhoto = profile?.has_photo === true

  useEffect(() => {
    const controller = new AbortController()

    setPhotoError('')

    if (!hasPhoto) {
      if (photoUrl.current) {
        URL.revokeObjectURL(photoUrl.current)
      }

      photoUrl.current = undefined
      setPhoto(undefined)

      return () => controller.abort()
    }

    studentProfileApi.photo(controller.signal)
      .then(blob => {
        if (controller.signal.aborted) return

        const nextUrl = URL.createObjectURL(blob)
        const previousUrl = photoUrl.current

        photoUrl.current = nextUrl
        setPhoto(nextUrl)

        if (previousUrl) {
          URL.revokeObjectURL(previousUrl)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPhotoError('Unable to load your profile picture.')
        }
      })

    return () => controller.abort()
  }, [hasPhoto, photoRevision])

  useEffect(() => {
    return () => {
      if (photoUrl.current) {
        URL.revokeObjectURL(photoUrl.current)
      }

      photoUrl.current = undefined
    }
  }, [])

  return (
    <StudentProfileContext.Provider
      value={{
        profile,
        photo,
        loading,
        error,
        photoError,
        refresh,
        acceptProfile,
      }}
    >
      {children}
    </StudentProfileContext.Provider>
  )
}

export function StudentProfileProvider({
  children,
}: {
  children: ReactNode
}) {
  const { session } = useAuthSession()

  if (!session || session.profile.role !== 'student') {
    return <>{children}</>
  }

  return (
    <StudentProfileStore
      key={`${session.profile.id}:${session.expiresAt}`}
    >
      {children}
    </StudentProfileStore>
  )
}
