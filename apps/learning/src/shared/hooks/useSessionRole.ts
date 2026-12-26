import { useContext } from 'react'
import { SessionRoleContext } from '../context/sessionRoleContext'

export function useSessionRole() {
  const context = useContext(SessionRoleContext)
  if (!context) {
    throw new Error('useSessionRole must be used within SessionRoleProvider')
  }
  return context
}
