import { createContext, useContext } from 'react'
import type { MemberPresence } from '../api/learningPresence'

interface PresenceContextValue {
  members: Record<string, MemberPresence>
  watch: (id: string) => () => void
}

export const LearningPresenceContext =
  createContext<PresenceContextValue>({
    members: {},
    watch: () => () => {},
  })

export function usePresenceContext() {
  return useContext(LearningPresenceContext)
}
