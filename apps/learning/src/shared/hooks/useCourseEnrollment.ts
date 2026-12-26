import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  studentEnrollmentApi,
  type EnrollmentStatus,
} from '../api/studentEnrollment'

import { useAuthSession } from './useAuthSession'

interface EnrollmentState {
  key: string
  record?: EnrollmentStatus
  loading: boolean
  enrolling: boolean
  error: string
}

export function useCourseEnrollment(courseId?: string) {
  const { session } = useAuthSession()

  const accountId = session?.profile.id

  const enabled = Boolean(
    courseId &&
    accountId &&
    session?.profile.role === 'student',
  )

  const key = enabled
    ? `${accountId}:${courseId}`
    : ''

  const [attempt, setAttempt] = useState(0)

  const [state, setState] = useState<EnrollmentState>({
    key: '',
    loading: false,
    enrolling: false,
    error: '',
  })

  const generation = useRef(0)
  const writeLock = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    const current = ++generation.current

    writeLock.current = false

    setState({
      key,
      loading: enabled,
      enrolling: false,
      error: '',
    })

    if (enabled && courseId) {
      studentEnrollmentApi.status(
        courseId,
        controller.signal,
      ).then(record => {
        if (generation.current !== current) return

        setState({
          key,
          record,
          loading: false,
          enrolling: false,
          error: '',
        })
      }).catch(cause => {
        if (
          controller.signal.aborted ||
          generation.current !== current
        ) return

        setState({
          key,
          loading: false,
          enrolling: false,
          error: cause instanceof Error
            ? cause.message
            : 'Unable to retrieve enrollment status.',
        })
      })
    }

    return () => {
      controller.abort()
      generation.current += 1
    }
  }, [key, enabled, courseId, attempt])

  const currentState = state.key === key
    ? state
    : {
        key,
        loading: enabled,
        enrolling: false,
        error: '',
        record: undefined,
      }

  async function enroll() {
    if (
      !enabled ||
      !courseId ||
      writeLock.current ||
      currentState.loading ||
      currentState.record?.enrolled !== false
    ) return

    writeLock.current = true

    const current = generation.current

    setState(previous => ({
      ...previous,
      enrolling: true,
      error: '',
    }))

    try {
      const record = await studentEnrollmentApi.enroll(
        courseId,
      )

      if (generation.current !== current) return

      setState({
        key,
        record,
        loading: false,
        enrolling: false,
        error: '',
      })

      return record
    } catch (cause) {
      if (generation.current !== current) return

      setState(previous => ({
        ...previous,
        enrolling: false,
        error: cause instanceof Error
          ? cause.message
          : 'Unable to enroll in this course.',
      }))
    } finally {
      if (generation.current === current) {
        writeLock.current = false
      }
    }
  }

  return {
    ...currentState,
    enrolled: currentState.record?.enrolled === true,
    enroll,
    retry: () => {
      if (!writeLock.current) {
        setAttempt(value => value + 1)
      }
    },
  }
}
