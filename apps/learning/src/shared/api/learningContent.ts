import { apiRequest } from './client'
import { authApi } from './auth'

const BASE = '/api/v1/learning/'

export type PublicationStatus =
  | 'draft'
  | 'under_review'
  | 'corrections_required'
  | 'published'
  | 'rejected'
  | 'archived'

export type LessonKind =
  | 'Video'
  | 'Text'
  | 'PDF'
  | 'Quiz'
  | 'Task'

export type MediaKind =
  | 'thumbnail'
  | 'video'
  | 'pdf'
  | 'resource'

export interface PageResult<T> {
  count: number
  page: number
  page_size: number
  results: T[]
}

export interface DraftRecord {
  id: string
  version: string
  status: PublicationStatus
  review_feedback: string
  submitted_at: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface CourseFields {
  title: string
  short_description: string
  description: string
  category: string
  difficulty: string
  language: string
  duration_hours: number
  objectives: string[]
  prerequisites: string[]
  passing_score: number
  assignment_instructions: string
  is_free: boolean
  price: string | number
  allow_installments: boolean
  initial_payment_percentage: number
}

export interface CourseRecord
  extends CourseFields, DraftRecord {
  lesson_count: number
}

export interface ExternalLink {
  label: string
  url: string
}

export interface LessonInput {
  id?: string
  title: string
  kind: LessonKind
  minutes: number
  body: string
  external_links: ExternalLink[]
  free_preview: boolean
  comments_enabled: boolean
}

export interface ModuleInput {
  id?: string
  title: string
  lessons: LessonInput[]
}

export interface SavedLesson extends LessonInput {
  id: string
}

export interface SavedModule extends ModuleInput {
  id: string
  lessons: SavedLesson[]
}

export interface CurriculumRecord {
  version: string
  modules: SavedModule[]
}

export interface PathFields {
  name: string
  description: string
  career_outcome: string
  difficulty: string
  duration: string
  language: string
  require_courses: boolean
  require_assessments: boolean
  require_final_project: boolean
  require_minimum_score: boolean
  minimum_score: number
  certificate_title: string
  is_free: boolean
  price: string | number
}

export interface PathRecord
  extends PathFields, DraftRecord {
  course_count: number
}

export interface StageInput {
  id?: string
  title: string
  goal: string
  course_ids: string[]
  require_all_courses: boolean
  allow_optional_content: boolean
  skills: string[]
  milestone_requirements?: string[]
}

export interface SavedStage extends StageInput {
  id: string
}

export interface JourneyRecord {
  version: string
  course_ids: string[]
  stages: SavedStage[]
}

export interface QuestionInput {
  id?: string
  kind: 'multiple_choice' | 'true_false' | 'assignment'
  prompt: string
  options: string[]
  correct_answer: number | boolean | null
  points: number
}

export interface SavedQuestion extends QuestionInput {
  id: string
}

export interface AssessmentRecord {
  version: string
  assessments: SavedQuestion[]
}

export interface MediaRecord {
  id: string
  kind: MediaKind
  lesson_id: string | null
  original_name: string
  content_type: string
  size: number
  created_at: string
}

export interface CatalogueCourse {
  id: string
  title: string
  short_description: string
  category: string
  difficulty: string
  language: string
  duration_hours: number
  is_free: boolean
  price: string
  currency: string
  tutor_name: string
  lesson_count: number
}

export interface CatalogueCourseDetail extends CatalogueCourse {
  allow_installments?: boolean;
  description: string
  objectives: string[]
  prerequisites: string[]
  modules: {
    id: string
    title: string
    lessons: {
      id: string
      title: string
      kind: LessonKind
      minutes: number
      free_preview: boolean
    }[]
  }[]
}

export interface CataloguePath {
  id: string
  name: string
  description: string
  career_outcome: string
  difficulty: string
  duration: string
  language: string
  is_free: boolean
  price: string
  currency: string
  course_count: number
}

export interface CataloguePathDetail extends CataloguePath {
  stages: {
    id: string
    title: string
    goal: string
    skills: string[]
    courses: { id: string; title: string }[]
  }[]
}

type ContentKind = 'courses' | 'paths'

function objectUrl(kind: ContentKind, id: string) {
  return `${BASE}tutor/${kind}/${encodeURIComponent(id)}/`
}

function authenticatedGet<T>(
  path: string,
  signal?: AbortSignal,
) {
  return apiRequest<T>(path, {
    includeCookies: true,
    signal,
  })
}

async function write<T>(
  path: string,
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  body?: unknown,
) {
  const csrfToken = await authApi.csrfToken()

  return apiRequest<T>(path, {
    method,
    body,
    csrfToken,
    includeCookies: true,
  })
}

async function allPages<T>(
  load: (page: number) => Promise<PageResult<T>>,
): Promise<T[]> {
  const results: T[] = []

  for (let page = 1; page <= 100; page += 1) {
    const response = await load(page)

    results.push(...response.results)

    if (results.length >= response.count) {
      return results
    }

    if (!response.results.length) {
      throw new Error('The server returned an incomplete list.')
    }
  }

  throw new Error('The list exceeds the supported page limit.')
}

export const publicationLabels: Record<
  PublicationStatus,
  string
> = {
  draft: 'Draft',
  under_review: 'Under Review',
  corrections_required: 'Corrections Required',
  published: 'Published',
  rejected: 'Rejected',
  archived: 'Archived',
}

export function canEditDraft(status: PublicationStatus) {
  return status === 'draft'
    || status === 'corrections_required'
}

export const learningContentApi = {
  listCourses(page = 1, signal?: AbortSignal) {
    return authenticatedGet<PageResult<CourseRecord>>(
      `${BASE}tutor/courses/?page=${page}`,
      signal,
    )
  },

  allCourses(signal?: AbortSignal) {
    return allPages<CourseRecord>(
      (page) => learningContentApi.listCourses(page, signal),
    )
  },

  getCourse(id: string, signal?: AbortSignal) {
    return authenticatedGet<CourseRecord>(
      objectUrl('courses', id),
      signal,
    )
  },

  createCourse(fields: Partial<CourseFields>) {
    return write<CourseRecord>(
      `${BASE}tutor/courses/`,
      'POST',
      fields,
    )
  },

  updateCourse(
    id: string,
    fields: Partial<CourseFields>,
    version: string,
  ) {
    return write<CourseRecord>(
      objectUrl('courses', id),
      'PATCH',
      { ...fields, expected_version: version },
    )
  },

  deleteCourse(id: string) {
    return write<void>(
      objectUrl('courses', id),
      'DELETE',
    )
  },

  getCurriculum(id: string, signal?: AbortSignal) {
    return authenticatedGet<CurriculumRecord>(
      `${objectUrl('courses', id)}curriculum/`,
      signal,
    )
  },

  saveCurriculum(
    id: string,
    modules: ModuleInput[],
    version: string,
  ) {
    return write<CurriculumRecord>(
      `${objectUrl('courses', id)}curriculum/`,
      'PUT',
      { modules, expected_version: version },
    )
  },

  getAssessments(id: string, signal?: AbortSignal) {
    return authenticatedGet<AssessmentRecord>(
      `${objectUrl('courses', id)}assessments/`,
      signal,
    )
  },

  saveAssessments(
    id: string,
    assessments: QuestionInput[],
    version: string,
  ) {
    return write<AssessmentRecord>(
      `${objectUrl('courses', id)}assessments/`,
      'PUT',
      { assessments, expected_version: version },
    )
  },

  submitCourse(id: string, expectedVersion: string) {
    return write<CourseRecord>(
      `${objectUrl('courses', id)}submit/`,
      'POST',
      { expected_version: expectedVersion },
    )
  },

  listPaths(page = 1, signal?: AbortSignal) {
    return authenticatedGet<PageResult<PathRecord>>(
      `${BASE}tutor/paths/?page=${page}`,
      signal,
    )
  },

  allPaths(signal?: AbortSignal) {
    return allPages<PathRecord>(
      (page) => learningContentApi.listPaths(page, signal),
    )
  },

  getPath(id: string, signal?: AbortSignal) {
    return authenticatedGet<PathRecord>(
      objectUrl('paths', id),
      signal,
    )
  },

  createPath(fields: Partial<PathFields>) {
    return write<PathRecord>(
      `${BASE}tutor/paths/`,
      'POST',
      fields,
    )
  },

  updatePath(
    id: string,
    fields: Partial<PathFields>,
    version: string,
  ) {
    return write<PathRecord>(
      objectUrl('paths', id),
      'PATCH',
      { ...fields, expected_version: version },
    )
  },

  deletePath(id: string) {
    return write<void>(
      objectUrl('paths', id),
      'DELETE',
    )
  },

  getJourney(id: string, signal?: AbortSignal) {
    return authenticatedGet<JourneyRecord>(
      `${objectUrl('paths', id)}journey/`,
      signal,
    )
  },

  saveJourney(
    id: string,
    courseIds: string[],
    stages: StageInput[],
    version: string,
  ) {
    return write<JourneyRecord>(
      `${objectUrl('paths', id)}journey/`,
      'PUT',
      {
        course_ids: courseIds,
        stages,
        expected_version: version,
      },
    )
  },

  submitPath(id: string, expectedVersion: string) {
    return write<PathRecord>(
      `${objectUrl('paths', id)}submit/`,
      'POST',
      { expected_version: expectedVersion },
    )
  },

  listMedia(
    kind: ContentKind,
    id: string,
    signal?: AbortSignal,
  ) {
    return authenticatedGet<MediaRecord[]>(
      `${objectUrl(kind, id)}media/`,
      signal,
    )
  },

  uploadMedia(
    kind: ContentKind,
    id: string,
    mediaKind: MediaKind,
    file: File,
    lessonId?: string,
    expectedVersion?: string,
  ) {
    const body = new FormData()

    body.append('kind', mediaKind)
    body.append('file', file)

    if (lessonId) {
      body.append('lesson_id', lessonId)
    }

    if (expectedVersion !== undefined) {
      body.append('expected_version', expectedVersion)
    }

    return write<MediaRecord & { version: string }>(
      `${objectUrl(kind, id)}media/`,
      'POST',
      body,
    )
  },

  deleteMedia(
    kind: ContentKind,
    id: string,
    mediaId: string,
    expectedVersion: string,
  ) {
    const query = new URLSearchParams({
      expected_version: expectedVersion,
    })

    return write<{ version: string }>(
      `${objectUrl(kind, id)}media/${encodeURIComponent(mediaId)}/?${query}`,
      'DELETE',
    )
  },

  catalogueCourses(
    filters: {
      page?: number
      search?: string
      category?: string
      difficulty?: string
      language?: string
    } = {},
    signal?: AbortSignal,
  ) {
    const query = new URLSearchParams()

    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') {
        query.set(key, String(value))
      }
    }

    return apiRequest<PageResult<CatalogueCourse>>(
      `${BASE}catalogue/courses/?${query}`,
      { signal },
    )
  },

  catalogueCourse(id: string, signal?: AbortSignal) {
    return apiRequest<CatalogueCourseDetail>(
      `${BASE}catalogue/courses/${encodeURIComponent(id)}/`,
      { signal },
    )
  },

  cataloguePath(id: string, signal?: AbortSignal) {
    return apiRequest<CataloguePathDetail>(
      `${BASE}catalogue/paths/${encodeURIComponent(id)}/`,
      { signal },
    )
  },

  cataloguePaths(page = 1, signal?: AbortSignal) {
    return apiRequest<PageResult<CataloguePath>>(
      `${BASE}catalogue/paths/?page=${page}`,
      { signal },
    )
  },

  bookmarks(page = 1, signal?: AbortSignal) {
    return authenticatedGet<PageResult<CatalogueCourse>>(
      `${BASE}student/bookmarks/?page=${page}`,
      signal,
    )
  },

  bookmarkStatus(id: string, signal?: AbortSignal) {
    return authenticatedGet<{ bookmarked: boolean }>(
      `${BASE}student/bookmarks/${encodeURIComponent(id)}/`,
      signal,
    )
  },

  addBookmark(id: string) {
    return write<unknown>(
      `${BASE}student/bookmarks/${encodeURIComponent(id)}/`,
      'PUT',
      {},
    )
  },

  removeBookmark(id: string) {
    return write<void>(
      `${BASE}student/bookmarks/${encodeURIComponent(id)}/`,
      'DELETE',
    )
  },
}
