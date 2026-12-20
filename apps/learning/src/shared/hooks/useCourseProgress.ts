import { useEffect, useRef, useState } from 'react'

import { useAuthSession } from './useAuthSession'

import {
  studentProgressApi,
  type CourseProgressRecord,
} from '../api/studentProgress'

interface ProgressState {
  key: string
  record?: CourseProgressRecord
  loading: boolean
  saving: boolean
  error: string
}

export function useCourseProgress(
  courseId: string,
  enrolled: boolean,
) {
  const { session } = useAuthSession()

  const accountId = session?.profile.id

  const enabled = Boolean(
    accountId &&
    session?.profile.role === 'student' &&
    courseId &&
    enrolled,
  )

  const key = JSON.stringify([
    accountId,
    session?.expiresAt,
    courseId,
    enabled,
  ])

  const [state, setState] = useState<ProgressState>({
    key: '',
    loading: false,
    saving: false,
    error: '',
  })

  const [attempt, setAttempt] = useState(0)

  const generation = useRef(0)

  const writeController =
    useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const current = ++generation.current

    setState({
      key,
      loading: enabled,
      saving: false,
      error: '',
    })

    if (enabled) {
      studentProgressApi.get(
        courseId,
        controller.signal,
      ).then(record => {
        if (
          controller.signal.aborted ||
          generation.current !== current
        ) return

        setState({
          key,
          record,
          loading: false,
          saving: false,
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
          saving: false,
          error: cause instanceof Error
            ? cause.message
            : 'Unable to load course progress.',
        })
      })
    }

    return () => {
      generation.current += 1
      controller.abort()
      writeController.current?.abort()
      writeController.current = null
    }
  }, [key, enabled, courseId, attempt])

  const currentState: ProgressState =
    state.key === key
      ? state
      : {
          key,
          loading: enabled,
          saving: false,
          error: '',
        }

  async function complete(lessonId: string) {
    if (
      !enabled ||
      !currentState.record ||
      currentState.loading ||
      currentState.saving ||
      writeController.current
    ) return undefined

    if (
      currentState.record.completed_lesson_ids
        .includes(lessonId)
    ) return currentState.record

    const controller = new AbortController()

    writeController.current = controller

    const current = generation.current

    setState(previous => ({
      ...previous,
      saving: true,
      error: '',
    }))

    try {
      const record = await studentProgressApi.complete(
        courseId,
        lessonId,
        controller.signal,
      )

      if (
        controller.signal.aborted ||
        generation.current !== current
      ) return undefined

      setState({
        key,
        record,
        loading: false,
        saving: false,
        error: '',
      })

      return record

    } catch (cause) {
      if (
        !controller.signal.aborted &&
        generation.current === current
      ) {
        setState(previous => ({
          ...previous,
          saving: false,
          error: cause instanceof Error
            ? cause.message
            : 'Unable to save lesson completion.',
        }))
      }

      return undefined

    } finally {
      if (writeController.current === controller) {
        writeController.current = null
      }
    }
  }

  function retry() {
    if (!writeController.current) {
      setAttempt(value => value + 1)
    }
  }

  return {
    ...currentState,
    enabled,
    complete,
    retry,
  }
}
