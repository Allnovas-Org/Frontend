import { apiRequest } from './client'
import { authApi } from './auth'

const BASE = '/api/v1/learning/student/courses/'

export interface CourseProgressRecord {
  course_id: string
  enrollment_id: string
  total_lessons: number
  available_lessons: number
  completed_lessons: number
  progress_percentage: number
  completed_lesson_ids: string[]
  next_lesson_id: string | null
  all_lessons_completed: boolean
}

function courseUrl(courseId: string) {
  return `${BASE}${encodeURIComponent(courseId)}/`
}

export const studentProgressApi = {
  get(courseId: string, signal?: AbortSignal) {
    return apiRequest<CourseProgressRecord>(
      `${courseUrl(courseId)}progress/`,
      {
        includeCookies: true,
        signal,
      },
    )
  },

  async complete(
    courseId: string,
    lessonId: string,
    signal?: AbortSignal,
  ) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<CourseProgressRecord>(
      `${courseUrl(courseId)}lessons/`
      + `${encodeURIComponent(lessonId)}/complete/`,
      {
        method: 'PUT',
        body: {},
        includeCookies: true,
        csrfToken,
        signal,
      },
    )
  },
}
