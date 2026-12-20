import type { PathRequirement } from './pathSubmissions'
import { apiRequest } from './client'
import { authApi } from './auth'

import type {
  CataloguePath,
  PageResult,
} from './learningContent'

const BASE = '/api/v1/learning/student/path-enrollments/'

export interface PathEnrollment {
  id: string
  enrolled: true
  enrolled_at: string
  path: CataloguePath
}

export type PathEnrollmentStatus =
  | PathEnrollment
  | {
      enrolled: false
      path_id: string
    }

export interface PathCourseProgress {
  id: string
  title: string
  enrolled: boolean
  progress_percentage: number
  lessons_completed: boolean
  assessment_passed: boolean
  best_score: number | null
  completed: boolean
  next_lesson_id: string | null
}

export interface PathStageProgress {
  id: string
  title: string
  goal: string
  skills: string[]
  courses: PathCourseProgress[]
  total_courses: number
  completed_courses: number
  courses_satisfied: boolean
  unlocked: boolean
  completed: boolean
  milestones: PathRequirement[]
}

export interface PathProgress {
  path_id: string
  path_name: string
  enrollment_id: string
  enrolled_at: string
  total_courses: number
  completed_courses: number
  total_stages: number
  completed_stages: number
  progress_percentage: number
  course_progress_percentage: number
  completed: boolean
  final_project_status: string
  final_project?: PathRequirement
  requirements: {
    require_courses: boolean
    require_assessments: boolean
    require_minimum_score: boolean
    minimum_score: number
    require_final_project: boolean
  }
  stages: PathStageProgress[]
  courses: PathCourseProgress[]
}

function pathUrl(pathId: string) {
  return `${BASE}${encodeURIComponent(pathId)}/`
}

export const studentPathsApi = {
  list(page = 1, signal?: AbortSignal) {
    return apiRequest<PageResult<CataloguePath>>(
      `${BASE}?page=${page}`,
      {
        includeCookies: true,
        signal,
      },
    )
  },

  status(pathId: string, signal?: AbortSignal) {
    return apiRequest<PathEnrollmentStatus>(
      pathUrl(pathId),
      {
        includeCookies: true,
        signal,
      },
    )
  },

  async enroll(pathId: string) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<PathEnrollment>(
      pathUrl(pathId),
      {
        method: 'PUT',
        body: {},
        csrfToken,
        includeCookies: true,
      },
    )
  },

  progress(pathId: string, signal?: AbortSignal) {
    return apiRequest<PathProgress>(
      `${pathUrl(pathId)}progress/`,
      {
        includeCookies: true,
        signal,
      },
    )
  },
}
