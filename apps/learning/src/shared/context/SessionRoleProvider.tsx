import { useMemo, useState, type ReactNode } from 'react'
import { SessionRoleContext } from './sessionRoleContext'
import type { RegistrationRole } from './sessionRoleContext'

export function SessionRoleProvider({ children }: { children: ReactNode }) {
  const [registrationRole, setRegistrationRole] = useState<RegistrationRole | null>(null)
  const value = useMemo(
    () => ({ registrationRole, setRegistrationRole }),
    [registrationRole],
  )

  return (
    <SessionRoleContext.Provider value={value}>
      {children}
    </SessionRoleContext.Provider>
  )
}
