import { apiRequest } from './client'
import { authApi } from './auth'

const BASE = '/api/v1/learning/'

export type AssessmentKind =
  | 'multiple_choice'
  | 'true_false'
  | 'assignment'

export type AttemptStatus =
  | 'pending_review'
  | 'graded'

export type AssessmentAnswer =
  | number
  | boolean
  | string

export interface AssessmentQuestion {
  id: string
  kind: AssessmentKind
  prompt: string
  options: string[]
  points: number
}

export interface AttemptSummary {
  id: string
  submission_id: string
  course_id: string
  status: AttemptStatus
  passing_score: number
  total_points: number
  objective_points: number
  manual_points: number
  score_percentage: number | null
  passed: boolean | null
  feedback: string
  submitted_at: string
  graded_at: string | null
}

export interface AttemptDetail extends AttemptSummary {
  questions: AssessmentQuestion[]
  answers: Record<string, AssessmentAnswer>
  assignment_grades: Record<string, number>
}

export interface CourseAssessmentRecord {
  course_id: string
  course_title: string
  passing_score: number
  assignment_instructions: string
  version: string
  questions: AssessmentQuestion[]
  total_points: number
  attempt_count: number
  can_submit: boolean
  latest_attempt: AttemptSummary | null
}

export interface AssessmentSubmission {
  submission_id: string
  version: string
  answers: Record<string, AssessmentAnswer>
}

export interface TutorAttemptSummary extends AttemptSummary {
  student_name: string
  course_title: string
}

export interface TutorAttemptDetail extends AttemptDetail {
  student_name: string
  course_title: string
}

export interface AssessmentPage<T> {
  count: number
  page: number
  page_size: number
  results: T[]
}

function studentUrl(courseId: string) {
  return BASE
    + `student/courses/${encodeURIComponent(courseId)}/assessment/`
}

function tutorUrl(attemptId?: string) {
  const root = BASE + 'tutor/assessment-attempts/'

  return attemptId
    ? root + `${encodeURIComponent(attemptId)}/`
    : root
}

function get<T>(path: string, signal?: AbortSignal) {
  return apiRequest<T>(path, {
    includeCookies: true,
    signal,
  })
}

async function write<T>(
  path: string,
  method: 'POST' | 'PUT',
  body: unknown,
  signal?: AbortSignal,
) {
  const csrfToken = await authApi.csrfToken()

  return apiRequest<T>(path, {
    method,
    body,
    csrfToken,
    includeCookies: true,
    signal,
  })
}

export const studentAssessmentApi = {
  get(courseId: string, signal?: AbortSignal) {
    return get<CourseAssessmentRecord>(
      studentUrl(courseId),
      signal,
    )
  },

  submit(
    courseId: string,
    submission: AssessmentSubmission,
    signal?: AbortSignal,
  ) {
    return write<AttemptDetail>(
      studentUrl(courseId) + 'attempts/',
      'POST',
      submission,
      signal,
    )
  },

  history(
    courseId: string,
    page = 1,
    signal?: AbortSignal,
  ) {
    return get<AssessmentPage<AttemptSummary>>(
      studentUrl(courseId) + `attempts/?page=${page}`,
      signal,
    )
  },

  detail(
    courseId: string,
    attemptId: string,
    signal?: AbortSignal,
  ) {
    return get<AttemptDetail>(
      studentUrl(courseId)
        + `attempts/${encodeURIComponent(attemptId)}/`,
      signal,
    )
  },
}

export const tutorAssessmentApi = {
  list(
    page = 1,
    status?: AttemptStatus,
    signal?: AbortSignal,
  ) {
    const params = new URLSearchParams({
      page: String(page),
    })

    if (status) params.set('status', status)

    return get<AssessmentPage<TutorAttemptSummary>>(
      tutorUrl() + `?${params.toString()}`,
      signal,
    )
  },

  detail(
    attemptId: string,
    signal?: AbortSignal,
  ) {
    return get<TutorAttemptDetail>(
      tutorUrl(attemptId),
      signal,
    )
  },

  grade(
    attemptId: string,
    grades: Record<string, number>,
    feedback: string,
    signal?: AbortSignal,
  ) {
    return write<TutorAttemptDetail>(
      tutorUrl(attemptId) + 'grade/',
      'PUT',
      { grades, feedback },
      signal,
    )
  },
}
