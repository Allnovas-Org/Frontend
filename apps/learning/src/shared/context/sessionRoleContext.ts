import { createContext } from 'react'

export type RegistrationRole = 'student' | 'tutor'

export interface SessionRoleContextValue {
  registrationRole: RegistrationRole | null
  setRegistrationRole: (role: RegistrationRole | null) => void
}

export const SessionRoleContext = createContext<SessionRoleContextValue | null>(null)
