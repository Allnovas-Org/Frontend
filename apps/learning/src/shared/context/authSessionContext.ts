import { createContext } from 'react'
import type { LearningProfile } from '../api/auth'

export interface AuthenticatedSession {
  token: string
  expiresAt: string
  profile: LearningProfile
}

export interface AuthSessionContextValue {
  session: AuthenticatedSession | null
  betaSession: string | null
  signIn: (
    email: string,
    password: string,
  ) => Promise<LearningProfile>
  signOut: () => Promise<void>
  signOutAll: () => Promise<void>
  unlockBeta: (code: string) => Promise<void>
}

export const AuthSessionContext =
  createContext<AuthSessionContextValue | null>(null)
