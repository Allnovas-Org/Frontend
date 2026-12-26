import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { useEffect, useRef, useState } from 'react'
import {
  studentAssessmentApi,
  type AssessmentAnswer,
  type AssessmentSubmission,
  type AttemptSummary,
  type AttemptDetail,
  type CourseAssessmentRecord,
} from '../../../shared/api/courseAssessments'

const primaryButton =
  'rounded-lg bg-[#7800B3] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50'

const secondaryButton =
  'rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 disabled:opacity-50'

const card =
  'rounded-xl border border-gray-200 bg-white p-4'

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Unable to complete the request. Please try again.'
}

function Result({ attempt }: { attempt: AttemptSummary }) {
  return (
    <div className={card}>
      <p className="text-xs text-gray-500">
        Assessment result
      </p>

      {attempt.status === 'pending_review' ? (
        <>
          <h3 className="mt-2 font-semibold text-amber-700">
            Awaiting Tutor review
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Your submission has been saved.
            Your Tutor will grade the written responses.
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 text-3xl font-bold text-[#7800B3]">
            {attempt.score_percentage}%
          </p>
          <p className={`mt-1 text-sm font-semibold ${
            attempt.passed
              ? 'text-emerald-700'
              : 'text-amber-700'
          }`}>
            {attempt.passed ? 'Passed' : 'Not passed'}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Passing score: {attempt.passing_score}%
          </p>
        </>
      )}

      <p className="mt-2 text-xs text-gray-500">
        Objective marks: {attempt.objective_points}
        {' · '}
        Manual marks: {attempt.manual_points}
        {' · '}
        Total available: {attempt.total_points}
      </p>

      {attempt.feedback && (
        <div className="mt-3 border-t border-gray-100 pt-3">
          <p className="text-xs font-semibold">
            Tutor feedback
          </p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-600">
            {attempt.feedback}
          </p>
        </div>
      )}
    </div>
  )
}

export default function StudentCourseAssessment({
  courseId,
}: {
  courseId: string
}) {
  const [record, setRecord] =
    useState<CourseAssessmentRecord | null>(null)

  const [answers, setAnswers] =
    useState<Record<string, AssessmentAnswer>>({})

  const [history, setHistory] =
    useState<AttemptSummary[]>([])

  const [historyPage, setHistoryPage] = useState(1)
  const [historyCount, setHistoryCount] = useState(0)
  const [historySize, setHistorySize] = useState(25)

  const [detail, setDetail] =
    useState<AttemptDetail | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [historyError, setHistoryError] = useState('')
  const [refresh, setRefresh] = useState(0)

  const generation = useRef(0)
  const writeLock = useRef(false)
  const submission = useRef<AssessmentSubmission | null>(null)
  const writeController = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const current = ++generation.current

    setLoading(true)
    setError('')
    setRecord(null)
    setDetail(null)

    studentAssessmentApi.get(
      courseId,
      controller.signal,
    ).then((data) => {
      if (generation.current !== current) return

      setRecord(data)

      setAnswers((previous) => {
        const valid = Object.fromEntries(
          Object.entries(previous).filter(([id]) =>
            data.questions.some((question) => question.id === id),
          ),
        )
        return valid
      })
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) {
        setError(errorMessage(reason))
      }
    }).finally(() => {
      if (generation.current === current) {
        setLoading(false)
      }
    })

    return () => {
      generation.current++
      controller.abort()
      writeController.current?.abort()
    }
  }, [courseId, refresh])

  useEffect(() => {
    const controller = new AbortController()

    setHistoryError('')
    setHistory([])
    setDetail(null)

    studentAssessmentApi.history(
      courseId,
      historyPage,
      controller.signal,
    ).then((data) => {
      if (controller.signal.aborted) return

      setHistory(data.results)
      setHistoryCount(data.count)
      setHistorySize(data.page_size)
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) {
        setHistoryError(errorMessage(reason))
      }
    })

    return () => controller.abort()
  }, [courseId, historyPage, refresh])

  function changeAnswer(
    questionId: string,
    answer: AssessmentAnswer,
  ) {
    if (writeLock.current || submission.current) return

    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }))
  }

  const allAnswered = Boolean(
    record?.questions.length &&
    record.questions.every((question) => {
      const answer = answers[question.id]

      if (question.kind === 'assignment') {
        return typeof answer === 'string'
          && answer.trim().length > 0
      }

      if (question.kind === 'true_false') {
        return typeof answer === 'boolean'
      }

      return typeof answer === 'number'
        && Number.isInteger(answer)
        && answer >= 0
        && answer < question.options.length
    }),
  )

  async function submitAssessment() {
    if (
      !record ||
      !record.can_submit ||
      !allAnswered ||
      writeLock.current
    ) return

    if (
      !submission.current &&
      !window.confirm('Submit your assessment for grading?')
    ) return

    const payload = submission.current ?? {
      submission_id: crypto.randomUUID(),
      version: record.version,
      answers: { ...answers },
    }

    submission.current = payload

    writeLock.current = true
    setSaving(true)
    setError('')

    const current = generation.current
    const controller = new AbortController()
    writeController.current = controller

    try {
      await studentAssessmentApi.submit(
        courseId,
        payload,
        controller.signal,
      )

      if (generation.current !== current) return

      submission.current = null
      setAnswers({})
      setHistoryPage(1)
      setRefresh((value) => value + 1)
    } catch (reason) {
      if (generation.current !== current) return

      setError(errorMessage(reason))
    } finally {
      writeLock.current = false

      if (generation.current === current) {
        setSaving(false)
      }
    }
  }

  async function openAttempt(attemptId: string) {
    const current = generation.current

    try {
      setHistoryError('')

      const data = await studentAssessmentApi.detail(
        courseId,
        attemptId,
      )

      if (generation.current === current) {
        setDetail(data)
      }
    } catch (reason) {
      if (generation.current === current) {
        setHistoryError(errorMessage(reason))
      }
    }
  }

  function reloadAssessment() {
    if (writeLock.current) return

    if (
      submission.current &&
      !window.confirm(
        'Check your submission history before starting again. Reload and discard the current answers?',
      )
    ) return

    submission.current = null
    setAnswers({})
    setRefresh((value) => value + 1)
  }

  if (loading) {
    return (
      <LoadingSkeleton kind="detail" label="Loading assessment..." />
    )
  }

  return (
    <section className="space-y-4 pt-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-gray-900">
          Course assessment
        </h2>
        <button
          type="button"
          disabled={saving}
          onClick={reloadAssessment}
          className={secondaryButton}
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}

      {record?.latest_attempt && (
        <Result attempt={record.latest_attempt} />
      )}

      {record && record.questions.length === 0 && (
        <div className={card}>
          <p className="text-sm text-gray-500">
            No assessment questions have been published
            for this course yet.
          </p>
        </div>
      )}

      {record && record.can_submit && (
        <>
          <div className={card}>
            <p className="text-sm font-semibold">
              Passing score: {record.passing_score}%
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {record.questions.length} questions
              {' · '}
              {record.total_points} points
            </p>

            {record.assignment_instructions && (
              <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
                {record.assignment_instructions}
              </p>
            )}
          </div>

          <fieldset
            disabled={saving || Boolean(submission.current)}
            className="space-y-3"
          >
            {record.questions.map((question, index) => (
              <div key={question.id} className={card}>
                <div className="mb-3 flex justify-between gap-3">
                  <span className="text-xs font-semibold text-[#7800B3]">
                    Question {index + 1}
                  </span>
                  <span className="text-xs text-gray-500">
                    {question.points} points
                  </span>
                </div>

                <p className="mb-3 whitespace-pre-wrap break-words text-sm font-medium">
                  {question.prompt}
                </p>

                {question.kind === 'assignment' ? (
                  <textarea
                    aria-label={`Answer question ${index + 1}`}
                    rows={5}
                    maxLength={20000}
                    value={String(answers[question.id] ?? '')}
                    onChange={(event) =>
                      changeAnswer(
                        question.id,
                        event.target.value,
                      )
                    }
                    placeholder="Write your response..."
                    className="w-full rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-[#7800B3]"
                  />
                ) : (
                  <div className="space-y-2">
                    {(question.kind === 'true_false'
                      ? ['True', 'False']
                      : question.options
                    ).map((option, optionIndex) => {
                      const value =
                        question.kind === 'true_false'
                          ? optionIndex === 0
                          : optionIndex

                      return (
                        <label
                          key={optionIndex}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm"
                        >
                          <input
                            type="radio"
                            name={`assessment-${question.id}`}
                            checked={answers[question.id] === value}
                            onChange={() =>
                              changeAnswer(question.id, value)
                            }
                            className="accent-[#7800B3]"
                          />
                          {option}
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          </fieldset>

          <button
            type="button"
            disabled={!allAnswered || saving}
            onClick={submitAssessment}
            className={primaryButton}
          >
            {saving
              ? 'Submitting...'
              : submission.current
                ? 'Retry submission'
                : 'Submit assessment'}
          </button>
        </>
      )}

      <div className={card}>
        <h3 className="font-semibold text-gray-900">
          Assessment history
        </h3>

        {historyError && (
          <p role="alert" className="mt-2 text-sm text-rose-700">
            {historyError}
          </p>
        )}

        {!historyError && history.length === 0 && (
          <p className="mt-2 text-sm text-gray-500">
            No attempts to display.
          </p>
        )}

        <div className="mt-3 divide-y divide-gray-100">
          {history.map((attempt) => (
            <div
              key={attempt.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="text-sm font-medium">
                  {attempt.status === 'pending_review'
                    ? 'Pending review'
                    : `${attempt.score_percentage}% — ${
                        attempt.passed ? 'Passed' : 'Not passed'
                      }`}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {new Date(attempt.submitted_at).toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openAttempt(attempt.id)}
                className="text-xs font-semibold text-[#7800B3]"
              >
                View result
              </button>
            </div>
          ))}
        </div>

        {historyCount > historySize && (
          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              disabled={historyPage <= 1}
              onClick={() => setHistoryPage((value) => value - 1)}
              className={secondaryButton}
            >
              Previous
            </button>
            <span className="text-xs text-gray-500">
              Page {historyPage}
            </span>
            <button
              type="button"
              disabled={historyPage * historySize >= historyCount}
              onClick={() => setHistoryPage((value) => value + 1)}
              className={secondaryButton}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {detail && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Previous attempt</h3>
            <button
              type="button"
              onClick={() => setDetail(null)}
              className={secondaryButton}
            >
              Close
            </button>
          </div>

          <Result attempt={detail} />

          {detail.questions.map((question, index) => {
            const answer = detail.answers[question.id]

            return (
              <div key={question.id} className={card}>
                <p className="text-sm font-medium">
                  {index + 1}. {question.prompt}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600">
                  {question.kind === 'multiple_choice'
                    ? question.options[Number(answer)]
                    : String(answer ?? '')}
                </p>
                {question.kind === 'assignment' &&
                  detail.status === 'graded' && (
                    <p className="mt-2 text-xs text-gray-500">
                      Grade: {detail.assignment_grades[question.id]}
                      /{question.points}
                    </p>
                  )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
