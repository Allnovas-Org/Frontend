import { LearningPresenceProvider } from './LearningPresenceProvider'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import {
  authApi,
  type CookieSessionResponse,
} from '../api/auth'

import { ApiError } from '../api/client'

import {
  AuthSessionContext,
  type AuthenticatedSession,
} from './authSessionContext'

function validateSession(
  result: CookieSessionResponse,
): AuthenticatedSession {
  const expiresAt = Date.parse(result?.expires_at)

  if (
    !result?.profile ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now()
  ) {
    throw new Error('Invalid authentication session.')
  }

  if (
    result.profile.role !== 'student' &&
    result.profile.role !== 'tutor'
  ) {
    throw new Error('Invalid Learning account role.')
  }

  return {
    expiresAt: result.expires_at,
    profile: result.profile,
  }
}

export function AuthSessionProvider({
  children,
}: {
  children: ReactNode
}) {
  const [session, setSession] =
    useState<AuthenticatedSession | null>(null)

  const [restoring, setRestoring] = useState(true)

  const [restorationError, setRestorationError] =
    useState<string | null>(null)

  const generation = useRef(0)
  const operation = useRef(false)

  const restoreSession = useCallback(async () => {
    if (operation.current) return

    const attempt = ++generation.current

    setRestoring(true)
    setRestorationError(null)

    try {
      const result = await authApi.currentSession()
      const restored = validateSession(result)

      if (attempt === generation.current) {
        setSession(restored)
      }
    } catch (error) {
      if (attempt !== generation.current) return

      setSession(null)

      if (!(error instanceof ApiError && error.status === 401)) {
        setRestorationError(
          'Unable to restore your session. Please try again.',
        )
      }
    } finally {
      if (attempt === generation.current) {
        setRestoring(false)
      }
    }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void restoreSession()
    }, 0)

    return () => {
      window.clearTimeout(timeout)
      generation.current += 1
    }
  }, [restoreSession])

  const signIn = useCallback(async (
    email: string,
    password: string,
    rememberMe = false,
    role?: 'student' | 'tutor',
  ) => {
    if (operation.current) {
      throw new Error('Please wait for the current request.')
    }

    operation.current = true
    generation.current += 1

    setRestoring(false)
    setRestorationError(null)
    setSession(null)

    try {
      const result = await authApi.loginWithCookie(
        email.trim(),
        password,
        rememberMe,
        role,
      )

      const authenticated = validateSession(result)

      setSession(authenticated)

      return authenticated.profile
    } finally {
      operation.current = false
    }
  }, [])

  const signOut = useCallback(async () => {
    if (operation.current) {
      throw new Error('Please wait for the current request.')
    }

    operation.current = true
    generation.current += 1

    setSession(null)
    setRestoring(false)
    setRestorationError(null)

    try {
      await authApi.logoutWithCookie()
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        throw error
      }
    } finally {
      operation.current = false
    }
  }, [])

  const signOutAll = useCallback(async () => {
    if (operation.current) {
      throw new Error('Please wait for the current request.')
    }

    operation.current = true
    generation.current += 1

    try {
      await authApi.logoutAllWithCookie()
      setSession(null)
      setRestoring(false)
      setRestorationError(null)
    } finally {
      operation.current = false
    }
  }, [])

  useEffect(() => {
    if (!session) return

    const remaining =
      Date.parse(session.expiresAt) - Date.now()

    const timeout = window.setTimeout(() => {
      generation.current += 1
      setSession(null)
    }, Math.max(0, Math.min(remaining, 2147483647)))

    return () => window.clearTimeout(timeout)
  }, [session])

  const value = useMemo(() => ({
    session,
    restoring,
    restorationError,
    restoreSession,
    signIn,
    signOut,
    signOutAll,
  }), [
    session,
    restoring,
    restorationError,
    restoreSession,
    signIn,
    signOut,
    signOutAll,
  ])

  return (
    <AuthSessionContext.Provider value={value}>
      <LearningPresenceProvider>
        {children}
      </LearningPresenceProvider>
    </AuthSessionContext.Provider>
  )
}
