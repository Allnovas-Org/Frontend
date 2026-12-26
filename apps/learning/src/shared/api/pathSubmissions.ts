import { apiRequest } from './client'
import { authApi } from './auth'
import type { PageResult } from './learningContent'

export type SubmissionStatus =
  | 'pending_review'
  | 'approved'
  | 'corrections_required'

export interface PathRequirement {
  key: string
  title: string
  status: string
  submission_id: string | null
  feedback: string
  can_submit: boolean
  attempt_count?: number
  attempt_limit?: number
  attempt_limit_reached?: boolean
}

export interface PathSubmission {
  id: string
  path_id: string
  path_name: string
  stage_id: string | null
  requirement_key: string
  requirement_title: string
  kind: 'milestone' | 'final_project'
  submission_id: string
  written_response: string
  project_url: string
  status: SubmissionStatus
  feedback: string
  submitted_at: string
  reviewed_at: string | null
}

export interface TutorPathSubmission extends PathSubmission {
  student_name: string
}

export interface SubmissionPayload {
  submission_id: string
  requirement_key: string
  written_response: string
  project_url: string
}

const STUDENT = '/api/v1/learning/student/path-enrollments/'
const TUTOR = '/api/v1/learning/tutor/path-submissions/'

function studentUrl(pathId: string) {
  return `${STUDENT}${encodeURIComponent(pathId)}/submissions/`
}

export const pathSubmissionsApi = {
  list(pathId: string, page = 1, signal?: AbortSignal) {
    return apiRequest<PageResult<PathSubmission>>(
      `${studentUrl(pathId)}?page=${page}`,
      { includeCookies: true, signal },
    )
  },

  detail(pathId: string, id: string, signal?: AbortSignal) {
    return apiRequest<PathSubmission>(
      `${studentUrl(pathId)}${encodeURIComponent(id)}/`,
      { includeCookies: true, signal },
    )
  },

  async submit(pathId: string, body: SubmissionPayload) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<PathSubmission>(
      studentUrl(pathId),
      {
        method: 'POST',
        body,
        csrfToken,
        includeCookies: true,
      },
    )
  },
}

export const tutorPathSubmissionsApi = {
  list(page = 1, status = '', signal?: AbortSignal) {
    const params = new URLSearchParams({
      page: String(page),
    })

    if (status) params.set('status', status)

    return apiRequest<PageResult<TutorPathSubmission>>(
      `${TUTOR}?${params}`,
      { includeCookies: true, signal },
    )
  },

  detail(id: string, signal?: AbortSignal) {
    return apiRequest<TutorPathSubmission>(
      `${TUTOR}${encodeURIComponent(id)}/`,
      { includeCookies: true, signal },
    )
  },

  async review(
    id: string,
    decision: 'approved' | 'corrections_required',
    feedback: string,
  ) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<TutorPathSubmission>(
      `${TUTOR}${encodeURIComponent(id)}/review/`,
      {
        method: 'PUT',
        body: { decision, feedback },
        csrfToken,
        includeCookies: true,
      },
    )
  },
}
