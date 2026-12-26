import { apiRequest } from './client'
import { authApi } from './auth'

import type {
  CatalogueCourse,
  PageResult,
} from './learningContent'

const BASE = '/api/v1/learning/student/enrollments/'

export interface EnrollmentRecord {
  id: string
  enrolled: true
  access_type: 'free'
  enrolled_at: string
  course: CatalogueCourse
}

export interface NotEnrolledRecord {
  enrolled: false
  course_id: string
}

export type EnrollmentStatus =
  | EnrollmentRecord
  | NotEnrolledRecord

function courseUrl(courseId: string) {
  return `${BASE}${encodeURIComponent(courseId)}/`
}

export const studentEnrollmentApi = {
  list(page = 1, signal?: AbortSignal) {
    return apiRequest<PageResult<EnrollmentRecord>>(
      `${BASE}?page=${page}`,
      {
        includeCookies: true,
        signal,
      },
    )
  },

  status(courseId: string, signal?: AbortSignal) {
    return apiRequest<EnrollmentStatus>(
      courseUrl(courseId),
      {
        includeCookies: true,
        signal,
      },
    )
  },

  async enroll(courseId: string) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<EnrollmentRecord>(
      courseUrl(courseId),
      {
        method: 'PUT',
        body: {},
        csrfToken,
        includeCookies: true,
      },
    )
  },

  async all(signal?: AbortSignal) {
    const records: EnrollmentRecord[] = []

    for (let page = 1; page <= 100; page += 1) {
      const response = await studentEnrollmentApi.list(
        page,
        signal,
      )

      records.push(...response.results)

      if (records.length >= response.count) {
        return records
      }

      if (!response.results.length) {
        throw new Error(
          'The server returned an incomplete enrollment list.',
        )
      }
    }

    throw new Error(
      'The enrollment list exceeds the supported page limit.',
    )
  },
}
