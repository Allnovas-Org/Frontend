import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { authApi } from '../api/auth'
import { ApiError } from '../api/client'

import {
  AuthSessionContext,
  type AuthenticatedSession,
} from './authSessionContext'

export function AuthSessionProvider({
  children,
}: {
  children: ReactNode
}) {
  const [session, setSession] =
    useState<AuthenticatedSession | null>(null)

  const [betaSession, setBetaSession] =
    useState<string | null>(null)

  const generation = useRef(0)

  const signIn = useCallback(async (
    email: string,
    password: string,
  ) => {
    const attempt = ++generation.current

    setSession(null)

    const result = await authApi.login(
      email.trim(),
      password,
      betaSession ?? undefined,
    )

    try {
      const expiresAt = Date.parse(result.expires_at)

      if (
        !result.token ||
        !Number.isFinite(expiresAt) ||
        expiresAt <= Date.now()
      ) {
        throw new Error('Invalid authentication session.')
      }

      const profile = await authApi.profile(
        result.token,
        betaSession ?? undefined,
      )

      if (
        profile.role !== 'student' &&
        profile.role !== 'tutor'
      ) {
        throw new Error('Invalid Learning account role.')
      }

      if (attempt !== generation.current) {
        throw new Error('Authentication request cancelled.')
      }

      setSession({
        token: result.token,
        expiresAt: result.expires_at,
        profile,
      })

      return profile
    } catch (error) {
      if (result.token) {
        await authApi.logout(
          result.token,
          betaSession ?? undefined,
        ).catch(() => undefined)
      }

      if (error instanceof ApiError && error.status === 404) {
        throw new Error(
          'This account does not have a Learning profile.',
        )
      }

      throw error
    }
  }, [betaSession])

  const signOut = useCallback(async () => {
    generation.current += 1

    const current = session

    setSession(null)

    if (current) {
      await authApi.logout(
        current.token,
        betaSession ?? undefined,
      )
    }
  }, [session, betaSession])

  const signOutAll = useCallback(async () => {
    const current = session

    if (!current) {
      throw new Error('Authentication is required.')
    }

    const attempt = generation.current

    await authApi.logoutAll(current.token)

    if (attempt === generation.current) {
      generation.current += 1
      setSession(null)
    }
  }, [session])

  const unlockBeta = useCallback(async (code: string) => {
    const result = await authApi.validateInvitation(
      code.trim(),
    )

    if (
      !result.session_token ||
      !Number.isFinite(Date.parse(result.expires_at)) ||
      Date.parse(result.expires_at) <= Date.now()
    ) {
      throw new Error('Invalid beta access session.')
    }

    generation.current += 1
    setSession(null)
    setBetaSession(result.session_token)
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
    betaSession,
    signIn,
    signOut,
    signOutAll,
    unlockBeta,
  }), [
    session,
    betaSession,
    signIn,
    signOut,
    signOutAll,
    unlockBeta,
  ])

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  )
}
