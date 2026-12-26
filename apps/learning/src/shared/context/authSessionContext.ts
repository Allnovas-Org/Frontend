import { createContext } from 'react'
import type { LearningProfile } from '../api/auth'

export interface AuthenticatedSession {
  expiresAt: string
  profile: LearningProfile
}

export interface AuthSessionContextValue {
  session: AuthenticatedSession | null
  restoring: boolean
  restorationError: string | null
  restoreSession: () => Promise<void>
  signIn: (
    email: string,
    password: string,
    rememberMe?: boolean,
    role?: 'student' | 'tutor',
  ) => Promise<LearningProfile>
  signOut: () => Promise<void>
  signOutAll: () => Promise<void>
}

export const AuthSessionContext =
  createContext<AuthSessionContextValue | null>(null)
