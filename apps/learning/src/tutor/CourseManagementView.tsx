import { LoadingSkeleton } from '../shared/components/LoadingSkeleton'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, BookOpen, Clock3, GraduationCap,
} from 'lucide-react'
import {
  learningContentApi,
  publicationLabels,
  canEditDraft,
  type CourseRecord,
  type CurriculumRecord,
} from '../shared/api/learningContent'

export function CourseManagementView({
  id, preview,
}: {
  id: string
  preview: boolean
}) {
  const [data, setData] = useState<{
    course: CourseRecord
    curriculum: CurriculumRecord
  } | null>(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setData(null)
    setError('')

    Promise.all([
      learningContentApi.getCourse(id, controller.signal),
      learningContentApi.getCurriculum(id, controller.signal),
    ]).then(([course, curriculum]) => {
      if (!controller.signal.aborted) {
        setData({ course, curriculum })
      }
    }).catch((err: unknown) => {
      if (!controller.signal.aborted) {
        setError(err instanceof Error
          ? err.message : 'Unable to load course.')
      }
    })

    return () => controller.abort()
  }, [id, revision])

  return (
    <div className="mx-auto max-w-[1120px] space-y-5">
      <Link to="/tutor/courses"
        className="inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft size={16} /> Back to courses
      </Link>

      {error ? (
        <div role="alert" className="rounded-xl border p-5">
          <p>{error}</p>
          <button className="mt-3 text-primary"
            onClick={() => setRevision(v => v + 1)}>
            Retry
          </button>
        </div>
      ) : !data ? (
        <LoadingSkeleton kind="detail" label="Loading course..." />
      ) : (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-primary">
                {preview ? 'Course preview' : 'Course management'}
              </p>
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs text-primary">
                {publicationLabels[data.course.status]}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold">
              {data.course.title || 'Untitled course'}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {data.course.short_description}
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { icon: BookOpen, label: 'Lessons',
                  value: data.course.lesson_count },
                { icon: Clock3, label: 'Duration',
                  value: `${data.course.duration_hours} ${Number(data.course.duration_hours) === 1 ? "hour" : "hours"}` },
                { icon: GraduationCap, label: 'Difficulty',
                  value: data.course.difficulty },
              ].map(item => (
                <div key={item.label}
                  className="rounded-xl border border-slate-100 p-4">
                  <item.icon size={20} className="text-primary" />
                  <p className="mt-2 text-xs text-slate-500">{item.label}</p>
                  <p className="mt-1 font-semibold">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link to={`/tutor/courses/${id}/edit${preview ? '' : '?preview=1'}`}
                className="rounded-lg bg-primary px-4 py-2 text-sm text-white">
                {preview
                  ? canEditDraft(data.course.status)
                    ? 'Return to editor' : 'Manage course'
                  : 'Preview course'}
              </Link>
            </div>

            {data.course.review_feedback && (
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm">
                {data.course.review_feedback}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">About this course</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
              {data.course.description}
            </p>
            <h3 className="mt-5 font-semibold">Learning objectives</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {data.course.objectives.map((item, index) =>
                <li key={index}>{item}</li>)}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 font-semibold">Course curriculum</h2>
            <div className="space-y-3">
              {data.curriculum.modules.map((module, index) => (
                <details key={module.id}
                  className="rounded-xl border border-slate-200 p-4">
                  <summary className="cursor-pointer font-medium">
                    Module {index + 1}: {module.title}
                  </summary>
                  <div className="mt-3 space-y-2">
                    {module.lessons.map(lesson => (
                      <details key={lesson.id}
                        className="rounded-lg bg-slate-50 p-3">
                        <summary className="cursor-pointer text-sm">
                          {lesson.title} · {lesson.kind} · {lesson.minutes} min
                        </summary>
                        <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
                          {lesson.body || 'No text content added.'}
                        </p>
                      </details>
                    ))}
                  </div>
                </details>
              ))}
              {!data.curriculum.modules.length && (
                <p className="text-sm text-slate-500">
                  No curriculum added yet.
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
