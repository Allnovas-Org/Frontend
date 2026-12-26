import { createContext } from 'react'
import type { TutorApplicationRecord } from '../../shared/api/tutorOnboarding'

export interface TutorProfileValue {
  application?: TutorApplicationRecord
  photo?: string
}

export const TutorProfileContext =
  createContext<TutorProfileValue>({})
