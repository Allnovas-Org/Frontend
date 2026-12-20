import { createContext, useContext } from 'react'
import type { StudentProfileRecord } from '../api/studentProfile'

export interface StudentProfileContextValue {
  profile: StudentProfileRecord | undefined
  photo: string | undefined
  loading: boolean
  error: string
  photoError: string
  refresh: () => void
  acceptProfile: (
    record: StudentProfileRecord,
    photoChanged?: boolean,
  ) => void
}

export const StudentProfileContext =
  createContext<StudentProfileContextValue | undefined>(
    undefined,
  )

export function useStudentProfile() {
  const context = useContext(StudentProfileContext)

  if (!context) {
    throw new Error('Student profile provider is unavailable.')
  }

  return context
}
