import { apiRequest } from './client'
import { authApi } from './auth'
import {
  recommendStudentLearningPath,
  studentLearningPaths,
  type CompletedStudentAssessmentAnswers,
  type StudentLearningPathId,
  type StudentAssessmentRecommendation,
} from '../../onboarding/assessment'

const ENDPOINT = '/api/v1/learning/student/assessment/'

export type StudentAssessmentRecord =
  | {
      status: 'not_started' | 'skipped'
      answers: Record<string, never>
      recommended_path_id: ''
      recommendation_score: number
      algorithm_version: number
    }
  | {
      status: 'completed'
      answers: CompletedStudentAssessmentAnswers
      recommended_path_id: StudentLearningPathId
      recommendation_score: number
      algorithm_version: number
    }

export function savedRecommendation(
  record: Extract<
    StudentAssessmentRecord,
    { status: 'completed' }
  >,
): StudentAssessmentRecommendation {
  const path = studentLearningPaths[record.recommended_path_id]

  if (!path) {
    throw new Error('Unknown learning path recommendation.')
  }

  return {
    path,
    score: record.recommendation_score,
    personalization:
      recommendStudentLearningPath(record.answers).personalization,
  }
}

export const assessmentApi = {
  get(signal?: AbortSignal) {
    return apiRequest<StudentAssessmentRecord>(ENDPOINT, {
      includeCookies: true,
      signal,
    })
  },

  async submit(answers: CompletedStudentAssessmentAnswers) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<StudentAssessmentRecord>(ENDPOINT, {
      method: 'POST',
      includeCookies: true,
      csrfToken,
      body: { answers },
    })
  },

  async skip() {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<StudentAssessmentRecord>(
      `${ENDPOINT}skip/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
        body: {},
      },
    )
  },
}
