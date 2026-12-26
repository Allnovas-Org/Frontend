import { LoadingSkeleton } from '../shared/components/LoadingSkeleton'
import { useEffect, useRef, useState } from 'react'
import {
  tutorPathSubmissionsApi,
  type TutorPathSubmission,
} from '../shared/api/pathSubmissions'

const labels: Record<string, string> = {
  pending_review: 'Pending review',
  approved: 'Approved',
  corrections_required: 'Corrections required',
}

function safeProjectUrl(value: string) {
  try {
    const url = new URL(value)

    return url.protocol === 'https:' &&
      !url.username && !url.password
      ? url.href
      : null
  } catch {
    return null
  }
}

export function PathSubmissionsPanel() {
  const [items, setItems] = useState<TutorPathSubmission[]>([])
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [count, setCount] = useState(0)
  const [size, setSize] = useState(25)
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError('')
    setItems([])

    tutorPathSubmissionsApi.list(
      page,
      status,
      controller.signal,
    ).then(data => {
      if (controller.signal.aborted) return

      setItems(data.results)
      setCount(data.count)
      setSize(data.page_size)
    }).catch(failure => {
      if (!controller.signal.aborted) {
        setError(
          failure instanceof Error
            ? failure.message
            : 'Unable to load submissions.',
        )
      }
    }).finally(() => {
      if (!controller.signal.aborted) {
        setLoading(false)
      }
    })

    return () => controller.abort()
  }, [page, status, revision])

  const pages = Math.max(1, Math.ceil(count / size))

  if (selectedId) {
    return (
      <PathSubmissionReview
        key={selectedId}
        id={selectedId}
        onBack={() => {
          setSelectedId('')
          setRevision(value => value + 1)
        }}
      />
    )
  }

  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div>
          <h2 className="text-sm font-semibold">
            Learning Path submissions
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Review milestones and final projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRevision(value => value + 1)}
          className="text-xs font-medium text-primary"
        >
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-1 p-4">
        {[
          ['', 'All'],
          ['pending_review', 'Pending Review'],
          ['approved', 'Approved'],
          ['corrections_required', 'Corrections Required'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setPage(1)
              setStatus(value)
            }}
            className={`rounded-md px-3 py-2 text-xs ${
              status === value
                ? 'bg-primary text-white'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="p-4 text-xs text-red-600" role="alert">
          {error}
          <button
            type="button"
            className="ml-3 font-medium text-primary"
            onClick={() => setRevision(value => value + 1)}
          >
            Retry
          </button>
        </div>
      ) : loading ? (
        <LoadingSkeleton kind="table" label="Loading Learning Path submissions..." />
      ) : items.length === 0 ? (
        <p className="p-8 text-center text-xs text-slate-500">
          No matching Learning Path submissions.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {[
                  'Student',
                  'Learning Path',
                  'Requirement',
                  'Status',
                  'Submitted',
                  'Action',
                ].map(label => (
                  <th key={label} className="px-4 py-3 font-medium">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr
                  key={item.id}
                  className="border-b border-slate-100"
                >
                  <td className="px-4 py-3 font-medium">
                    {item.student_name}
                  </td>
                  <td className="px-4 py-3">
                    {item.path_name}
                  </td>
                  <td className="px-4 py-3">
                    {item.requirement_title}
                    <p className="mt-1 text-slate-400">
                      {item.kind === 'final_project'
                        ? 'Final project'
                        : 'Milestone'}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {labels[item.status] ?? item.status}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {new Date(item.submitted_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className="font-medium text-primary"
                    >
                      {item.status === 'pending_review'
                        ? 'Review'
                        : 'View'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && (
        <div className="flex items-center justify-between gap-3 p-4 text-xs text-slate-500">
          <span>
            Page {page} of {pages} · {count} submissions
          </span>

          <div className="flex gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(value => value - 1)}
              className="text-primary disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage(value => value + 1)}
              className="text-primary disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

function PathSubmissionReview({
  id,
  onBack,
}: {
  id: string
  onBack: () => void
}) {
  const [record, setRecord] = useState<TutorPathSubmission | null>(null)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [revision, setRevision] = useState(0)
  const lock = useRef(false)

  useEffect(() => {
    const controller = new AbortController()

    setError('')

    tutorPathSubmissionsApi.detail(
      id,
      controller.signal,
    ).then(data => {
      if (!controller.signal.aborted) {
        setRecord(data)
        setFeedback(data.feedback)
      }
    }).catch(failure => {
      if (!controller.signal.aborted) {
        setError(
          failure instanceof Error
            ? failure.message
            : 'Unable to load submission.',
        )
      }
    })

    return () => controller.abort()
  }, [id, revision])

  async function review(
    decision: 'approved' | 'corrections_required',
  ) {
    if (
      !record ||
      record.status !== 'pending_review' ||
      lock.current
    ) return

    if (
      decision === 'corrections_required' &&
      !feedback.trim()
    ) {
      setError('Explain the corrections required.')
      return
    }

    if (!window.confirm(
      decision === 'approved'
        ? 'Approve this submission? This decision is final.'
        : 'Return this submission for corrections?',
    )) return

    lock.current = true
    setBusy(true)
    setError('')

    try {
      const result = await tutorPathSubmissionsApi.review(
        record.id,
        decision,
        feedback.trim(),
      )

      setRecord(result)
      setFeedback(result.feedback)
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Unable to save review.',
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  const projectUrl = record
    ? safeProjectUrl(record.project_url)
    : null

  return (
    <section className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <button
        type="button"
        disabled={busy}
        onClick={onBack}
        className="text-xs font-medium text-primary"
      >
        Back to Learning Path submissions
      </button>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

      {!record ? (
        error ? (
          <button
            type="button"
            onClick={() => setRevision(value => value + 1)}
            className="text-xs text-primary"
          >
            Retry
          </button>
        ) : (
          <LoadingSkeleton kind="detail" label="Loading submission..." />
        )
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">
                {record.requirement_title}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {record.student_name} · {record.path_name}
              </p>
            </div>
            <span className="text-xs font-medium text-primary">
              {labels[record.status] ?? record.status}
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="text-xs font-semibold">
              Student response
            </h3>

            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-700">
              {record.written_response || 'No written response provided.'}
            </p>

            {projectUrl && (
              <div className="mt-4">
                <p className="mb-2 text-xs text-slate-500">
                  External Student-provided project link.
                  Only open links you trust.
                </p>

                <a
                  href={projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-xs font-medium text-primary"
                >
                  {projectUrl}
                </a>
              </div>
            )}
          </div>

          <label className="block text-xs font-medium">
            Tutor feedback

            <textarea
              rows={5}
              maxLength={10000}
              value={feedback}
              disabled={
                busy || record.status !== 'pending_review'
              }
              onChange={event => setFeedback(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm"
              placeholder="Provide constructive feedback..."
            />
          </label>

          {record.status === 'pending_review' ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => void review('approved')}
                className="rounded-md bg-primary px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Approve submission'}
              </button>

              <button
                type="button"
                disabled={busy || !feedback.trim()}
                onClick={() => void review('corrections_required')}
                className="rounded-md border border-slate-200 px-4 py-2 text-xs font-medium disabled:opacity-50"
              >
                Request corrections
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              This submission has been reviewed.
              The decision is recorded permanently.
            </p>
          )}
        </>
      )}
    </section>
  )
}
