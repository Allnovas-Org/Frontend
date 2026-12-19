import {
  learningContentApi,
  canEditDraft,
  type CourseFields,
  type CourseRecord,
  type ModuleInput,
  type CurriculumRecord,
  type AssessmentRecord,
  type QuestionInput,
  type MediaRecord,
} from '../../shared/api/learningContent'

export interface CourseDraftSnapshot {
  course: CourseRecord
  curriculum: CurriculumRecord
  assessments: AssessmentRecord
  media: MediaRecord[]
}

export interface CourseSaveInput {
  fields: CourseFields
  modules: ModuleInput[]
  assessments?: QuestionInput[]
}

export interface CourseDraftCheckpoint {
  id: string
  version: string
}

export interface CourseSaveResult {
  course: CourseRecord
  curriculum: CurriculumRecord
  assessments?: AssessmentRecord
  checkpoint: CourseDraftCheckpoint
}

export interface CourseSaveCallbacks {
  onCheckpoint: (checkpoint: CourseDraftCheckpoint) => void
  onCurriculumSaved: (curriculum: CurriculumRecord) => void
  onAssessmentsSaved?: (assessments: AssessmentRecord) => void
}

export async function restoreCourseDraft(
  id: string,
  signal?: AbortSignal,
): Promise<CourseDraftSnapshot> {
  const course = await learningContentApi.getCourse(id, signal)

  const [curriculum, assessments, media] = await Promise.all([
    learningContentApi.getCurriculum(id, signal),
    learningContentApi.getAssessments(id, signal),
    learningContentApi.listMedia('courses', id, signal),
  ])

  const confirmed = await learningContentApi.getCourse(id, signal)

  if (
    course.version !== confirmed.version
    || curriculum.version !== confirmed.version
    || assessments.version !== confirmed.version
  ) {
    throw new Error(
      'This course changed while loading. Please reload it.',
    )
  }

  return {
    course: confirmed,
    curriculum,
    assessments,
    media,
  }
}

export async function saveCourseDraft(
  input: CourseSaveInput,
  checkpoint: CourseDraftCheckpoint | null,
  callbacks: CourseSaveCallbacks,
): Promise<CourseSaveResult> {
  const fields: CourseFields = {
    ...input.fields,
    objectives: input.fields.objectives
      .map((value) => value.trim())
      .filter(Boolean),
    prerequisites: input.fields.prerequisites
      .map((value) => value.trim())
      .filter(Boolean),
    price: input.fields.is_free
      ? 0
      : input.fields.price,
    allow_installments: input.fields.is_free
      ? false
      : input.fields.allow_installments,
  }

  const course = checkpoint
    ? await learningContentApi.updateCourse(
        checkpoint.id,
        fields,
        checkpoint.version,
      )
    : await learningContentApi.createCourse(fields)

  let current: CourseDraftCheckpoint = {
    id: course.id,
    version: course.version,
  }

  callbacks.onCheckpoint(current)

  const curriculum = await learningContentApi.saveCurriculum(
    current.id,
    input.modules,
    current.version,
  )

  current = {
    id: current.id,
    version: curriculum.version,
  }

  callbacks.onCheckpoint(current)
  callbacks.onCurriculumSaved(curriculum)

  let assessments: AssessmentRecord | undefined

  if (input.assessments !== undefined) {
    assessments = await learningContentApi.saveAssessments(
      current.id,
      input.assessments,
      current.version,
    )

    current = {
      id: current.id,
      version: assessments.version,
    }

    callbacks.onCheckpoint(current)
    callbacks.onAssessmentsSaved?.(assessments)
  }

  const confirmed = await learningContentApi.getCourse(current.id)

  if (confirmed.version !== current.version) {
    throw new Error(
      'The course changed during saving. Reload before editing again.',
    )
  }

  return {
    course: confirmed,
    curriculum,
    assessments,
    checkpoint: current,
  }
}

export function assertCourseEditable(course: CourseRecord) {
  if (!canEditDraft(course.status)) {
    throw new Error(
      'This course cannot be edited in its current publication status.',
    )
  }
}
