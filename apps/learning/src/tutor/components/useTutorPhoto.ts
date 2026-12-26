import { useContext } from 'react'
import { TutorProfileContext } from './tutorProfileContext'

export function useTutorPhoto() {
  return useContext(TutorProfileContext).photo
}
